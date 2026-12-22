// This module is dependency-free. The n8n generator embeds these exact functions.
export const services = ['Property consultation','Paid advertising','Website design','Local SEO','Appointment','General information']
export const sources = ['Website','Referral','LinkedIn','Email']
export const timelines = ['Within 3 days','Within 2 weeks','Within 30 days','Later','Undecided']
export const urgency = ['Urgent','Standard','Exploring']
export type Priority = 'Hot' | 'Warm' | 'Cold'
export type Inquiry = {
  name:string;company:string;email:string;message:string;service:string;source:string;
  budget:number|null;timeline:string;urgency:string
}
export type Rules={threshold:number; focus:string[]}
export const defaults:Rules={threshold:5000,focus:services.slice(0,5)}
export function tier(score:number):Priority {return score>=80?'Hot':score>=40?'Warm':'Cold'}
export function clean(raw:unknown):Inquiry {
  if(!raw||typeof raw!=='object'||Array.isArray(raw)) throw Error('Provide one inquiry.')
  const x=raw as Record<string,unknown>
  function field(key:string,max:number,min=1){
    const s=x[key]??''
    if(typeof s!=='string'||s.trim().length<min||s.length>max||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(s))
      throw Error('Check '+key+' ('+min+'–'+max+' characters).')
    return s.trim().replace(/\s+/g,' ')
  }
  function option(k:string,choices:string[]){
    const s=field(k,80)
    if(!choices.includes(s))throw Error('Choose a valid '+k+'.')
    return s
  }
  const email=field('email',180).toLowerCase()
  if(!/^[a-z0-9][a-z0-9._%+-]*@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(email)||email.includes('..'))throw Error('Enter a valid email address.')
  const name=field('name',80,2)
  if(!/^[\p{L}][\p{L}\p{M} .’'-]+$/u.test(name))throw Error('Check the contact name.')
  const budget=x.budget??null
  if(budget!==null&&(typeof budget!=='number'||!Number.isSafeInteger(budget)||budget<0||budget>100000000))throw Error('Enter a whole dollar budget between 0 and 100,000,000.')
  return {name,email,company:field('company',100,0),message:field('message',900,10),budget,
    service:option('service',services),source:option('source',sources),urgency:option('urgency',urgency),timeline:option('timeline',timelines)}
}
export function qualify(l:Inquiry,r:Rules=defaults){
  const b=l.budget, named=l.service!==services[5], fit=r.focus.includes(l.service)
  const missing=[!named&&'service',b===null&&'budget',l.timeline===timelines[4]&&'timeline'].filter(Boolean) as string[]
  const factors:[string,number,string][]=[
    ['Budget',b===null||b===0?0:b>=r.threshold?30:b>=r.threshold/2?20:8,
      b===null?'Unconfirmed':'$'+b.toLocaleString('en-US')+' against $'+r.threshold.toLocaleString('en-US')+' target'],
    ['Service',named?15:0,named?l.service:'Service not specified'],
    ['Urgency',[20,10,0][urgency.indexOf(l.urgency)],l.urgency],
    ['Timeline',[20,16,12,5,0][timelines.indexOf(l.timeline)],l.timeline],
    ['Business fit',fit?15:0,fit?'On the team’s service list':'Outside selected services']
  ]
  const score=factors.reduce((n,f)=>n+f[1],0)
  return {score,priority:tier(score),factors,missing}
}
export function timing(priority:Priority){return priority==='Hot'?1:priority==='Warm'?24:72}
export function assist(l:Inquiry,q:ReturnType<typeof qualify>,priority:Priority=q.priority){
  const i=services.indexOf(l.service)
  const requests=[
    'Which neighborhoods are you considering, and what time would suit you for a short consultation?',
    'Could you share your target audience and the number of qualified inquiries you’d like to generate each month?',
    'How many pages do you have in mind, and is the copy ready?',
    'Which locations do you serve, and do you have a business listing we can review?',
    'Could you share two convenient time slots and your time zone?',
    'What would you like to achieve? I can then suggest a useful starting point.'
  ]
  const action=[
    'Offer a consultation and confirm the buyer’s preferred area.',
    'Arrange a planning call to agree on audience, spend and lead quality.',
    'Confirm the scope and content before preparing a proposal.',
    'Check the local listing and suggest one practical improvement.',
    'Check availability before confirming a time.',
    'Ask about the goal before proposing a service.'
  ][i]
  const first=l.name.split(' ')[0]
  const context=l.message.length>145?l.message.slice(0,142).trimEnd()+'…':l.message
  const intro=['I’d be happy to help narrow down properties for your search.','I’d like to understand what a strong lead looks like for your team before outlining a campaign.','I’d be happy to scope the website with you.','I can help you work out how nearby customers find your business.','I can help you find a suitable time for a first appointment.','I’d be happy to walk you through the options.'][i]
  const gaps=q.missing.filter(m=>m!=='service')
  const prompt=gaps.length?' If you have a rough '+gaps.join(' and ')+' in mind, that would help too.':''
  const next=q.missing.length?'Clarify '+q.missing.join(', ')+' first. '+action:action
  const summary=(l.company||l.name)+' · '+l.service+' · '+l.timeline.toLowerCase()+'. “'+context+'”'
  const draft='Hi '+first+',\n\nThanks for reaching out. '+intro+'\n\n'+requests[i]+prompt+'\n\nBest,\nThe team'
  return {summary,subject:'Re: '+l.service,action:next,draft,hours:timing(priority)}
}
export function matchLead<T extends Inquiry>(list:T[],l:Inquiry){
  const same=list.find(x=>x.email===l.email)
  return {same,exact:!!same&&Object.keys(l).every(k=>same[k as keyof Inquiry]===l[k as keyof Inquiry])}
}