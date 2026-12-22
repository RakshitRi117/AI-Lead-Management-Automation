// Optional DOM smoke test. Run after building with jsdom 23.0.1 installed.
const {JSDOM,VirtualConsole}=require('jsdom')
const assert=require('node:assert/strict')
const errors=[]
const consoleBridge=new VirtualConsole()
consoleBridge.on('jsdomError',e=>errors.push(e))
const doc=new JSDOM(require('node:fs').readFileSync('docs/index.html','utf8'),{
 runScripts:'dangerously',url:'https://example.invalid/',virtualConsole:consoleBridge,
 beforeParse(w){
  w.matchMedia=()=>({matches:true}); w.scrollTo=()=>{}
  w.HTMLDialogElement.prototype.showModal=function(){this.open=true}
  w.HTMLDialogElement.prototype.close=function(){this.open=false}
  w.Element.prototype.scrollTo=()=>{}
 }
})
const {window:w}=doc,d=w.document
const wait=(ms=15)=>new Promise(r=>setTimeout(r,ms))
const get=q=>{let el=d.querySelector(q);if(!el)throw Error('Missing '+q);return el}
const click=async(t,s='')=>{
 let buttons=[...d.querySelectorAll(s+' button')]
 let b=buttons.find(el=>el.textContent.trim()===t||el.getAttribute('aria-label')===t)
 if(!b)throw Error('Missing '+t+' in '+buttons.map(el=>el.textContent.slice(0,22)).join(' / '))
 assert.ok(!b.disabled,t+' disabled');b.click();await wait()
}
const fill=async(q,v)=>{
 const el=get(q)
 Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value').set.call(el,v)
 el.dispatchEvent(new w.Event(el.tagName==='SELECT'?'change':'input',{bubbles:true}));await wait()
}
const has=(s,t)=>assert.ok(get(s).textContent.includes(t),'Expected '+t+' in '+s)
async function waitForRecord(){
 const start=Date.now()
 while(!d.querySelector('dialog .record .score')){
  if(errors.length||Date.now()-start>10000)throw Error('Result view unavailable: '+d.querySelector('dialog')?.textContent.slice(0,140))
  await wait(30)
 }
}
async function test(){
 await wait(100)
 await click('Take the tour');await click('Next');await click('Next')
 await click('Run Automation','dialog');await waitForRecord()
 has('dialog','100');has('dialog','Hot');has('dialog','Olivia Bennett')
 await click('Review draft');await fill('#draft','Fictional revised draft for the buyer.');await click('Approve draft')
 has('dialog','Approved locally')
 await click('Manage');await fill('dialog select','Contacted');await fill('dialog label:nth-child(2) select','Sam Roy')
 await fill('dialog label:nth-child(3) select','Warm')
 await fill('dialog textarea','Confirm buyer preferences.');await click('Add note')
 await fill('dialog input[type=datetime-local]','2099-05-04T12:00');await click('Schedule')
 await click('Activity');for(const item of ['Confirm buyer preferences','Contacted','Sam Roy','Priority · Warm','Follow-up scheduled','Draft approved'])has('dialog',item)
 await click('Close')
 await click('Run Automation','.liveCard');await waitForRecord();has('dialog','already exists');has('.score','Warm')
 await click('Review draft');assert.equal(get('#draft').value,'Fictional revised draft for the buyer.')
 await click('Close')
 for(const [label,score] of [['Marketing','96'],['Exploratory','0']]){
  await click(label);await click('Run Automation','.liveCard');await waitForRecord();has('.score',score);await click('Close')
 }
 await click('Edit');await fill('input[name=name]','  ');await click('Run Automation','dialog');has('[role=alert]','name')
 await fill('input[name=name]','Mira Park');await fill('input[name=email]','mira@example.com')
 await click('Run Automation','dialog');await waitForRecord();has('dialog','Mira Park')
 await click('Open inbox');assert.equal(d.querySelectorAll('button.leadRow').length,34)
 await fill('input[type=search]','Olivia');assert.equal(d.querySelectorAll('button.leadRow').length,1)
 await click('Hot','.sorter');has('.empty','No matching');await click('Clear filters');await click('Overview')
 has('.metrics','34');await click('Scoring');await fill('input[type=number]','14000');await click('Save rules')
 has('.toast','Rules saved');await click('Workflow');has('.desk','4 new records')
 await click('Reset demo','footer');await click('Restore samples');has('.metrics','30')
 await click('Inbox');await click('New inquiry');await click('Close');await click('Back to home','footer')
 assert.equal(errors.length,0)
 console.log('PASS • tour, buyer, draft, approval, assignment, override, reminder, activity, replay, other scenarios, invalid input, custom inquiry, inbox filters, overview, settings, workflow, reset, navigation')
}
test().catch(e=>{console.error(e.message,errors.map(x=>x.message));process.exitCode=1}).finally(()=>doc.window.close())
