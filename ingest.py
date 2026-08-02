#!/usr/bin/env python3
"""prep-questions :: stage 0 — ingest a Slido question export (.xlsx) into questions.json.

Zero external dependencies (stdlib zipfile + xml.etree only), so the skill stays portable.

Usage:
    python3 ingest.py <input.xlsx> <output.json>

Output schema:
    {
      "meta": {source, total, languages, named, duplicate_clusters},
      "questions": [ {qid, participant_id, code, name, text, lang, upvotes, score,
                      highlighted, status, sentiment, submitted_at, dup_group}, ... ]
    }
"""
import sys, json, re, zipfile, xml.etree.ElementTree as ET
from collections import Counter, defaultdict


def localname(tag):
    return tag.split('}')[-1]


def read_xlsx(path):
    """Return a list of rows; each row is {column_letter: value}. Resolves shared strings."""
    z = zipfile.ZipFile(path)
    shared = []
    if 'xl/sharedStrings.xml' in z.namelist():
        for si in ET.fromstring(z.read('xl/sharedStrings.xml')):
            shared.append(''.join(n.text or '' for n in si.iter() if localname(n.tag) == 't'))
    sheet = sorted(n for n in z.namelist() if re.match(r'xl/worksheets/sheet\d+\.xml$', n))[0]
    rows = []
    for row in ET.fromstring(z.read(sheet)).iter():
        if localname(row.tag) != 'row':
            continue
        cells = {}
        for c in row:
            if localname(c.tag) != 'c':
                continue
            ref, t, v = c.get('r'), c.get('t'), None
            for ch in c:
                if localname(ch.tag) == 'v':
                    v = ch.text
                elif localname(ch.tag) == 'is':
                    v = ''.join(n.text or '' for n in ch.iter() if localname(n.tag) == 't')
            if t == 's' and v is not None:
                v = shared[int(v)]
            cells[re.match(r'[A-Z]+', ref).group()] = v
        rows.append(cells)
    return rows


def detect_lang(s):
    """Coarse script-level language tag; Latin script refined to en/id by keyword."""
    if not s:
        return 'und'
    has = lambda lo, hi: any(lo <= ord(ch) <= hi for ch in s)
    if has(0x3040, 0x30ff):      # hiragana / katakana
        return 'ja'
    if has(0xac00, 0xd7af):      # hangul syllables
        return 'ko'
    if has(0x0400, 0x04ff):      # cyrillic (Russian / Mongolian)
        return 'ru'
    if has(0x1780, 0x17ff):      # khmer
        return 'km'
    if has(0x4e00, 0x9fff):      # CJK ideographs without kana -> Chinese
        return 'zh'
    low = ' ' + s.lower() + ' '
    id_markers = (' yang ', ' dalam ', ' bagaimana ', ' dengan ', ' apa ', ' menggunakan ',
                  ' pembelajaran ', ' kita ', ' manusia ', ' dosen ', ' agar ', ' tidak ',
                  ' pendidikan ', ' adalah ', ' profesor ', ' menurut ', ' pengaruh ', ' sebaiknya ')
    if sum(m in low for m in id_markers) >= 2:
        return 'id'
    return 'en'                  # Latin-script English


def to_int(v):
    try:
        return int(float(v))
    except (TypeError, ValueError):
        return 0


def norm_tokens(s):
    return set(re.findall(r'[a-z0-9]+', (s or '').lower()))


def main():
    if len(sys.argv) != 3:
        sys.exit("usage: python3 ingest.py <input.xlsx> <output.json>")
    inp, out = sys.argv[1], sys.argv[2]
    rows = read_xlsx(inp)
    header = {v: k for k, v in rows[0].items() if v}   # column-name -> column-letter
    col = header.get
    Q, PID, NAME = col('Question text'), col('Participant ID'), col('Participant Name')
    UP, SC, HL = col('Upvotes'), col('Score'), col('Highlighted')
    ST, SE, SD, STM = col('Status'), col('Sentiment'), col('Submission Date'), col('Submission Time')

    questions, lang_counts = [], Counter()
    for i, r in enumerate(rows[1:], start=1):
        text = (r.get(Q) or '').strip()
        if not text:
            continue
        lang = detect_lang(text)
        lang_counts[lang] += 1
        questions.append({
            'qid': f"q{i:03d}",
            'participant_id': (r.get(PID) or '').strip() if PID else '',
            'code': f"{lang.upper()}-{i:03d}",
            'name': (r.get(NAME) or '').strip() if NAME else '',
            'text': text,
            'lang': lang,
            'upvotes': to_int(r.get(UP)) if UP else 0,
            'score': to_int(r.get(SC)) if SC else 0,
            'highlighted': str(r.get(HL)).strip().lower() in ('1', 'true', 'yes') if HL else False,
            'status': (r.get(ST) or '').strip() if ST else '',
            'sentiment': (r.get(SE) or '').strip() if SE else '',
            'submitted_at': ' '.join(x for x in [
                (r.get(SD) or '').strip() if SD else '',
                (r.get(STM) or '').strip() if STM else ''] if x),
        })

    # near-duplicate grouping — conservative: needs many shared *meaningful* tokens, so
    # CJK questions whose only Latin token is "AI" are NOT collapsed together. Flag, never drop.
    STOP = {'ai', 'the', 'a', 'an', 'to', 'of', 'how', 'can', 'we', 'in', 'and', 'is', 'are',
            'for', 'do', 'you', 'what', 'should', 'it', 'that', 'this', 'with', 'use', 'using',
            'be', 'will', 'on', 'as', 'our', 'they', 'their', 'more', 'your', 'or', 'not', 'if'}
    meaningful = lambda s: {t for t in re.findall(r'[a-z0-9]+', (s or '').lower())
                            if t not in STOP and len(t) > 2}
    groups = []
    for q in questions:
        toks = meaningful(q['text'])
        for g in groups:
            inter, union = len(toks & g['toks']), len(toks | g['toks'])
            if len(toks) >= 5 and inter >= 5 and union and inter / union >= 0.8:
                g['members'].append(q['qid'])
                g['toks'] |= toks
                break
        else:
            groups.append({'toks': toks, 'members': [q['qid']]})
    dupmap = {}
    for gi, g in enumerate(groups):
        if len(g['members']) > 1:
            for m in g['members']:
                dupmap[m] = f"dup{gi:02d}"
    for q in questions:
        q['dup_group'] = dupmap.get(q['qid'], '')

    data = {
        'meta': {
            'source': inp,
            'total': len(questions),
            'languages': dict(lang_counts),
            'named': sum(1 for q in questions if q['name']),
            'duplicate_clusters': sum(1 for g in groups if len(g['members']) > 1),
        },
        'questions': questions,
    }
    with open(out, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    print(f"wrote {out}: {len(questions)} questions, langs={dict(lang_counts)}, "
          f"named={data['meta']['named']}, dup_clusters={data['meta']['duplicate_clusters']}")


if __name__ == '__main__':
    main()
