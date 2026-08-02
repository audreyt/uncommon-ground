export const meta = {
  name: 'prep-questions-loopback',
  description: 'Write a personalised, role-honest loopback reply for every questioner, beat by beat, showing exactly how their question moved the needle.',
  phases: [
    { title: 'Reply', detail: 'one agent per beat writes its members’ loopback replies + glosses' },
  ],
}

// args: { workdir: "<abs path>", beat_ids?: ["b1", ...] }  — beat_ids default from arc.json
let A = args
if (typeof A === 'string') { try { A = JSON.parse(A) } catch (e) { A = {} } }
const workdir = A && A.workdir
if (!workdir) throw new Error('loopback.workflow.js requires args.workdir')

// Reference implementation for the Oh My Pi `Workflow` runner; any agent harness can
// follow references/loopback-brief.md manually. Point the env vars below at your own
// review protocol and speaker-voice guides (all optional except the brief).
const SKILL_DIR = process.env.UNCOMMON_GROUND_DIR || '.'
const PROTOCOL = process.env.COUNCIL_PROTOCOL || ''
const BRIEF = process.env.LOOPBACK_BRIEF || (SKILL_DIR + '/references/loopback-brief.md')
const VOICE = process.env.VOICE_PROFILE || ''
const BASE = process.env.VOICE_BASE || ''

let beatIds = (A && Array.isArray(A.beat_ids) && A.beat_ids.length) ? A.beat_ids : null
if (!beatIds) {
  const arcRaw = await read(workdir + '/arc.json')
  const arc = JSON.parse(arcRaw)
  beatIds = (arc.beats || []).map(function (b) { return b.beat_id }).filter(Boolean)
}
if (!beatIds.length) throw new Error('no beat_ids in args and arc.json has no beats')

const COUNCIL_PROTOCOL = PROTOCOL ? await read(PROTOCOL) : ''
const DISCIPLINE = `${COUNCIL_PROTOCOL}`
log('loopback: workdir=' + workdir + ', beats=' + beatIds.length)

const RET = {
  type: 'object',
  properties: {
    beat_id: { type: 'string' },
    count: { type: 'integer' },
    written: { type: 'array', items: { type: 'string' } },
  },
  required: ['beat_id', 'count', 'written'],
  additionalProperties: true,
}

phase('Reply')

const results = await parallel(beatIds.map(function (bid) {
  return function () {
    return agent(
      DISCIPLINE + '\n\n' +
      'You are writing the speaker’s personal loopback replies for ONE beat of an audience-Q&A "Uncommon Ground" session. Every questioner gets a public reply showing how their question moved the needle, so no one is left behind.\n\n' +
      'Working directory: ' + workdir + '\n' +
      'YOUR BEAT: ' + bid + '\n\n' +
      'READ (use the Read tool):\n' +
      '- ' + workdir + '/arc.json  -> find beat ' + bid + ': title, ache, the_turn, member_qids, voices_to_name, bridge_to_next; and the top-level bridges[].qids.\n' +
      '- ' + workdir + '/takes.json -> your beat’s punchy take + its citation label.\n' +
      '- ' + workdir + '/questions.json -> for each member qid: text, name, code, lang, upvotes, participant_id, dup_group.\n' +
      '- ' + workdir + '/clusters.json -> representative_qid (per cluster) and notable_singletons (for role hints).\n' +
      '- ' + BRIEF + ' -> the full method.\n' +
      ((BASE || VOICE) ? ('- ' + [BASE, VOICE].filter(Boolean).join(' and ') + ' -> voice contract.\n') : '') + '\n' +
      'For EVERY member_qid of beat ' + bid + ', write a personalised reply (about 50-110 words, event reply language) addressed to the person by name, using warm second person ("you / your", this is a direct reply). It MUST:\n' +
      '1) quote or faithfully paraphrase THEIR ACTUAL WORDS (never invent what they asked);\n' +
      '2) say how their question moved the needle, honest to its ROLE (below);\n' +
      '3) hand them your beat’s take so they leave with the answer;\n' +
      '4) close warm and brief, and VARY every reply (no boilerplate sameness, kami’s guard: if every reply gushes identically, we failed).\n\n' +
      'ROLE (assign the single true one):\n' +
      '- Crystalliser: this qid is its cluster’s representative_qid. "The beat is built on your question."\n' +
      '- Bridge: this qid appears in any bridges[].qids. "You connected two concerns the talk had to reconcile."\n' +
      '- Keeper: this qid is in clusters.notable_singletons, or is a clear lone/outlier voice. Honour it as singular, not filler.\n' +
      '- Chorus: everyone else. "You were one of N who asked a version of this, and that weight is why it became a beat." Use a real N (the beat’s member count, or the dup_group size if duplicated).\n\n' +
      'For each NON-ENGLISH member, also produce a faithful one-sentence English gloss of their question.\n\n' +
      'WRITE one file per member at ' + workdir + '/loopback/<qid>.md, YAML frontmatter then the reply body:\n' +
      '---\nqid: <qid>\nparticipant_id: <pid>\nname: <name>\ncode: <code>\nbeat_id: ' + bid + '\nrole: <Crystalliser|Bridge|Keeper|Chorus>\nlang: <lang>\ngloss: <english gloss, or leave empty for english questions>\n---\n<reply body>\n\n' +
      'VOICE: the speaker’s own public voice — comma not em-dash (do NOT use the — character anywhere); conviction over hedging; plain words; warmth is welcome.\n\n' +
      'When finished, return JSON {beat_id, count, written:[qids]} where count == number of member files you wrote.',
      { label: 'loop:' + bid, phase: 'Reply', schema: RET, model: 'default' }
    )
  }
}))

const written = results.filter(Boolean)
log('loopback wrote ' + written.reduce(function (n, r) { return n + (r.count || 0) }, 0) + ' replies across ' + written.length + ' beats')
return { beats: written }