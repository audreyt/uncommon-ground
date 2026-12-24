// Brings the files of one event together into what may be shown, and says what is still open.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { reckon, role, seen, standing } from "../core/receipt.mjs";
import { isLive, isWithdrawn } from "./read.mjs";
import { misfits, SHAPES } from "./shape.mjs";

const FILES = Object.keys(SHAPES);
export function load(dir) {
  const files = Object.fromEntries(FILES.map((name) => {
    const file = join(dir, `${name}.json`);
    try { return [name, existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null]; } catch (e) { throw new Error(`${file} cannot be read: ${e.message}`); }
  }));
  const wrong = FILES.filter((name) => files[name] !== null).flatMap((name) => misfits(files[name], SHAPES[name], "").map((w) => `  - ${name}.json: ${w}`));
  if (wrong.length) throw new Error(`Something in ${dir} does not have the shape that the README describes:\n${wrong.slice(0, 20).join("\n")}${wrong.length > 20 ? `\n  and ${wrong.length - 20} more` : ""}`);
  return files;
}

const main = (tag) => tag.toLowerCase().split("-")[0];
const web = (url) => (/^https?:\/\/[^\s/?#]+\.[^\s/?#]+/.test(url ?? "") && URL.canParse(url) ? url : "");
/** The link under which somebody can ask for a change. */
export const reach = (contact, about = "") => web(contact) || (/^[^\s@<>]+@[^\s@<>]+$/.test(contact ?? "") ? `mailto:${contact}${about && `?subject=${encodeURIComponent(about)}`}` : "");

/** The pages speak the first language in the plain fields and the others in fields with an ending: title, title_zh. */
function languages({ meta, arc }) {
  const tags = meta?.languages?.length ? meta.languages : (JSON.stringify(arc ?? {}).includes('"title_zh"') ? ["en-GB", "zh-TW"] : ["en-GB"]);
  return tags.map((tag, i) => ({ tag, end: i ? `_${main(tag)}` : "" }));
}

/** Only what is named here reaches the page. Names, mail addresses, moods and notes to the team do not. */
export function edition(files) {
  const { questions: pool, clusters, arc, takes, loopbacks, meta: m } = files, meta = m ?? {}, langs = languages(files);
  const all = pool?.questions ?? [], live = all.filter(isLive), beats = [...(arc?.beats ?? [])].sort((a, b) => a.order - b.order), replies = loopbacks?.loopbacks ?? [];
  const say = (of, field) => langs.map(({ end }) => (typeof of?.[field + end] === "string" && seen(of[field + end]) ? of[field + end].trim() : ""));
  const leads = beats.map((b) => b.lead ?? clusters?.clusters?.find((c) => c.id === b.cluster_id)?.representative_qid).filter(Boolean);
  const alone = [...(clusters?.notable_singletons ?? []).map((s) => s.qid ?? s), ...beats.filter((b) => b.member_qids.length === 1).flatMap((b) => b.member_qids)];
  const bridges = (arc?.bridges ?? []).map((b) => {
    const take = takes?.takes?.find((t) => t.beat_id === b.resolved_in), says = b.says ? say(b, "says") : say(take, "take"), vote = b.vote ?? {};
    const sides = { a: b.a ?? [], b: b.b ?? [] };
    return { title: say(b, "tension"), note: say(b, "note"), ...sides, beat: b.resolved_in, says, vote, voted: vote.asked && says.join("\n") === say(vote, "asked").join("\n"), standing: standing({ ...sides, says: says.join("\n"), put: vote.asked && say(vote, "asked").join("\n"), one: vote.a, other: vote.b }) };
  });
  const shores = bridges.filter((b) => b.standing !== "OneShore").flatMap((b) => [...b.a, ...b.b]);
  const numbers = { asked: live.length, beats: beats.length, languages: new Set(live.map((q) => q.lang)).size };
  const filled = (of, field) => say(of, field).map((s) => s.replace(/\{(asked|beats|languages)\}/g, (_, k) => numbers[k]));
  return {
    langs, meta, leads,
    text: Object.fromEntries(["title", "event", "standfirst", "close_line", "made"].map((f) => [f, filled(meta, f)])),
    changes: (meta.changes ?? []).map((c) => ({ date: c.date, what: say(c, "what") })),
    beats: beats.map((b, i) => {
      const take = takes?.takes?.find((t) => t.beat_id === b.beat_id);
      return { id: b.beat_id, n: i + 1, phase: b.phase, phaseName: [b.phase, ...langs.slice(1).map(({ end }) => meta.phases?.[b.phase]?.[`label${end}`] ?? b.phase)], title: say(b, "title"), ache: say(b, "ache"), turn: say(b, "the_turn"), next: say(b, "bridge_to_next"),
        take: say(take, "take"), sources: (take?.citations ?? []).filter((c) => web(c.url) && c.label).map((c) => ({ ...c, found: c.quote && c.found?.quote === c.quote ? c.found.on : "" })), members: b.member_qids ?? [], voices: b.voices_to_name ?? [] };
    }),
    bridges,
    asked: live.map((q) => {
      const reply = replies.find((r) => r.qid === q.qid) ?? {}, beat = beats.find((b) => b.member_qids.includes(q.qid)), known = langs.map((l) => `reply${l.end}`);
      return { id: q.qid, code: q.code || q.qid, name: meta.names === true && !/^(anonymous|匿名)?$/i.test(q.name ?? "") ? q.name : "", lang: q.lang, text: q.text, votes: q.upvotes ?? 0, beat: beat?.beat_id, together: beat?.member_qids.length ?? 0,
        role: role(q.qid, { leads, shores, alone }), gloss: say(reply, "gloss").map((g, i) => (main(langs[i].tag) === q.lang ? "" : g)), reply: say(reply, "reply"),
        other: Object.keys(reply).filter((k) => k.startsWith("reply_") && !known.includes(k) && typeof reply[k] === "string" && reply[k].trim()).map((k) => ({ lang: k.slice(6).replace(/_(\w+)$/, (_, r) => `-${r.toUpperCase()}`), text: reply[k].trim() })).sort((a, b) => (main(b.lang) === q.lang) - (main(a.lang) === q.lang)) };
    }),
    pool: { total: all.length, withdrawn: all.filter(isWithdrawn).length, held: all.filter((q) => !isLive(q) && !isWithdrawn(q)).length },
    count: reckon({ asked: live.map((q) => q.qid), placed: beats.flatMap((b) => b.member_qids), replies: replies.filter((r) => live.some((q) => q.qid === r.qid) || !all.some((q) => q.qid === r.qid)).map((r) => ({ to: r.qid, words: r.reply ?? "" })) }),
  };
}

// ---------------------------------------------------------------------------
// What is still open
// ---------------------------------------------------------------------------

const some = (xs, n = 8) => xs.slice(0, n).join(", ") + (xs.length > n ? ` and ${xs.length - n} more` : "");
const pieces = (s) => new Set(/[\u3040-\u9fff]/.test(s) ? [...s.replace(/[^\u3040-\u9fff]/g, "")].map((c, i, a) => c + (a[i + 1] ?? "")) : s.toLowerCase().match(/\p{L}{4,}/gu) ?? []);

/** `open` keeps the page a draft. `look` is for a person to judge. `html` is the page, if it is there already. */
export function findings(files, e, html = "") {
  const open = [], look = [], add = (to, who, what) => { if (who.length) to.push(`${what}: ${some(who)}`); }, all = files.questions?.questions ?? [];
  add(open, FILES.filter((f) => !files[f]).map((f) => `${f}.json`), "Not there yet");

  const { count } = e;
  add(open, count.left, "No reply"); add(open, count.unplaced, "No place in the talk"); add(open, count.strangers, "In the talk, but not on the list or taken back");
  add(open, count.astray, "A reply to somebody who is not on the list"); add(open, count.sameName, "Two questions with the same id"); add(open, count.twicePlaced, "In more than one beat"); add(open, count.twiceReplied, "More than one reply");

  add(open, e.beats.map((b) => b.id).filter((id) => all.some((q) => q.qid === id)), "The name of a question and of a beat");

  const replies = files.loopbacks?.loopbacks ?? [], by = new Map(e.asked.map((q) => [q.id, q])), told = replies.filter((r) => by.has(r.qid));
  add(open, told.filter((r) => r.role && r.role !== by.get(r.qid).role).map((r) => `${r.qid} says ${r.role}, the talk says ${by.get(r.qid).role}`), "The reply names another role");
  add(open, told.filter((r) => r.beat_id && r.beat_id !== by.get(r.qid).beat).map((r) => r.qid), "The reply names another beat");
  const alike = Map.groupBy(told.filter((r) => r.reply), (r) => { const { name, code } = all.find((q) => q.qid === r.qid); return [name, code].filter(Boolean).reduce((s, w) => s.replaceAll(w, ""), r.reply).replace(/[“"「][^”"」]*[”"」]/g, "").replace(/\s+/g, " ").trim().toLowerCase().slice(0, 160); });
  add(open, [...alike.values()].filter((g) => g.length > 1).map((g) => g.map((r) => r.qid).join(" = ")), "The same reply under different names");
  if (!e.meta.names) add(open, told.filter((r) => { const { name } = all.find((q) => q.qid === r.qid); return name?.length > 1 && !/^(anonymous|匿名)$/i.test(name) && Object.entries(r).some(([k, v]) => /^(reply|gloss)/.test(k) && String(v).includes(name)); }).map((r) => r.qid), 'The reply shows a name, and meta.json does not say "names": true');
  if (e.meta.names) {
    const calls = (text, name) => new RegExp(`(^|[^\\p{L}])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^\\p{L}]|$)`, "u").test(text ?? ""), other = (r) => { const own = by.get(r.qid).name; return !(own && calls(r.reply, own)) && e.asked.find((q) => q.name.length > 1 && q.name !== own && calls(r.reply, q.name)); };
    const strange = told.map((r) => [r.qid, by.get(r.qid).name, other(r)?.name]).filter(([, , name]) => name), line = ([id, , name]) => `${id} speaks of ${name}`;
    add(open, strange.filter(([, own]) => own).map(line), "The reply calls somebody else by name"); add(look, strange.filter(([, own]) => !own).map(line), "The reply names another asker");
  }
  add(look, told.filter((r) => { const q = by.get(r.qid), theirs = pieces(q.lang === main(e.langs[0].tag) ? q.text : r.gloss ?? ""); return r.reply && theirs.size && ![...pieces(r.reply)].some((w) => theirs.has(w)); }).map((r) => r.qid), "The reply takes up no word of the question");

  const ids = new Set(e.beats.map((b) => b.id));
  add(open, e.beats.filter((b) => !b.take[0]).map((b) => b.id), "A beat without an answer");
  add(look, e.beats.filter((b) => b.take[0] && !b.sources.length).map((b) => b.id), "An answer without a source, and the page says so");
  add(look, e.beats.filter((b) => b.sources.some((s) => !s.found)).map((b) => b.id), "A source in which nobody has looked up the words yet (ug.mjs sources)");
  add(look, e.beats.flatMap((b) => { const c = files.clusters?.clusters.find((x) => x.id === files.arc.beats.find((x) => x.beat_id === b.id).cluster_id); return c ? [...c.member_qids.filter((id) => by.has(id) && !b.members.includes(id)), ...b.members.filter((id) => !c.member_qids.includes(id))].map((id) => `${id} (${c.id}, ${b.id})`) : []; }), "A beat and its cluster do not hold the same questions");
  add(open, e.leads.filter((id) => !by.has(id)), "A beat was built on a question that is not on the page");
  add(open, e.beats.flatMap((b) => b.voices.filter((id) => !b.members.includes(id) || !by.has(id)).map((id) => `${id} in ${b.id}`)), "Quoted in a beat to which it does not belong");
  add(open, e.bridges.filter((b) => b.standing === "OneShore" || [...b.a, ...b.b].some((id) => !by.has(id))).map((b) => `“${b.title[0]}”`), "A bridge needs questions of different people on both sides (a and b)");
  const person = (id) => all.find((q) => q.qid === id)?.participant_id;
  add(open, e.bridges.filter((b) => b.a.some((x) => person(x) && b.b.some((y) => person(y) === person(x)))).map((b) => `“${b.title[0]}”`), "The same person asked on both sides");
  add(open, e.bridges.filter((b) => [b.vote.a, b.vote.b].some((v) => v && v.yes > v.all)).map((b) => `“${b.title[0]}”`), "More people agree than have answered");
  add(open, e.bridges.filter((b) => !ids.has(b.beat)).map((b) => `“${b.title[0]}”`), "A bridge that leads to no beat");
  add(look, e.bridges.filter((b) => b.vote.asked && !b.voted).map((b) => `“${b.title[0]}”`), "The vote does not count, because the sentence on the page is not the one that people were asked about in every language of the page (asked, asked_zh)");

  e.langs.forEach(({ tag }, i) => {
    const texts = [["meta", e.text.title], ["meta", e.text.event], ["meta", e.text.standfirst], ["meta", e.text.close_line], ["meta", e.text.made], ...e.changes.map((c) => ["changes", c.what]), ...e.beats.flatMap((b) => [b.title, b.ache, b.turn, b.next, b.take].map((t) => [b.id, t])), ...e.bridges.flatMap((b) => [b.title, b.note, b.says].map((t) => ["bridges", t])), ...e.asked.map((q) => [q.id, q.reply])];
    if (i) add(open, [...new Set(texts.filter(([, t]) => t[0] && !t[i]).map(([where]) => where))], `Not translated into ${tag}`);
    add(open, e.asked.filter((q) => q.lang !== main(tag) && !q.gloss[i]).map((q) => q.id), `What was asked is not given in ${tag}`);
  });

  if (!reach(e.meta.contact)) open.push('Nobody can ask for a change: "contact" in meta.json should be a mail address or a link');
  const flat = (s) => s.replace(/\s+/g, " ").toLowerCase(), shown = flat(html.replace(/<(style|script)\b[\s\S]*?<\/\1>|<[^>]+>/g, " ")), gone = all.filter((q) => !isLive(q)), again = (q) => e.asked.some((x) => flat(x.text).includes(flat(q.text)));
  add(open, gone.filter((q) => html && ((q.text.length >= 8 && !again(q) && shown.includes(flat(escape(q.text)))) || new RegExp(`\\b(${q.qid}|${q.code})\\b`).test(html))).map((q) => q.qid), "Taken back or held, and still on the page");
  const firsts = [...Object.entries(e.text), ...e.beats.flatMap((b) => [b.title, b.ache, b.turn, b.next, b.take].map((t) => [b.id, t])), ...e.bridges.flatMap((b) => [b.title, b.note, b.says].map((t) => ["bridges", t])), ...e.asked.map((q) => [q.id, q.reply])];
  for (const word of e.meta.avoid ?? []) add(open, [...new Set(firsts.filter(([, t]) => t[0].includes(word)).map(([where]) => where))], `“${word}”, which "avoid" in meta.json rules out`);
  return { open, look };
}

export const escape = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
