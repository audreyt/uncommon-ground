# Uncommon Ground

**Broad listening with a receipt.** Take the questions of an audience, from Slido, Vevox, Polis, a form or a plain list, and turn them into one coherent talk, a written reply for *everybody* who asked and one page that anyone can inspect. The page counts for itself who has a reply. If somebody is left behind, it says so and names them.

**Live demo:** [audreyt.org/dd](https://audreyt.org/dd), the closing receipt of the Digital Democracy Summit 2026 in Tokyo: 266 questions across 18 rooms, answered in writing, in English, 華文 and 日本語. That page also carries a standing invitation: within one year, publish one closed loop of your own, with its receipt, and send the link.

The listening method is not owned by anyone. It is not patented. It is public infrastructure.

## Try it in a minute

You need [Node.js](https://nodejs.org) 22 or later and nothing else.

```bash
git clone https://github.com/audreyt/uncommon-ground && cd uncommon-ground
node ug.mjs build example
open example/uncommon-ground.html
```

The example is an invented hearing about night buses: 14 questions, of which one was taken back and one was held back, 12 replies and two bridges. Delete a reply from `example/loopbacks.json` and build again. The page becomes a draft and says who is left behind.

## Your own event

| Step | What you do | Command |
|---|---|---|
| 1. Read | Hand in the export. Every question gets a number that it keeps for good. | `node ug.mjs read export.xlsx mine` |
| 2. Cluster | Put every question into one group with others that ask for the same thing. | |
| 3. Arc | Order the groups into one talk. Note where questions pull apart. | |
| 4. Answer | Write one line for each part of the talk, and quote where the speaker has said it before. | `node ug.mjs sources mine` |
| 5. Try it out | Let invented readers of every kind object until the lines hold. | |
| 6. Reply | Write to everybody. Look first at what each question did in the talk. | `node ug.mjs roles mine` |
| 7. Translate | If the page speaks more than one language. | `node ug.mjs gather mine` |
| 8. Close | See what is still open, then build the page. | `node ug.mjs check mine`<br>`node ug.mjs build mine` |

Steps 2 to 7 can be done by hand in a text editor, or by any capable language model with the briefs in `references/`. Copy the files of `example/` to see their shape. `build` always writes a page, and the page is marked as a draft while anything is open. `check` fails until nothing is.

If the program does not know which column holds the questions, it lists the columns and asks. Then name it:

```bash
node ug.mjs read answers.csv mine --question "What would you ask?"
```

When you read a later export into the same folder, new questions get new numbers, and a question that has gone from the export counts as taken back.

## What the receipt promises

The rules that must not slip are written in [Bend](https://bend-lang.com) and proved: [`core/LAWS.bend`](core/LAWS.bend) says them in plain words. The same code runs when the page is made and again in the browser of everyone who opens it.

- Whoever has no reply is named, wherever they stand in the list. A blank reply is none.
- The loop does not close while somebody is without a place or a reply, stands in two places, or has two replies.
- A question that was taken back is gone from every part of the page.
- What a question did follows from the talk and not from what somebody typed: a part was built on it (**Crystalliser**), it stands on one side of a **Bridge**, it was the only one of its kind (**Keeper**) or it was one of several (**Chorus**). If more than one is true, the first counts.
- A bridge has different people on both sides. It is called uncommon ground only when at least five people on *each* side were asked about that very sentence and at least three in five agree. Nobody can agree without having answered, and no crowd on one side makes up for the other. Change the sentence, and nobody has agreed yet.
- An answer without a source says so.

It does not promise that a reply is right, that anybody agrees with it or that nobody is missing from the list. The page says that too. Nor can it stop a forger: whoever changes the page on purpose can change its counting as well. The count finds mistakes. If you doubt a page, ask for its files and build it yourself. Those are for people to judge: `check` prints what to look at.

## Before you publish

- **Names.** They stay out unless `meta.json` says `"names": true`. Did people know that their name would be public when they asked? Contact data, moods and times never leave `questions.json`.
- **Somebody at risk.** Some questions should not be published at all, from a child, from someone whose country punishes questions, or with a story that everybody in town would recognise. Set their `status` to `Held`, answer them in private, and the receipt counts them as held back.
- **A way to object.** `contact` is required. Every reply carries a link for "not what you meant, or want it gone". When you correct something, write it into `changes` with the date and build again.
- **How it was made.** Say in `made` who sorted, who wrote, who read it before you did and which tools helped.
- **Bring it back.** Post each reply where the question was asked, or send the link. `yourpage.html#q007` opens that reply.

## Files

A cluster in `clusters.json` and the part of the talk in `arc.json` that answers it:

```json
{ "id": "c1", "title": "Getting home after a late shift", "representative_qid": "q002", "member_qids": ["q001", "q002"] }
```

```json
{ "beat_id": "b1", "order": 1, "cluster_id": "c1", "title": "Getting home", "ache": "…", "member_qids": ["q001", "q002"], "voices_to_name": ["q002"] }
```

All files, with everything that they can hold:

- `questions.json`: `{ questions: [{ qid, code, lang, text, name, upvotes, status }] }`. `Withdrawn` and `Held` stay in the file and out of the page.
- `clusters.json`: `{ clusters: [{ id, title, representative_qid, member_qids }], notable_singletons: [{ qid, why }] }`.
- `arc.json`: `{ beats: [{ beat_id, order, cluster_id, phase, title, ache, the_turn, member_qids, voices_to_name, bridge_to_next }], bridges: [{ tension, a: [qid], b: [qid], says, resolved_in, note, vote: { asked, on, a: { yes, all }, b: { yes, all } } }] }`. A `vote` is added only after you have asked people on both sides. On a page in two languages it also carries `asked_zh`, the sentence as it was put to people in the second one.
- `takes.json`: `{ takes: [{ beat_id, take, citations: [{ label, url, quote, lang }] }] }`. `ug.mjs sources` looks up each `quote` at its `url` and notes the day.
- `loopbacks.json`: `{ loopbacks: [{ qid, beat_id, role, reply, gloss }] }`. `gloss` says in the language of the page what was asked in another. Add `reply_ja` and the like to answer people in their own language; it is shown first.
- `meta.json`: `title`, `event`, `standfirst`, `close_line`, `made`, `date`, `contact`, `names`, `changes: [{ date, what }]`, `avoid: [what you do not want to see in the first language, such as "—"]`, `phases: { "Phase": { label_zh } }`. In these texts `{asked}`, `{beats}` and `{languages}` are filled in from the count.

The page speaks the languages in `"languages": ["en-GB", "zh-TW"]`. The first one uses the plain fields, every other one the same fields with an ending: `title_zh`, `reply_zh`. The words of the page itself are in `lib/labels.mjs`, and `meta.json` can bring `"labels": { "fr": { … } }`.

## As a skill for agents

```bash
git clone https://github.com/audreyt/uncommon-ground ~/.agents/skills/prep-questions
```

`SKILL.md` leads through the steps. `write.workflow.js` runs steps 6 and 7 in harnesses that know workflow scripts. `ground.py` asks [ask.archive.tw](https://ask.archive.tw) what Audrey Tang has said on a question; for another speaker, use your own archive.

The replies and answers speak in somebody's name, so they have to sound like that person. Bring your own voice guide and your own readers. The briefs say what a review has to find out; who does it is up to you.

`node --test` tries the program. `core/build.sh` proves the rules again after a change.

## License

[CC0 1.0](LICENSE). Dedicated to the public domain by [Audrey Tang](https://audreyt.org/) and collaborators. The words of each question belong to the person who asked it.

以鄰人身分的一個請求：一年之內，發表一個你自己的閉環，附上收據，把連結寄來。
隣人としてのお願いをひとつ。一年以内に、あなた自身の閉じたループを一つ、レシート付きで公開して、リンクを送ってください。
One request, offered as a neighbour: within one year, publish one closed loop of your own, with its receipt, and send the link.
