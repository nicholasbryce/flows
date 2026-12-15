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
function step(s,previous='Process'){
 s=clean(s.replace(/^(first|then|next|finally|afterwards|lastly)[, ]+/i,''))
 const parts=s.match(/^(.{1,60}?)\s*:\s*(.+)$/)||s.match(/^(.+?)\s+((?:is|are|has|must|will|can|should|shall|needs?|[a-z]+(?:s|ed)|send|review|order|pay|receive|make|check|sign|process|submit|approve|verify|issue|close|open|create|validate|deliver|notify|ship|assign|schedule|prepare|design|request|start|complete|collect|forward|place|dispatch|book|inspect|update|return|record|confirm|pick|pack|release)\b.*)$/i)
 let role=parts?clean(parts[1]):previous,action=parts?parts[2]:s
 if(role!=="IT" && /^(they|he|she|it|we)$/i.test(role))role=previous
 return {role:cap(role),action:cap(action.trim()),next:[]}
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
function interpret(d,input){
 let s=input.trim().replace(/^(?:oh[, ]+|please |can you |could you |i(?:'d like| want)(?: you)?(?: to)? )+/i,'').replace(/[.!]+$/,'')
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
  const clauses=s.split(/[\n;.]+|→|->|,?\s+(?:and\s+)?then\s+|,\s*(?=\S+\s+\w+s\b)/i).filter(x=>x.trim())
  check(!d.steps.length||add||fresh||clauses.length>1||s.includes(':'),'Try “Add Warehouse: Pack order” or click a step to edit it. Choose New for another process.')
  for(let part of clauses)append(d,step(part,d.steps.at(-1)?.role))
 }
 if(d.title==='Untitled process'&&d.steps.length)d.title=d.steps[0].action==='Define activity'?d.steps[0].role+' handoff':d.steps[0].action.slice(0,70)
 return validate(d)
}
