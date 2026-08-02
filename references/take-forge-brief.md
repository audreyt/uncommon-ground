# Brief — Stage 4: forge the punchy one-liner "take"

Each beat is capped by ONE punchy line in Audrey's authentic voice — the thing a questioner
screenshots and a teammate quotes. It answers the beat's ache, is grounded in something she has
actually said (carry the archive.tw citation from `grounded.json`), and is diplomatically safe.

## The take spec (all must hold)

1. **Punchy + quotable** — one sentence, ideally an antithesis or a turn. Reads aloud in one
   breath. The kind of line that ends up on a slide.
2. **Authentically hers** — passes the voice canon below. If the drafter wrote a clever line she would
   never say, kill it. kami is the arbiter of "her, not a ghost."
3. **Grounded** — rooted in the `/au` answer for this beat; keep ≥1 archive.tw citation as
   provenance. The take compresses a real position; it does not invent one.
4. **Answers the ache** — speaks to the human need under the cluster, not just the topic.
5. **Bridges, not flattens** — for a tension beat, the take is the bridge that honours both sides.
6. **Diplomatically safe** — critiques mechanisms and trade-offs, never people, parties, products,
   or countries. Neutral on live geopolitics ("democracy will prevail" register, not partisan).

## Voice canon (Audrey Tang, English — from JSM edit passes)

- **Em-dash is an AI tell.** Her signature antithesis takes a **comma**, not an em-dash:
  *"The singularity may be near, but the plurality is already here."* Budget em-dashes near zero;
  vary with commas, semicolons, full stops.
- **Conviction over qualification.** Say it firmly. Insert *truly* where it belongs. Cut
  throat-clearing ("I would add one thing:") and self-hedging ("what I hope to add").
- **Avoid the oracular "you".** Prefer *we / us / I / the people*. Second person reads as an
  oracle instructing. (Voicing the audience's wound in "you" is OK if you switch to "we" for the
  cure.)
- **Plain Anglo-Saxon over Latinate/strained-poetic.** *the people* > citizens; *genuine* >
  legitimate; *fake* > forgery; *suppress* > extinguish; *growing* > cultivating; *if this path
  holds* > on this trajectory.
- **One earth-metaphor per take.** Soil / handbrake / firebreak / garden — pick one, don't stack.
  Images should rhyme, not multiply.
- **Reach for her real signatures, don't paraphrase them.** Use her actual coinages and lines:
  *broad listening*; *uncommon ground*; *Civic AI* (仁工智慧); *lottocracy*; *the steering wheel
  in our hands*; *we don't govern by hoping the accelerator behaves, we keep a handbrake ready*;
  *to give no trust is to get no trust* / 信不足焉，有不信焉; *who is owed an answer, and who can
  give it?*; *the future is something we free, together*; *plurality*; *assistive, not
  substitutive*; *the most important person is the least important person in the room*.
- **Close warm and a little playful** where the beat allows ("scroll less, sleep more, go
  greyscale"; a Spock "live long and … prosper" she lands herself).

## Forging method (council)

1. **Drafter (`slow`)** — 4-6 candidate takes per beat from the grounded material, scored on punch.
2. **Draft (main thread)** — add your own candidates; the truest line is often plainer than the
   cleverest.
3. **jdd-kami (`agent(model="jdd-kami")`)** — voice-truth filter: for each beat keep/kill/repair;
   mark the one she would actually say. kami's verdict on voice is decisive.
4. **Adversary (`advisor`)** — exposure pass on every take, hardest on the geopolitics + epistemic
   beats. Flag quote-bait and anything a hostile cut could read as endorsement.
5. **Judge (main thread)** — pick one take per beat; ensure each carries its citation and answers
   its ache. Run `pangu.pl` on any zh-TW rendering.

## Quality tests (per take, before it ships)

- Can it be said in one breath, aloud, and land?
- Strip the citation — is it still true to a real position she holds?
- Does it use a comma where a draft would reach for an em-dash?
- Is there exactly one earth-metaphor (or none), not three?
- Would a hostile screenshotter find an endorsement in it? (If yes, repair.)
- kami: "her, not a ghost"? Adversary: no unresolved exposure?
