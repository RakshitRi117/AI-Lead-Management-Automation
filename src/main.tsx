import {useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {CalendarClock,Copy,Mail,NotebookPen,ShieldCheck,Sparkles} from 'lucide-react'
import {Workspace} from './Workspace.tsx'
import {Landing,Intake} from './Landing.tsx'
import {Modal,Flow,Badge,Avatar} from './ui.tsx'
import {load,key,createLead,localDate,change,fresh,owners,stages,effective,stamp,money,type Lead,hour} from './model.ts'
import {matchLead,timing,type Priority,type Inquiry} from './engine.ts'
type Overlay='intake'|'progress'|'record'|''
function App(){
  const [state,set]=useState(load),[page,go]=useState(''),[modal,show]=useState<Overlay>(''),[sample,pick]=useState(0)
  const [id,select]=useState(''),[progress,tick]=useState(0),[repeat,duplicate]=useState(''),[toast,say]=useState(''),[memory,warn]=useState(false)
  const [now,refresh]=useState(Date.now)
  const lead=state.leads.find(l=>l.id===id)
  useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{warn(true)}},[state])
  useEffect(()=>{if(!toast)return;const t=setTimeout(()=>say(''),3000);return()=>clearTimeout(t)},[toast])
  useEffect(()=>{const t=setInterval(()=>refresh(Date.now()),30000);return()=>clearInterval(t)},[])
  useEffect(()=>{
    if(modal!=='progress')return
    const ms=matchMedia('(prefers-reduced-motion: reduce)').matches?55:300
    const timer=setTimeout(()=>{if(progress===10)show('record');else tick(progress+1)},ms)
    return()=>clearTimeout(timer)
  },[modal,progress])
  function enter(s:string){go(s);show('');window.scrollTo(0,0)}
  function edit(i=0){pick(i);show('intake')}
  function run(l:Inquiry){
    const {same,exact}=matchLead(state.leads,l)
    const item=same||createLead(l,state.rules,state.leads.length)
    set(same?{...state,duplicates:state.duplicates+1}:{...state,leads:[item,...state.leads],runs:state.runs+1})
    duplicate(same?exact?'This inquiry already exists. Showing the saved record.':'Email already in use. The existing record was kept. Use a different fictional email to try new details.':'')
    tick(0);select(item.id);show('progress')
  }
  const close=()=>show('')
  return <>
    {memory&&<div role="status" className="warning">Storage unavailable. Edits may disappear on reload.</div>}
    {page?<Workspace page={page} state={state} enter={enter} start={()=>edit()} open={l=>{select(l.id);duplicate('');show('record')}} save={rules=>{set({...state,rules});say('Rules saved for future leads')}} reset={()=>{set(fresh());say('Sample workspace restored')}}/>:<Landing enter={enter} edit={edit} run={run}/>}
    {modal==='intake'&&<Modal title="Try an inquiry" close={close}><Intake sample={sample} run={run} invalid={()=>set({...state,invalid:state.invalid+1})}/></Modal>}
    {modal==='progress'&&lead&&<Modal title="Running automation" close={()=>show('record')} big><p className="hint">Simulation · {lead.name} · No external services</p>
    <div className="meter"><i style={{width:(progress+1)*100/11+'%'}}/></div><Flow active={progress} duplicate={!!repeat} hot={lead.priority==='Hot'}/><button className="link" onClick={()=>show('record')}>Skip to result</button></Modal>}
    {modal==='record'&&lead&&<RecordView l={lead} now={now} repeat={repeat} close={close} enter={enter} update={(patch,text)=>{
      set(prev=>({...prev,leads:prev.leads.map(l=>l.id===id?change(l,patch,text):l)}))
    }}/>}
    {toast&&<div className="toast" role="status">{toast}</div>}
  </>
}
type RecordProps={l:Lead;now:number;repeat:string;close:()=>void;enter:(s:string)=>void;update:(fields:Partial<Lead>,text:string)=>void}
function RecordView({l,now,repeat,close,enter,update}:RecordProps){
  const [tab,setTab]=useState(0),[note,write]=useState(''),[draft,compose]=useState(l.draft),[copied,copy]=useState(''),[error,fail]=useState('')
  function visit(i:number){setTab(i);fail('');document.querySelector('dialog')?.scrollTo(0,0)}
  async function copyDraft(){
    try{await navigator.clipboard.writeText(l.subject+'\n\n'+draft);copy('Copied')}
    catch{const el=document.querySelector<HTMLTextAreaElement>('#draft');el?.select();copy('Selected · press Ctrl/Cmd+C')}
  }
  const dirty=draft!==l.draft, inactive=['Closed','Booked'].includes(l.status)
  return <Modal title="Lead record" close={close} big><div className="record">
    {repeat&&<p role="status" className="warning">{repeat}</p>}
    <div className="person"><Avatar l={l}/><div className="grow"><h2>{l.name}</h2><small>{l.company||'Individual'} · {l.id}</small></div><div className="score"><strong>{l.score}<small> / 100</small></strong><Badge value={effective(l)}/></div></div>
    <div className="tabs recordTabs">{['Summary','Reply draft','Manage','Activity'].map((t,i)=><button key={t} aria-pressed={i===tab} onClick={()=>visit(i)}>{t}{i===1&&dirty?' *':''}</button>)}</div>
    {tab===0&&<>
      <div className="recGrid"><div><h3>Inquiry</h3><p>{l.message}</p>
      <dl>{[['Service',l.service],['Budget',money(l.budget)],['Timeline',l.timeline],['Urgency',l.urgency],['Source',l.source],['Contact',l.email]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div>
      <div><h3>Why this score?</h3>{l.factors.map(([title,n,desc])=><div className="factor" key={title}><div><b>{title}</b><small>{desc}</small></div><strong>+{n}</strong></div>)}
      <small>Rules set {l.priority} priority.{l.override?' Team override to '+l.override+'.':''} {effective(l)==='Hot'?'Team alert flagged.':''}</small></div></div>
      <div className="assist"><h3><Sparkles/>AI assistant <small>Simulated</small></h3><p>{l.summary}</p><p><b>Next step · </b>{l.action}</p><small>Missing details · {l.missing.join(', ')||'None in the required brief'} &nbsp; · &nbsp; Suggested follow-up in {timing(effective(l))}h</small></div>
      <details><summary>Prepared reply · {l.approved?'Approved locally':'Awaiting review'}</summary><p className="pre">{l.draft}</p></details>
      <div className="actions"><button className="btn primary" onClick={()=>visit(1)}><Mail/>Review draft</button><button className="btn white" onClick={()=>visit(2)}>Manage lead</button></div>
    </>}
    {tab===1&&<><p className="hint">Gmail preview · {l.email} · {l.approved&&!dirty?'Approved locally':'Awaiting review'}</p><h3>{l.subject}</h3>
      <textarea id="draft" aria-label="Reply draft" value={draft} rows={9} maxLength={3000} onChange={e=>{compose(e.target.value);copy('')}}/>
      <div className="actions"><button disabled={!draft.trim()||(!dirty&&l.approved)} className="btn primary" onClick={()=>{update({draft,approved:true},'Draft approved locally · No message sent');fail('Draft approved. No email was sent.')}}><ShieldCheck/>Approve draft</button>
      <button className="btn white" disabled={!dirty||!draft.trim()} onClick={()=>{update({draft},'Draft edited · Review required');fail('Draft saved for review.')}}>Save changes</button>
      <button className="link" onClick={copyDraft}><Copy/>{copied||'Copy draft'}</button></div>
      <p className="hint" role="status">{dirty?'Save your edits or approve before closing.':error||'Approval records a decision here. This demo never sends email.'}</p>
      <button className="link" onClick={()=>visit(2)}><CalendarClock/>Manage follow-up</button></>}
    {tab===2&&<>
      <div className="formGrid"><label>Lead status<select value={l.status} onChange={e=>update({status:e.target.value},'Stage changed to '+e.target.value)}>{stages.map(s=><option key={s}>{s}</option>)}</select></label>
      <label>Team member<select value={l.owner} onChange={e=>update({owner:e.target.value},'Owner · '+e.target.value)}>{owners.map(s=><option key={s}>{s}</option>)}</select></label>
      <label className="wide">Priority override<select value={l.override||''} onChange={e=>update({override:(e.target.value||undefined) as Priority|undefined},'Priority · '+(e.target.value||'Restored rules'))}><option value="">Automatic · {l.priority}</option>{['Hot','Warm','Cold'].map(s=><option key={s}>{s}</option>)}</select></label></div>
      <form key={String(l.due)} onSubmit={e=>{
        e.preventDefault();const due=new Date(String(new FormData(e.currentTarget).get('date'))).getTime()
        if(!Number.isFinite(due)||due<Date.now()){fail('Choose a future date and time.');return}
        update({due},'Follow-up scheduled for '+stamp(due));fail('Follow-up scheduled.')
      }}><h3>Follow-up</h3><p className={'hint '+(l.due&&l.due<now?'late':'')}>{l.due?(l.due<now?'Overdue · ':'Scheduled · ')+stamp(l.due):inactive?'Reopen this lead to schedule a reminder.':'No reminder scheduled.'}</p>
      {!inactive&&<><label>Local date and time<input type="datetime-local" name="date" required defaultValue={localDate(l.due&&l.due>now?l.due:now+hour)}/></label><div className="actions"><button className="btn white">Schedule</button>{l.due&&<button type="button" className="link" onClick={()=>{update({due:null},'Follow-up completed');fail('Reminder completed.')}}>Mark complete</button>}</div></>}</form>
      <form onSubmit={e=>{e.preventDefault();if(note.trim()){update({},'Note · '+note.trim());write('');fail('Note added to activity.')}}}><label>Internal note<textarea rows={2} maxLength={700} placeholder="Add context for your team" value={note} onChange={e=>write(e.target.value)}/></label><button disabled={!note.trim()} className="btn primary"><NotebookPen/>Add note</button></form>
      <p role="status" className="hint">{error}</p></>}
    {tab===3&&<><h3>Activity and follow-up history</h3><ol className="timeline">{l.history.map((event,i)=><li key={i}>{event.text}<small>{stamp(event.at)}</small></li>)}</ol></>}
    <div className="recFoot between"><button className="link" onClick={()=>enter('Inbox')}>Open inbox</button><button className="link" onClick={()=>enter('Follow-ups')}>View follow-ups</button></div>
  </div></Modal>
}
createRoot(document.getElementById('root')!).render(<App/>)