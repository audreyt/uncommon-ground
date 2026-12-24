// What the program and the page both count with. The rules are in receipt.bend, the promises in LAWS.bend.
// build.sh makes gen/kernel.mjs from them. page.mjs puts this file and the kernel into every page.
import core from "./gen/kernel.mjs";

const list = (xs) => xs.reduceRight((tail, head) => ({ $: "Con", head, tail }), { $: "Nil" });
const array = (l) => { const xs = []; for (; l.$ === "Con"; l = l.tail) xs.push(l.head); return [...new Set(xs)]; };

/** What is left of a text without spaces and signs that nobody can see. */
export const seen = (text) => text.replace(/[\p{C}\p{Z}\s]/gu, "");

/** `asked` are the ids of all questions, `placed` the ids as they stand in the talk, `replies` are { to, words }. */
export function reckon({ asked, placed, replies }) {
  const a = list(asked), p = list(placed), r = list(replies.map(({ to, words }) => ({ $: "Reply", to, words: seen(words) }))), to = core.addressed(r);
  return {
    closed: core.closed(a, p, r),
    left: array(core.left_behind(a, r)), unplaced: array(core.missing(a, p)),
    strangers: array(core.missing(p, a)), astray: array(core.missing(to, a)),
    sameName: array(core.twice(a)), twicePlaced: array(core.twice(p)), twiceReplied: array(core.twice(to)),
  };
}

/** All that is open, in one line, so that two counts can be compared. */
export const open = (r) => [r.left, r.unplaced, r.strangers, r.astray, r.sameName, r.twicePlaced, r.twiceReplied].map((ids) => ids.join(" ")).join("/");

/** Crystalliser, Bridge, Keeper or Chorus. */
export const role = (id, { leads, shores, alone }) => core.role(id, list(leads), list(shores), list(alone)).$;

const count = (c) => ({ $: "Count", yes: c?.yes ?? 0, all: c?.all ?? 0 });
/** OneShore, Offered, Fell or Uncommon. `says` stands on the page, `put` is what people were asked. */
export const standing = ({ a, b, says, put = "", one, other }) => core.standing(list(a), list(b), says, put, count(one), count(other)).$;
