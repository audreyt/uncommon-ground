export const meta = {
  name: 'prep-questions-translate-zh',
  description: 'Translate every authored string of the artifact into Traditional Mandarin (speaker’s voice), beat by beat: beat fields, the take, and each member’s reply + a zh gloss.',
  phases: [{ title: 'Translate', detail: 'one agent per beat produces zh-TW for the beat + its members' }],
}

// args: { workdir: "<abs path>", beat_ids?: [...] }
let A = args
if (typeof A === 'string') { try { A = JSON.parse(A) } catch (e) { A = {} } }
const workdir = A && A.workdir
if (!workdir) throw new Error('translate.workflow.js requires args.workdir')

// Reference implementation for the Oh My Pi `Workflow` runner. Optional env vars point
// at your own review protocol and zh-TW / speaker voice guides.
const PROTOCOL = process.env.COUNCIL_PROTOCOL || ''
const ZH_TW = process.env.VOICE_ZH_TW || ''
const AUDREY = process.env.VOICE_PROFILE || ''

let beatIds = (A && Array.isArray(A.beat_ids) && A.beat_ids.length) ? A.beat_ids : null
if (!beatIds) {
  const arcRaw = await read(workdir + '/arc.json')
  const arc = JSON.parse(arcRaw)
  beatIds = (arc.beats || []).map(function (b) { return b.beat_id }).filter(Boolean)
}
if (!beatIds.length) throw new Error('no beat_ids in args and arc.json has no beats')

const COUNCIL_PROTOCOL = PROTOCOL ? await read(PROTOCOL) : ''
const DISCIPLINE = `${COUNCIL_PROTOCOL}`

const RET = {
  type: 'object',
  properties: { beat_id: { type: 'string' }, members: { type: 'integer' } },
  required: ['beat_id', 'members'], additionalProperties: true,
}

phase('Translate')
log('translate-zh: ' + beatIds.length + ' beats')

await parallel(beatIds.map(function (bid) {
  return function () {
    return agent(
      DISCIPLINE + '\n\n' +
      'Translate ONE beat of the "罕見共識 / Uncommon Ground" artifact into Traditional Mandarin (華文, zh-TW), in the speaker’s own warm public voice — native Taiwanese Mandarin, not machine translation.\n\n' +
      'workdir: ' + workdir + '\nYOUR BEAT: ' + bid + '\n\n' +
      'READ (Read tool): ' + workdir + '/arc.json (beat ' + bid + '), ' + workdir + '/takes.json, ' + workdir + '/questions.json, loopback/<qid>.md for this beat’s members' + ((ZH_TW || AUDREY) ? (', ' + [ZH_TW, AUDREY].filter(Boolean).join(', ')) : '') + '.\n\n' +
      'PRODUCE faithful, in-voice 華文 (NEVER simplified) for:\n' +
      '- the beat: title_zh, ache_zh, the_turn_zh, bridge_to_next_zh, take_zh\n' +
      '- each member qid: reply_zh (English reply body → zh-TW, still personal) and gloss_zh (one-sentence 華文 gloss of their question; if lang=zh set gloss_zh to "").\n\n' +
      'Use the speaker’s locked zh-TW terms if a glossary is provided. NO em-dash (—). Warm and plain.\n\n' +
      'WRITE with the Write tool to ' + workdir + '/loopback/_zh-' + bid + '.json as JSON:\n' +
      '{"beat_id":"' + bid + '","beat":{"title_zh":"…","ache_zh":"…","the_turn_zh":"…","bridge_to_next_zh":"…","take_zh":"…"},"members":{"<qid>":{"reply_zh":"…","gloss_zh":"…"}, …}}\n\n' +
      'Return {beat_id:"' + bid + '", members:<count>}.',
      { label: 'zh:' + bid, phase: 'Translate', schema: RET, model: 'default' }
    )
  }
}))

return { done: beatIds }