# Uncommon Ground

**Broad listening with a receipt.** Take an audience question pool — Slido, Mentimeter, any export — and turn it into one coherent talk arc, a personal written reply for *every* questioner, and a single self-contained bilingual page anyone can inspect. Nobody left behind.

**Live demo:** [audreyt.org/dd](https://audreyt.org/dd) — the closing receipt of the Digital Democracy Summit 2026 in Tokyo: 266 questions across 18 rooms, answered in writing, in English, 華文, and 日本語. That page also carries a standing invitation: within one year, publish one closed loop of your own, with its receipt, and send the link.

The listening method is not owned by anyone. It is not patented. It is public infrastructure.

## The recipe — eight stages, all disclosed

| Stage | What happens | How it ships here |
|---|---|---|
| Ingest | normalise the export; language-tag every question; flag near-duplicates, never drop them | `ingest.py` — stdlib only |
| Cluster | 8–10 beats; every question placed; bridge tensions spotted | agent stage — spec in `SKILL.md` |
| Draw the arc | order the beats into one throughline with an open and a close | brief: `references/arc-brief.md` |
| Ground | attach the speaker's real public positions, with citations | `ground.py` + `ground_all.sh` |
| Forge takes | one quotable line per beat, grounded, in the speaker's own voice | brief: `references/take-forge-brief.md` |
| Reception-test | simulated questioner archetypes push back until every archetype converges | brief: `references/persona-sim-brief.md` |
| Reply | a personal loopback for every questioner, honest to their actual role | brief: `references/loopback-brief.md` · runner: `loopback.workflow.js` · `merge_loopbacks.py` |
| Assemble | one self-contained bilingual HTML artifact, then the gates | `assemble.py` · `domcheck.js` · `verify.py` |

Translation to 華文 (or your second language) runs between Reply and Assemble: brief conventions in `SKILL.md` §Bilingual, runner `translate.workflow.js`, merger `merge_zh.py`. Stage numbering inside `SKILL.md` is 0–7 with 6b for translation; the table above uses the eight names as spoken.

Two kinds of pieces:

- **Plain scripts** — `python3` and `node`, zero dependencies. Ingest, ground, merge, assemble, verify, domcheck run anywhere.
- **Agent stages** — cluster, arc, takes, reception-test, replies, translation. The briefs under `references/` are the specification; run them with any agent harness and any capable model. The preferred harness is [Oh My Pi](https://omp.sh), whose built-in model roles — `default`, `smol`, `slow`, `vision`, `plan`, `designer`, `commit`, `tiny`, `task`, `advisor` — are what the runner scripts and briefs name, so they work out of the box; the reference runs used an open-weights model as `default`. The two `*.workflow.js` files are OMP runner scripts — read them as executable documentation, or follow the briefs by hand.

## Honesty rules (the part that matters)

- Every reply quotes or faithfully paraphrases the questioner's actual words, and names the true role their question played — **Crystalliser / Chorus / Bridge / Keeper**. Identical gush for everyone is failure.
- Takes compress positions the speaker has really taken in public, with citations. If grounding fails, mark the take **UNGROUNDED** — never fabricate a citation or a position.
- Coverage is **N/N**, with N derived from the ingested pool, never hardcoded. `verify.py` hard-gates it: no empties, no missing roles, no boilerplate clones, full bilingual coverage.

## Quickstart

As an agent skill, for any harness that reads `SKILL.md`:

```bash
git clone https://github.com/audreyt/uncommon-ground ~/.agents/skills/prep-questions
```

Standalone, stage by stage:

```bash
python3 ingest.py questions.xlsx workdir/questions.json
# … agent stages per SKILL.md and references/*.md …
python3 assemble.py workdir templates/uncommon-ground.html workdir/uncommon-ground.html
node domcheck.js workdir/uncommon-ground.html
python3 verify.py workdir --expected=N
```

## Data shapes

`assemble.py` merges six JSON files from your working directory; its source is the authoritative schema. In short:

- `questions.json` — `{meta:{total, languages, named}, questions:[{qid, code, name, lang, text, upvotes, status, participant_id, dup_group}]}`. Rows with `status: Withdrawn` stay for provenance and are filtered out of the published artifact.
- `clusters.json` — clusters with `representative_qid`, members, `notable_singletons`, and bridge tensions.
- `arc.json` — ordered `beats[]` (`beat_id`, `order`, `phase`, `title`, `ache`, `the_turn`, `member_qids`, `voices_to_name`, `bridge_to_next`) plus top-level `bridges[]`.
- `takes.json` — one grounded `take` per `beat_id`, with `citations[]`.
- `loopbacks.json` — one reply per qid (`role`, `reply`, `reply_zh`, optional `reply_<lang>` for any language; the renderer surfaces whatever it finds).
- `meta.json` — titles, standfirst, close line, team note; all with `_zh` twins. Optional `phases: {"<Phase>": {"color": "#7d6430", "color_dark": "#c9a961", "label_zh": "…"}}` — otherwise phases, filters, legend, and colours derive from the beats in your data.

## Voice

The replies and takes must sound like the speaker, because they answer in the speaker's name. Bring your own voice profile and review loop: the workflow runners accept `COUNCIL_PROTOCOL`, `VOICE_PROFILE`, `VOICE_BASE`, and `VOICE_ZH_TW` environment variables pointing at your equivalents. The briefs state what the reviews must guarantee; who performs them is up to you.

## License

[CC0 1.0](LICENSE). Dedicated to the public domain by [Audrey Tang](https://audreyt.org/) and collaborators.

以鄰人身分的一個請求：一年之內，發表一個你自己的閉環，附上收據，把連結寄來。
隣人としてのお願いをひとつ。一年以内に、あなた自身の閉じたループを一つ、レシート付きで公開して、リンクを送ってください。
One request, offered as a neighbour: within one year, publish one closed loop of your own, with its receipt, and send the link.
