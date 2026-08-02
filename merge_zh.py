#!/usr/bin/env python3
"""Fold per-beat zh-TW translations (loopback/_zh-<beat>.json from translate.workflow.js)
into arc.json, takes.json, and loopbacks.json.

Usage:
    python3 merge_zh.py <workdir> [bridges_data.py]

Optional bridges_data.py must define BRIDGES_ZH (list aligned with arc.bridges order).
Event exemplar: archive/eurasia-merge-data.py
"""
import sys, json, glob, os, importlib.util


def load_bridges_zh(path):
    if not path:
        return []
    spec = importlib.util.spec_from_file_location('bridges_data', path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return getattr(mod, 'BRIDGES_ZH', []) or []


def main():
    if len(sys.argv) < 2:
        sys.exit('usage: python3 merge_zh.py <workdir> [bridges_data.py]')
    WD = sys.argv[1]
    BRIDGES_ZH = load_bridges_zh(sys.argv[2] if len(sys.argv) > 2 else None)

    load = lambda f: json.load(open(os.path.join(WD, f), encoding='utf-8'))
    save = lambda f, d: json.dump(d, open(os.path.join(WD, f), 'w', encoding='utf-8'), ensure_ascii=False, indent=2)

    zh = {}
    for f in glob.glob(os.path.join(WD, 'loopback', '_zh-*.json')):
        try:
            d = json.load(open(f, encoding='utf-8'))
            zh[d['beat_id']] = d
        except Exception as e:
            print('skip', f, e)

    arc = load('arc.json')
    takes = load('takes.json')
    tmap = {t['beat_id']: t for t in takes['takes']}
    for b in arc['beats']:
        z = (zh.get(b['beat_id'], {}) or {}).get('beat', {}) or {}
        for k in ('title_zh', 'ache_zh', 'the_turn_zh', 'bridge_to_next_zh'):
            if z.get(k):
                b[k] = z[k]
        if z.get('take_zh') and b['beat_id'] in tmap:
            tmap[b['beat_id']]['take_zh'] = z['take_zh']
    for i, br in enumerate(arc.get('bridges', [])):
        if i < len(BRIDGES_ZH):
            br.update(BRIDGES_ZH[i])
    save('arc.json', arc)
    save('takes.json', takes)

    loops = load('loopbacks.json')
    lmap = {x['qid']: x for x in loops['loopbacks']}
    rc = gc = 0
    for bid, d in zh.items():
        for qid, mv in (d.get('members') or {}).items():
            if qid in lmap:
                if mv.get('reply_zh'):
                    lmap[qid]['reply_zh'] = mv['reply_zh']
                    rc += 1
                lmap[qid]['gloss_zh'] = mv.get('gloss_zh', '')
                gc += 1 if mv.get('gloss_zh') else 0
    save('loopbacks.json', loops)

    print('beats title_zh:', sum(1 for b in arc['beats'] if b.get('title_zh')), '/', len(arc['beats']))
    print('takes take_zh:', sum(1 for t in takes['takes'] if t.get('take_zh')), '/', len(takes['takes']))
    print('bridges tension_zh:', sum(1 for br in arc.get('bridges', []) if br.get('tension_zh')), '/', len(arc.get('bridges', [])))
    print('replies reply_zh:', rc, '/', len(loops['loopbacks']), '| gloss_zh set:', gc)


if __name__ == '__main__':
    main()