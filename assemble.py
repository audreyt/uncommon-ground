#!/usr/bin/env python3
"""prep-questions :: stage 7 — assemble the interactive bilingual "Uncommon Ground" artifact.

Merges questions / clusters / arc / takes / loopbacks (+ meta.json) into the template's
embedded DATA blob (with EN + zh-TW fields throughout) and writes one self-contained HTML.

Usage: python3 assemble.py <workdir> <template.html> <out.html>
"""
import sys, os, json


def load(p, default=None):
    try:
        return json.load(open(p, encoding='utf-8'))
    except Exception:
        return default


def main():
    if len(sys.argv) != 4:
        sys.exit("usage: python3 assemble.py <workdir> <template.html> <out.html>")
    wd, tpl, out = sys.argv[1], sys.argv[2], sys.argv[3]
    Q = load(os.path.join(wd, 'questions.json'), {}) or {}
    C = load(os.path.join(wd, 'clusters.json'), {}) or {}
    A = load(os.path.join(wd, 'arc.json'), {}) or {}
    T = load(os.path.join(wd, 'takes.json'), {}) or {}
    L = load(os.path.join(wd, 'loopbacks.json'), {}) or {}
    M = load(os.path.join(wd, 'meta.json'), {}) or {}

    questions = Q.get('questions', [])
    qmeta = Q.get('meta', {})
    takes = {t['beat_id']: t for t in T.get('takes', [])}
    loops = {x['qid']: x for x in L.get('loopbacks', [])}
    rep_gloss = {c['representative_qid']: c.get('representative_gloss', '') for c in C.get('clusters', [])}

    def gloss_en(q):
        if q.get('lang') == 'en':
            return ''
        return (loops.get(q['qid'], {}) or {}).get('gloss') or rep_gloss.get(q['qid'], '') or ''

    def gloss_zh(q):
        if q.get('lang') == 'zh':
            return ''
        return (loops.get(q['qid'], {}) or {}).get('gloss_zh', '') or ''

    qbeat = {}
    for b in A.get('beats', []):
        for qid in b.get('member_qids', []):
            qbeat[qid] = b['beat_id']

    # Only non-withdrawn comments reach the published artifact. Withdrawn rows
    # stay in questions.json for provenance; the artifact rolls, counters and
    # every-voice deep-links are built from live questions only (per-run policy).
    def _is_live(q):
        return str(q.get('status', 'Live')).strip().lower() not in ('withdrawn', 'withdraw')
    live_qids = {q['qid'] for q in questions if _is_live(q)}

    qout = [{
        'qid': q['qid'], 'code': q['code'], 'name': q.get('name', 'Anonymous'), 'lang': q['lang'],
        'text': q['text'], 'gloss_en': gloss_en(q), 'gloss_zh': gloss_zh(q),
        'upvotes': q.get('upvotes', 0), 'sentiment': q.get('sentiment', ''), 'beat_id': qbeat.get(q['qid'], ''),
    } for q in questions if _is_live(q)]

    beats = [{
        'beat_id': b['beat_id'], 'order': b['order'], 'phase': b['phase'],
        'title': b['title'], 'title_zh': b.get('title_zh', ''),
        'ache': b['ache'], 'ache_zh': b.get('ache_zh', ''),
        'the_turn': b.get('the_turn', ''), 'the_turn_zh': b.get('the_turn_zh', ''),
        'take': {'take': takes.get(b['beat_id'], {}).get('take', ''),
                 'take_zh': takes.get(b['beat_id'], {}).get('take_zh', ''),
                 'citations': takes.get(b['beat_id'], {}).get('citations', [])},
        'member_qids': b.get('member_qids', []), 'voices_to_name': b.get('voices_to_name', []),
        'bridge_to_next': b.get('bridge_to_next', ''), 'bridge_to_next_zh': b.get('bridge_to_next_zh', ''),
    } for b in A.get('beats', [])]

    cl_notes = {br['tension']: br.get('note', '') for br in C.get('bridges', [])}
    bridges = [{
        'tension': br['tension'], 'tension_zh': br.get('tension_zh', ''),
        'resolved_in': br.get('resolved_in', ''),
        'note': br.get('note', cl_notes.get(br['tension'], '')), 'note_zh': br.get('note_zh', ''),
    } for br in A.get('bridges', [])]

    # In-language reply fields: every reply_<lang> present passes through; the
    # renderer derives its in-language menu from the keys it actually finds.
    loopout = {}
    for qid, x in loops.items():
        if qid not in live_qids:  # withdrawn comments: kept in loopbacks.json, not published
            continue
        entry = {'name': x.get('name', ''), 'code': x.get('code', ''), 'beat_id': x.get('beat_id', ''),
                 'role': x.get('role', 'Chorus'), 'reply': x.get('reply', ''), 'reply_zh': x.get('reply_zh', '')}
        for f, v in x.items():
            if f.startswith('reply_') and f != 'reply_zh' and f != 'reply' and v:
                entry[f] = v
        loopout[qid] = entry

    meta = {
        'title': M.get('title', 'Uncommon Ground'), 'title_zh': M.get('title_zh', '罕見共識'),
        'phases': M.get('phases', {}) or A.get('phases', {}) or {},
        'subtitle': A.get('subtitle', M.get('subtitle', '')), 'subtitle_zh': M.get('subtitle_zh', ''),
        'event': M.get('event', ''), 'event_zh': M.get('event_zh', ''),
        'throughline': A.get('arc_throughline', ''), 'throughline_zh': M.get('throughline_zh', ''),
        'standfirst': M.get('standfirst', ''), 'standfirst_zh': M.get('standfirst_zh', ''),
        'total': qmeta.get('total', len(questions)), 'languages': qmeta.get('languages', {}), 'named': qmeta.get('named', 0),
        'generated': M.get('generated', ''), 'generated_zh': M.get('generated_zh', ''),
        'close_line': M.get('close_line', ''), 'close_line_zh': M.get('close_line_zh', ''),
        'team_note': M.get('team_note', ''), 'team_note_zh': M.get('team_note_zh', ''),
    }

    DATA = {'meta': meta, 'beats': beats, 'bridges': bridges, 'questions': qout, 'loopbacks': loopout}
    blob = json.dumps(DATA, ensure_ascii=False).replace('</', '<\\/')
    page_title = f"{meta['title']} · {meta.get('subtitle') or meta.get('event') or ''}".strip(' ·')
    html = (open(tpl, encoding='utf-8').read()
            .replace('__DATA__', blob)
            .replace('__COUNT__', str(len(qout)))
            .replace('__PAGE_TITLE__', page_title))
    open(out, 'w', encoding='utf-8').write(html)
    print(f"wrote {out}: {len(beats)} beats, {len(qout)} questions, {len(loopout)} loopbacks | "
          f"take_zh={sum(1 for b in beats if b['take']['take_zh'])}/{len(beats)} "
          f"reply_zh={sum(1 for v in loopout.values() if v['reply_zh'])}/{len(loopout)} "
          f"gloss_zh={sum(1 for v in qout if v['gloss_zh'])}")


if __name__ == '__main__':
    main()
