# Step 4: one answer for each part of the talk

Each beat gets ONE line in the speaker's own voice: what somebody takes home and tells a friend.

```json
{
  "beat_id": "b2",
  "take": "A late bus may pass, but it may not wake the street.",
  "citations": [{ "label": "Council minutes, 17 February 2027", "url": "https://…", "quote": "We will not put a diesel engine under anybody's window.", "lang": "en" }]
}
```

## What the line must be

1. **Short.** One sentence that can be said in one breath.
2. **The speaker's own.** If it is clever and they would never say it, it goes.
3. **Already said, or marked as new.** Look for what the speaker has said in public, and quote it word for word in `quote`. The line may say it better. It may not say something else. `node ug.mjs sources DIR` looks each quotation up. If there is nothing to quote, leave `citations` empty: the page then says that the line has no public source yet. Never fill the gap.
4. **An answer to the need, not to the topic.** Read `ache` again.
5. **Fair to both sides**, where the beat carries a bridge.
6. **Safe.** It criticises rules and trade-offs, never people, parties, products or countries.

A council uses its minutes, a company its published statements, a teacher the syllabus. For Audrey Tang, `ground.py` asks the public archive: `python3 ground.py reps.json grounded.json`, with `reps.json` as `[{ "key": "b1", "question": "…", "lang": "en" }]`. It returns passages to read, not finished answers. If it fails, search [archive.tw](https://archive.tw) by hand.

## How to find it

1. Write four to six lines for each beat. The plainest is often the truest.
2. A reader who knows the speaker keeps, kills or repairs each line. Their word on the voice decides.
3. Another reader looks for what a hostile listener would cut out and pass on.
4. One person chooses.

## Before it goes on

- Said aloud, in one breath, does it land?
- Cover the source. Is the line still what the speaker thinks?
- Does it carry one image or none? Not three.
- Would somebody read an endorsement into it?

## An example of a voice guide

Yours will differ. This is how Audrey Tang's reads:

- **A comma, no dash.** *"The singularity may be near, but the plurality is already here."*
- **Say it firmly.** No throat-clearing ("I would add one thing:") and no hedging ("what I hope to add").
- **We, us and the people**, seldom "you". A "you" that instructs sounds like an oracle.
- **Plain words before Latin ones.** *The people* and not citizens, *genuine* and not legitimate, *fake* and not forgery, *growing* and not cultivating.
- **One image from the ground.** Soil, handbrake, firebreak or garden. Pick one.
- **Her real sentences before imitations.** *Broad listening. Uncommon ground. Civic AI (仁工智慧). To give no trust is to get no trust / 信不足焉，有不信焉. Who is owed an answer, and who can give it? The future is something we free, together. Assistive, not substitutive.*
- **Close warm and a little playful** where the part allows it.
