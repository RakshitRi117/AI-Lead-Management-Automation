import {useState} from 'react'
import {Building2, Megaphone, Compass, Play, Sparkles, PencilLine, LayoutDashboard, CalendarDays, Wallet, Check, Mail, WandSparkles, Workflow, UserCheck, Inbox, SlidersHorizontal, CalendarClock, CirclePlay, MessageSquareText} from 'lucide-react'
import {Avatar,Brand,Modal} from './ui.tsx'
import {scenarios,money} from './model.ts'
import {type Inquiry,clean,services,timelines,urgency,sources} from './engine.ts'
export const contact='mailto:rakshit.chaudhary2506@gmail.com?subject=LeadOS%20AI%20workflow%20inquiry'
const original='https://rakshitri117.github.io/AI-Lead-Management-Automation/original/'
export const choices=[['Real estate',Building2],['Marketing',Megaphone],['Exploratory',Compass]] as const
export function SampleTabs({current,pick}:{current:number;pick:(i:number)=>void}){
  return <div className="tabs">{choices.map(([name,I],i)=><button key={name} aria-pressed={current===i} onClick={()=>pick(i)}><I/>{name}</button>)}</div>
}
export function Intake({sample,run,invalid}:{sample:number;run:(q:Inquiry)=>void;invalid:()=>void}){
  const [idx,pick]=useState(sample),[error,fail]=useState('')
  const item=scenarios[idx]
  return <><p className="hint">Use fictional details only. No messages will be sent.</p><SampleTabs current={idx} pick={i=>{pick(i);fail('')}}/>
  <form key={idx} onSubmit={e=>{
    e.preventDefault()
    const raw=Object.fromEntries(new FormData(e.currentTarget))
    try{run(clean({...raw,budget:raw.budget===''?null:Number(raw.budget)}))}
    catch(e){invalid();fail((e as Error).message)}
  }}>
  <div className="formGrid">
  {(['name','company','email','budget'] as const).map((key,i)=><label key={key}>{['Full name','Company or buyer type','Email','Budget in USD'][i]}
    <input name={key} defaultValue={item[key]??''} placeholder={key==='budget'?'Unconfirmed':'Optional'} type={key==='budget'?'number':key==='email'?'email':'text'} min={0} max={100000000} maxLength={[80,100,180,9][i]} required={key==='name'||key==='email'}/></label>)}
  {([['service',services],['timeline',timelines],['urgency',urgency],['source',sources]] as const).map(([key,values])=><label key={key}>{key[0].toUpperCase()+key.slice(1)}<select name={key} defaultValue={item[key]}>{values.map(o=><option key={o}>{o}</option>)}</select></label>)}
  <label className="wide">Inquiry<textarea rows={3} name="message" required minLength={10} maxLength={900} defaultValue={item.message}/></label>
  </div>{error&&<p role="alert">{error}</p>}<button className="btn primary full"><Play fill="currentColor"/>Run Automation</button></form></>
}
function Waves(){
  return <svg className="waves" viewBox="0 0 1600 770" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="light"><stop stopColor="#9581ff" stopOpacity="0"/><stop offset=".38" stopColor="#856cfa"/><stop offset=".68" stopColor="#7f57f4"/><stop offset="1" stopColor="#668aff"/></linearGradient></defs>
    {Array.from({length:54},(_,i)=><path key={i} d={'M 0 '+(490+i*5)+' C 530 '+(780-i*4)+' 680 '+(115+i*9)+' 970 '+(400+i*5)+' S 1470 '+(260+i*5)+' 1690 '+(90+i*5)} stroke="url(#light)" strokeWidth="1.25" opacity={.15+i*.004} fill="none"/>)}
  </svg>
}
type LandingProps={enter:(s:string)=>void;edit:(i:number)=>void;run:(q:Inquiry)=>void}
export function Landing({enter,edit,run}:LandingProps){
  const [sample,pick]=useState(0),[tour,step]=useState(-1),[info,show]=useState(false)
  const l=scenarios[sample]
  return <div className="landing">
    <header className="top"><div className="wrap between"><Brand/>
    <nav><a href="#workflow">How it works</a><a href="#uses">Use cases</a><button onClick={()=>show(true)}>About</button></nav>
    <button className="btn black" onClick={()=>enter('Overview')}><LayoutDashboard/>Open workspace</button></div></header>
    <main><section className="hero"><Waves/><div className="wrap heroGrid">
      <div className="pitch"><div className="kicker"><span className="pillIcon"><Sparkles/></span> Intelligent lead operations</div>
        <h1>Every inquiry.<br/><em>A clear next step.</em></h1>
        <p>See which leads need attention, why they matter and what to say next. Review every reply before it goes out.</p>
        <div className="actions"><button className="btn primary" onClick={()=>step(0)}><CirclePlay/>Take the tour</button><button className="btn white" onClick={()=>enter('Inbox')}><Inbox/>Explore inbox</button></div>
        <div className="micro"><Check/> No sign-in <span/> <Check/> Fictional data <span/> <Check/> No emails sent</div>
      </div>
      <div className="liveCard" id="demo">
        <div className="between"><h2><span className="inboxMark"><MessageSquareText/></span>Incoming inquiry</h2><span className="demoTag"><i/>Interactive demo</span></div>
        <SampleTabs current={sample} pick={pick}/>
        <div className="appear" key={sample}>
          <div className="person"><Avatar l={l}/><div className="grow"><strong>{l.name}</strong><small>{l.company}</small></div><button className="edit" onClick={()=>edit(sample)}><PencilLine/>Edit</button></div>
          <p className="quote">“{l.message}”</p>
          <div className="facts"><div><small><Wallet/>Budget{sample===1?' / month':''}</small><strong>{money(l.budget)}</strong></div><div><small><CalendarDays/>Timeline</small><strong>{l.timeline}</strong></div></div>
        </div>
        <button className="btn primary full" onClick={()=>run(l)}><Play fill="currentColor"/>Run Automation</button>
      </div>
    </div></section>
    <section className="strip" id="workflow"><div className="wrap">
      <div className="between"><h2>From inquiry to follow-up</h2><button className="link" onClick={()=>enter('Workflow')}><Workflow/>View workflow</button></div>
      <div className="track">{([['Capture',Inbox,'Collect the brief'],['Qualify',SlidersHorizontal,'Explain the score'],['Prepare',WandSparkles,'Draft a response'],['Review',UserCheck,'Get human approval'],['Follow up',CalendarClock,'Schedule a reminder']] as const).map(([t,I,b])=><div key={t}><span><I/></span><div><strong>{t}</strong><small>{b}</small></div></div>)}</div>
    </div></section>
    <section className="uses wrap" id="uses"><div className="eyebrow">USE CASES</div><h2>What needs a reply today?</h2><div className="useGrid">{([
      [1,'Marketing agencies','A launch is two weeks away. Check the monthly budget and ask what counts as a qualified lead.',Megaphone],
      [0,'Real estate','A buyer wants a viewing this week. Flag the deadline and ask about neighborhoods before offering a time.',Building2],
      [3,'Appointments','A request comes in after hours. Prepare a reply asking for two time slots without promising availability.',CalendarDays]] as const).map(([n,t,s,I])=><article key={n}><I/><h3>{t}</h3><p>{s}</p><button className="link" onClick={()=>edit(n)}><Play/>Try this inquiry</button></article>)}</div></section>
    <section className="bottom wrap between"><div><div className="eyebrow">BUILT BY RAKSHIT CHAUDHARY</div><h2>How does your team handle new leads?</h2><p>Tell me where inquiries arrive and what makes one urgent.</p></div><a className="btn black" href={contact}><Mail/>Email Rakshit</a></section></main>
    <footer className="wrap between"><span>LeadOS AI · Interactive simulation</span><button className="link" onClick={()=>show(true)}>About the prototype</button></footer>
    {tour>=0&&<Modal title="Product tour" close={()=>step(-1)}><div className="tour">
      <div className="tourProgress">{[0,1,2].map(i=><span key={i} className={tour>=i?'on':''}/>)}</div>
      <div className="eyebrow">STEP {tour+1} OF 3</div><h2>{['Start with a buyer','See why a lead is urgent','Keep the reply in your hands'][tour]}</h2>
      <p>{['Olivia needs a property consultation within three days. She has a budget and a specific request. Try running her inquiry just as it arrived.','LeadOS checks five rules. At the default settings, Olivia earns 30 points for budget, 15 for service, 20 for urgency, 20 for timing and 15 for fit. You can override the priority.','Run the example now. Watch the workflow, check the score, then select Review draft to edit the reply. Approving a draft only changes its local status.'][tour]}</p>
      <div className="between">{tour>0?<button className="btn white" onClick={()=>step(tour-1)}>Back</button>:<span/>}<button className="btn primary" onClick={()=>{if(tour<2)step(tour+1);else{step(-1);run(scenarios[0])}}}>{tour===2?'Run Automation':'Next'}</button></div>
    </div></Modal>}
    {info&&<Modal title="About LeadOS AI" close={()=>show(false)}><div className="textBlock"><p>From incoming inquiry to qualified opportunity — in one intelligent workflow.</p><p>I’m Rakshit Chaudhary. I built this demo so you can test how a team might prioritize inquiries before connecting its inbox.</p><p>Scoring, edits and reminders run in your browser. The AI assistant uses templates. Gmail, Google Sheets and team alerts are simulated here.</p>
    <a className="link" href={original+'#workflow'} target="_blank" rel="noreferrer">Original prototype and screenshots</a><a className="link" href="https://www.loom.com/share/de6646f275024ca8a25dff9e8751b17d" target="_blank" rel="noreferrer">Original Loom walkthrough</a><a className="link" href="https://github.com/RakshitRi117/AI-Lead-Management-Automation/tree/5cf0ebf8144dfbb445cfb14c80fc6f5db6f71bda" target="_blank" rel="noreferrer">Original GitHub project</a><a href={contact} className="btn primary"><Mail/>Email Rakshit</a></div></Modal>}
  </div>
}
