# Brief — Stage 2: design the uncommon-ground arc

You are sequencing the clusters from `clusters.json` into a single **coherent, satisfying
narrative arc** for an "Ask Audrey" session. The arc is the spine of the published artifact and
of the live answers. Output `arc.json`.

## What "uncommon ground" means here

Not *common ground* (the lowest-common-denominator everyone already shares), but **uncommon
ground**: a higher bridge that lets people who asked *opposing* questions both feel answered
without either being flattened. The arc's job is to take the full ingested pool (every qid in `questions.json`) — anxious, hopeful,
sceptical, multilingual voices — and resolve them into a small number of bridges. The medium is
the message: the talk is built by the broad-listening method it describes.

## Ordering principles

1. **Open on the shared ache, not on AI.** Start where almost everyone already stands — what
   education is *for* when the world feels chaotic (the highest-upvoted opening question). Name
   the fear before the cure.
2. **Move Education → AI → Trust, but braid, don't silo.** The pillars interleave; each beat
   should hand off to the next with a one-line bridge.
3. **Put the sharpest tension in the middle, resolved by a bridge.** e.g. *prohibit vs allow AI*,
   *privacy vs competitiveness*, *access equalises vs interpretation-gap widens*. The bridge is
   the beat's gift.
4. **Handle the geopolitics beat with diplomatic neutrality** (US-China, authoritarian data,
   middle powers). Critique mechanisms and trade-offs, never people, parties, or countries.
   Audrey speaks as a bridge-builder, not a partisan.
5. **Place the personal/most-human beat near the close** (e.g. the question asking whether
   Audrey herself ever fears the future). Let the arc breathe before it lands.
6. **Close warm, hopeful, and a little playful.** Her register is a proven peer, not an oracle;
   leave the room with agency, not a warning.

## Beat shape (each entry in arc.json)

```
{
  "beat_id": "b1",
  "order": 1,
  "phase": "Education | AI | Trust",
  "cluster_id": "c1",
  "title": "...",                 // short, evocative (not the cluster's dry label)
  "ache": "...",                  // the human need this beat meets, one sentence
  "the_turn": "...",              // the reframe / bridge this beat performs
  "member_qids": [...],           // carried from the cluster (everyone in this beat)
  "voices_to_name": [...],        // qids to name-check so they feel seen
  "bridge_to_next": "..."         // one line handing off to the next beat
}
```

Plus top-level: `arc_title`, `arc_throughline` (one sentence naming the spine), `bridges`
(the 2-4 uncommon-ground tension pairs and which beats resolve them), and an `opening` and
`closing` note.

## Method (council)

- **Drafter (`slow`)** — generate 3 alternative arc orderings + throughlines (best-of-N); score
  each on coherence, emotional payoff, and how well the bridges resolve real tensions.
- **jdd-kami (`agent(model="jdd-kami")`)** — voice/care: does the arc speak *with* the questioners,
  not about them? Is anyone's ache flattened? Does the throughline sound like Audrey?
- **Adversary (`advisor`)** — exposure: does any beat's framing expose her diplomatically, or read
  as endorsing a party/country? Flag the geopolitics beat especially.
- **Judge (main thread)** — synthesise one arc; it does not have to win every vote, it has to
  cohere and stay true to her voice. Reuse your harness’s standard council invocation for
  every seat.

## Stop conditions

- Every cluster appears in exactly one beat; every qid in the pool is carried.
- The throughline can be said in one sentence from memory.
- The adversary seat flags no unresolved exposure on the sensitive beats.
- kami confirms the arc is *hers*, not a ghost's.
