# Step 7: the other languages of the page

`meta.json` lists the languages of the page. Everything in the first one needs a twin in every other: title, opening, each beat, each answer, each bridge and each reply. The questions themselves are never replaced. People see their own words, and beside them a sentence that says what was asked.

Write so that a native speaker would not notice a translation. Keep names, figures, dates, conditions and every "not". Do not add warmth that the first version does not have.

One file for each beat, `DIR/loopback/_<lang>-<beat_id>.json`:

```json
{
  "beat_id": "b1",
  "beat": { "title_zh": "…", "ache_zh": "…", "the_turn_zh": "…", "bridge_to_next_zh": "…", "take_zh": "…" },
  "members": { "q006": { "reply_zh": "…", "gloss_zh": "…" } }
}
```

`gloss_zh` is left out for a question that was asked in that language.

One file for the bridges, `DIR/loopback/_<lang>-bridges.json`, by the words of `tension`:

```json
{ "bridges": { "Later buses, or quiet nights": { "tension_zh": "…", "says_zh": "…", "note_zh": "…" } } }
```

Then `node ug.mjs gather DIR`. The texts of `meta.json` get their twins by hand. When the first version of a text changes, its twins have to change too: the program sees that one is missing, not that one is old.
