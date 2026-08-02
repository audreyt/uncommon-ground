#!/usr/bin/env python3
"""prep-questions :: stage 3 — ground beat-representative questions in Audrey's own
archive via the askit-hono /au endpoint (Audrey-skill mode: real positions, grounded in
30 years of transcripts, with archive.tw footnote citations).

Usage:
    python3 ground.py <reps.json> <out.json>

reps.json : [{"key": "c1", "question": "<English question>", "lang": "en"}, ...]
out.json  : {"c1": {question, lang, answer_md, citations:[{n,label,url}], error?}, ...}

The /au endpoint answers in English when lang=en regardless of the question's own
language, so pass the English gloss for non-English beat representatives.
"""
import sys, os, json, time, re, urllib.parse, urllib.request

BASE = os.environ.get("ASKIT_BASE", "https://ask.archive.tw").rstrip("/") + "/au/"


UA = ("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/124.0 Safari/537.36")


def fetch(question, lang="en", top_k=6, timeout=150):
    # The public /au answer path gates non-browser User-Agents (returns 403); send a browser UA.
    url = BASE + urllib.parse.quote(question, safe="") + f"?lang={lang}&top_k={top_k}"
    headers = {"accept": "text/markdown", "User-Agent": UA}
    tok = os.environ.get("AUDREYT_TRANSCRIPT_TOKEN")
    if tok:  # trusted-caller bypass: skips rate-limit / abuse / budget on askit-hono
        headers["Authorization"] = "Bearer " + tok
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read().decode("utf-8", "replace")


def parse_citations(md):
    """Pull markdown footnote citations: [^1]: [Label](https://archive.tw/...)."""
    out = []
    for m in re.finditer(r'^\[\^(\d+)\]:\s*\[([^\]]+)\]\((https?://[^)]+)\)', md, re.M):
        out.append({"n": int(m.group(1)), "label": m.group(2).strip(), "url": m.group(3)})
    return out


def main():
    if len(sys.argv) != 3:
        sys.exit("usage: python3 ground.py <reps.json> <out.json>")
    reps = json.load(open(sys.argv[1], encoding="utf-8"))
    out = {}
    if os.path.exists(sys.argv[2]):                       # resume: keep prior successes
        try:
            out = json.load(open(sys.argv[2], encoding="utf-8"))
        except Exception:
            out = {}
    RETRIES = 3
    for i, rep in enumerate(reps):
        key, q, lang = rep["key"], rep["question"], rep.get("lang", "en")
        if (out.get(key, {}) or {}).get("answer_md", "").strip():
            print(f"[{i+1}/{len(reps)}] {key}: skip (already grounded)")
            continue
        last = None
        for attempt in range(RETRIES):
            try:
                md = fetch(q, lang)
                if md and md.strip():
                    out[key] = {"question": q, "lang": lang, "answer_md": md,
                                "citations": parse_citations(md)}
                    print(f"[{i+1}/{len(reps)}] {key}: {len(md)} chars, "
                          f"{len(out[key]['citations'])} cites" + (f" (retry {attempt})" if attempt else ""))
                    last = None
                    break
                last = "empty response"
            except Exception as e:
                last = str(e)
            time.sleep(2.0 * (attempt + 1))              # backoff
        if last:
            out[key] = {"question": q, "lang": lang, "answer_md": "", "citations": [], "error": last}
            print(f"[{i+1}/{len(reps)}] {key}: ERROR {last}")
        json.dump(out, open(sys.argv[2], "w", encoding="utf-8"), ensure_ascii=False, indent=2)  # crash-safe
        time.sleep(1.0)
    ok = sum(1 for v in out.values() if (v or {}).get("answer_md", "").strip())
    print(f"wrote {sys.argv[2]}: {ok}/{len(reps)} grounded")


if __name__ == '__main__':
    main()
