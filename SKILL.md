---
name: prep-questions
version: 1.1.0
description: Use when an audience question pool (Slido, Mentimeter, or any export) must become a coherent talk arc with loopback replies for every questioner and a self-contained Uncommon Ground HTML artifact with full coverage and bilingual toggle.
---


# prep-questions: question pool → uncommon-ground talk + reply for everyone

Turn a submitted-question export into one coherent conversation where **every questioner can find themselves and the reply they earned**. The pipeline *enacts* broad listening: gather diverse voices, find bridges, orphan no one.

House packs (optional; substitute your own): a **council** protocol — several models in named critic seats, hardened until all seats pass — and **voice** profiles for the speaker (plus a zh-TW glossary for stage 6b). The briefs in `references/*-brief.md` are the spec each stage must satisfy; the packs are conveniences.

## Route first

**Use when:** Slido / live-Q&A / form export exists; speaker will field questions live or wants prepared substance + shareable artifact; coverage means **N/N — every questioner**, count derived from the ingested pool.

**Not this skill:** a prepared speech without a question pool; interview prep with no export; polishing an existing draft. Those are different jobs.

## Output contract

Per event under your working directory: `questions.json` → clusters → arc → grounded takes → persona sim → `loopback/<qid>.md` + `loopbacks.json` → `_zh` fields → `uncommon-ground.html`. `verify.py` green; `node domcheck.js` on the artifact.

## Workflow (7 stages)

| # | Stage | Script / tool | Output |
|---|--------|---------------|--------|
| 0 | **Ingest** | `python3 ingest.py <in.xlsx> <out.json>` | `questions.json` — normalised, language-tagged, near-dups flagged (never dropped) |
| 1 | **Cluster** | reader agent over all questions + cross-check | `clusters.json` — 8–10 beats, ache, representative, members, bridges |
| 2 | **Arc** | council per `references/arc-brief.md`; judge synthesises | `arc.json` — ordered beats, throughline, bridges, open/close |
| 3 | **Ground** | `python3 ground.py reps.json grounded.json` | `grounded.json` — positions + archive.tw citations |
| 4 | **Forge takes** | council per `references/take-forge-brief.md` | `takes.json` — one grounded on-voice line per beat |
| 5 | **Persona sim** | council per `references/persona-sim-brief.md` | `sim/` — archetypes until all-POSITIVE + converged |
| 6 | **Loopback** | `Workflow loopback.workflow.js` with `{ workdir }` (beats from `arc.json`); then `python3 merge_loopbacks.py <wd>` | `loopback/<qid>.md` + `loopbacks.json` — **N/N**, honest to role |
| 6b | **Translate** | `Workflow translate.workflow.js` with `{ workdir }`; `python3 merge_zh.py <wd> [optional bridges data.py]` | `_zh` for beats / takes / bridges / replies + `gloss_zh` per non-zh question |
| 7 | **Assemble + verify** | `python3 assemble.py <wd> templates/uncommon-ground.html <wd>/uncommon-ground.html`; `node domcheck.js …`; `python3 verify.py <wd> [--expected=N] [--cites]` | artifact + coverage report |

Workflow args: **`workdir` required** (absolute path to the event prep dir). `beat_ids` optional — default = all `beat_id` values in `arc.json`.

## Grounding (askit-hono)

Stage 3 calls `https://ask.archive.tw/au/<question>?lang=en` (English gloss for non-English reps). Batch: set `AUDREYT_TRANSCRIPT_TOKEN` so `ground.py` sends `Authorization: Bearer …` and bypasses rate limits; without it, batches may hit 429/403.

**Endpoint down or empty:** fall back to manual search on archive.tw; record citations only from what you find; mark affected takes **UNGROUNDED** in notes — do not fabricate citations or positions.

## Voice + takes

Punchy, quotable one-liners per beat, in the speaker's own public voice; grounded in `grounded.json` (≥1 citation); answer the beat's ache; diplomatic on live geopolitics. Full beat rules: `references/take-forge-brief.md`.

## Loopback (leave no one behind)

Every questioner gets a personalised reply (≈50–110 words) showing **how their question moved the needle**, honest to role — **Crystalliser / Chorus / Bridge / Keeper** (kami's guard: identical gush for all = failure). Quote their real words; name the beat; carry the take; post under their question. `verify.py` hard-gates **N/N** (pool size), no empties, no missing roles, no boilerplate clones. English gloss per non-English question for the artifact. Method: `references/loopback-brief.md`.

## Artifact (`uncommon-ground.html`)

Self-contained HTML (Spectral / Source Sans 3 / Iansui, gold palette, Civic-AI emblem, **EN ⇄ 華文 toggle**, em-dash-free). Masthead; **landscape** (N dots: pillar colour, upvote size, non-English ring); **arc** (ache → take + citation → voices → bridge); **bridges**; **every voice** (counter: N voices → M beats → 0 left behind); close; **for the team**. `bi(en, zh)` on authored strings; `assemble.py` injects `__DATA__`, `__COUNT__`, `__PAGE_TITLE__`; `domcheck.js` runs the render script headless.

## Bilingual (full flip)

華文 mode: every authored string 華文 (title, standfirst, beats, takes, bridges, all N replies, labels). Questioner **original text stays verbatim**; **gloss flips** (EN gloss in EN mode, 華文 gloss in 華文 mode). Stage 6b + optional hand-crafted headline `_zh`. Missing `_zh` / `gloss_zh` = incomplete-bilingual failure.

Top-level bridge `_zh`: produced in the translate pass or merged from an optional bridges data module.

## Stop conditions

- `verify.py` green: full cluster + arc coverage; em-dash-free grounded takes; loopback N/N with real roles; artifact self-contained + toggle; full bilingual coverage.
- `node domcheck.js` passes on real DATA.
- Persona sim all-POSITIVE, converged.
- An adversarial reviewer approves takes on sensitive beats; a voice-truth reviewer confirms takes + sample replies are the speaker's, not a ghost's.

## Common mistakes

- Hardcoding pool size or event paths in workflows — use `workdir` + derived N.
- Skipping the shared protocol prepend on review seats.
- Fabricating archive citations when askit-hono fails.
- Chrome-only bilingual (labels flipped but beats/replies English-only).

## Files

`ingest.py` · `ground.py` · `ground_all.sh` · `assemble.py` · `merge_loopbacks.py` · `merge_zh.py` · `verify.py` · `domcheck.js` · `loopback.workflow.js` · `translate.workflow.js` · `templates/uncommon-ground.html` · `references/{arc,take-forge,persona-sim,loopback}-brief.md` · `templates/uncommon-ground.html`.