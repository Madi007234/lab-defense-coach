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
