const clean=s=>s.trim().replace(/^(?:the|a|an)\s+/i,'').replace(/[.,;!?]+$/,'').trim()
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1)
const norm=s=>clean(s).toLowerCase()
function check(v,msg){if(!v)throw Error(msg)}
function validate(d){
 const valid=(s,n)=>typeof s==='string'&&s.length<=n
 check(valid(d.title,90)&&['lanes','flow'].includes(d.view)&&Array.isArray(d.steps)&&d.steps.length<=60,'Use up to 60 steps and a short title.')
 d.steps.forEach(s=>{
  check(valid(s.role,60)&&s.role.trim()&&valid(s.action,160)&&s.action.trim()&&Array.isArray(s.next)&&s.next.length<=20,'Each step needs a role and a short action.')
  for(let e of s.next) check(Number.isInteger(e.to)&&e.to>0&&e.to<=d.steps.length&&valid(e.label,48),'Check each connector number and label.')
 })
 return d
}
const edge=(to,label='')=>({to,label})
// Normalize conversational English separately from the verbatim transcript.
function spoken(text){
 const nums='zero one two three four five six seven eight nine ten eleven twelve'.split(' ')
 return text.trim()
  .replace(/\b(?:um+|uh+|erm+|you know|kind of|sort of|basically|pretty much)\b[, ]*/gi,' ')
  .replace(/\b(?:and\s+)?(?:no[,]? )?(?:actually[,]? |sorry[,]? )?i mean\s+/gi,' ')
  .replace(/^(?:(?:okay|ok|so|well|right|like|oh|actually|please|let's|can you|could you|i want you to|i want to|i'd like to|we need to|i think|let me explain|here's how it works|what happens is|what i want is)[,.\s]+)+/i,'')
  .replace(/\b(?:just|like)\s+(?=then|the |a |an |we |they |(?:\w+ ){1,2}\w+s\b)/gi,'')
  .replace(/\b(step|after|before|connect|disconnect|from|to|number)\s+(?:number )?(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/gi,(_,a,n)=>a+' '+nums.indexOf(n.toLowerCase()))
  .replace(/^(?:make|draw|create|build|give me|show me|show|switch to)\s+(?:me )?(?:a |an )?(?:process flow diagram|process diagram|process flow|diagram|flow diagram)(?: where| for| that shows| showing)?[,. ]+/i,'')
  .replace(/\b(?:and )?(?:after that|from there|next up|following that|once that's done|finally)[, ]+/gi,' then ')
  .replace(/\b(?:and )?then[,]?\s+(?:and )?then\b/gi,'then')
  .replace(/\b(?:and )?then[, ]+(?:we have |we get |there's )/gi,'then ')
  .replace(/^(?:first[, ]+)?(?:we have |we start (?:off )?with |it starts (?:off )?with )/i,'')
  .replace(/\b(?:goes ahead and|is going to|will need to|would have to|is responsible for|needs to|has to|is gonna|is supposed to|will|would|basically|just)\s+(?=[a-z])/gi,'')
  .replace(/[ \t]+/g,' ').trim()
}
const verbs='accept acknowledge add allocate analyze answer approve archive assign audit authorize book build call cancel check choose close collect complete confirm contact create decide deliver design dispatch document draft email enter escalate evaluate file flag forward gather generate hand inspect install issue log make notify open order pack pay pick plan prepare print process provide purchase raise receive record refund reject release reply report request resolve return review revise route schedule select send share ship sign start submit test transfer update validate verify work write'.split(' ')
const forms=new Map()
for(const v of verbs){
 for(const form of [v,v.endsWith('y')&&!v.endsWith('ay')?v.slice(0,-1)+'ies':v+(/(ch|ss)$/.test(v)?'es':'s'),v.replace(/e$/,'')+'ing',v.replace(/e$/,'')+'ed'])forms.set(form,v)
}
for(const [k,v] of Object.entries({sent:'send',submitted:'submit',submitting:'submit',paid:'pay',made:'make',wrote:'write',logged:'log',logging:'log',ran:'run',runs:'run',gets:'get',takes:'take',does:'do'}))forms.set(k,v)
function step(s,previous='Process'){
 s=clean(s.trim().replace(/^(?:(?:first|then|next|finally|afterwards|lastly|and|so|like)[, ]+)+/i,''))
 const explicit=s.match(/^(.{1,60}?)\s*:\s*(.+)$/)
 if(explicit)return {role:cap(clean(explicit[1])),action:cap(explicit[2].trim()),next:[]}
 const handoff=s.match(/^(?:(?:it|that|this|the \w+) )?(?:(?:goes|moves|gets sent|gets passed|gets handed) (?:on |over )?)?to (?:the )?(.+?)(?: (?:who|where they|to) (.+))?$/i)
 if(handoff)return {role:cap(clean(handoff[1])),action:handoff[2]?step(handoff[2]).action:'Define activity',next:[]}
 s=s.replace(/\b(?:who|that)\s+(?=\w+s\b)/gi,'')
    .replace(/\b(?:looks? (?:at|over)|takes? a look at|goes? through)\b/i,'review')
    .replace(/\b(?:gives? the go ahead|signs? off on)\b/i,'approve')
    .replace(/\b(?:does|do) the design\b/i,'design')
    .replace(/\b(?:passes|hands) (it|this|that) (?:over )?to\b/i,'send it to')
 let words=s.split(/\s+/)
 let i=words.findIndex((w,j)=>forms.has(w.toLowerCase())&&
  !(j===0&&forms.has(words[1]?.toLowerCase())))
 if(i<0)i=words.findIndex((w,j)=>j>0&&/^(?:is|are|must|can|should|shall|has|[a-z]+(?:s|ed))$/i.test(w))
 if(i<0)i=0
 let actor=words.slice(0,i).join(' ').replace(/^(?:our|the) /i,'')
 let role=!actor||actor!=='IT'&&/^(they|he|she|it|we|i|you)$/i.test(actor)?previous:actor
 let action=words.slice(i)
 action[0]=forms.get(action[0]?.toLowerCase())||action[0]
 return {role:cap(role),action:cap(action.join(' ')),next:[]}
}
function phrases(s){
 return s.split(/[\n;.]+|→|->|,?\s+(?:and\s+)?then[,\s]+|,\s*(?=\S+\s+\w+s\b)/i)
 .flatMap(part=>{
  const out=[]
  for(const phrase of part.split(/\s+and\s+/i)){
   const tokens=phrase.trim().split(/\s+/)
   const action=tokens.slice(0,4).some((w,i)=>i<tokens.length-1&&forms.has(w.toLowerCase()))
   if(out.length&&!action)out[out.length-1]+=' and '+phrase
   else out.push(phrase)
  }
  return out
 }).filter(x=>clean(x))
}
function append(d,item){
 const last=d.steps.at(-1)
 if(last&&!last.next.length)last.next.push(edge(d.steps.length+1))
 d.steps.push(item)
}
function find(d,s){
 s=norm(s).replace(/^(?:step|node|#)\s*/,'')
 if(/^\d+$/.test(s)&&d.steps[+s-1])return +s
 if(s==='last')return d.steps.length
 const matches=d.steps.map((x,i)=>[x,i+1]).filter(([x])=>[x.role,x.action].some(n=>norm(n)===s))
 check(matches.length===1,'I need a unique step number for “'+s+'”.')
 return matches[0][1]
}
function drop(d,n){
 const out=d.steps[n-1].next
 d.steps.splice(n-1,1)
 for(const s of d.steps)s.next=s.next.flatMap(e=>e.to!==n?[e]:out.filter(t=>t.to!==n).map(t=>edge(t.to,e.label||t.label))).map(e=>edge(e.to>n?e.to-1:e.to,e.label))
}
// Spoken lists often omit every delimiter. Only split when the entire
// phrase is made up of role + stage pairs, preserving ordinary sentences.
const stages=new Set('design review approval intake submission inspection verification validation testing analysis signoff planning assessment processing release dispatch delivery payment publication audit clearance production'.split(' '))
function stageList(text){
 if(text.includes(':'))return null
 const result=[],owner=[]
 for(const token of clean(text).split(/\s+/)){
  if(!owner.length&&/^(?:and|the)$/i.test(token))continue
  if(!stages.has(token.toLowerCase())||!owner.length){owner.push(token);continue}
  if(owner.at(-1).toLowerCase()==='to')owner.pop()
  if(!owner.length||owner.length>4||owner.some(w=>/^(?:if|for|it|from|to|and|then|they|with|we|you|i|is|after|before|of)$/i.test(w)||forms.has(w.toLowerCase())&&!stages.has(w.toLowerCase())))return null
  result.push({role:owner.map(cap).join(' '),action:cap(token),next:[]})
  owner.length=0
 }
 return owner.length?null:result
}
function narrative(text){
 let s=text.trim(),back=null,ending=null
 const count=s.match(/\b(\d+|two|three|four|five|six|seven|eight|nine|ten)\s+steps?$/i)
 if(count)s=s.slice(0,count.index).replace(/[,\s]+$/,'')
 const start=s.match(/\bstarts? (?:off )?with\s+/i)
 if(start&&(!start.index||/\b(?:process|workflow|diagram|flow|it|we)\b/i.test(s.slice(0,start.index))))s=s.slice(start.index+start[0].length)
 const final=s.match(/\b(?:the )?(?:final|last) step (?:should be|is|will be)\s+(.+)$/i)
 if(final){
  const last=final[1].split(/\bstart(?:s)? with\b/i)[0].trim()
  const passive=last.match(/^(?:the )?(.+?) (?:is )?(published|released|approved|delivered|archived|closed|signed|sent)(?: by (.+))?$/i)
  if(passive){
   const verb={published:'Publish',released:'Release',approved:'Approve',delivered:'Deliver',archived:'Archive',closed:'Close',signed:'Sign',sent:'Send'}[passive[2].toLowerCase()]
   ending={role:cap(passive[3]||'Unassigned'),action:verb+' '+passive[1],next:[]}
  }else ending=step(last,'Unassigned')
  s=s.slice(0,final.index)
 }
 const parts=[]
 for(let part of phrases(s)){
  const original=part
  part=clean(part.replace(/^(?:it |this )?(?:progresses|moves|goes|proceeds) (?:on )?to (?:the )?/i,''))
  const loop=part.match(/(?:go(?:es)? back|return(?:s)?|sent back|send (?:it )?back) to (?:the )?(.+?)(?=\s+(?:for|at|if|when|on|whenever|in case)\b|$)/i)
  if(loop&&/\b(?:each|any|every) (?:step|review|stage)\b/i.test(part)&&/\b(?:issues?|problems?|rejected|errors?|fails?)\b/i.test(part)){
   back=clean(loop[1]);continue
  }
  const list=stageList(part)
  if(list&&(list.length>1||count||start||back||final||/\breview$/i.test(part)))parts.push(...list)
  else if(part)parts.push(original.trim())
 }
 if(ending)parts.push(ending)
 if(count){
  const expected=Number(count[1])||'zero one two three four five six seven eight nine ten'.split(' ').indexOf(count[1].toLowerCase())
  check(parts.length===expected,'I found '+parts.length+' of '+expected+' steps. Please put a pause or “then” between the activities.')
 }
 return {parts,back}
}
function linkReviews(d,role,first){
 const target=d.steps.findIndex((t,i)=>i>=first&&norm(t.role)===norm(role))
 check(target>=0,'Which step should receive the rework? I could not find '+role+'.')
 let links=0
 d.steps.forEach((t,i)=>{
  if(i<=target||!/\b(review|verify|inspect|check|approve|approval|inspection|validation|audit)\b/i.test(t.action))return
  if(t.next.length===1&&!t.next[0].label){
   t.next[0].label='Pass'
   t.next.push(edge(target+1,'Issue'))
   links++
  }
 })
 check(links,'Please specify which review should return to '+role+'.')
}

function interpret(d,input){
 let s=spoken(input)
  .replace(/^(?:all right[, ]+)?(?:so )?(?:i(?:'m| am) thinking (?:that )?|let's say |the idea is (?:that )?|what i mean is |we basically have )/i,'')
  .replace(/\b(?:it|this|that) (?:lands with|ends up with|gets routed to|gets handed off to) (?:the )?([^,;.]+?) (?:who|and they|where they) /gi,'$1 ')
  .replace(/\b(?:takes a look at|looks over|checks out)\b/gi,'reviews')
  .replace(/\b(?:gives it the green light|gives the go ahead)\b/gi,'approves it')
 check(s,'Tell me who does the first action.')
 s=s.replace(/^(?:oh[, ]+|please |can you |could you |i(?:'d like| want)(?: you)?(?: to)? )+/i,'').replace(/[.!]+$/,'')
 if(/swim\s*lane|flow\s*chart/i.test(s)){
  d.view=/swim\s*lane/i.test(s)?'lanes':'flow'
  s=s.replace(/^.*?(?:swim\s*lane(?:s| diagram)?|flow\s*chart)(?: for| with| where| showing)?[.,: ]*/i,'')
  s=s.replace(/^(?:please |can you |i want (?:you )?to )+/i,"")
  if(!s)return d
 }
 let m
 if(m=s.match(/^(?:at |from )?(?:step )?(\d+)[,: ]+if (.+?)[, ]+(?:go |send |return )?(?:back )?to (?:step )?(\d+)[, ]+(?:otherwise|else)[, ]+(?:go |send |return )?(?:back )?to (?:step )?(\d+)$/i)){
  d.steps[find(d,m[1])-1].next=[edge(find(d,m[3]),cap(m[2])),edge(find(d,m[4]),'Otherwise')]
 }
 else if(m=s.match(/^(?:move|assign)\s+(.+?)\s+to\s+(.+)$/i))d.steps[find(d,m[1])-1].role=cap(clean(m[2]))
 else if(m=s.match(/^(?:rename|change)\s+(.+?)\s+to\s+(.+)$/i)){
  if(/^(?:lane|role) /i.test(m[1])){
   const roles=d.steps.filter(t=>norm(t.role)===norm(m[1].slice(5)));check(roles.length,'No matching role.')
   roles.forEach(t=>t.role=cap(clean(m[2])))
  }else d.steps[find(d,m[1])-1].action=cap(m[2])
 }
 else if(m=s.match(/^(?:delete|remove)\s+(?:step )?(\d+)$/i))drop(d,find(d,m[1]))
 else if(m=s.match(/^(?:add|insert) (.+?) (after|before) (.+)$/i)){
  const pos=find(d,m[3])-(m[2].toLowerCase()==='before'?1:0)
  const item=step(m[1],d.steps[Math.max(0,pos-1)].role)
  for(const node of d.steps)for(const e of node.next)if(e.to>pos)e.to++
  if(m[2].toLowerCase()==='before'){
   for(const node of d.steps)for(const e of node.next)if(e.to===pos+2)e.to=pos+1
   item.next=[edge(pos+2)]
  }else{item.next=d.steps[pos-1].next;d.steps[pos-1].next=[edge(pos+1)]}
  d.steps.splice(pos,0,item)
 }
 else if(m=s.match(/^disconnect (.+?) (?:from|to) (.+)$/i)){
  const a=find(d,m[1]),b=find(d,m[2]);d.steps[a-1].next=d.steps[a-1].next.filter(e=>e.to!==b)
 }
 else if(/^(?:connect |(?:add )?(?:one |a )?connector from )/i.test(s)){
  const links=s.split(/(?:[,.] | and (?:then )?)(?=(?:add |one |a |connect))/i)
  const empty=!d.steps.length
  for(let l of links){
   const names=l.replace(/^(?:connect (?:from )?|(?:add )?(?:one |a )?connector from )/i,'').split(/\s+to\s+/i)
   check(names.length>=2,'Try “Connect 1 to 2”.')
   const ids=names.map(x=>{
    if(empty&&!/^\d+$/.test(x)&&!d.steps.some(t=>norm(t.role)===norm(x)))d.steps.push({role:cap(clean(x)),action:'Define activity',next:[]})
    return find(d,x)
   })
   ids.slice(1).forEach((to,i)=>{let arr=d.steps[ids[i]-1].next;if(!arr.some(e=>e.to===to))arr.push(edge(to))})
  }
 }
 else {
  const fresh=/^(?:new process|start over|replace process)[: ]+/i.test(s)
  if(fresh)d.steps=[]
  const add=/^(?:add|append|then|next|insert)\b/i.test(s)
  s=s.replace(/^(?:new process|start over|replace process|add(?: a step)?|append|insert)[: ]+/i,'')
  const first=d.steps.length
  const {parts:clauses,back}=narrative(s)
  check(!d.steps.length||add||fresh||clauses.length>1||s.includes(':')||typeof clauses[0]==='object'||step(s).role!=='Process','Try “Add Warehouse: Pack order” or click a step to edit it. Choose New for another process.')
  for(let part of clauses){
   const previous=d.steps.at(-1)
   const item=typeof part==="string"?step(part,previous?.role):part
   const object=previous?.action.match(/^\S+ (?:an? |the )?([\w-]+(?: [\w-]+)?)$/i)?.[1]
   if(object&&!/^(it|activity|to |from |for |a |the )/i.test(object)){
    if(/^(?:Review|Approve|Check|Verify|Reject|Pay|Submit|Send|Process|Sign|Update|Close|Validate) (?:it|this|that)\b/i.test(item.action))
     item.action=item.action.replace(/ (?:it|this|that)\b/i,' the '+object)
   }
   if(typeof part==='string'&&!part.includes(':')){
    const unclear=/\b(?:somebody|someone|something|whatever|somehow|not sure|i guess|stuff)\b/i
    check(!unclear.test(item.role+' '+item.action),'Who should handle that activity, and what do they do? Try “Finance reviews the invoice” or use an AI mode.')
    check(!(item.role==='Process'&&item.action.split(' ').length>5&&!forms.has(item.action.split(' ')[0].toLowerCase())),'I could not tell who does what. Please name the role and the action, or use an AI mode.')
   }
   const existing=d.steps.find(t=>norm(t.role)===norm(item.role))
   if(existing)item.role=existing.role
   if(item.action.length>100||item.role.length>42)throw Error('Could you break that into shorter actions? Try “Sales checks the order, then Finance sends the invoice.”')
   if(previous?.role===item.role&&previous.action==='Define activity')previous.action=item.action
   else append(d,item)
  }
  if(back)linkReviews(d,back,first)
 }
 if(d.title==='Untitled process'&&d.steps.length)d.title=d.steps[0].action==='Define activity'?d.steps[0].role+' handoff':d.steps[0].action.slice(0,70)
 return validate(d)
}
