import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import worker, {visitorId} from './worker.mjs'
const db=new DatabaseSync(':memory:')
db.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'))
const env={VISITOR_KEY:'test-only',LIMITER:{limit:()=>({success:true})},DB:{
 prepare(sql){return {first:()=>db.prepare(sql).get(),bind(...args){return {run:()=>({success:true,meta:db.prepare(sql).run(...args)})}}}}
}}
const ip='192.0.2.1'
const midnight=Date.parse('2026-12-18T16:00:00Z')
assert.notEqual(await visitorId('test-only',ip,midnight-1),await visitorId('test-only',ip,midnight))
const post=async(message,origin='https://wch727.github.io')=>{
 const req=new Request('https://example.org/api/letters/',{method:'POST',headers:{origin,'content-type':'application/json','cf-connecting-ip':ip,'user-agent':'Mobile Safari'},body:JSON.stringify({message})})
 req.cf={country:'CN'}
 return (await worker.fetch(req,env)).status
}
assert.equal(await post('bad','https://example.org'),403)
assert.equal(await post('   '),400)
assert.equal(await post('test'),201)
const count=()=>worker.fetch(new Request('https://example.org/api/letters/',{headers:{Origin:'https://wch727.github.io'}}),env).then(r=>r.json())
assert.deepEqual(await count(),{total:1})
assert.equal(await post('test'),429)
assert.equal(await post('second'),429)
const row=db.prepare('SELECT * FROM inbox').get()
assert.equal(row.device,'mobile')
assert.equal(row.country,'CN')
assert.equal(row.browser,'Safari')
assert(!JSON.stringify(row).includes(ip))
db.exec("INSERT INTO muted SELECT visitor_id,'2099-01-01' FROM letters; DELETE FROM letters")
assert.equal(await post('blocked'),429)
assert.deepEqual(await count(),{total:0})
console.log('Mailbox checks passed')
