// Runs in the page. Without it the page can still be read: it only finds, counts again and remembers the language.
const all = (what, within = document) => [...within.querySelectorAll(what)], root = document.documentElement;

const choices = all('input[name="lang"]'), KEY = "uncommon-ground-language";
const speak = () => { const now = choices.find((c) => c.checked); root.lang = now.value; document.title = now.dataset.title; };
let saved = null; try { saved = localStorage.getItem(KEY); } catch { /* a page may be opened where nothing can be kept */ }
const same = (a, b) => a.split("-")[0] === b.split("-")[0];
const first = choices.find((c) => c.value === saved) ?? navigator.languages.map((l) => choices.find((c) => same(c.value, l))).find(Boolean);
if (first) { first.checked = true; speak(); }
choices.forEach((c) => c.addEventListener("change", () => { speak(); try { localStorage.setItem(KEY, c.value); } catch { /* as above */ } }));

function show() {
  const voice = document.getElementById(decodeURIComponent(location.hash.slice(1)).replace(/^p=/, ""));
  if (!voice?.matches(".voice")) return;
  voice.open = true; voice.scrollIntoView(); voice.querySelector("summary").focus({ preventScroll: true });
}
addEventListener("hashchange", show); show();
addEventListener("click", (e) => { const to = e.target.closest?.('a[href^="#"]'); if (to && to.hash === location.hash) show(); });

const plain = (s) => s.normalize("NFKC").toLowerCase().replace(/\s+/g, " "), find = document.getElementById("find"), hits = document.getElementById("hits");
const index = all(".voice").map((v) => ({ v, words: plain(all("summary .own, summary .who, .gloss", v).map((x) => x.textContent).join(" ")) }));
find.closest("form").hidden = false;
find.addEventListener("input", () => {
  const terms = plain(find.value).trim().split(" ").filter(Boolean), found = terms.length ? index.filter(({ words }) => terms.every((t) => words.includes(t))) : [];
  hits.replaceChildren(...found.slice(0, 8).map(({ v }) => { const li = document.createElement("li"), a = document.createElement("a"); a.href = `#${v.id}`; a.append(...all("summary .own, summary .who", v).map((x) => x.cloneNode(true))); li.append(a); return li; }));
  document.getElementById("none").hidden = !terms.length || found.length > 0;
});
find.closest("form").addEventListener("submit", (e) => { e.preventDefault(); hits.querySelector("a")?.click(); });

const slip = document.getElementById("slip");
const ids = slip.dataset.asked.split(" ").filter(Boolean), placed = all(".group .voice").map((v) => v.id), letters = all("[data-to]").map((r) => ({ to: r.closest(".voice")?.id ?? "?", meant: r.dataset.to, lang: r.dataset.l, words: r.closest("[hidden]") ? "" : r.textContent }));
const counts = choices.map((_, i) => reckon({ asked: ids, placed, replies: letters.filter((r) => r.lang === String(i)) })), told = (key) => +slip.querySelector(`[data-of="${key}"]`).textContent;
const moved = letters.filter((r) => r.to !== r.meant).flatMap((r) => [r.to, r.meant]), printed = told("rHere") === ids.length && told("rPlaced") === ids.length - counts[0].unplaced.length && told("rReplied") === ids.length - counts[0].left.length && told("rLeft") === counts[0].left.length;
const agrees = counts.every((c) => open(c) === slip.dataset.open) && !moved.length && printed;
const who = [...new Set([...counts.flatMap(({ closed, ...found }) => Object.values(found).flat()), ...moved])].map((id) => document.querySelector(`#${CSS.escape(id)} .code`)?.textContent ?? id).join(", ");
document.getElementById("counted-now").hidden = !agrees;
all(".off").forEach((p) => { p.hidden = agrees; p.querySelector("span:empty").textContent = who; });

all("button[data-print]").forEach((b) => {
  b.hidden = false;
  b.addEventListener("click", () => { const v = b.closest(".voice"); document.body.classList.add("one"); v.classList.add("this"); print(); document.body.classList.remove("one"); v.classList.remove("this"); });
});
