import {useRef,useEffect,useState,type ReactNode} from 'react'
import {X,Check,Inbox,ShieldCheck,CopyCheck,SlidersHorizontal,Sparkles,Table2,Bell,Mail,UserCheck,CalendarClock} from 'lucide-react'
import {type Inquiry} from './engine.ts'
export function Brand(){return <span className="brand"><svg width="35" height="35" viewBox="0 0 36 36" aria-hidden="true">
<defs><linearGradient id="prism" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#9e82ff"/><stop offset=".72" stopColor="#5a42dc"/></linearGradient></defs>
<path fill="url(#prism)" d="M2 22 17 14Q18 13.5 19 14L34 22Q36 23 34 24.5L19 33Q18 33.5 17 33L2 24.5Q0 23 2 22"/>
<path fill="#8e7aff" stroke="white" strokeWidth="1.5" d="M2 15 17 7Q18 6.5 19 7L34 15Q36 16 34 17.5L19 26Q18 26.5 17 26L2 17.5Q0 16 2 15"/>
<path fill="url(#prism)" stroke="white" strokeWidth="1.5" d="M2 9 17 1Q18 .5 19 1L34 9Q36 10 34 11.5L19 20Q18 20.5 17 20L2 11.5Q0 10 2 9"/></svg>LeadOS <span>AI</span></span>}
export function Avatar({l}:{l:Inquiry}){return <span aria-hidden="true" className={'avatar a'+(l.name.charCodeAt(0)%5)}>{l.name.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase()}</span>}
export function Badge({value}:{value:string}){return <span className={'badge '+value}><i/>{value}</span>}
export function Modal({title,close,children,big=false}:{title:string,close:()=>void,children:ReactNode,big?:boolean}){
  const ref=useRef<HTMLDialogElement>(null)
  useEffect(()=>{const el=ref.current!;el.showModal();return()=>el.close()},[])
  return <dialog ref={ref} aria-label={title} className={big?'big':''} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===ref.current)close()}}>
    <div className="dialogBody"><header className="between"><h2>{title}</h2><button aria-label="Close" className="icon" onClick={close}><X/></button></header>{children}</div></dialog>
}
export const steps=[
  ['Inquiry received','A fictional request arrives from the selected source.',Inbox],
  ['Validate input','Name, email, budget, message and allowed options are checked locally.',ShieldCheck],
  ['Check duplicates','One record per normalized email. A repeat returns the saved record.',CopyCheck],
  ['Qualify lead','Five rule contributions add up to a priority score out of 100.',SlidersHorizontal],
  ['AI analysis','Simulated with service-specific templates. No model request.',Sparkles],
  ['Google Sheets','Simulated register entry. The browser keeps the record locally.',Table2],
  ['Internal alert','Only Hot leads are flagged for team review. No email is sent.',Bell],
  ['Gmail draft','A local draft is prepared. There is no connection to Gmail.',Mail],
  ['Human review','Approval is required and remains pending until you review the draft.',UserCheck],
  ['Follow-up','A reminder is scheduled in this workspace. No calendar event is created.',CalendarClock]
] as const
export function Flow({active=10,duplicate=false,hot=true}:{active?:number;duplicate?:boolean;hot?:boolean}){
  const [idx,set]=usePick(active)
  return <div className="flow"><div className="flowGrid">{steps.map(([name,,I],i)=>{
    const skip=(duplicate&&i>2)||(i===6&&!hot), done=i<active
    return <button key={name} onClick={()=>set(i)} aria-pressed={idx===i} className={(i===active?'running ':done?'done ':'')+(skip?'skipped':'')}>
    <I/><span>{name}<small>{!done?i===active?'Processing':'Waiting':skip?'Skipped':i===8?'Review gate':i>=4&&i<=7?'Simulated':i===2&&duplicate?'Match found':'Local'}</small></span>{done&&!skip&&<Check/>}</button>
  })}</div><p className="explain" aria-live="polite"><strong>{steps[idx][0]} · </strong>{duplicate&&idx>2?'A matching email was found. This step is skipped to preserve your edits.':steps[idx][1]}</p></div>
}
function usePick(active:number){
  const [index,set]=useState(Math.min(active,9))
  useEffect(()=>set(Math.min(active,9)),[active])
  return [index,set] as const
}