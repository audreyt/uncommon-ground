#!/usr/bin/env python3
"""prep-questions :: stage 6 merge — build loopbacks.json from loopback/<qid>.md files.

Each .md has YAML-ish frontmatter (qid, participant_id, name, code, beat_id, role, lang,
gloss) then the reply body. Usage:
    python3 merge_loopbacks.py <workdir>
Writes <workdir>/loopbacks.json and reports coverage against questions.json.
"""
import sys, os, re, json, glob


def parse(path):
    txt = open(path, encoding='utf-8').read()
    m = re.match(r'^---\s*\n(.*?)\n---\s*\n?(.*)$', txt, re.S)
    if not m:
        return None
    fm, body = m.group(1), m.group(2).strip()
    rec = {}
    for line in fm.splitlines():
        mm = re.match(r'^([A-Za-z_]+):\s*(.*)$', line)
        if mm:
            rec[mm.group(1)] = mm.group(2).strip()
    rec['reply'] = body
    return rec

def main():
    if len(sys.argv) < 2:
        sys.exit('usage: python3 merge_loopbacks.py <workdir>')
    wd = sys.argv[1]
    Q = json.load(open(os.path.join(wd, 'questions.json'), encoding='utf-8'))
    want = {q['qid'] for q in Q['questions']}
    loops = []
    seen = set()
    for f in sorted(glob.glob(os.path.join(wd, 'loopback', '*.md'))):
        if os.path.basename(f).startswith('_'):
            continue
        rec = parse(f)
        if rec and rec.get('qid'):
            loops.append(rec)
            seen.add(rec['qid'])
    json.dump({'loopbacks': loops}, open(os.path.join(wd, 'loopbacks.json'), 'w', encoding='utf-8'),
              ensure_ascii=False, indent=2)
    missing = sorted(want - seen)
    extra = sorted(seen - want)
    roles = {}
    for l in loops:
        roles[l.get('role', '?')] = roles.get(l.get('role', '?'), 0) + 1
    print(f"loopbacks.json: {len(loops)} replies | missing={len(missing)} {missing[:8]} | "
          f"extra={len(extra)} | roles={roles}")
    if missing:
        sys.exit(1)


if __name__ == '__main__':
    main()
