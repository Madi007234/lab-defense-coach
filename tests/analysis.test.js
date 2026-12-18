import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile,mkdtemp,writeFile,mkdir,symlink,rm} from 'node:fs/promises'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {run} from '../src/core/registry.js'
const examples=JSON.parse(await readFile(new URL('../examples/fixtures.json',import.meta.url),'utf8'))
test('defense questions are deduplicated and contain supplied topics',()=>{
 const r=run('coach',{topics:['VLAN','VLAN','OSPF']})
 assert.equal(r.metrics.Questions,2);assert.match(r.findings[1].detail,/OSPF/)
})
test('challenge starts each topic with a timed troubleshooting prompt and generates distinct follow-ups',()=>{
 const r=run('coach',{topics:['VLAN','vlan','OSPF'],mode:'challenge',questionsPerTopic:2})
 assert.equal(r.metrics.Questions,4)
 assert.deepEqual(r.findings.map(f=>f.kind),['challenge','foundation','challenge','foundation'])
 assert.equal(r.session.seconds,360)
 assert.ok(r.findings.every(f=>f.checklist.length===3))
})
test('mixed mode cycles all three categories and keeps default one per topic',()=>{
 const r=run('coach',{topics:['VLAN','OSPF','DHCP']})
 assert.deepEqual(r.findings.map(f=>f.kind),['foundation','demo','challenge'])
 assert.equal(r.metrics['Practice time'],'4m 30s')
})
test('validate mode and limit the number of questions per topic',()=>{
 const topics=['ARP']
 for(const mode of ['__proto__','exam',null])assert.throws(()=>run('coach',{topics,mode}),/Practice mode/)
 for(const questionsPerTopic of ['2',null,0,4,2.5])assert.throws(()=>run('coach',{topics,questionsPerTopic}),/Questions per topic/)
})
