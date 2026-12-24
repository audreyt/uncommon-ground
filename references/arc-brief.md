# Step 3: one talk out of all questions

Order the groups of `clusters.json` into one talk that somebody could give without notes. Write `arc.json`. The talk is built by the method that it speaks for: first listen to everybody, then answer.

## What uncommon ground means

Not common ground, the little that everybody shares anyway. **Uncommon ground** is a sentence on which people agree who asked for opposite things, and neither side has to give up what it came for. You can offer such a sentence. Only the people on both sides can say that it holds.

## Order

1. **Begin with what hurts, not with the topic.** Start where most of them already stand. Often that is the question with the most votes.
2. **Let each part hand over to the next** with one line. Do not work through one subject after another like a list.
3. **Put the sharpest disagreement in the middle**, with its bridge.
4. **Criticise rules and trade-offs, never people, parties or countries.** Where a question touches a live conflict, somebody who lives inside it must be able to listen.
5. **Put the most personal question near the end**, and close with something that people can do.

Four to ten parts. A hearing with 40 questions needs fewer than a summit with 300.

## Each beat

```json
{
  "beat_id": "b1", "order": 1, "cluster_id": "c1", "phase": "…",
  "title": "short, in words that an asker would use",
  "ache": "what these people need, in one sentence",
  "the_turn": "how the talk looks at it differently from here on",
  "member_qids": ["every question of the group"],
  "voices_to_name": ["one to four that are quoted here"],
  "bridge_to_next": "one line"
}
```

The `representative_qid` of the cluster is the question on which the beat is built. Choose it for what it says and not for its votes. Whoever asked it will be told so.

## Bridges

```json
{
  "tension": "Later buses, or quiet nights",
  "a": ["q001", "q004"], "b": ["q003", "q005"],
  "says": "One sentence that people on both sides could agree with.",
  "resolved_in": "b2", "note": "optional"
}
```

Find the people first and the tension after them. For each side name the questions whose askers want that side, and read them again: would the asker nod? If you find nobody for one side, there is no bridge, however well it sounds. A dilemma that one person describes is not two sides.

`vote` stays out. It is added when people on both sides were asked about `says`: `{ "asked": "the very sentence", "on": "2027-03-18", "a": { "yes": 7, "all": 9 }, "b": { "yes": 5, "all": 6 } }`. Everybody who answered counts in `all`, also those who could not decide. If the page speaks a second language, add the sentence as people read it there: `asked_zh`.

## Who reads it

Draft at least three orders and compare them. Then one reader asks whether the talk speaks *with* the people who asked or about them. Another asks what a hostile listener would quote. One person decides.

## Done when

- `node ug.mjs check DIR` finds no question without a place, and no bridge with one side.
- You can say in one sentence, from memory, what holds the talk together. That sentence is `arc_throughline`.
