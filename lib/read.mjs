// Reads the export of a question tool (.xlsx, .csv or .tsv) into questions.json.
import { readFileSync } from "node:fs";
import { inflateRawSync } from "node:zlib";

// ---------------------------------------------------------------------------
// Tables
// ---------------------------------------------------------------------------

/** The files inside a .zip, by name. */
function unzip(buffer) {
  const end = buffer.lastIndexOf(Buffer.from([0x50, 0x4b, 5, 6]));
  if (end < 0) throw new Error("this is not an .xlsx file");
  const files = new Map();
  for (let at = buffer.readUInt32LE(end + 16), left = buffer.readUInt16LE(end + 10); left > 0; left--) {
    const [method, size, name, extra, comment, start] = [buffer.readUInt16LE(at + 10), buffer.readUInt32LE(at + 20), buffer.readUInt16LE(at + 28), buffer.readUInt16LE(at + 30), buffer.readUInt16LE(at + 32), buffer.readUInt32LE(at + 42)];
    const body = start + 30 + buffer.readUInt16LE(start + 26) + buffer.readUInt16LE(start + 28), raw = buffer.subarray(body, body + size);
    files.set(buffer.toString("utf8", at + 46, at + 46 + name), () => (method ? inflateRawSync(raw) : raw).toString("utf8"));
    at += 46 + name + extra + comment;
  }
  return files;
}

const plain = (xml) => xml.replace(/&#x([\da-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
// Excel keeps how a Japanese word is read aloud in <rPh>. That is not part of the text.
const words = (xml) => [...xml.replace(/<(?:\w+:)?rPh\b[\s\S]*?<\/(?:\w+:)?rPh>/g, "").matchAll(/<(?:\w+:)?t(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?t>/g)].map((m) => plain(m[1])).join("");

function sheet(buffer) {
  const files = unzip(buffer), shared = files.has("xl/sharedStrings.xml") ? [...files.get("xl/sharedStrings.xml")().matchAll(/<(?:\w+:)?si>([\s\S]*?)<\/(?:\w+:)?si>/g)].map((m) => words(m[1])) : [];
  const first = [...files.keys()].filter((n) => /^xl\/worksheets\/sheet\d+\.xml$/.test(n)).sort((a, b) => a.match(/\d+/)[0] - b.match(/\d+/)[0])[0];
  return [...files.get(first)().matchAll(/<(?:\w+:)?row\b[^>]*>([\s\S]*?)<\/(?:\w+:)?row>/g)].map((row) => {
    const cells = [];
    for (const [, about, inside = ""] of row[1].matchAll(/<(?:\w+:)?c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:\w+:)?c>)/g)) {
      const column = [...(about.match(/\br="([A-Z]+)/)?.[1] ?? "")].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1, value = inside.match(/<(?:\w+:)?v>([\s\S]*?)<\/(?:\w+:)?v>/)?.[1];
      cells[column < 0 ? cells.length : column] = /\bt="s"/.test(about) ? shared[+value] ?? "" : /<(?:\w+:)?is>/.test(inside) ? words(inside) : plain(value ?? "");
    }
    return Array.from(cells, (c) => c ?? "");
  });
}

function separated(text) {
  const head = text.slice(0, text.search(/\r?\n|$/)), mark = ["\t", ";", ","].sort((a, b) => head.split(b).length - head.split(a).length)[0];
  const rows = [[""]]; let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i], row = rows.at(-1);
    if (quoted) { if (c !== '"') row[row.length - 1] += c; else if (text[i + 1] === '"') { row[row.length - 1] += '"'; i++; } else quoted = false; }
    else if (c === '"' && !row.at(-1)) quoted = true;
    else if (c === mark) row.push("");
    else if (c === "\n") rows.push([""]);
    else if (c !== "\r") row[row.length - 1] += c;
  }
  return rows;
}

export function table(path) {
  const buffer = readFileSync(path);
  const rows = /\.xlsx$/i.test(path) ? sheet(buffer) : separated(buffer.toString("utf8").replace(/^\ufeff/, ""));
  return rows.filter((r) => r.some((c) => c.trim()));
}

// ---------------------------------------------------------------------------
// Columns
// ---------------------------------------------------------------------------

// As Slido, Vevox, Polis, Google Forms and Microsoft Forms write them, without spaces and marks.
const COLUMNS = {
  text: ["questiontext", "question", "questions", "messagetext", "commentbody", "提問", "質問"],
  name: ["participantname", "name", "firstname"], family: ["lastname"], person: ["participantid", "authorid", "author", "email", "emailaddress"],
  votes: ["upvotes", "messageupvotes", "agrees", "votes", "likes"], status: ["status", "messagestate", "moderated"],
  day: ["submissiondate", "submissionatutc", "messagetime", "datetime", "timestamp", "completiontime"], time: ["submissiontime"], lang: ["lang", "language"],
};
const bare = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

function columns(head, asked) {
  const names = head.map(bare), at = Object.fromEntries(Object.entries(COLUMNS).map(([field, known]) => [field, known.map((k) => names.indexOf(k)).find((i) => i >= 0) ?? -1]));
  if (asked !== undefined) { at.text = names.indexOf(bare(asked)); if (at.text < 0) throw new Error(`there is no column "${asked}". The columns are: ${head.join(" | ")}`); }
  if (at.text < 0 && head.length === 1) at.text = 0;
  if (at.text < 0) throw new Error(`which column holds the questions? Say it with --question "NAME". The columns are: ${head.join(" | ")}`);
  return at;
}

// What everybody could see in the tool is live. What is neither that nor taken back is held: a word that nobody knows publishes nothing.
const state = (s) => (/^\s*(withdr|removed|deleted|retracted)/i.test(s) ? "Withdrawn" : /^\s*(|live|answered|archived|published|reviewed|approved|highlighted|0|1)\s*$/i.test(s) ? "Live" : "Held");
export const isWithdrawn = (q) => state(q.status ?? "") === "Withdrawn";
export const isLive = (q) => state(q.status ?? "") === "Live";

// ---------------------------------------------------------------------------
// Languages
// ---------------------------------------------------------------------------

const SCRIPTS = [["ja", /[\u3040-\u30ff]/], ["ko", /[\uac00-\ud7af]/], ["km", /[\u1780-\u17ff]/], ["th", /[\u0e00-\u0e7f]/], ["hi", /[\u0900-\u097f]/], ["he", /[\u0590-\u05ff]/], ["ar", /[\u0600-\u06ff]/], ["uk", /[іїєґ]/i], ["ru", /[\u0400-\u04ff]/], ["el", /[\u0370-\u03ff]/], ["zh", /[\u3400-\u9fff]/], ["es", /[¿¡ñ]/i], ["pt", /[ãõ]/i], ["de", /ß/]];
const COMMON = {
  en: "the is are how what why will can we our do does of and to in for with you should when who where there", fr: "le la les des est que qui pour dans une nous vous pourquoi comment quand avec sont du et", es: "el la los las que por para una como cómo qué cuándo con del en es son nos y se si quién",
  de: "der die das und ist nicht wie was warum wir sie für mit ein eine werden kann wann auf", pt: "o os as que para uma como não com por do da são é quando nós você e se", it: "il gli che per una come non con del della è sono perché quando noi e di",
  nl: "de het een en is niet hoe wat waarom wij voor met van zijn kan wanneer op", id: "yang dalam bagaimana dengan apa menggunakan kita manusia agar tidak adalah untuk dan di", vi: "là của và có không cho như thế nào chúng ta khi những một được",
};
/** A guess from the script and the commonest words. A column "Language" in the export wins. */
export function language(text) {
  const script = SCRIPTS.find(([, letters]) => letters.test(text)); if (script) return script[0];
  const found = text.toLowerCase().match(/\p{L}+/gu) ?? [], score = Object.entries(COMMON).map(([lang, list]) => { const set = new Set(list.split(" ")); return [lang, found.filter((w) => set.has(w)).length]; });
  return score.sort((a, b) => b[1] - a[1])[0][1] ? score[0][0] : "en";
}

// ---------------------------------------------------------------------------
// Questions
// ---------------------------------------------------------------------------

const tokens = (s) => new Set((s.toLowerCase().match(/[a-z0-9]{3,}/g) ?? []).filter((w) => !COMMON.en.split(" ").includes(w)));

/** Marks questions that say almost the same. Nothing is dropped. */
function nearlySame(questions) {
  const groups = [];
  for (const q of questions) {
    const mine = tokens(q.text), group = mine.size >= 5 && groups.find((g) => { const both = [...mine].filter((w) => g.words.has(w)).length; return both >= 5 && both / new Set([...mine, ...g.words]).size >= 0.8; });
    if (group) { group.of.push(q); mine.forEach((w) => group.words.add(w)); } else groups.push({ words: mine, of: [q] });
  }
  const several = groups.filter((g) => g.of.length > 1);
  questions.forEach((q) => { q.dup_group = ""; }); several.forEach((g, i) => g.of.forEach((q) => { q.dup_group = `dup${String(i + 1).padStart(2, "0")}`; }));
  return several.length;
}

/**
 * The questions of an export. `before` are those of an earlier export: a question keeps its number for good,
 * a new one gets the next, and one that is gone from the export counts as withdrawn.
 */
export function questions(path, { question, before = [] } = {}) {
  const [head, ...rows] = table(path), at = columns(head, question), cell = (r, field) => (at[field] < 0 ? "" : (r[at[field]] ?? "").trim());
  const fresh = rows.map((r) => ({ text: cell(r, "text"), name: [cell(r, "name"), cell(r, "family")].filter(Boolean).join(" "), participant_id: cell(r, "person"), upvotes: Math.round(+cell(r, "votes")) || 0, status: state(cell(r, "status")), submitted_at: [cell(r, "day"), cell(r, "time")].filter(Boolean).join(" "), lang: cell(r, "lang") }))
    .filter((q) => q.text && !/^host announcement/i.test(q.name));
  const waiting = [...before], all = [], same = (a, b) => a.text === b.text && a.participant_id === b.participant_id;
  for (const q of fresh) { const i = waiting.findIndex((b) => same(q, b)); if (i >= 0) q.was = waiting.splice(i, 1)[0]; }
  let next = Math.max(0, ...before.map((q) => +q.qid.slice(1)));
  for (const { was, ...q } of fresh) {
    const lang = was?.lang ?? (q.lang || language(q.text)), n = was ? "" : String(++next).padStart(3, "0");
    all.push({ qid: was?.qid ?? `q${n}`, code: was?.code ?? `${lang.slice(0, 2).toUpperCase()}-${n}`, ...q, lang });
  }
  all.push(...waiting.map((q) => ({ ...q, status: "Withdrawn" })));
  all.sort((a, b) => a.qid.localeCompare(b.qid, "en", { numeric: true }));
  return { questions: all, alike: nearlySame(all), used: Object.fromEntries(Object.entries(at).filter(([, i]) => i >= 0).map(([field, i]) => [field, head[i]])), unused: head.filter((name, i) => name && !Object.values(at).includes(i)), gone: waiting.filter(isLive).length };
}
