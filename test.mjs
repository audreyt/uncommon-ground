// node --test
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { edition, findings, load } from "./lib/check.mjs";
import { page } from "./lib/page.mjs";
import { language, questions } from "./lib/read.mjs";
import { lookUp } from "./lib/sources.mjs";

const EXAMPLE = new URL("example", import.meta.url).pathname, tmp = mkdtempSync(join(tmpdir(), "uncommon-ground-")); after(() => rmSync(tmp, { recursive: true }));

/** The example after a change, with what is open and the page. */
function after_(change) {
  const files = structuredClone(load(EXAMPLE)); change?.({ ...files, q: (id) => files.questions.questions.find((q) => q.qid === id), reply: (id) => files.loopbacks.loopbacks.find((r) => r.qid === id), beat: (id) => files.arc.beats.find((b) => b.beat_id === id) });
  const e = edition(files), found = findings(files, e, page(e, findings(files, e)));
  return { e, open: found.open.join("\n"), look: found.look.join("\n"), html: page(e, found) };
}

test("the example is complete and says so", () => {
  const { e, open, html } = after_();
  assert.equal(open, ""); assert.deepEqual(e.count.left, []); assert.equal(e.asked.length, 12);
  assert.match(html, /This page has 12 questions, and 12 have a reply/); assert.match(html, /Nobody is left behind\./); assert.doesNotMatch(html, /class="draft"/);
  assert.doesNotMatch(after_(({ reply }) => { reply("q003").gloss = "In other words"; }).html, /In other words/, "nobody has their own language explained to them");
});

test("a missing or blank reply is counted and named, and the page is a draft", () => {
  for (const change of [({ loopbacks }) => { loopbacks.loopbacks = loopbacks.loopbacks.filter((r) => r.qid !== "q006"); }, ({ reply }) => { reply("q006").reply = " \n\u200b"; }]) {
    const { open, html } = after_(change);
    assert.match(open, /No reply: q006/); assert.match(html, /1 left behind: Rosa ES-006/); assert.doesNotMatch(html, /Nobody is left behind/); assert.match(html, /class="draft"/);
  }
});

test("a question that is taken back leaves every part of the page", () => {
  const { open, html, e } = after_(({ q, beat }) => { q("q006").status = "Withdrawn"; beat("b1").member_qids = beat("b1").member_qids.filter((x) => x !== "q006"); beat("b1").voices_to_name = ["q002"]; });
  assert.equal(open, ""); assert.equal(e.asked.length, 11); assert.doesNotMatch(html, /Rosa|ES-006|parada/);
  assert.match(after_(({ q }) => { q("q006").status = "Withdrawn"; }).open, /not on the list or taken back: q006/);
  assert.match(after_(({ reply }) => { reply("q005").reply += " Somebody asked: is it my  neighbour who complained about the buses last year?"; }).open, /still on the page: q013/);
  assert.equal(after_(({ q }) => { q("q013").text = q("q012").text; }).open, "", "taken back and asked again in the same words");
});

test("nobody has two places, two replies or somebody else's number", () => {
  assert.match(after_(({ beat }) => { beat("b4").member_qids.push("q001"); }).open, /In more than one beat: q001/);
  assert.match(after_(({ loopbacks, reply }) => { loopbacks.loopbacks.push({ ...reply("q001"), reply: "Dear somebody else, here is a second letter to the same question." }); }).open, /More than one reply: q001/);
  assert.match(after_(({ q }) => { q("q002").qid = "q001"; }).open, /Two questions with the same id: q001/);
  assert.match(after_(({ loopbacks }) => { loopbacks.loopbacks.push({ qid: "q099", reply: "To nobody." }); }).open, /not on the list: q099/);
});

test("the role follows from the talk", () => {
  assert.match(after_(({ reply }) => { reply("q006").role = "Crystalliser"; }).open, /q006 says Crystalliser, the talk says Chorus/);
  assert.equal(after_(({ clusters, reply }) => { clusters.clusters[0].representative_qid = "q006"; reply("q006").role = "Crystalliser"; reply("q002").role = "Bridge"; }).open, "");
});

test("it is uncommon ground only when both sides agree on this very sentence", () => {
  assert.match(after_(({ arc }) => { arc.bridges[0].vote.a = { yes: 900, all: 9 }; }).open, /More people agree than have answered/);
  const verdict = (change) => after_(({ arc }) => change(arc.bridges[0])).html.match(/<article class="bridge (\w+)">/)[1];
  assert.equal(verdict(() => {}), "Uncommon"); assert.equal(verdict((b) => { b.says += " For now."; }), "Offered"); assert.equal(verdict((b) => { b.says_zh = "取消夜間公車。"; }), "Offered"); assert.equal(verdict((b) => { b.vote.a = { yes: 900, all: 900 }; b.vote.b = { yes: 4, all: 4 }; }), "Offered"); assert.equal(verdict((b) => { b.vote.b = { yes: 2, all: 7 }; }), "Fell"); assert.equal(verdict((b) => { b.vote.a = { yes: 900, all: 9 }; }), "Fell");
  assert.match(after_(({ q }) => { q("q005").participant_id = q("q004").participant_id; }).open, /The same person asked on both sides/);
  const one = after_(({ arc, reply }) => { arc.bridges[1].b = []; reply("q007").role = "Chorus"; reply("q002").role = "Crystalliser"; });
  assert.match(one.open, /both sides/); assert.doesNotMatch(one.html, /fewer tired drivers<\/span>.*class="arch"/); assert.equal(one.html.match(/<article class="bridge /g).length, 1);
});

test("an answer without a source says so, and a changed quotation is no longer found", () => {
  assert.match(after_().html, /This line has no public source yet\./);
  const found = (quote) => after_(({ takes }) => { takes.takes[0].citations[0].found = { on: "2027-03-19", quote }; });
  assert.match(found("People who keep the town running at night must be able to get home.").html, /found there on 19 March 2027/); assert.doesNotMatch(found("Other words").html, /found there on/);
});

test("names stay out unless meta.json lets them in", () => {
  const { open, html } = after_(({ meta }) => { meta.names = false; });
  assert.match(open, /shows a name.*q001/); assert.doesNotMatch(html, /class="code">EN-001<\/span> · Ada/);
  assert.doesNotMatch(after_().html, /p100|2027-03-11/);
});

test("the words of a question stay as they were asked", () => {
  const odd = 'Why {asked}? $& </script><img src=x onerror=alert(1)> "really"';
  const { html, open } = after_(({ q }) => { q("q012").text = odd; });
  assert.equal(open, ""); assert.ok(html.includes("Why {asked}? $&amp; &lt;/script&gt;&lt;img src=x onerror=alert(1)&gt; &quot;really&quot;")); assert.doesNotMatch(html, /<img/);
});

test("the page asks the network for nothing", () => {
  const { html } = after_(); assert.doesNotMatch(html, /<(?:script|img|iframe|source)[^>]+src=|<link[^>]+href="http|@import|url\(/);
});

test("other things that keep it a draft", () => {
  assert.match(after_(({ meta }) => { delete meta.contact; }).open, /Nobody can ask for a change/);
  assert.match(after_(({ reply }) => { delete reply("q003").reply_zh; }).open, /Not translated into zh-TW: q003/);
  assert.match(after_(({ reply }) => { delete reply("q009").gloss; }).open, /not given in en-GB: q009/);
  assert.match(after_(({ reply }) => { reply("q001").reply = "Thank you for asking, Ada. What a good question."; reply("q003").reply = "Thank you for asking, Tom. What a good question."; }).open, /same reply under different names: q001 = q003/);
  assert.match(after_(({ reply }) => { const [a, t] = [reply("q001"), reply("q003")]; [a.reply, t.reply] = [t.reply, a.reply]; }).open, /calls somebody else by name: q001 speaks of Tom, q003 speaks of Ada/);
  assert.match(after_(({ takes }) => { takes.takes.pop(); }).open, /A beat without an answer: b4/);
  assert.match(after_(({ reply }) => { reply("q001").reply += " And so — on."; }).open, /“—”, which .* rules out: q001/);
  const files = Object.fromEntries(Object.keys(load(EXAMPLE)).map((k) => [k, null])), e = edition(files); assert.match(findings(files, e, page(e, findings(files, e))).open[0], /Not there yet: questions\.json/);
});

// ---------------------------------------------------------------------------

const put = (name, text) => { const file = join(tmp, name); writeFileSync(file, text); return file; };

/** The smallest .xlsx, stored without compression. */
function xlsx(rows) {
  const strings = [...new Set(rows.flat())], cell = (v, r, c) => `<c r="${String.fromCharCode(65 + c)}${r + 1}" t="s"><v>${strings.indexOf(v)}</v></c>`, esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const parts = { "xl/sharedStrings.xml": `<sst>${strings.map((s) => `<si><t xml:space="preserve">${esc(s)}</t><rPh sb="0" eb="1"><t>ヨミ</t></rPh></si>`).join("")}</sst>`, "xl/worksheets/sheet1.xml": `<worksheet><sheetData>${rows.map((row, r) => `<row r="${r + 1}">${row.map((v, c) => (v ? cell(v, r, c) : "")).join("")}</row>`).join("")}</sheetData></worksheet>` };
  const local = [], central = []; let at = 0;
  for (const [name, text] of Object.entries(parts)) {
    const n = Buffer.from(name), body = Buffer.from(text), head = Buffer.alloc(30), entry = Buffer.alloc(46);
    head.writeUInt32LE(0x04034b50); head.writeUInt32LE(body.length, 18); head.writeUInt32LE(body.length, 22); head.writeUInt16LE(n.length, 26);
    entry.writeUInt32LE(0x02014b50); entry.writeUInt32LE(body.length, 20); entry.writeUInt32LE(body.length, 24); entry.writeUInt16LE(n.length, 28); entry.writeUInt32LE(at, 42);
    local.push(head, n, body); central.push(entry, n); at += 30 + n.length + body.length;
  }
  const dir = Buffer.concat(central), end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50); end.writeUInt16LE(2, 8); end.writeUInt16LE(2, 10); end.writeUInt32LE(dir.length, 12); end.writeUInt32LE(at, 16);
  return Buffer.concat([...local, dir, end]);
}

test("exports of Slido, Vevox, Polis, Google Forms and a bare list are read", () => {
  const slido = [["Question text", "Participant name", "Upvotes", "Status"], ["Why & how?", "Ada", "3", "Live"], ["", "", "", ""], ["漢字は？", "", "1", "waiting for the mayor"]];
  for (const file of [put("a.xlsx", xlsx(slido)), put("a.csv", `\ufeff${slido.map((r) => r.join(",")).join("\r\n")}`), put("a.tsv", slido.map((r) => r.join("\t")).join("\n"))]) {
    assert.deepEqual(questions(file).questions.map((q) => [q.qid, q.code, q.text, q.name, q.upvotes, q.status]), [["q001", "EN-001", "Why & how?", "Ada", 3, "Live"], ["q002", "JA-002", "漢字は？", "", 1, "Held"]]);
  }
  const vevox = questions(put("v.csv", 'messageText,firstName,lastName,messageUpvotes,messageState\n"Welcome, all",Host announcement,,,Published\n"Is it ""safe"",\nreally?",Bo,Li,2,Published\n')).questions;
  assert.deepEqual(vevox.map((q) => [q.text, q.name]), [['Is it "safe",\nreally?', "Bo Li"]]);
  assert.deepEqual(questions(put("p.csv", "timestamp,comment-id,author-id,agrees,disagrees,moderated,comment-body\n1,0,7,4,1,1,Keep the park\n2,1,8,0,3,-1,rude\n")).questions.map((q) => [q.text, q.upvotes, q.status]), [["Keep the park", 4, "Live"], ["rude", 0, "Held"]]);
  const form = put("g.csv", "Timestamp,What would you ask?\n1/2/2027,When does it open?\n");
  assert.throws(() => questions(form), /which column holds the questions/); assert.equal(questions(form, { question: "what would you ask" }).questions[0].text, "When does it open?");
  assert.equal(questions(put("one.csv", "Response\nWill buses run?\n")).questions.length, 1);
});

test("a question keeps its number when the export is read again", () => {
  const first = questions(put("1.csv", "Question text,Participant ID\nOne?,a\nTwo?,b\nThree?,c\n")).questions, second = questions(put("2.csv", "Question text,Participant ID\nNew?,d\nThree?,c\nOne?,a\n"), { before: first });
  assert.deepEqual(second.questions.map((q) => [q.qid, q.text, q.status]), [["q001", "One?", "Live"], ["q002", "Two?", "Withdrawn"], ["q003", "Three?", "Live"], ["q004", "New?", "Live"]]); assert.equal(second.gone, 1);
});

test("a file that does not fit is told in plain words", () => {
  const dir = join(tmp, "shape"); cpSync(EXAMPLE, dir, { recursive: true }); const spoil = (name, change) => { const file = join(dir, name), was = readFileSync(file, "utf8"), x = JSON.parse(was); change(x); writeFileSync(file, JSON.stringify(x)); try { load(dir); return ""; } catch (e) { return e.message; } finally { writeFileSync(file, was); } };
  assert.match(spoil("arc.json", (x) => { delete x.beats[1].member_qids; }), /arc\.json: beats\[1\]\.member_qids is missing/);
  assert.match(spoil("questions.json", (x) => { x.questions[0].qid = '"><img src=x>'; }), /questions\[0\]\.qid should be a short name/);
  assert.match(spoil("questions.json", (x) => { x.questions[2].text = " "; }), /questions\[2\]\.text should be a text that is not empty/);
  assert.match(spoil("arc.json", (x) => { x.bridges[0].vote.a.yes = "7"; }), /vote\.a\.yes should be a whole number/);
  assert.match(spoil("meta.json", (x) => { x.changes[0].date = "2027-02-31"; }), /changes\[0\]\.date should be a day/); assert.match(spoil("arc.json", (x) => { x.beats[0].beat_id = "talk"; }), /beats\[0\]\.beat_id should be a short name/); assert.equal(spoil("meta.json", () => {}), "");
});

test("letters and translations are gathered, and what was there stays", () => {
  const dir = join(tmp, "gather"), json = (name) => JSON.parse(readFileSync(join(dir, name), "utf8")); cpSync(EXAMPLE, dir, { recursive: true }); mkdirSync(join(dir, "loopback"));
  writeFileSync(join(dir, "loopback/q006.md"), "---\nqid: q006\nbeat_id: b1\nrole: Chorus\ngloss: Is somebody there: yes or no?\n---\nYes, Rosa.\n\nEvery night.\n");
  writeFileSync(join(dir, "loopback/_zh-b1.json"), JSON.stringify({ beat_id: "b1", beat: { title_zh: "新的標題", take_zh: "新的回答" }, members: { q006: { reply_zh: "會的。" } } }));
  writeFileSync(join(dir, "loopback/_zh-bridges.json"), JSON.stringify({ bridges: { "Later buses, or quiet nights": { tension_zh: "晚一點，或安靜一點" } } }));
  execFileSync(process.execPath, [new URL("ug.mjs", import.meta.url).pathname, "gather", dir]);
  const rosa = json("loopbacks.json").loopbacks.find((r) => r.qid === "q006"); assert.equal(rosa.reply, "Yes, Rosa.\n\nEvery night."); assert.equal(rosa.gloss, "Is somebody there: yes or no?"); assert.equal(rosa.reply_zh, "會的。"); assert.match(rosa.reply_es, /^Sí, Rosa/);
  assert.equal(json("loopbacks.json").loopbacks.length, 12); assert.equal(json("arc.json").beats[0].title_zh, "新的標題"); assert.equal(json("takes.json").takes[0].take_zh, "新的回答"); assert.equal(json("arc.json").bridges[0].tension_zh, "晚一點，或安靜一點");
});

test("languages", () => {
  const known = { en: "What will it cost?", fr: "Pourquoi les bus ne passent pas la nuit ?", es: "¿Habrá alguien en la parada si tengo miedo de esperar sola?", de: "Warum ist der Bus nicht leise?", pt: "Quando é que os ônibus vão passar?", it: "Quando arriva il bus della notte?", nl: "Waarom rijdt de bus niet?", id: "Bagaimana dengan bus yang malam?", ja: "バスは？", zh: "公車呢？", ko: "버스는?", ru: "Когда автобус?", uk: "Коли їде автобус?", th: "รถเมล์", ar: "متى الحافلة" };
  assert.deepEqual(Object.fromEntries(Object.values(known).map((t) => [language(t), t])), known);
});

test("a quotation is found only if its words stand in the source", async () => {
  const get = async (url) => (url.includes("/api/section/9") ? new Response(JSON.stringify({ section_content: "<p>We <em>listen</em> first.</p>", name: "Ada" })) : url.includes("gone") ? new Response("", { status: 404 }) : new Response("<p>It&#39;s  <b>late</b></p>", { headers: { "content-type": "text/html" } }));
  const source = (url, quote) => ({ label: url, url, quote, found: { on: "2020-01-01", quote } }), takes = { takes: [{ beat_id: "b1", citations: [source("https://archive.tw/talk#s9", "we listen first"), source("https://a.example", "It’s late"), source("https://a.example", "It is early"), source("https://a.example/gone", "x"), { label: "no words", url: "https://a.example" }] }] };
  const report = await lookUp(takes, { today: "2027-01-01", get });
  assert.deepEqual(report.map((r) => r.ok), [true, true, false, false, false]); assert.match(report[0].line, /said by Ada/); assert.deepEqual(takes.takes[0].citations.map((c) => c.found?.on), ["2027-01-01", "2027-01-01", undefined, undefined, undefined]);
});
