const test = require('node:test')
const assert = require('node:assert/strict')
const { check } = require('../assets/checker.js')
const calls = require('./spoken-calls-dec25.cjs')

/* JP's Mac test, 2026-12-24: on a spoken call the checker missed net 30 against "net like 45", held the
   draft's $6,520 against a competitor's "5,100 a month" ("asks for $1,420 a month more"), and raised cards
   on right drafts for a floated "maybe" figure, a figure ruled out and a spoken echo of a count. */
for (const c of calls) {
  test(`${c.name}: a right draft raises nothing`, () => {
    const r = check(c.lines.join('\n'), c.right)
    assert.deepEqual(r.flags.map((f) => `${f.draftFactText} vs ${f.meetingFactText}`), [])
  })
  test(`${c.name}: a wrong draft names every wrong term once`, () => {
    const r = check(c.lines.join('\n'), c.wrong)
    const said = r.flags.map((f) => String(f.draftFactText))
    for (const w of c.want) assert.ok(said.some((s) => s.includes(w)), `${w} in ${JSON.stringify(said)}`)
    assert.equal(r.flags.length, c.want.length)
  })
}
test('the renewal: $6,520 is held against the deal\'s $6,250, never the competitor\'s 5,100', () => {
  const c = calls[0]
  const f = check(c.lines.join('\n'), c.wrong).flags.find((x) => x.type === 'Amount')
  assert.equal(f.meetingFactText, '$6,250')
  assert.equal(f.confidence, 'High')
})
test('"net like 45" is read as net 45', () => {
  const f = check('Payment terms are net like 45.', 'Payment terms are net 30.').flags.find((x) => /net/.test(x.draftFactText || ''))
  assert.ok(f, 'caught'); assert.equal(f.confidence, 'High')
  assert.equal(check('Payment terms are net, um, 45.', 'Payment terms are net 45.').flags.length, 0)
})
test('the fix for a spoken term leaves the filler out', () => {
  const f = check('Payment terms are net like 45.', 'Payment terms are net 30.').flags.find((x) => /net/.test(x.draftFactText || ''))
  assert.equal(f.fix, 'Payment terms are net 45.')
})
