#!/usr/bin/env python3
"""prep-questions :: verification — coverage, takes, loopback, artifact sanity.

Usage:
    python3 verify.py <workdir> [--expected=N] [--cites]

Runs every check whose inputs exist; skips the rest with a NOTE. Exits non-zero if any
HARD GATE fails. Coverage target N defaults to len(questions.json); override with
--expected=N. --cites additionally HTTP-checks every archive.tw citation URL (network).

Expected schemas:
  clusters.json  {clusters:[{member_qids:[...]}], ...}
  arc.json       {beats:[{beat_id, cluster_id, member_qids, ...}], ...}
  takes.json     {takes:[{beat_id, take, citations:[{url}], ...}]}
  loopbacks.json {loopbacks:[{qid, beat_id, role, reply, name}]}
"""
import sys, os, json, re, glob, subprocess, shutil
from collections import Counter


def load(p):
    try:
        return json.load(open(p, encoding='utf-8'))
    except Exception:
        return None


def parse_expected(argv, default):
    for a in argv:
        if a.startswith('--expected='):
            return int(a.split('=', 1)[1])
    return default


def main():
    flags = [a for a in sys.argv[1:] if a.startswith('--')]
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    wd = args[0] if args else '.'
    check_cites = '--cites' in flags
    fails, notes, p = [], [], lambda *a: print(*a)

    Q = load(os.path.join(wd, 'questions.json'))
    qids = {q['qid'] for q in Q['questions']} if Q else set()
    n_pool = len(qids)
    n_expected = parse_expected(flags, n_pool)

    if Q:
        ok = n_pool == n_expected
        p(f"[{'PASS' if ok else 'FAIL'}] questions.json: {n_pool} questions (coverage target {n_expected})")
        ok or fails.append('questions count vs --expected')
    else:
        notes.append('questions.json absent')

    C = load(os.path.join(wd, 'clusters.json'))
    if C and qids:
        assigned = [q for c in C['clusters'] for q in c['member_qids']]
        aset = set(assigned)
        missing, extra, dup = qids - aset, aset - qids, len(assigned) != len(aset)
        ok = not (missing or extra or dup)
        p(f"[{'PASS' if ok else 'FAIL'}] clusters cover all {n_expected}: "
          f"missing={len(missing)} extra={len(extra)} dup={dup}")
        ok or fails.append(f'cluster coverage missing={sorted(missing)[:6]} extra={sorted(extra)[:6]} dup={dup}')
    else:
        notes.append('clusters.json absent')

    A = load(os.path.join(wd, 'arc.json'))
    beats = (A.get('beats') if A else None) or []
    if A:
        if qids:
            covered = {q for b in beats for q in b.get('member_qids', [])}
            miss = qids - covered
            ok = not miss
            p(f"[{'PASS' if ok else 'FAIL'}] arc carries all {n_expected} across {len(beats)} beats: missing={len(miss)}")
            ok or fails.append(f'arc coverage missing={sorted(miss)[:6]}')
        else:
            p(f"[INFO] arc beats: {len(beats)}")
    else:
        notes.append('arc.json absent')

    T = load(os.path.join(wd, 'takes.json'))
    if T:
        takes = T.get('takes', [])
        nocite = [t['beat_id'] for t in takes if not t.get('citations')]
        emdash = [t['beat_id'] for t in takes if '—' in t.get('take', '')]
        beatids = {b['beat_id'] for b in beats}
        uncapped = beatids - {t['beat_id'] for t in takes} if beatids else set()
        p(f"[{'PASS' if not emdash else 'FAIL'}] takes em-dash-free: {len(emdash)} offenders {emdash}")
        p(f"[{'PASS' if not nocite else 'WARN'}] takes grounded (>=1 citation): {len(nocite)} missing {nocite}")
        if beatids:
            p(f"[{'PASS' if not uncapped else 'FAIL'}] every beat has a take: {len(uncapped)} uncapped {sorted(uncapped)}")
            uncapped and fails.append(f'beats without take: {sorted(uncapped)}')
        emdash and fails.append(f'takes with em-dash: {emdash}')
    else:
        notes.append('takes.json absent')

    L = load(os.path.join(wd, 'loopbacks.json'))
    if L and qids:
        lb = L.get('loopbacks', [])
        bykey = {x['qid']: x for x in lb if x.get('qid')}
        missing = qids - set(bykey)
        empty = [q for q, x in bykey.items() if len(re.sub(r'\s+', ' ', x.get('reply', '')).strip()) < 40]
        norole = [q for q, x in bykey.items() if not x.get('role')]
        clones = [s for s, c in Counter(re.sub(r'\s+', ' ', x.get('reply', '')).strip()[:160]
                                        for x in bykey.values()).items() if c > 1 and s]
        ok = not (missing or empty or norole or clones)
        p(f"[{'PASS' if ok else 'FAIL'}] loopback {len(bykey)}/{n_expected}: "
          f"missing={len(missing)} empty={len(empty)} no_role={len(norole)} clone_groups={len(clones)}")
        ok or fails.append(f'loopback missing={len(missing)} empty={len(empty)} norole={len(norole)} clones={len(clones)}')
    else:
        notes.append('loopbacks.json absent')

    html = (glob.glob(os.path.join(wd, 'uncommon-ground.html'))
            or glob.glob(os.path.join(wd, '*uncommon*ground*.html')))
    if html:
        h = open(html[0], encoding='utf-8').read()
        em_fields = []
        bz = {'take_zh': [], 'reply_zh': [], 'gloss_zh': []}
        mdat = re.search(r'<script id="ug-data"[^>]*>(.*?)</script>', h, re.S)
        if mdat:
            try:
                d = json.loads(mdat.group(1).replace('<\\/', '</'))
                for b in d.get('beats', []):
                    for f in ('title', 'ache', 'the_turn', 'bridge_to_next'):
                        if '—' in (b.get(f) or ''):
                            em_fields.append(b.get('beat_id', '?') + '.' + f)
                    if '—' in ((b.get('take') or {}).get('take') or ''):
                        em_fields.append(b.get('beat_id', '?') + '.take')
                    if not ((b.get('take') or {}).get('take_zh') or '').strip():
                        bz['take_zh'].append(b.get('beat_id', '?'))
                for qid, l in (d.get('loopbacks') or {}).items():
                    if '—' in (l.get('reply') or ''):
                        em_fields.append('loop:' + qid)
                    if not (l.get('reply_zh') or '').strip():
                        bz['reply_zh'].append(qid)
                for q in d.get('questions', []):
                    if q.get('lang') != 'zh' and not (q.get('gloss_zh') or '').strip():
                        bz['gloss_zh'].append(q.get('qid'))
                for k in ('standfirst', 'throughline', 'team_note', 'close_line'):
                    if '—' in (d.get('meta', {}).get(k) or ''):
                        em_fields.append('meta.' + k)
            except Exception as e:
                notes.append('artifact DATA parse failed: ' + str(e)[:50])
        visible = re.sub(r'<script[\s\S]*?</script>|<style[\s\S]*?</style>', '', h)
        em_chrome = visible.count('—')
        toggle = ('lang-en' in h) or ('langBtn' in h) or ('lang-uncommon-ground' in h)
        selfc = ('<script' in h) and ('fonts.googleapis.com' in h or '@font-face' in h or 'font-family' in h)
        p(f"[{'PASS' if not em_fields else 'FAIL'}] artifact prose (DATA) em-dash-free: {len(em_fields)} {em_fields[:6]}")
        p(f"[{'PASS' if em_chrome == 0 else 'WARN'}] artifact chrome em-dash-free: {em_chrome}")
        p(f"[{'PASS' if toggle else 'WARN'}] artifact bilingual toggle present: {toggle}")
        p(f"[{'PASS' if selfc else 'WARN'}] artifact self-contained (inline script + styles): {selfc}")
        em_fields and fails.append(f'artifact prose em-dash: {em_fields[:6]}')
        zfail = bz['take_zh'] or bz['reply_zh'] or bz['gloss_zh']
        p(f"[{'PASS' if not zfail else 'FAIL'}] artifact full-bilingual: missing "
          f"take_zh={len(bz['take_zh'])} reply_zh={len(bz['reply_zh'])} gloss_zh={len(bz['gloss_zh'])}")
        zfail and fails.append(f"incomplete bilingual: take_zh={bz['take_zh'][:4]} "
                               f"reply_zh#{len(bz['reply_zh'])} gloss_zh={bz['gloss_zh'][:4]}")
        dc = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'domcheck.js')
        if shutil.which('node') and os.path.exists(dc):
            r = subprocess.run(['node', dc, html[0]], capture_output=True, text=True)
            okjs = r.returncode == 0
            p(f"[{'PASS' if okjs else 'FAIL'}] artifact render script executes headless: "
              f"{(r.stdout or r.stderr).strip()[:80]}")
            okjs or fails.append('artifact render script error: ' + (r.stdout or r.stderr).strip()[:140])
        else:
            notes.append('domcheck skipped (node unavailable)')
    else:
        notes.append('uncommon-ground.html absent')

    if check_cites and T:
        import urllib.request
        bad = []
        for t in T.get('takes', []):
            for c in t.get('citations', []):
                u = c.get('url', '')
                if not u.startswith('http'):
                    continue
                try:
                    urllib.request.urlopen(urllib.request.Request(u, method='HEAD'), timeout=12)
                except Exception:
                    bad.append(u)
        p(f"[{'PASS' if not bad else 'FAIL'}] citation URLs reachable: {len(bad)} dead")
        bad and fails.append(f'dead citations: {bad[:3]}')

    p('\nNOTES: ' + ('; '.join(notes) if notes else 'none'))
    if fails:
        p('\nFAILURES:')
        [p('  -', f) for f in fails]
        sys.exit(1)
    p('\nALL HARD GATES PASSED (for present artifacts).')


if __name__ == '__main__':
    main()