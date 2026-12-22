import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {clean,assist,qualify,matchLead,defaults,tier} from '../src/engine.ts'
const json=p=>JSON.parse(readFileSync(p,'utf8'))
const cases=json('data/scenarios.json').map(clean)
const wf=json('automation/LeadOS-n8n.json')
const code=(name,input={},ctx={})=>{
  const src=wf.nodes.find(n=>n.name===name).parameters.jsCode
  const item=json=>({json})
  return Function('$input','$',src)({first:()=>item(input),all:()=>[item(input)]},key=>({first:()=>item(ctx[key])}))[0].json
}
test('Every seed has distinct normalized email and passes validation',()=>{
 const data=json('data/leads.json').map(clean)
 assert.equal(data.length,30);assert.equal(new Set(data.map(l=>l.email)).size,data.length)
})
test('Priority boundaries and stable scoring',()=>{
 assert.deepEqual([0,39,40,79,80,100].map(tier),['Cold','Cold','Warm','Warm','Hot','Hot'])
 assert.deepEqual(cases.map(l=>qualify(l).score),[100,96,0,64])
 for(const l of cases){
  const q=qualify(l);assert.equal(q.score,q.factors.reduce((a,f)=>a+f[1],0))
  assert.deepEqual(assist(l,q),assist(l,qualify(l)))
 }
 assert.deepEqual(qualify(cases[2]).missing,['service','budget','timeline'])
})
test('Budget thresholds, service fit and zero budget',()=>{
 const scores=[null,0,1,2499,2500,4999,5000].map(budget=>qualify({...cases[0],budget}).factors[0][1])
 assert.deepEqual(scores,[0,0,8,8,20,20,30])
 assert.equal(qualify(cases[1],{threshold:20000,focus:[]}).score,59)
})
test('Input rejection and minimization',()=>{
 for(const bad of [{email:'oops'},{email:'a@b.com\nBcc: test@example.com'},{budget:-1},{budget:1.3},{budget:'1'},{message:' '},{name:'<'},{service:'unrecognized'},{message:'a'.repeat(901)}])
   assert.throws(()=>clean({...cases[0],...bad}))
 assert.deepEqual(clean({...cases[0],privateField:'discard'}),cases[0])
})
test('Repeated emails and conflicts',()=>{
 assert.equal(matchLead(cases,clean({...cases[0],email:' OLIVIA.BENNETT@example.com '})).exact,true)
 const res=matchLead(cases,{...cases[0],budget:12})
 assert.ok(res.same);assert.equal(res.exact,false)
})
test('Workflow connections, inactive state and no send action',()=>{
 const names=wf.nodes.map(n=>n.name)
 assert.equal(new Set(names).size,names.length)
 assert.equal(wf.active,false)
 for (const [origin,links] of Object.entries(wf.connections)){
   assert.ok(names.includes(origin))
   for(const item of links.main.flat())assert.ok(names.includes(item.node))
 }
 for(const n of wf.nodes){
  assert.ok(!n.credentials)
  if(n.type.endsWith('.if'))assert.deepEqual(wf.connections[n.name].main.map(x=>x.length),[1,1])
  if(n.type.endsWith('.gmail'))assert.equal(n.parameters.resource,'draft')
  if(n.type.endsWith('.webhook'))assert.equal(n.parameters.authentication,'headerAuth')
  if(n.parameters.operation==='appendOrUpdate')assert.equal(n.parameters.options.cellFormat,'RAW')
 }
})
test('n8n extracted code matches the UI on all fixtures, rejects invalid requests and ignores transport overrides',()=>{
 for(const l of cases){
   const packet=code('Strip transport metadata',{body:{requestId:'fixture-1',...l,localOnly:true,useModel:true}})
   const data=code('Validate and normalize',packet)
   assert.ok(data.valid);assert.equal(data.localOnly,false)
   const scored=code('Qualify lead',{}, {'Validate and normalize':data})
   assert.equal(scored.score,qualify(l).score);assert.equal(scored.useModel,false)
   const ctx={'Qualify lead':scored}
   const record=code('Prepare record',{},ctx)
   assert.equal(record.draft,assist(l,qualify(l)).draft)
   assert.equal(record.stage,'reserved')
   const badAI=code('Prepare record',{candidates:[{content:{parts:[{text:'{bad'}]}}]},{'Qualify lead':{...scored,useModel:true}})
   assert.equal(badAI.analysis,'template')
   const model={draft:'A sufficiently long draft',summary:'A short summary',action:'Follow up today'}
   const goodAI=code('Prepare record',{candidates:[{content:{parts:[{text:JSON.stringify({...model,score:77})}]}}]},{'Qualify lead':{...scored,useModel:true}})
   assert.equal(goodAI.analysis,'gemini');assert.equal(goodAI.score,scored.score)
 }
 assert.equal(code('Validate and normalize',{body:cases[0]}).valid,false)
})
test('Replay state distinguishes reserved, review, conflicting body and no match',()=>{
 const x={...cases[0],requestId:'fixture-2'},ctx={'Validate and normalize':x}
 assert.equal(code('Check repeats',{},ctx).exists,false)
 assert.equal(code('Check repeats',{...x,stage:'reserved'},ctx).complete,false)
 assert.equal(code('Check repeats',{...x,stage:'review'},ctx).complete,true)
 assert.equal(code('Check repeats',{...x,stage:'review',budget:250},ctx).complete,false)
 assert.throws(()=>code('Verify draft ID',{}))
})