function word_to_u32(w) {
  let x = 0;
  for (let i = 0; w.$ === "WCon"; i++) {
    x |= Number(w.head) << i;
    w = w.tail;
  }
  return x >>> 0;
}

function u32_to_word(x) {
  let w = {$: "WNil"};
  for (let i = 31; i >= 0; i--) {
    w = {$: "WCon", head: ((x >>> i) & 1) === 1, tail: w};
  }
  return w;
}

function cmp_new(a, b) {
  return {$: a < b ? "LT" : a === b ? "EQ" : "GT"};
}

function tup_new(a, b) {
  return {$: "Tuple", fst: a, snd: b};
}

function nat_divmod(a, b) {
  return tup_new(b && Math.trunc(a / b), b ? a % b : a);
}

function nat_chk(n) {
  if (n > 281474976710655) {
    throw "bend: a Nat past the largest immediate 2^48-1";
  }
  return n;
}

function nat_in(n) {
  if (!Number.isInteger(n) || n < 0 || n > 2 ** 53) {
    throw "bend: expected a Nat host number: an integer from 0 to 2^53";
  }
  return n;
}

function f32_show(x) {
  let s = "nan";
  for (let p = 1; x === x && p <= 9 && f32_round(s) !== x; p += 1) {
    s = String(Number(x.toExponential(p - 1)));
  }
  return (Object.is(x, -0) ? "-0" : s).replace("Infinity", "inf");
}

function f32_bits(x) {
  return new Uint32Array(new Float32Array([x]).buffer)[0];
}

function f32_from_bits(u) {
  return new Float32Array(new Uint32Array([u]).buffer)[0];
}

function f32_read(s) {
  const re = /^[\t\n\v\f\r ]*[+-]?((\d+(?:\.\d*)?|\.\d+)(e[+-]?\d+)?|inf(inity)?|nan)$/i;
  return re.test(s) ? {$: "Some", value: f32_round(
    s.replace(/inf\w*/i, "Infinity"))} : {$: "None"};
}

const f32_round = function f32_round(s) {
  const d = Number(s);
  const a = Math.abs(d);
  const f = Math.fround(a);
  const g = 2 * a - Math.min(f, 2 ** 128);
  if (g === f || Math.fround(g) !== g || g === Infinity) {
    return Math.sign(d) * f;
  }
  let k = 0;
  while (a * 2 ** k % 1 !== 0) {
    k += 1;
  }
  const [, i, r, e] = /(\d*)\.?(\d*)(?:e([+-]?\d+))?$/i.exec(s);
  const n = Number(e ?? 0) - r.length;
  const x = BigInt(i + r) * 2n ** BigInt(k) * 10n ** BigInt(Math.max(n, 0));
  const y = BigInt(a * 2 ** k) * 10n ** BigInt(Math.max(-n, 0));
  return Math.sign(d) * (x === y || x > y !== g > f ? f : g);
};

const char_new = function char_new(c) {
  return c < 55296 ? String.fromCharCode(c) : c >= 57344 && c <= 1114111 ? String.fromCodePoint(c) : String.fromCharCode(56320, c >>> 22, c >>> 11 & 2047, c & 2047);
};

function char_len(s, at = 0) {
  const c = s.codePointAt(at);
  return c === 0xDC00 ? 4 : c > 0xFFFF ? 2 : 1;
}

function char_code(s) {
  return s.length < 4 ? s.codePointAt(0)
    : (s.charCodeAt(1) << 22 | s.charCodeAt(2) << 11 | s.charCodeAt(3)) >>> 0;
}

function string_contains(s, p) {
  // A match starts at a Char, not inside a packed U32 code.
  for (let at = 0; at <= s.length; at += char_len(s, at)) {
    if (s.startsWith(p, at)) {
      return true;
    }
  }
  return false;
}

function str_out(s) {
  return s.replace(/\uDC00[^]{3}/gu, "\uFFFD");
}

function str_in(s) {
  return s.replace(/\p{Cs}/gu, "\uFFFD");
}

// Array
// =====

function array_new(d, v, lgs) {
  if (d > 31 - lgs) {
    throw "bend: an array past the deepest block class 31 (depth + log2 words per cell)";
  }
  return Array(2 ** d).fill(v);
}

function array_node(a, b) {
  if (a.length !== b.length) {
    throw "bend: runtime fail-stop";
  }
  return a.concat(b);
}

function array_swap(a, i, v) {
  const old = a[i &= a.length - 1];
  a[i] = v;
  return tup_new(a, old);
}

// Run
// ===

function run_tail(f, x) {
  return {$: "$JMP", f: f.j?.f === f ? f.j : f, x};
}

function run_clo(j) {
  const f = (x) => run_loop(j(x));
  f.j = j;
  j.f = f;
  return f;
}

function run_loop(r) {
  while (r !== null && typeof r === "object" && r.$ === "$JMP") {
    r = r.f(r.x);
  }
  return r;
}

function run_lib(f, n) {
  return (...a) => a.length < n ? run_lib((...b) => f(...a, ...b), n - a.length)
    : run_loop(f(...a));
}

// Effect
// ======

const $0eff = Object.create(null);
const io_file_append = new Set();

function io_eff(k, run) {
  if (arguments.length > 2) {
    throw new Error("bend: " + k + " takes no need: an effect that waits parks itself");
  }
  if (k in $0eff) {
    throw new Error("bend: two effects register " + k);
  }
  $0eff[k] = run;
}
// Program
// =======

function $has(_ids_0, _id_0) {
  if (_ids_0.$ === "Nil") {
    return false;
  } else {
    const _it_0 = _ids_0["head"];
    const _more_0 = _ids_0["tail"];
    const _x_0 = (_it_0 === _id_0);
    const _x_1 = $$has(_more_0, _id_0);
    return (_x_0 || _x_1);
  }
}

function $unless(_settled_0, _id_0, _more_0) {
  if (_settled_0) {
    return _more_0;
  } else {
    return {$: "Con", "head": _id_0, "tail": _more_0};
  }
}

function $missing(_ids_0, _among_0) {
  if (_ids_0.$ === "Nil") {
    return {$: "Nil"};
  } else {
    const _id_0 = _ids_0["head"];
    const _more_0 = _ids_0["tail"];
    return $unless($$has(_among_0, _id_0), _id_0, $$missing(_more_0, _among_0));
  }
}

function $twice(_ids_0) {
  if (_ids_0.$ === "Nil") {
    return {$: "Nil"};
  } else {
    const _id_0 = _ids_0["head"];
    const _more_0 = _ids_0["tail"];
    return $unless($$Bool_not($$has(_more_0, _id_0)), _id_0, $$twice(_more_0));
  }
}

function $none(_ids_0) {
  return $List_is_empty(_ids_0);
}

function $answered(_replies_0) {
  if (_replies_0.$ === "Nil") {
    return {$: "Nil"};
  } else {
    const _t_0 = _replies_0["head"];
    const _to_0 = _t_0["to"];
    const _words_0 = _t_0["words"];
    const _more_0 = _replies_0["tail"];
    return $unless($$String_is_empty(_words_0), _to_0, $$answered(_more_0));
  }
}

function $addressed(_replies_0) {
  if (_replies_0.$ === "Nil") {
    return {$: "Nil"};
  } else {
    const _t_0 = _replies_0["head"];
    const _to_0 = _t_0["to"];
    const _more_0 = _replies_0["tail"];
    return {$: "Con", "head": _to_0, "tail": $$addressed(_more_0)};
  }
}

function $left_behind(_asked_0, _replies_0) {
  return $missing(_asked_0, $$answered(_replies_0));
}

function $closed(_asked_0, _placed_0, _replies_0) {
  return $Bool_and($$none($$left_behind(_asked_0, _replies_0)), $$Bool_and($$none($$missing(_asked_0, _placed_0)), $$Bool_and($$none($$missing(_placed_0, _asked_0)), $$Bool_and($$none($$missing($$addressed(_replies_0), _asked_0)), $$Bool_and($$none($$twice(_asked_0)), $$Bool_and($$none($$twice(_placed_0)), $$none($$twice($$addressed(_replies_0)))))))));
}

function $role(_id_0, _leads_0, _shores_0, _alone_0) {
  return $Bool_pick($$has(_leads_0, _id_0), {$: "Crystalliser"}, $$Bool_pick($$has(_shores_0, _id_0), {$: "Bridge"}, $$Bool_pick($$has(_alone_0, _id_0), {$: "Keeper"}, {$: "Chorus"})));
}

function $shared(_ids_0, _others_0) {
  if (_ids_0.$ === "Nil") {
    return {$: "Nil"};
  } else {
    const _id_0 = _ids_0["head"];
    const _more_0 = _ids_0["tail"];
    return $unless($$Bool_not($$has(_others_0, _id_0)), _id_0, $$shared(_more_0, _others_0));
  }
}

function $two_shores(_here_0, _there_0) {
  return $Bool_and($$Bool_not($$none(_here_0)), $$Bool_and($$Bool_not($$none(_there_0)), $$none($$shared(_here_0, _there_0))));
}

function $heard(_c_0) {
  const _all_0 = _c_0["all"];
  return $Nat_is_le(5, _all_0);
}

function $agrees(_c_0) {
  const _yes_0 = _c_0["yes"];
  const _all_0 = _c_0["all"];
  return $Bool_and($$Nat_is_le(5, _all_0), $$Bool_and($$Nat_is_le(_yes_0, _all_0), $$Nat_is_le(nat_chk(_all_0 * 3), nat_chk(_yes_0 * 5))));
}

function $refuses(_c_0) {
  return $Bool_and($$heard(_c_0), $$Bool_not($$agrees(_c_0)));
}

function $standing(_here_0, _there_0, _says_0, _put_0, _one_0, _other_0) {
  const _x_0 = $$refuses(_one_0);
  const _x_1 = $$refuses(_other_0);
  return $Bool_pick($$two_shores(_here_0, _there_0), $$Bool_pick($$Bool_and((_says_0 === _put_0), $$Bool_not($$String_is_empty(_put_0))), $$Bool_pick($$Bool_and($$agrees(_one_0), $$agrees(_other_0)), {$: "Uncommon"}, $$Bool_pick((_x_0 || _x_1), {$: "Fell"}, {$: "Offered"})), {$: "Offered"}), {$: "OneShore"});
}

function $Bool_not(_b_0) {
  if (!_b_0) {
    return true;
  } else {
    return false;
  }
}

function $List_is_empty(_xs_0) {
  if (_xs_0.$ === "Nil") {
    return true;
  } else {
    return false;
  }
}

function $String_is_empty(_s_0) {
  if (_s_0 === "") {
    return true;
  } else {
    return false;
  }
}

function $Bool_and(_a_0, _b_0) {
  if (!_a_0) {
    return false;
  } else {
    return _b_0;
  }
}

function $Bool_pick(_c_0, _a_0, _b_0) {
  if (!_c_0) {
    return _b_0;
  } else {
    return _a_0;
  }
}

function $Nat_is_le(_a_0, _b_0) {
  return $Cmp_is_le(cmp_new(_a_0, _b_0));
}

function $Cmp_is_le(_c_0) {
  if (_c_0.$ === "GT") {
    return false;
  } else {
    return true;
  }
}

const $$has = $has;
const $$missing = $missing;
const $$Bool_not = $Bool_not;
const $$twice = $twice;
const $$String_is_empty = $String_is_empty;
const $$answered = $answered;
const $$addressed = $addressed;
const $$left_behind = $left_behind;
const $$none = $none;
const $$Bool_and = $Bool_and;
const $$Bool_pick = $Bool_pick;
const $$shared = $shared;
const $$Nat_is_le = $Nat_is_le;
const $$heard = $heard;
const $$agrees = $agrees;
const $$two_shores = $two_shores;
const $$refuses = $refuses;export default {
  "has": run_lib((a0,a1) => run_loop($has(a0,str_in(a1))), 2),
  "unless": run_lib((a0,a1,a2) => run_loop($unless(a0,str_in(a1),a2)), 3),
  "missing": run_lib((a0,a1) => run_loop($missing(a0,a1)), 2),
  "twice": run_lib((a0) => run_loop($twice(a0)), 1),
  "none": run_lib((a0) => run_loop($none(a0)), 1),
  "answered": run_lib((a0) => run_loop($answered(a0)), 1),
  "addressed": run_lib((a0) => run_loop($addressed(a0)), 1),
  "left_behind": run_lib((a0,a1) => run_loop($left_behind(a0,a1)), 2),
  "closed": run_lib((a0,a1,a2) => run_loop($closed(a0,a1,a2)), 3),
  "role": run_lib((a0,a1,a2,a3) => run_loop($role(str_in(a0),a1,a2,a3)), 4),
  "shared": run_lib((a0,a1) => run_loop($shared(a0,a1)), 2),
  "two_shores": run_lib((a0,a1) => run_loop($two_shores(a0,a1)), 2),
  "heard": run_lib((a0) => run_loop($heard(a0)), 1),
  "agrees": run_lib((a0) => run_loop($agrees(a0)), 1),
  "refuses": run_lib((a0) => run_loop($refuses(a0)), 1),
  "standing": run_lib((a0,a1,a2,a3,a4,a5) => run_loop($standing(a0,a1,str_in(a2),str_in(a3),a4,a5)), 6),
};
