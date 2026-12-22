import {useState} from 'react'
import {LayoutDashboard, Inbox, CalendarClock, Route, SlidersHorizontal, Play, RotateCcw, Clock, Flame, Users, Search, Bell, Activity, Home, Mail} from 'lucide-react'
import {Badge,Avatar,Brand,Flow,Modal} from './ui.tsx'
import {type Lead, type State, effective,stages,stamp} from './model.ts'
import {defaults,services,tier,sources,type Rules} from './engine.ts'
import {contact} from './Landing.tsx'
const nav=[['Overview',LayoutDashboard],['Inbox',Inbox],['Follow-ups',CalendarClock],['Workflow',Route],['Scoring',SlidersHorizontal]] as const
const filters=['All','Hot','Warm','Cold']
const count=(items:Lead[],p:string)=>items.filter(l=>effective(l)===p).length
type Props={page:string;state:State;enter:(s:string)=>void;start:()=>void;open:(l:Lead)=>void;save:(rules:Rules)=>void;reset:()=>void}
export function Workspace({page,state,enter,start,open,save,reset}:Props){
  const [confirm,ask]=useState(false),[search,query]=useState(''),[f,filter]=useState('All'),[stage,choose]=useState('All stages')
  const rows=state.leads, total=rows.length
  const pending=rows.filter(l=>l.due!==null).sort((a,b)=>a.due!-b.due!)
  const late=pending.filter(l=>l.due!<Date.now())
  const overdue=stage==='Overdue'
  const due=page==='Follow-ups'
  function visit(s:string,priority='All',status='All stages'){query('');filter(priority);choose(status);enter(s)}
  const visible=(due?pending:rows).filter(l=>(f==='All'||effective(l)===f)&&(stage==='All stages'||(overdue?l.due&&l.due<Date.now():l.status===stage))&&
    [l.name,l.company,l.email,l.service].join(' ').toLowerCase().includes(search.trim().toLowerCase()))
  return <div className="shell">
    <aside><button className="logoBtn" aria-label="LeadOS AI home" onClick={()=>enter('')}><Brand/></button>
      <div className="navlinks">{nav.map(([n,I])=><button key={n} aria-current={page===n?'page':undefined} onClick={()=>visit(n)}><I/>{n}{n==='Follow-ups'&&late.length>0&&<b>{late.length}</b>}</button>)}</div>
      <div className="sideBottom"><a href={contact}><Mail/>Contact Rakshit</a><button onClick={()=>ask(true)}><RotateCcw/>Reset demo</button><button onClick={()=>enter('')}><Home/>Back to home</button></div>
    </aside>
    <main className="desk"><div className="deskInner"><header className="between"><div><div className="eyebrow">DEMO WORKSPACE</div><h1>{page}</h1></div>
    <button onClick={start} className="btn primary"><Play fill="currentColor"/>New inquiry</button></header>
    <p className="hint">Simulated data · Browser-only workspace · No email delivery</p>
    {page==='Overview'?<>
      <div className="metrics">
      {([['Incoming leads',total,Users,'All inquiries',()=>visit('Inbox')],['Hot leads',count(rows,'Hot'),Flame,'High priority',()=>visit('Inbox','Hot')],
       ['Follow-ups',pending.length,CalendarClock,late.length+' overdue',()=>visit('Follow-ups')],
       ['Avg. draft time',(rows.reduce((n,l)=>n+l.prepSeconds,0)/total).toFixed(1)+'s',Clock,'Simulated time',()=>visit('Workflow')]] as const).map(([name,n,Icon,tip,fn])=>
        <button key={name} onClick={fn} className="panel metric"><span><Icon/>{name}</span><strong>{n}</strong><small>{tip}</small></button>)}</div>
      <div className="dashGrid"><div className="panel"><div className="between"><h2>Lead volume</h2><small>Last 7 days</small></div><Volume rows={rows}/></div>
      <div className="panel"><h2>By priority</h2><div className="donutArea"><div className="donut" style={{background:'conic-gradient(#ed796b 0 '+count(rows,'Hot')/total*100+'%, #f2b655 0 '+(1-count(rows,'Cold')/total)*100+'%, #638ee8 0)'}}><div><b>{total}</b><small>Leads</small></div></div>
      <div>{filters.slice(1).map(k=><button className="between" onClick={()=>visit('Inbox',k)} key={k}><Badge value={k}/><b>{count(rows,k)}</b></button>)}</div></div></div></div>
      <div className="dashGrid even"><Breakdown title="Pipeline" groups={stages} values={rows.map(l=>l.status)}/><Breakdown title="Lead sources" groups={sources} values={rows.map(l=>l.source)}/></div>
      <div className="dashGrid"><div className="panel"><div className="between"><h2>Recent activity</h2><button className="link" onClick={()=>visit('Inbox')}>All leads</button></div>
      {[...rows].sort((a,b)=>b.history[0].at-a.history[0].at).slice(0,5).map(l=><button key={l.id} className="row person" onClick={()=>open(l)}><Avatar l={l}/><div className="grow"><strong>{l.name}</strong><small>{l.history[0].text}</small></div><Badge value={effective(l)}/></button>)}</div>
      <div className="stack"><div className="panel"><h2><Bell/>Needs attention</h2>
      <button className="lineLink" onClick={()=>visit('Follow-ups','All','Overdue')}>{late.length} overdue reminders</button>
      <button className="lineLink" onClick={()=>visit('Inbox','Hot','New')}>{rows.filter(l=>l.status==='New'&&effective(l)==='Hot').length} new Hot leads</button></div><div className="panel"><h2><Activity/>Workflow health</h2><p className="hint">{state.runs} local runs · {state.duplicates} repeats · {state.invalid} rejected by rules</p><button className="link" onClick={()=>visit('Workflow')}>Inspect workflow</button></div></div></div>
    </>:page==='Workflow'?<>
      <div className="panel"><h2>Inquiry workflow</h2><p className="hint">Select a step to see what happens. Run a new inquiry to follow it in real time.</p><Flow/></div>
      <div className="dashGrid even"><div className="panel"><h2>Simulation log</h2><p className="hint">{state.runs} new records · {state.duplicates} duplicates · {state.invalid} rule rejections since reset.</p><p>Draft time is illustrative. Each new simulated inquiry adds 12 seconds to the sample total.</p></div>
      <div className="panel"><h2>Integration status</h2><p>Local scoring and duplicate detection are active. Templates stand in for Gemini. Sheets, Gmail and internal alerts are simulated.</p><p className="hint">The separate n8n export requires server credentials.</p></div></div>
    </>:page==='Scoring'?<Settings current={state.rules} save={save}/>:<>
      <div className="panel list"><div className="filters">
      <label className="search"><Search/><input type="search" aria-label="Search leads" placeholder="Search name or company" value={search} onChange={e=>query(e.target.value)}/></label>
      <select aria-label="Filter by status" value={stage} onChange={e=>choose(e.target.value)}>{['All stages',...(due?['Overdue']:[]),...stages.slice(0,due?3:5)].map(s=><option key={s}>{s}</option>)}</select></div>
      <div className="between sorter"><div className="tabs">{filters.map(p=><button key={p} aria-pressed={p===f} onClick={()=>filter(p)}>{p}</button>)}</div><small>{visible.length} leads</small></div>
      {due&&<button className="link mb-4" onClick={()=>choose(overdue?'All stages':'Overdue')}><CalendarClock/>{overdue?'Show all dates':'Show overdue ('+late.length+')'}</button>}
      <div className="leadRow titles"><span>Contact</span><span>Priority</span><span>Stage</span><span>Owner</span><span>{due?'Follow-up':'Received'}</span></div>
      {visible.map(l=><button key={l.id} className="leadRow" onClick={()=>open(l)}><span className="person"><Avatar l={l}/><span className="grow"><strong>{l.name}</strong><small>{l.company||l.service}</small></span></span>
      <span><Badge value={effective(l)}/><small>{l.score}/100</small></span><span>{l.status}</span><span>{l.owner}</span><span className={due&&l.due!<Date.now()?'late':''}>{stamp(due?l.due!:l.created)}{due&&l.due!<Date.now()&&<small>Overdue</small>}</span></button>)}
      {!visible.length&&<div className="empty"><Search/><h3>No matching leads</h3><button className="link" onClick={()=>visit(page)}>Clear filters</button></div>}</div></>}
    <footer className="between"><button className="link" onClick={()=>enter('')}>Back to home</button><button onClick={()=>ask(true)} className="link">Reset demo</button></footer>
    </div></main>
    {confirm&&<Modal title="Reset this demo?" close={()=>ask(false)}><p className="hint">This clears local changes, notes and new inquiries and restores the 30 examples.</p><div className="actions"><button className="btn white" onClick={()=>ask(false)}>Cancel</button><button className="btn primary" onClick={()=>{reset();ask(false);visit('Overview')}}>Restore samples</button></div></Modal>}
  </div>
}
function Volume({rows}:{rows:Lead[]}){
  const days=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return {day:d.toLocaleDateString('en-US',{weekday:'short'}),n:rows.filter(l=>new Date(l.created).toDateString()===d.toDateString()).length}})
  const max=Math.max(1,...days.map(d=>d.n))
  return <div className="bars">{days.map(d=><div key={d.day}><b>{d.n}</b><i style={{height:113*d.n/max}}/><small>{d.day}</small></div>)}</div>
}
function Breakdown({title,groups,values}:{title:string;groups:string[];values:string[]}){return <div className="panel"><h2>{title}</h2>{groups.map((s,i)=>{const v=values.filter(p=>p===s).length;return <div className="breakdown" key={s}><span>{s}</span><div><i style={{width:v/values.length*100+'%',opacity:1-i*.1}}/></div><b>{v}</b></div>})}</div>}
function Settings({current,save}:{current:Rules;save:(r:Rules)=>void}){
  const [rules,set]=useState(current),[score,slide]=useState(80)
  return <div className="dashGrid"><form className="panel" onSubmit={e=>{e.preventDefault();save(rules)}}>
    <h2>Qualification rules</h2><p className="hint">Changes apply to new inquiries. Existing records keep their original score.</p>
    <label>Target budget in USD<input type="number" required min={1} max={100000000} value={rules.threshold||''} onChange={e=>set({...rules,threshold:Number(e.target.value)})}/></label>
    <p className="hint">At target or above earns 30 points. Half the target earns 20. A smaller positive amount earns 8.</p>
    <fieldset><legend>Services your team handles · 15 points for fit</legend>{services.slice(0,5).map(s=><label className="check" key={s}><input type="checkbox" checked={rules.focus.includes(s)} onChange={e=>set({...rules,focus:e.target.checked?[...rules.focus,s]:rules.focus.filter(k=>k!==s)})}/>{s}</label>)}</fieldset>
    <div className="actions"><button className="btn primary">Save rules</button><button type="button" className="btn white" onClick={()=>set(defaults)}>Use defaults</button></div>
  </form><div className="panel"><h2>Priority preview</h2><p className="hint">Move the slider to explore routing.</p>
    <div className="between"><strong>{score} / 100</strong><Badge value={tier(score)}/></div><input aria-label="Preview score" type="range" value={score} onChange={e=>slide(+e.target.value)}/>
    <small>Cold 0–39 · Warm 40–79 · Hot 80–100</small><p>{score>=80?'Flag for team review':'No team alert'}</p>
    <p className="hint">A specific service earns 15 points. Urgency and timeline each add up to 20. Scores set review order and do not estimate the chance of a sale.</p>
    </div></div>
}
