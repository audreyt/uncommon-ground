---
name: prep-questions
version: 2.0.0
description: Use when the questions of an audience (Slido, Mentimeter, Vevox, Polis, a form or any export) must become one coherent talk, a written reply for everybody who asked and an Uncommon Ground page that counts for itself who has a reply.
---

# prep-questions: the questions of an audience, one talk and a reply for everybody

Everybody who asked can find their own words and the reply they got. The page counts who has none and names them.

If `references/house.md` stands beside this file, read it first: it names the voice, the readers and the models of this house, and it wins over what is said here.

**Not this skill:** a speech without questions, an interview without an export, a finished draft that needs polish.

## Steps

`DIR` is the folder of the event. Skip what is there already and still fits the questions. `node ug.mjs check DIR` says at any time what is open.

| | Step | How | Comes out |
|---|---|---|---|
| 1 | Read | `node ug.mjs read EXPORT DIR` | `questions.json` |
| 2 | Cluster | One reader over all questions, then a second who looks only for what is in the wrong place. Every question in exactly one group. | `clusters.json` |
| 3 | Arc | `references/arc-brief.md` | `arc.json` |
| 4 | Answer | `references/take-forge-brief.md`, then `node ug.mjs sources DIR` | `takes.json` |
| 5 | Try it out | `references/persona-sim-brief.md` | `sim/`, better answers |
| 6 | Reply | `node ug.mjs roles DIR`, then `references/loopback-brief.md` | `loopback/<qid>.md` |
| 7 | Translate | `references/translate-brief.md` | `loopback/_<lang>-<beat>.json` |
| 8 | Close | `node ug.mjs gather DIR`, `check`, `build` | `uncommon-ground.html` |

The shape of every file is in `README.md`, and `example/` has one of each. `write.workflow.js` runs steps 6 and 7 in harnesses that know workflow scripts; otherwise give the brief and `DIR` to one writer. One writer for all replies is better than one for each beat: only somebody who has seen all of them avoids saying the same thing twice.

## What the program does and what is left to you

`check` finds a missing, blank or doubled reply, a question without a place or in two, a role that the talk does not bear out, a bridge with nobody on one side, a missing translation, a name that slipped into a reply, words of a question that was taken back, and the same letter under different names. The counting is proved (`core/LAWS.bend`).

It cannot know the rest. Somebody has to read for these before anything is published:

- **Is the group right?** A question that says something else than its neighbours is easily lost in a crowd.
- **Do the two sides of a bridge really pull apart?** Two questions with different words may want the same. If nobody in the pool stands on the other side, there is no bridge. Leave it out.
- **Does the reply answer this question?** Not the topic, not a neighbour.
- **Is it true?** A quotation that stands in its source can still be used for something its speaker did not mean.
- **Is it safe?** For the person who asked, and for people who are named in the question.

## Rules

- Never invent a position, a source or a quotation. An answer without a source stays without one, and the page says so.
- Never type a number that the program can count. In `meta.json` write `{asked}`, `{beats}` and `{languages}`.
- Never write `vote` before people were asked. Only then may a bridge be called uncommon ground, 罕見共識.
- Do not say that a reply was sent or read unless it was.
- Do not make `check` pass by changing what the talk says about somebody. Change the reply.
- Publishing, posting and sending need the word of the person in whose name the page speaks.
