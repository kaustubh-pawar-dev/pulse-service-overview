import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {clean,totals,change} from './metrics.mjs'

test('snapshot retains unique service days and flags incomplete data',()=>{
  const {rows,notes}=clean(JSON.parse(readFileSync('service-usage.json')))
  assert.equal(rows.length,239)
  assert.equal(new Set(rows.map(r=>r.service+r.date)).size,239)
  assert.equal(notes.length,6)
  assert.equal(rows.find(r=>r.date==='2026-10-19' && r.service==='payments-api').requests,95398)
  assert.equal(rows.filter(r=>r.cost_usd===null).length,1)
  const search=rows.filter(r=>r.service==='search')
  console.log(totals(rows),change(search,[...new Set(rows.map(r=>r.date))].sort()))
})
test('weighted rates and unknown readings',()=>{
  const rows=[{requests:10,errors:1,date:'a'},{requests:90,errors:0,date:'b'}]
  assert.deepEqual(totals(rows),{requests:100,errors:1,rate:1,cost:null,peak:null})
  assert.equal(change(rows,['a','b']).delta,-10)
  assert.equal(change(rows,['b','c']),null)
  assert.equal(totals([]).rate,null)
})
