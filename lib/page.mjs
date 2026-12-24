// Writes the page: one file that asks the network for nothing and can be read without JavaScript.
import { readFileSync } from "node:fs";
import { open as openLine, reckon } from "../core/receipt.mjs";
import { escape } from "./check.mjs";
import LABELS from "./labels.mjs";

const HERE = new URL(".", import.meta.url), file = (path) => readFileSync(new URL(path, HERE), "utf8");
const main = (tag) => tag.toLowerCase().split("-")[0];

export function page(e, { open }) {
  const { langs, beats, bridges, asked, pool, count, text } = e, byId = new Map(asked.map((q) => [q.id, q]));

  // Every text stands there once for each language of the page. The style sheet shows one of them.
  const words = (i) => ({ ...LABELS.en, ...LABELS[main(langs[i].tag)], ...e.meta.labels?.[main(langs[i].tag)] });
  const label = (key, values = {}) => langs.map((_, i) => words(i)[key].replace(/\{(\w+)\}/g, (all, k) => (k in values ? (Array.isArray(values[k]) ? values[k][i] : values[k]) : all)));
  const say = (texts) => (langs.length === 1 ? escape(texts[0]) : langs.map(({ tag }, i) => (texts[i] ? `<span class="t" data-l="${i}" lang="${tag}">${escape(texts[i])}</span>` : `<span class="t" data-l="${i}" lang="${langs[0].tag}">${escape(texts[0])} <em class="none" lang="${tag}">(${escape(words(i).missing)})</em></span>`)).join(""));
  const l = (key, values) => say(label(key, values)), linked = (key, at) => l(key).replaceAll("{at}", () => at), given = (texts, html) => (texts?.[0] ? html(say(texts)) : "");
  const many = (key, n) => l(n === 1 ? `${key}One` : key, { n });
  const day = (iso) => langs.map(({ tag }) => (/^\d{4}-\d\d-\d\d$/.test(iso) ? new Intl.DateTimeFormat(tag, { dateStyle: "long", timeZone: "UTC" }).format(new Date(iso)) : String(iso)));
  const phases = [...new Set(beats.map((b) => b.phase))], hue = (b) => `--c:var(--p${phases.indexOf(b.phase) % 6})`;

  const who = (q, more = "") => `<span class="who"><span class="code">${escape(q.code)}</span>${q.name ? ` · ${escape(q.name)}` : ""}${q.votes ? ` · ${many("votes", q.votes)}` : ""}${more}</span>`;
  const gloss = (q) => (q.gloss.some(Boolean) ? `<p class="gloss">${langs.map(({ tag }, i) => (q.gloss[i] ? `<span class="t" data-l="${i}" lang="${tag}">${escape(q.gloss[i])}</span>` : "")).join("")}</p>` : "");
  const own = (q) => `<span class="own" lang="${escape(q.lang)}">${escape(q.text)}</span>`;
  const quote = (id) => { const q = byId.get(id); return q ? `<a href="#${q.id}">${own(q)}${gloss(q).replace(/^<p/, '<span style="display:block"').replace(/p>$/, "span>")}${who(q)}</a>` : ""; };
  const name = (id) => { const q = byId.get(id); return q ? [q.name, q.code].filter(Boolean).join(" ") : id; };
  const mail = (q) => { const to = e.meta.contact ?? ""; return /^https?:\/\//.test(to) ? to : to.includes("@") ? `mailto:${to}${q ? `?subject=${encodeURIComponent(q.code)}` : ""}` : ""; };

  const map = (b) => `<li style="${hue(b)}"><span class="n">${b.n}</span><a href="#${b.id}">${say(b.title)}</a><span class="dots" aria-hidden="true">${b.members.map((id) => byId.get(id)).filter(Boolean).sort((x, y) => y.votes - x.votes).map((q) => `<a tabindex="-1" href="#${q.id}" title="${escape(q.text)}"${q.lang === main(langs[0].tag) ? "" : ' class="o"'} style="--d:${Math.round(9 + 11 * Math.sqrt(q.votes / Math.max(1, ...asked.map((x) => x.votes))))}px"></a>`).join("")}</span></li>`;

  const sources = (b) => (b.sources.length ? b.sources.map((s) => `<p class="said">${s.quote ? `<q${s.lang ? ` lang="${escape(s.lang)}"` : ""}>${escape(s.quote)}</q> ` : ""}${linked("source", `<a href="${escape(s.url)}">${escape(s.label)}</a>`)}${s.found ? `${l("found", { date: day(s.found) })}` : ""}</p>`).join("") : `<p class="said none">${l("noSource")}</p>`);
  const beat = (b) => `<article class="beat" id="${b.id}" style="${hue(b)}"><header><span class="n">${b.n}</span>${phases.length > 1 ? `<p class="phase">${say(b.phaseName)}</p>` : ""}<h3>${say(b.title)}</h3></header><div>${given(b.ache, (s) => `<p class="ache">${s}</p>`)}${given(b.take, (s) => `<p class="take">${s}</p>${sources(b)}`)}${given(b.turn, (s) => `<p class="turn">${s}</p>`)}${b.voices.length ? `<div class="quoted">${b.voices.map(quote).join("")}</div>` : ""}${given(b.next, (s) => `<p class="next">${s}</p>`)}</div></article>`;

  const ARCH = { Uncommon: '<path d="M1 39 Q50 -30 99 39"/>', Offered: '<path d="M1 39 Q50 -30 99 39" stroke-dasharray="5 6"/>', Fell: '<path d="M1 39 Q18 12 38 7 M62 7 Q82 12 99 39"/>' };
  const bridge = (b) => {
    const { a = {}, b: z = {}, asked: put, on } = b.vote, told = { a: a.yes, A: a.all, b: z.yes, B: z.all }, voted = put && put === b.says[0], at = beats.find((x) => x.id === b.beat);
    return `<article class="bridge ${b.standing}"><h3>${say(b.title)}</h3><svg class="arch" viewBox="0 0 100 40" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true">${ARCH[b.standing].replace("/>", ' vector-effect="non-scaling-stroke"/>')}</svg><div class="span"><div class="shore"><p>${l("oneSide")}</p>${b.a.map(quote).join("")}</div><div class="deck"><p>${l("offeredSentence")}</p><p class="big">${say(b.says)}</p><p class="verdict">${b.standing === "Offered" ? (voted ? l("few", told) : l("Offered")) : l(b.standing, told)}</p>${voted && on ? `<p class="who">${l("askedOn", { date: day(on) })}</p>` : ""}${given(b.note, (s) => `<p>${s}</p>`)}${at ? `<p class="who">${linked("answeredIn", `<a href="#${at.id}">${say(at.title)}</a>`)}</p>` : ""}</div><div class="shore"><p>${l("otherSide")}</p>${b.b.map(quote).join("")}</div></div></article>`;
  };

  const tongue = (code) => langs.map(({ tag }) => new Intl.DisplayNames([tag], { type: "language" }).of(code));
  const letter = (q) => {
    const at = beats.find((b) => b.id === q.beat), others = q.other.map((o) => `<div class="reply" lang="${escape(o.lang)}">${escape(o.text)}</div>`), to = mail(q);
    const reply = q.reply[0] ? `<div class="reply">${langs.map(({ tag }, i) => `<div class="t" data-l="${i}" lang="${q.reply[i] ? tag : langs[0].tag}"${i ? "" : ` data-to="${q.id}"`}>${escape(q.reply[i] || q.reply[0])}</div>`).join("")}</div>` : `<p class="none">${l("pending")}</p>`;
    const first = others.length && q.other[0].lang.split("-")[0] === q.lang;
    return `<details class="voice" id="${q.id}"><summary>${own(q)}${who(q)}</summary><div class="letter">${gloss(q)}<p class="did">${l(q.role, { n: q.together })}${at ? `${linked("heard", `<a href="#${at.id}">${say(at.title)}</a>`)}` : ""}</p>${first ? others.join("") + reply : reply + others.join("")}<footer>${to ? `<a href="${escape(to)}">${l("wrong")}</a>` : ""}<button type="button" data-print hidden>${l("printOne")}</button></footer></div></details>`;
  };
  const group = (b) => `<section class="group" style="${hue(b)}"><h3>${say(b.title)}</h3>${b.members.map((id) => byId.get(id)).filter(Boolean).map(letter).join("")}</section>`, homeless = asked.filter((q) => !q.beat);

  const shown = reckon({ asked: asked.map((q) => q.id), placed: beats.flatMap((b) => b.members.filter((id) => byId.has(id))), replies: beats.flatMap((b) => b.members.map((id) => byId.get(id)).filter(Boolean)).concat(homeless).filter((q) => q.reply[0]).map((q) => ({ to: q.id, words: q.reply[0] })) });
  const left = count.left.length, real = bridges.filter((b) => b.standing !== "OneShore"), line = (key, value, cls = "") => `<div${cls ? ` class="${cls}"` : ""}><dt>${l(key)}</dt><dd>${value}</dd></div>`, share = (a, b) => `${a} / ${b}`;
  const slip = `<div class="slip" id="slip" data-asked="${asked.map((q) => q.id).join(" ")}" data-open="${openLine(shown)}"><h3>${say(text.title)}</h3>${e.meta.date ? `<p class="when">${say(day(e.meta.date))}</p>` : ""}<dl>${line("rAsked", pool.total)}${pool.withdrawn ? line("rWithdrawn", pool.withdrawn) : ""}${pool.held ? line("rHeld", pool.held) : ""}${line("rHere", asked.length)}${line("rPlaced", asked.length - count.unplaced.length)}${line("rReplied", asked.length - left)}${line("rSources", share(beats.filter((b) => b.sources.length).length, beats.length))}${real.length ? line("rBridges", share(real.filter((b) => b.standing === "Uncommon").length, real.length)) : ""}${line("rLeft", left, left ? "total no" : "total")}</dl>${left ? `<p class="bad">${escape(count.left.map(name).join(", "))}</p>` : ""}<p class="said-now">${l("countedThen")}</p><p id="counted-now" hidden>${l("countedNow")}</p><p class="off bad" hidden>${l("countedOff")} <span></span></p></div>`;

  const code = `const core = (() => {${file("../core/gen/kernel.mjs").replace("export default", "return")}})();\nconst { reckon, open } = (() => {${file("../core/receipt.mjs").replace(/^import .*$/m, "").replace(/export /g, "")}\nreturn { reckon, open }; })();\n${file("page.js")}`;
  const only = langs.map((_, i) => `html:has(#lang${i}:checked) .t:not([data-l="${i}"])`).join(","), title = (i) => [text.title[i] || text.title[0], text.event[i] || text.event[0]].filter(Boolean).join(" · ");
  const summary = `${l("summary", { asked: asked.length, replied: asked.length - left })}<a href="#receipt"${left ? ' class="no"' : ""}>${left ? l("left", { n: left, who: count.left.map(name).join(", ") }) : l("nobodyLeft")}</a>`;

  return `<!doctype html>
<html lang="${langs[0].tag}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title(0))}</title>
<meta name="description" content="${escape(text.standfirst[0])}">
<meta property="og:title" content="${escape(title(0))}">
<meta property="og:description" content="${escape(text.standfirst[0])}">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6.5' fill='%230f1923'/%3E%3Cpath d='M5 22 Q16 4 27 22' fill='none' stroke='%23c9a961' stroke-width='3' stroke-linecap='round'/%3E%3C/svg%3E">
<style>${file("page.css")}${langs.length > 1 ? `${only}{display:none}` : ""}</style>
</head>
<body>
<a class="skip" href="#talk">${l("skip")}</a>
<div class="bar"><div class="wrap"><nav><a href="#talk">${l("talk")}</a>${real.length ? `<a href="#bridges">${l("bridges")}</a>` : ""}<a href="#replies">${l("replies")}</a><a href="#receipt">${l("receipt")}</a></nav>${langs.length > 1 ? `<fieldset class="lang"><legend class="sr">${l("language")}</legend>${langs.map(({ tag }, i) => `<input type="radio" name="lang" id="lang${i}" value="${tag}" data-title="${escape(title(i))}"${i ? "" : " checked"}><label for="lang${i}" lang="${tag}">${escape(tag === "zh-TW" ? "華文" : new Intl.DisplayNames([tag], { type: "language" }).of(main(tag)))}</label>`).join("")}</fieldset>` : `<input type="radio" name="lang" value="${langs[0].tag}" data-title="${escape(title(0))}" checked hidden>`}</div></div>
${open.length ? `<div class="draft"><div class="wrap"><a href="#receipt">${l("draft", { n: open.length })}</a></div></div>` : ""}
<div class="draft off" hidden><div class="wrap"><a href="#receipt">${l("countedOff")} <span></span></a></div></div>
<main>
<header class="open"><div class="wrap"><div>${given(text.event, (s) => `<p class="event">${s}</p>`)}<h1${text.title.some((s) => s.length > 24) ? ' class="long"' : ""}>${say(text.title)}</h1>${given(text.standfirst, (s) => `<p class="stand">${s}</p>`)}<p class="sum">${summary}</p>
<form class="find" hidden role="search"><label for="find">${l("find")}</label><input id="find" type="search" autocomplete="off" spellcheck="false"><p>${l("findHint")}</p><p id="none" role="status" hidden>${l("none")}</p><ul class="hits" id="hits"></ul></form></div>
<nav class="map"><ol>${beats.map(map).join("")}</ol><p class="who">${l("mapLede")}</p></nav></div></header>
<section class="part" id="talk"><div class="wrap"><h2>${l("talk")}</h2><p class="lede">${l("talkLede")}</p>${beats.map(beat).join("")}</div></section>
${real.length ? `<section class="part" id="bridges"><div class="wrap"><h2>${l("bridges")}</h2><p class="lede">${l("bridgesLede")}</p>${real.map(bridge).join("")}</div></section>` : ""}
<section class="part" id="replies"><div class="wrap"><h2>${l("replies")}</h2><p class="lede">${l("repliesLede")}</p>${beats.map(group).join("")}${homeless.length ? `<section class="unplaced">${homeless.map(letter).join("")}</section>` : ""}</div></section>
<section class="part" id="receipt"><div class="wrap"><h2>${l("receipt")}</h2><div class="end">${slip}<div class="notes">${open.length ? `<h3 class="none">${l("draft", { n: open.length })}</h3><ul>${open.map((o) => `<li lang="en">${escape(o)}</li>`).join("")}</ul>` : ""}<p>${l("proves")}</p>${given(text.made, (s) => `<h3>${l("made")}</h3><p>${s}</p>`)}${e.changes.length ? `<h3>${l("changes")}</h3><ul>${e.changes.map((c) => `<li>${say(day(c.date))}: ${say(c.what)}</li>`).join("")}</ul>` : ""}${mail() ? `<h3>${l("contact")}</h3><p><a href="${escape(mail())}">${escape(e.meta.contact)}</a></p>` : ""}<p>${l("rights")}</p></div></div></div></section>
${given(text.close_line, (s) => `<p class="close wrap">${s}</p>`)}
</main>
<footer class="foot"><div class="wrap"><a href="https://github.com/audreyt/uncommon-ground">${l("method")}</a></div></footer>
<script type="module">${code}</script>
</body>
</html>
`;
}
