# Brief — Stage 5: persona simulation (harden the arc + takes)

Before anything ships, simulate how the real questioners would *receive* the arc and takes. This
catches relational wounds and dismissals that generic review misses. The guarantee we are testing:
**every kind of person who asked feels met — not flattered, met.**

## Build 8-12 archetypes spanning the pool

Derive from `clusters.json` (themes, lang_mix, sentiment_mix). Each archetype is a real
composite, grounded in specific qids. Typical set for this pool:

- The **anxious professor** worried students will fake their way through (assessment/integrity).
- The **pragmatic teacher** asking how to "ride the AI horse" without being replaced.
- The **hopeful student** who wants permission to use AI well.
- The **privacy/democracy researcher** (the privacy-vs-competitiveness, geopolitics voices).
- The **Global-South / developing-country educator** (equity, access, "developing countries").
- The **non-native speaker** asking in Japanese / Korean / Indonesian (does the arc reach them?).
- The **philosophical sceptic** (Acemoglu knowledge-collapse, world order, justice).
- The **quietly frightened one** (the personal question: does Audrey herself fear the future?).
- The **Audrey-aware sophisticate** (references Plurality, Collective Intelligence, co-creation).
- The **"just tell me which tool"** practitioner (which AI, how old to start).

## Method (loop)

1. **Simulator (`default`)** role-plays each archetype reading the arc + the take for their beat. Return,
   per archetype: a first-person reaction (2-3 sentences), a verdict **POSITIVE / MIXED /
   NEGATIVE**, and the **exact trigger line** that made them feel seen or unseen.
2. **jdd-kami (`agent(model="jdd-kami")`)** — relational-honesty / care: is any group reduced to an
   illustration, tokenised, or dismissed? Is the non-English speaker actually reached? Does the
   geopolitics beat keep faith with someone living inside that tension?
3. **Adversary (`advisor`)** — exposure on anything the simulation surfaces.
4. **Judge (main thread)** — apply fixes to `arc.json` / `takes.json`; re-run.

## Stop conditions

- All archetypes land **POSITIVE** and the set **converges** (no fix re-opens another wound).
- **False-convergence guard (kami): "if everyone says brilliant, we failed."** The target is
  genuine reception where each archetype can still *disagree on substance* without feeling
  graded, burdened, or erased. A simulation that flattens to uniform praise by hollowing the
  takes has failed — re-introduce the friction honestly.

## Output

- `sim/round-N.md` per round (reactions, verdicts, triggers, fixes).
- A final `sim/summary.md`: the archetype roster, final verdicts, and the changes the simulation
  forced into the arc and takes.
