// Tries the compiled rules against a second way of counting. build.sh runs this before it replaces gen/.
import { reckon, role, standing } from "./receipt.mjs";

const failed = []; let asked = 0;
const is = (name, got, want) => { asked++; const [g, w] = [got, want].map((x) => JSON.stringify(x)); if (g !== w) failed.push(`${name}: ${g} instead of ${w}`); };

// The same questions, answered with sets. The random numbers are the same at every run.
let seed = 7; const dice = (n) => { seed = (seed * 48271) % 2147483647; return seed % n; };
const some = (n, names) => Array.from({ length: n }, () => names[dice(names.length)]);
const repeated = (xs) => [...new Set(xs.filter((x, i) => xs.indexOf(x) !== i))].sort();
const without = (xs, ys) => [...new Set(xs.filter((x) => !ys.includes(x)))].sort();
for (let i = 0; i < 400; i++) {
  const names = ["q001", "q002", "q003", "q010", "q011", "問一"], whole = dice(3) === 0;
  const all = whole ? names : some(dice(6), names), placed = whole && dice(2) ? [...names].reverse() : some(dice(7), names);
  const replies = (whole && dice(2) ? names : some(dice(7), names)).map((to) => ({ to, words: ["Dear you", "Dear you", " \n\u200b", ""][whole ? dice(3) : dice(4)] }));
  const to = replies.map((r) => r.to), got = replies.filter((r) => r.words.replace(/[\s\u200b]/g, "")).map((r) => r.to), r = reckon({ asked: all, placed, replies });
  const want = { left: without(all, got), unplaced: without(all, placed), strangers: without(placed, all), astray: without(to, all), sameName: repeated(all), twicePlaced: repeated(placed), twiceReplied: repeated(to) };
  for (const k of Object.keys(want)) is(`${k} ${i}`, [...r[k]].sort(), want[k]);
  is(`closed ${i}`, r.closed, Object.values(want).every((x) => !x.length));
}
is("nobody asked, nothing is open", reckon({ asked: [], placed: [], replies: [] }).closed, true);

const roles = { leads: ["q1"], shores: ["q1", "q2"], alone: ["q2", "q3"] };
is("roles", ["q1", "q2", "q3", "q4"].map((q) => role(q, roles)), ["Crystalliser", "Bridge", "Keeper", "Chorus"]);

const bridge = { a: ["q1"], b: ["q2"], says: "Both may stay.", put: "Both may stay.", one: { yes: 7, all: 9 }, other: { yes: 5, all: 6 } };
const stands = (change) => standing({ ...bridge, ...change });
is("both shores agree", stands({}), "Uncommon");
is("nobody was asked", stands({ put: undefined, one: undefined, other: undefined }), "Offered");
is("the sentence was changed after the vote", stands({ says: "Both may stay, for now." }), "Offered");
is("a crowd on one shore, four answers on the other", stands({ one: { yes: 9000, all: 9000 }, other: { yes: 4, all: 4 } }), "Offered");
is("a crowd on one shore, most of the other against it", stands({ one: { yes: 9000, all: 9000 }, other: { yes: 2, all: 7 } }), "Fell");
is("the other way round", stands({ one: { yes: 2, all: 7 }, other: { yes: 9000, all: 9000 } }), "Fell");
is("exactly three in five", stands({ one: { yes: 3, all: 5 }, other: { yes: 6, all: 10 } }), "Uncommon");
is("more agree than have answered", stands({ one: { yes: 900, all: 9 } }) === "Uncommon", false);
is("nobody on one shore", stands({ b: [] }), "OneShore");
is("one person on both", stands({ b: ["q2", "q1"] }), "OneShore");

if (failed.length) { console.error(failed.slice(0, 12).join("\n")); process.exit(1); }
console.log(`receipt.check PASS: ${asked} questions`);
