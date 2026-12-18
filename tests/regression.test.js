import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { once } from 'node:events'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { coach } from '../src/agents/coach.js'
import { makeServer } from '../src/server.js'

test('compatible Unicode forms are deduplicated while preserving first spelling and order', () => {
 const report = coach({ topics: ['  ＶＬＡＮ ', 'vlan', ' OSPF ', 'ospf', 'DHCP'] })
 assert.deepEqual(report.findings.map(q => q.title), ['ＶＬＡＮ', 'OSPF', 'DHCP'])
 assert.equal(report.metrics.Topics, 3)
})

test('40 topics with three questions each are supported and a 41st is rejected', () => {
 const topics = Array.from({ length: 40 }, (_, i) => 'Topic ' + i)
 const report = coach({ topics, questionsPerTopic: 3 })
 assert.equal(report.metrics.Questions, 120)
 assert.equal(report.session.seconds, 10800)
 assert.equal(report.metrics['Practice time'], '180m 0s')
 assert.throws(() => coach({ topics: [...topics, 'Excess'] }), /topics/)
})

test('topic text must be nonblank and has a 100-character inclusive limit', () => {
 assert.equal(coach({ topics: ['x'.repeat(100)] }).findings[0].title.length, 100)
 assert.throws(() => coach({ topics: ['x'.repeat(101)] }), /100 characters/)
 assert.throws(() => coach({ topics: [' \t\n'] }), /nonempty/)
})

test('each focus starts with its own category and includes distinct follow-ups', () => {
 for (const [focus, sequence] of Object.entries({
  foundation: ['foundation', 'demo', 'challenge'],
  demo: ['demo', 'challenge', 'foundation'],
  challenge: ['challenge', 'foundation', 'demo']
 })) {
  const report = coach({ topics: ['Routing', 'VLAN'], mode: focus, questionsPerTopic: 3 })
  assert.deepEqual(report.findings.slice(0, 3).map(q => q.kind), sequence)
  assert.deepEqual(report.findings.slice(3).map(q => q.kind), sequence)
  assert.equal(report.session.seconds, 540)
 }
})

test('editing a returned checklist cannot mutate another card or later report', () => {
 const input = { topics: ['VLAN', 'OSPF'], mode: 'demo' }
 const first = coach(input)
 const original = first.findings[0].checklist[0]
 first.findings[0].checklist[0] = 'Personal note'
 assert.equal(first.findings[1].checklist[0], original)
 assert.equal(coach(input).findings[0].checklist[0], original)
})

test('CLI applies the selected focus and question count from an input file', async t => {
 const dir = await mkdtemp(join(tmpdir(), 'coach-regression-'))
 t.after(() => rm(dir, { recursive: true, force: true }))
 const path = join(dir, 'topics.json')
 await writeFile(path, JSON.stringify({ topics: ['Маршрутизация'], mode: 'challenge', questionsPerTopic: 2 }), 'utf8')
 const report = JSON.parse(execFileSync(process.execPath, ['src/cli.js', path], { encoding: 'utf8' }))
 assert.deepEqual(report.findings.map(q => q.kind), ['challenge', 'foundation'])
 assert.ok(report.findings.every(q => q.title === 'Маршрутизация'))
})

test('local API rejects non-string modes as bad input and recovers for a valid request', async t => {
 const server = makeServer({ model: '' }).listen(0, '127.0.0.1')
 t.after(() => new Promise(resolve => server.close(resolve)))
 await once(server, 'listening')
 const url = 'http://127.0.0.1:' + server.address().port + '/api/run/coach'
 const post = mode => fetch(url, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ input: { topics: ['VLAN'], mode } }),
  signal: AbortSignal.timeout(5000)
 })
 for (const mode of [['challenge'], { value: 'demo' }, 1]) {
  const response = await post(mode)
  assert.equal(response.status, 400)
  assert.match((await response.json()).error, /Practice mode/)
 }
 const good = await post('demo')
 assert.equal(good.status, 200)
 assert.equal((await good.json()).findings[0].kind, 'demo')
})
