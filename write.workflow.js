export const meta = {
  name: 'uncommon-ground-write',
  description: 'Writes the replies or the translations of one event, all in one go or one writer for each beat.',
  phases: [{ title: 'Write' }],
}

// args: { workdir, skill, step: "replies" | "translation", lang?: "zh", beats?: ["b1"], each?: true, model?, read?: ["/path/to/voice.md"] }
//   workdir  the folder of the event            skill  the folder of this file
//   beats    only these, for example those that `ug.mjs check` complains about
//   each     one writer for each beat; without it one writer sees everything and repeats itself less
const a = typeof args === 'string' ? JSON.parse(args) : args
if (!a?.workdir || !a?.skill || !['replies', 'translation'].includes(a?.step)) throw new Error('needs workdir, skill and step')
if (a.step === 'translation' && !a.lang) throw new Error('needs lang')
const brief = `${a.skill}/references/${a.step === 'replies' ? 'loopback' : 'translate'}-brief.md`

phase('Write')
const write = (which, label) => agent(
  `Work in ${a.workdir}. Read ${[brief, ...(a.read ?? [])].join(', ')} first and do what the brief says for ${which}` +
  `${a.step === 'translation' ? `, into the language "${a.lang}"` : ''}. ` +
  `The questions are in questions.json, the talk in arc.json, clusters.json and takes.json${a.step === 'translation' ? ', the replies in loopback/*.md' : `; run \`node ${a.skill}/ug.mjs roles ${a.workdir}\` for the roles`}. ` +
  'Write every file that the brief asks for. Do not stop early, and do not shorten the later ones. Return the ids you have written.',
  { label, phase: 'Write', schema: { type: 'object', properties: { written: { type: 'array', items: { type: 'string' } } }, required: ['written'] }, ...(a.model ? { model: a.model } : {}) })

const beats = a.beats ?? []
if (a.each && !beats.length) throw new Error('"each" needs "beats"')
const done = a.each ? await parallel(beats.map((b) => () => write(`beat ${b}`, `${a.step} ${b}`))) : [await write(beats.length ? `the beats ${beats.join(', ')}` : 'all beats and bridges', a.step)]
return { written: done.filter(Boolean).flatMap((r) => r.written) }
