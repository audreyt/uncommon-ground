// Opens every source of a talk and looks for the words that are quoted from it.
const even = (s) => s.normalize("NFKC").replace(/[“”„«»"'‘’*_\[\]]/g, "").replace(/\s+/g, " ").trim().toLowerCase();
const visible = (html) => html.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&(?:#39|rsquo|lsquo|quot|ldquo|rdquo);/g, "'").replace(/&amp;/g, "&");

/** The text at a link. A link to one passage of archive.tw gives that passage and the name of who said it. */
async function read(url, get) {
  const passage = url.match(/^https:\/\/archive\.tw\/.*#s(\d+)$/)?.[1], r = await get(passage ? `https://archive.tw/api/section/${passage}` : url, { headers: { "user-agent": "Mozilla/5.0 (uncommon-ground)" }, signal: AbortSignal.timeout(30_000) });
  if (!r.ok) throw new Error(`answers ${r.status}`);
  if (/pdf|image|octet/.test(r.headers.get("content-type") ?? "")) throw new Error("is not a page of text; a person has to look");
  const body = await r.text(); if (!passage) return { text: visible(body) };
  const section = JSON.parse(body); return { text: visible(section.section_content ?? ""), by: section.name ?? section.speaker_name ?? section.speaker };
}

/** Puts "found" beside every quotation that stands in its source today, and takes it away from every other. */
export async function lookUp(takes, { today, get = fetch }) {
  const report = [];
  for (const take of takes.takes) for (const source of take.citations ?? []) {
    const at = `${take.beat_id} ${source.label ?? source.url}`; delete source.found;
    if (!source.quote) { report.push({ ok: false, line: `${at}: no "quote", so nobody can look it up` }); continue; }
    try {
      const { text, by } = await read(source.url, get), there = even(text).includes(even(source.quote));
      if (there) source.found = { on: today, quote: source.quote };
      report.push({ ok: there, line: `${at}: ${there ? `found${by ? `, said by ${by}` : ""}` : "these words are not there"}` });
    } catch (e) { report.push({ ok: false, line: `${at}: the source ${e.message}` }); }
  }
  return report;
}
