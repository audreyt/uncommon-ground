#!/usr/bin/env node
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { edition, findings, load } from "./lib/check.mjs";
import { page } from "./lib/page.mjs";
import { isLive, isWithdrawn, questions } from "./lib/read.mjs";
import { lookUp } from "./lib/sources.mjs";

const HELP = `Uncommon Ground: from the questions of an audience to one talk, a reply for everybody and a receipt.

  node ug.mjs read EXPORT DIR [--question "COLUMN"]   an export (.xlsx, .csv, .tsv) becomes DIR/questions.json
  node ug.mjs roles DIR                               what each question did, to be known before the replies are written
  node ug.mjs gather DIR                              DIR/loopback/*.md and translations become loopbacks.json
  node ug.mjs sources DIR                             looks up every quotation in its source (this one uses the network)
  node ug.mjs check DIR                               prints the receipt and fails while anything is open
  node ug.mjs build DIR                               writes DIR/uncommon-ground.html, marked as a draft while anything is open

Try it: node ug.mjs build example`;

const json = (file, value) => writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
const see = (dir) => { const files = load(dir), e = edition(files), html = page(e, findings(files, e)), found = findings(files, e, html); return { files, e, found, html: page(e, found) }; };

function receipt({ e, found: { open, look } }) {
  const { count, pool, asked, beats, bridges } = e, line = (what, n) => `${`${what} `.padEnd(34, ".")} ${n}`;
  console.log([line("Questions asked", pool.total), pool.withdrawn && line("Taken back by the asker", pool.withdrawn), pool.held && line("Held back", pool.held), line("On the page", asked.length), line("With a place in the talk", asked.length - count.unplaced.length), line("With a reply", asked.length - count.left.length),
    line("Answers with a source", `${beats.filter((b) => b.sources.length).length} of ${beats.length}`), bridges.length && line("Bridges both sides agree on", `${bridges.filter((b) => b.standing === "Uncommon").length} of ${bridges.length}`), line("LEFT BEHIND", count.left.length)].filter(Boolean).join("\n"));
  if (open.length) console.log(`\nStill open:\n${open.map((o) => `  - ${o}`).join("\n")}`);
  if (look.length) console.log(`\nLook at these yourself:\n${look.map((o) => `  - ${o}`).join("\n")}`);
}

const commands = {
  read([source, dir], { question }) {
    const file = join(dir, "questions.json"), before = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")).questions : undefined, r = questions(source, { question, before });
    mkdirSync(dir, { recursive: true }); json(file, { meta: { source: basename(source) }, questions: r.questions });
    const live = r.questions.filter(isLive), langs = [...Map.groupBy(live, (q) => q.lang)].map(([lang, qs]) => `${lang} ${qs.length}`).join(", ");
    console.log(`${r.questions.length} ${r.questions.length === 1 ? "question" : "questions"} in ${file}: ${live.length} to answer (${langs}), ${r.questions.filter(isWithdrawn).length} taken back${r.gone ? `, of which ${r.gone} are gone from this export` : ""}, ${r.questions.filter((q) => !isLive(q) && !isWithdrawn(q)).length} held back by the host.`);
    console.log(`Columns: ${Object.entries(r.used).map(([k, v]) => `${k} = "${v}"`).join(", ")}.${r.unused.length ? ` Not used: ${r.unused.join(", ")}.` : ""}${r.alike ? ` ${r.alike} groups say almost the same; they share a dup_group.` : ""}`);
  },
  roles([dir]) {
    const { e } = see(dir); console.log("qid\tbeat\trole");
    for (const q of e.asked) console.log([q.id, q.beat ?? "no beat", q.role, q.role === "Chorus" ? `one of ${q.together}` : ""].join("\t").trimEnd());
  },
  gather([dir]) {
    const at = (name) => join(dir, name), open = (name) => JSON.parse(readFileSync(at(name), "utf8")), from = readdirSync(at("loopback")).sort();
    const kept = new Map((existsSync(at("loopbacks.json")) ? open("loopbacks.json").loopbacks : []).map((r) => [r.qid, r]));
    for (const name of from.filter((n) => n.endsWith(".md") && !n.startsWith("_"))) {
      const [, head, body] = readFileSync(at(join("loopback", name)), "utf8").match(/^---\s*\n([\s\S]*?)\n---\s*\n?([\s\S]*)$/) ?? []; if (!head) throw new Error(`${name} does not begin with --- qid: … ---`);
      const about = Object.fromEntries([...head.matchAll(/^(\w+):[ \t]*(.*)$/gm)].map((m) => [m[1], m[2].trim()])); if (!about.qid) throw new Error(`${name} names no qid`);
      kept.set(about.qid, { ...kept.get(about.qid), ...about, reply: body.trim() });
    }
    const arc = open("arc.json"), takes = open("takes.json");
    for (const name of from.filter((n) => /^_[a-z]+-.*\.json$/.test(n))) {
      const { beat_id, beat = {}, members = {}, bridges = {} } = open(join("loopback", name));
      for (const [field, value] of Object.entries(beat)) Object.assign((field.startsWith("take_") ? takes.takes : arc.beats).find((b) => b.beat_id === beat_id), { [field]: value });
      for (const [qid, fields] of Object.entries(members)) if (kept.has(qid)) Object.assign(kept.get(qid), fields);
      for (const [tension, fields] of Object.entries(bridges)) Object.assign(arc.bridges.find((b) => b.tension === tension), fields);
    }
    json(at("loopbacks.json"), { loopbacks: [...kept.values()].sort((a, b) => a.qid.localeCompare(b.qid, "en", { numeric: true })) }); json(at("arc.json"), arc); json(at("takes.json"), takes);
    console.log(`${kept.size} replies in ${at("loopbacks.json")}`);
  },
  async sources([dir]) {
    const file = join(dir, "takes.json"), takes = JSON.parse(readFileSync(file, "utf8")), report = await lookUp(takes, { today: new Date().toLocaleDateString("sv") });
    json(file, takes); report.forEach(({ ok, line }) => console.log(`${ok ? "found  " : "OPEN   "}${line}`)); process.exitCode = report.every((r) => r.ok) ? 0 : 1;
  },
  check([dir]) { const seen = see(dir); receipt(seen); console.log(seen.found.open.length ? "\nNot ready to publish." : `\nNothing is open.${seen.found.look.length ? " Look at the notes above before you publish." : ""}`); process.exitCode = seen.found.open.length ? 1 : 0; },
  build([dir]) { const seen = see(dir), file = join(dir, "uncommon-ground.html"); writeFileSync(file, seen.html); receipt(seen); console.log(`\n${seen.found.open.length ? "Draft" : "Page"}: ${file}`); },
};

const [command, ...rest] = process.argv.slice(2), at = rest.indexOf("--question"), options = at < 0 ? {} : { question: rest.splice(at, 2)[1] };
if (!commands[command] || rest.length !== (command === "read" ? 2 : 1)) { console.log(HELP); process.exit(command ? 2 : 0); }
try { await commands[command](rest, options); } catch (e) { console.error(e.code === "ENOENT" ? `There is no ${e.path}` : e.message); process.exit(2); }
