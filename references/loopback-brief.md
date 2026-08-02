# Brief — Stage 6: the full loopback (leave no one behind)

Write a personalised reply to **every questioner in the pool** showing **exactly how their question moved
the needle**. Each reply is posted publicly under that person's question on Slido, and is reachable
in the artifact via their deep-link. This is the literal realisation of *"yes, I am in it, and
Audrey is speaking directly to me."* N/N (pool size from `questions.json`), zero orphans.

## Voice note — "you" is welcome here

The canon's "avoid the oracular *you*" applies to Audrey addressing a general audience. A loopback
is a **direct, personal reply to one human**, so warm second person ("your question…", "you asked…")
is exactly right. Keep the rest of the canon: comma not em-dash, conviction, plain words, one image.

## Honesty: classify the needle-moving role (do NOT flatter the whole pool alike)

kami's guard holds: if every reply gushes identically, we failed. Each question genuinely played
ONE of these roles — name the true one:

- **Crystalliser** — the take for a beat was forged from this question. "Your question is the one
  the beat is built on."
- **Chorus** — one of many who asked a version of this, which is *what made the theme load-bearing*.
  "You were one of N who asked this, and that weight is why it became a beat, not a footnote."
- **Bridge** — connected two concerns the arc had to reconcile (an uncommon-ground pair).
- **Keeper** — a lone or outlier voice that kept the arc honest, flagged a gap, or named something
  no one else did. Honour it as singular, not as filler.

## Each reply (≈50-110 words, English)

1. **Open by name**, quoting or paraphrasing *their actual words* (never hallucinate what they
   asked). For a non-English question, reference its real content faithfully.
2. **How it moved the needle** — name the beat it landed in and its role (above), concretely.
3. **The take it informed** — give them the beat's punchy line, so they leave with the answer.
4. **Warm close** — brief, grateful, forward-looking. No boilerplate sameness across replies.

## Method

- Fan out over the full pool (Workflow `pipeline`/`parallel`), each reply given: the person's question,
  their beat, the beat's take + citation, and their role. A cheaper model is fine for drafting at
  scale; the main thread spot-checks a sample and kami reviews a sample for voice + honesty.
- Key each reply by `participant_id` (fallback `qid`); write `loopback/<qid>.md` with front-matter
  (qid, name, code, beat, role) + the reply body. Also assemble `loopbacks.json` for the artifact.

## Coverage assertion (hard gate)

`verify.py` must confirm: one reply per qid (N/N); each reply is non-empty, names a real beat,
references the person's real question, carries the beat's take, and has a role tag. Any orphan or
boilerplate-clone is a failure, not a warning.
