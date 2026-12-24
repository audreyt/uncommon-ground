// The files of an event are written by hand and by models. This says in plain words what does not fit.
import { seen } from "../core/receipt.mjs";

const OURS = /^(talk|bridges|replies|receipt|find|none|hits|slip|lang\d+|counted-now)$/; // names that the page needs for itself
const KINDS = {
  id: [(x) => typeof x === "string" && /^[\w-]+$/.test(x) && !OURS.test(x), "a short name of letters, digits, - and _, such as q001 or b1"],
  text: [(x) => typeof x === "string" && seen(x) !== "", "a text that is not empty"],
  day: [(x) => typeof x === "string" && /^\d{4}-\d\d-\d\d$/.test(x) && !Number.isNaN(+new Date(x)) && new Date(x).toISOString().startsWith(x), "a day such as 2027-03-20"],
  string: [(x) => typeof x === "string", "a text"],
  number: [(x) => Number.isInteger(x) && x >= 0, "a whole number"],
  flag: [(x) => typeof x === "boolean", "true or false"],
  language: [(x) => { try { return typeof x === "string" && Intl.getCanonicalLocales(x).length === 1; } catch { return false; } }, 'a language such as "en-GB"'],
};
const maybe = (shape) => ({ maybe: shape }), count = { yes: "number", all: "number" };

export const SHAPES = {
  questions: { questions: [{ qid: "id", text: "text", lang: "language", code: "string?", name: "string?", upvotes: "number?", status: "string?" }] },
  clusters: { clusters: [{ id: "id", representative_qid: "id", member_qids: ["id"] }], notable_singletons: maybe([{ qid: "id" }]) },
  arc: { beats: [{ beat_id: "id", order: "number", cluster_id: "id?", lead: "id?", title: "text", phase: "string?", member_qids: ["id"], voices_to_name: maybe(["id"]) }],
    bridges: maybe([{ tension: "text", resolved_in: "id", a: maybe(["id"]), b: maybe(["id"]), vote: maybe({ asked: "text", on: "day", a: count, b: count }) }]) },
  takes: { takes: [{ beat_id: "id", take: "string?", citations: maybe([{ label: "text", url: "text", quote: "string?" }]) }] },
  loopbacks: { loopbacks: [{ qid: "id", reply: "string?" }] },
  meta: { title: "text", languages: maybe(["language"]), names: "flag?", contact: "string?", date: "day?", avoid: maybe(["text"]), changes: maybe([{ date: "day", what: "text" }]) },
};

export function misfits(x, shape, at) {
  if (shape.maybe) return x === undefined || x === null ? [] : misfits(x, shape.maybe, at);
  if (typeof shape === "string") {
    const [fits, what] = KINDS[shape.replace("?", "")];
    if (x === undefined || x === null) return shape.endsWith("?") ? [] : [`${at} is missing`];
    return fits(x) ? [] : [`${at} should be ${what}`];
  }
  if (Array.isArray(shape)) return Array.isArray(x) ? x.flatMap((one, i) => misfits(one, shape[0], `${at}[${i}]`)) : [`${at} ${x === undefined ? "is missing" : "should be a list"}`];
  if (typeof x !== "object" || x === null || Array.isArray(x)) return [`${at} ${x === undefined ? "is missing" : "should be { … }"}`];
  return Object.entries(shape).flatMap(([key, inner]) => misfits(x[key], inner, at ? `${at}.${key}` : key));
}
