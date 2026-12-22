import {clean,assist,qualify,defaults,timing,type Inquiry,type Priority,type Rules} from './engine.ts'
import data from '../data/leads.json'
import examples from '../data/scenarios.json'
export const scenarios=examples.map(clean)
export const stages=['New','In review','Contacted','Booked','Closed']
export const owners=['Unassigned','Elise Taylor','Sam Roy','Theo Lane']
export const hour=3600000
export type Event={at:number;text:string}
export type Lead=Inquiry&ReturnType<typeof qualify>&ReturnType<typeof assist>&{
  id:string;created:number;prepSeconds:number;status:string;owner:string;due:number|null;history:Event[];
  override?:Priority;approved:boolean;rules:Rules
}
export type State={leads:Lead[];rules:Rules;runs:number;duplicates:number;invalid:number}
export function createLead(input:Inquiry,rules:Rules,num:number,at=Date.now(),seconds=12):Lead {
  const l=clean(input), q=qualify(l,rules), a=assist(l,q)
  return {...l,...q,...a,rules,id:'LD-'+(1001+num),created:at,prepSeconds:seconds,status:'New',owner:owners[0],
    approved:false,due:at+a.hours*hour,history:[{at,text:'Draft prepared for review · Follow-up in '+a.hours+'h'},
    {at,text:'Qualified as '+q.priority+' · '+q.score+'/100'+(q.priority==='Hot'?' · Team alert flagged':'')},
    {at,text:'Inquiry received via '+l.source}]}
}
export function fresh():State{
  const start=new Date()
  const leads=data.map((row,i)=>{
    const t=new Date(start)
    t.setDate(t.getDate()-row.daysAgo)
    if(row.daysAgo)t.setHours(17-i%8,50-i%45,0)
    else t.setTime(start.getTime()-(i+1)*Math.min(3600000,(start.getTime()-new Date(start).setHours(0,0,0,0))/4))
    const l=createLead(row,defaults,data.length-i-1,t.getTime(),row.prepSeconds)
    l.owner=owners[(i+1)%4]
    l.status=row.status
    if(l.status!=='New'){
      l.history.unshift({at:l.created+hour/2,text:'Stage changed to '+l.status})
      if(['Booked','Closed'].includes(l.status))l.due=null
      else l.due=start.getTime()+((i%5)*14-11)*hour
    }
    return l
  })
  return {leads,rules:defaults,runs:0,duplicates:0,invalid:0}
}
export const effective=(l:Lead)=>l.override||l.priority
export const stamp=(t:number)=>new Date(t).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})
export const money=(n:number|null)=>n===null?'Unconfirmed':'$'+n.toLocaleString('en-US')
export const localDate=(t:number)=>new Date(t-new Date(t).getTimezoneOffset()*60000).toISOString().slice(0,16)
export function change(l:Lead,fields:Partial<Lead>,text:string):Lead{
  const next={...l,...fields,history:[{text,at:Date.now()},...l.history]}
  if(fields.status){
    if(['Booked','Closed'].includes(fields.status))next.due=null
    else if(!next.due)next.due=Date.now()+hour*timing(effective(next))
  }
  if(fields.draft!==undefined && !fields.approved)next.approved=false
  return next
}
export const key='lead-os:demo:1'
export function load(){
  try{
    const value=JSON.parse(localStorage.getItem(key)||'null')
    if(value?.leads?.length&&value.rules?.focus)return value as State
  }catch{}
  return fresh()
}
