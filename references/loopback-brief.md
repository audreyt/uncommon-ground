# Step 6: a reply for everybody

Write one reply to each question in `questions.json` whose status is not `Withdrawn` or `Held`. Whoever asked should think: they read what I wrote.

Run `node ug.mjs roles DIR` first. It says what each question did in the talk, and that is not yours to choose:

- **Crystalliser**: a part of the talk was built on this question.
- **Bridge**: it stands on one side of a disagreement.
- **Keeper**: nobody else asked this. Say so, and do not treat it as a leftover.
- **Chorus**: one of several who asked for the same thing. The number is given. That many asked is why it became a part of the talk.

The page prints the role beside the reply. The reply does not have to name it, but it must not claim another. If a role seems wrong, the arc is wrong: change it there.

## Each reply, 40 to 110 words

1. **Begin with their words.** Quote or retell what they really asked. If they gave two choices, answer both.
2. **Answer.** Say yes, no, or that you do not know. If most of what they want will not happen, say that and why.
3. **Say what their question changed**, if it changed something. If it did not, leave it out.
4. **End when you are done.** No thanks for the good question.

Speak to one person: "you" is right here. Use the name only if `meta.json` says `"names": true`. Do not write that the reply was sent, that many agree or that something will happen unless you know it.

If every reply is equally delighted, you have failed. Read all openings in a row, then all endings. No two should be alike.

## Files

One file for each question, `DIR/loopback/<qid>.md`:

```
---
qid: q006
beat_id: b1
role: Chorus
gloss: Will somebody be at the stop if I am afraid to wait there alone?
---
Yes, Rosa. At the four busiest stops …
```

`gloss` says in the first language of the page, in one faithful sentence, what somebody asked in another language. Leave it out for questions in the language of the page. To answer in the asker's own language as well, add the reply as `reply_es` or the like to `loopbacks.json` after `node ug.mjs gather DIR`, and let somebody read it who speaks that language.

## Done when

- `node ug.mjs check DIR` finds no missing reply, no doubled letter and no wrong role.
- Somebody who has not written them has read every reply beside its question.
