const $=id=>document.getElementById(id),blank=()=>({title:'Untitled process',view:'lanes',steps:[]})
const examples=[
'Manager: Submit hiring request. HR: Prepare contract. IT: Set up accounts. HR: Run orientation.',
'Requester: Submit request. Finance: Approve budget? Procurement: Place order. Requester: Revise request.',
'Customer: Report issue. Support: Reproduce issue. Specialist: Investigate. Support: Confirm resolution.',
'Start with engineering design then engineering review then business review then quality assurance review. Go back to engineering at each review if an issue is identified. The final step is drawing published.'
]
function sample(n){
 let a=interpret(blank(),examples[n-1]);a.title=$('sample').options[n].text
 if(n===2){a.steps[1].next=[edge(3,'Yes'),edge(4,'No')];a.steps[2].next=[];a.steps[3].next=[edge(2,'Resubmit')]}
 return a
}
let d=sample(1),undo=[],redo=[],zoom=1,editing,recognizer
try{d=validate(JSON.parse(localStorage.flowdesk))}catch{}
function msg(text,me=false){
 const p=document.createElement('div');p.className='msg '+(me?'me':'bot');p.textContent=text;$('history').append(p);$('history').scrollTop=1e6
}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function wrap(s,n){
 let a=['']
 for(let word of s.split(/\s+/)){
  if((a.at(-1)+' '+word).length>n&&a.at(-1))a.push('')
  while(word.length>n){a.push(word.slice(0,n));word=word.slice(n)}
  a[a.length-1]=(a.at(-1)+' '+word).trim()
 }
 return a.filter(Boolean)
}
const colors=[['#00735c','#dff4ec'],['#435ab1','#e7edff'],['#99510c','#fff0d6'],['#864285','#f7e6f5'],['#136c87','#d9f2fa']]
function draw(){
 $('title').value=d.title;$('view').value=d.view;$('undo').disabled=!undo.length;$('redo').disabled=!redo.length
 $('svg').disabled=$('read').disabled=!d.steps.length
 try{localStorage.flowdesk=JSON.stringify(d)}catch{$('status').textContent='Save JSON to keep edits'}
 const lanes=[...new Set(d.steps.map(t=>t.role))],swim=d.view==='lanes'
 const count=d.steps.reduce((n,s)=>n+s.next.length,0)
 $('stats').textContent=[ [lanes.length,'role'],[d.steps.length,'step'],[count,'link'] ].map(([n,label])=>n+' '+label+(n===1?'':'s')).join('  ·  ')
 if(!d.steps.length){$('board').innerHTML='<div id="blank"><h2>Describe your process</h2><p>Start with who does what. Flowdesk will draw the handoffs in order.</p></div>';return}
 const cols=swim?lanes:[d.title],cw=238,width=cols.length*cw+100
 const positions=[],incoming=new Set(d.steps.flatMap(t=>t.next.map(e=>e.to)))
 let y=98
 for(let [i,t] of d.steps.entries()){
  const lane=lanes.indexOf(t.role),lines=wrap(t.action,23),h=42+lines.length*17
  positions.push({x:50+cw*((swim?lane:0)+.5),y,h,lines,lane});y+=h+64
 }
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+width+' '+y+'" font-family="Arial,sans-serif" font-size="14" fill="#192937"><defs><marker id="arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#617181"/></marker></defs><rect width="100%" height="100%" rx="12" fill="white" stroke="#cdd6db"/>'
 const text=(x,y,s,size=14,color='#182c34',weight=500)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+color+'" font-weight="'+weight+'" text-anchor="middle">'+esc(s)+'</text>'
 cols.forEach((role,i)=>{
  const x=50+i*cw,[color,pale]=colors[i%5]
  svg+='<rect x="'+x+'" width="'+cw+'" height="'+y+'" fill="'+pale+'" opacity=".28"/><rect x="'+x+'" width="'+cw+'" height="56" fill="'+pale+'"/><path d="M'+x+' 56h238" stroke="'+color+'" stroke-width="2"/>'
  let lines=wrap(role,25);lines.forEach((s,k)=>svg+=text(x+119,33+(k-(lines.length-1)/2)*15,s,lines.length>2?11:14,color,600))
 })
 d.steps.forEach((t,i)=>{
  const p=positions[i],{x,y,h}=p
  if(i===0||!incoming.has(i+1))svg+=text(x,y-10,'●  START',10,'#00735c',700)
  if(!t.next.length)svg+=text(x,y+h+22,'■  END',10,'#586677',700)
  t.next.forEach(({to,label},k)=>{
   const q=positions[to-1],sy=y+h,mid=sy+24+k*7
   if(to<=i+1){
    const row=sy+39
    const left=q.x-98,cy=q.y+q.h/2
    svg+='<path d="M'+x+' '+sy+' V'+row+' H24 V'+cy+' H'+left+'" stroke="#af5235" stroke-width="1.7" stroke-linejoin="round" fill="none" marker-end="url(#arrow)"/>'
    if(label)svg+=text(x-52,row-6,label,12,'#923d27',600)
    return
   }
   const side=width-25
   const route=to===i+2?'M'+x+' '+sy+' V'+mid+' H'+q.x+' V'+(q.y-2):'M'+x+' '+sy+' V'+mid+' H'+side+' V'+(q.y-22)+' H'+q.x+' V'+(q.y-2)
   svg+='<path d="'+route+'" stroke="#617181" stroke-width="1.7" stroke-linejoin="round" fill="none" marker-end="url(#arrow)"/>'
   if(label)svg+=text((x+(to===i+2?q.x:side))/2+(to===i+2&&x===q.x?38:0),mid-6,label,12,'#38455a',600)
  })
 })
 d.steps.forEach((t,i)=>{
  const {x,y,h,lines,lane}=positions[i],[color,pale]=colors[lane%5]
  svg+='<g role="button" tabindex="0" data-i="'+i+'" aria-label="Edit step '+(i+1)+'"><rect x="'+(x-96)+'" y="'+y+'" width="192" height="'+h+'" rx="9" fill="white" stroke="'+color+'" stroke-width="1.4"/>'
  svg+=text(x,y+19,String(i+1).padStart(2,'0')+'   /   '+(t.next.length>1?'◇ DECISION':swim?'TASK':t.role.slice(0,20)),11,color,700)
  lines.forEach((s,k)=>svg+=text(x,y+40+k*17,s,14,'#182c34',600));svg+='</g>'
 })
 $('board').innerHTML=svg+'</svg>'
 $('board').firstChild.style.width=Math.max(310,Math.min(width,$('board').clientWidth-38)*zoom)+'px'
 for(const g of $('board').querySelectorAll('g')){g.onclick=()=>openStep(+g.dataset.i);g.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();g.onclick()}}}
}
function commit(next){
 validate(next);undo.push(d);if(undo.length>60)undo.shift();redo=[];d=next;draw();preview()
}
function openStep(i){
 editing=i;let s=d.steps[i];$('owner').value=s.role;$('action').value=s.action;$('targets').value=s.next.map(e=>e.to+(e.label?': '+e.label:'')).join(', ');$('warning').textContent='';$('edit').showModal()
}
$('cancel').onclick=()=>$('edit').close()
$('remove').onclick=()=>{let a=structuredClone(d);drop(a,editing+1);commit(a);$('edit').close()}
$('ok').onclick=()=>{
 try{let a=structuredClone(d);a.steps[editing]={role:$('owner').value.trim(),action:$('action').value.trim(),next:$('targets').value.split(',').filter(x=>x.trim()).map(x=>{let [n,...label]=x.split(':');return edge(Number(n),label.join(':').trim())})};commit(a);$('edit').close()}
 catch(e){$('warning').textContent=e.message}
}
$('undo').onclick=()=>{if(undo.length){redo.push(d);d=undo.pop();draw();preview()}}
$('redo').onclick=()=>{if(redo.length){undo.push(d);d=redo.pop();draw();preview()}}
$('new').onclick=()=>{commit(blank());$('history').replaceChildren();msg('What happens first? Try “A customer submits a request. Support reviews it. Finance issues a refund.”');$('prompt').focus()}
$('sample').onchange=()=>{const n=$('sample').selectedIndex;if(n){commit(sample(n));msg(examples[n-1],true);msg(n===2?'An approval can lead to ordering or revision. Click step 2 to inspect the routes.':'Click a step or describe the change below.');$('sample').selectedIndex=0}}
$('title').onchange=()=>commit({...d,title:$('title').value.trim()||'Untitled process'})
$('view').onchange=()=>commit({...d,view:$('view').value})
$('minus').onclick=()=>{zoom=Math.max(.3,zoom-.2);draw()};$('plus').onclick=()=>{zoom=Math.min(4,zoom+.2);draw()};$('fit').onclick=()=>{zoom=1;draw()}
window.onresize=draw
function download(data,type,ext){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=d.title+'.'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
$('save').onclick=()=>download(JSON.stringify(d,null,2),'application/json','json')
$('svg').onclick=()=>download($('board').firstChild.outerHTML,'image/svg+xml','svg')
$('load').onclick=()=>$('file').click()
$('file').onchange=async e=>{try{commit(JSON.parse(await e.target.files[0].text()))}catch{msg('Choose a valid Flowdesk JSON file.')}e.target.value=''}
$('mode').onchange=()=>{$('api').hidden=$('mode').value==='local'}
if(location.protocol==='file:')$('desktop').hidden=true
else fetch('/ready').then(r=>r.json()).then(v=>{$('mode').options[1].disabled=!v.ai}).catch(()=>{})
$('prompt').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();if(!$('apply').disabled)$('chat').requestSubmit()}}
$('chat').onsubmit=async e=>{
 e.preventDefault();if(recognizer)return;const s=$('prompt').value.trim();if(!s)return
 msg(s,true);$('apply').disabled=true;$('mic').disabled=true;draft.readOnly=true
 try{
  if(/^(undo|redo)$/i.test(s))$(s.toLowerCase()).click()
  else{
   let next,original=d
   if($('mode').value==='ai'){
    msg('Interpreting your request…')
    let r=await fetch('/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({diagram:d,request:s})})
    const v=await r.json();check(r.ok,v.error);check(d===original,'The diagram changed while I was working. Please retry.')
    next=v
   }else next=interpret(structuredClone(d),s)
   commit(next);msg($('stats').textContent+'. '+(d.steps.some(x=>x.action==='Define activity')?'I left placeholder tasks where only roles were given.':'Click any step to adjust its owner, wording or connectors.'))
  }
  if(d.steps.some(t=>t.role==='Unassigned'))msg('One or more owners were missing. Click an unassigned step to choose its role.')
  $('prompt').value=''
 }catch(err){msg(err.message)}
 finally{$('apply').disabled=false;$('mic').disabled=false;draft.readOnly=false;preview()}
}
let consent=false, previewTimer
const draft=$('prompt'), feedback=$('draft')
function preview(){
 clearTimeout(previewTimer)
 const s=draft.value.trim()
 feedback.hidden=!s
 if(!s)return
 if($('mode').value==='ai'){
  feedback.textContent='Ready for AI interpretation on Apply. No partial text is sent to OpenAI.'
  return
 }
 try{
  if(/^(undo|redo)$/i.test(s)){feedback.textContent=cap(s);return}
  const next=interpret(structuredClone(d),s)
  const rows=next.steps.flatMap((step,i)=>{
   if(JSON.stringify(step)===JSON.stringify(d.steps[i]))return []
   const links=step.next.map(x=>(x.label?x.label+' ':'')+x.to).join(', ')
   return [(i+1)+'. '+step.role+' · '+step.action+(links?' → '+links:'')]
  })
  feedback.textContent='Draft · '+next.steps.length+' steps'+(rows.length?'\n'+rows.join('\n'):' · '+(next.view==='lanes'?'Swimlanes':'Flowchart'))
  feedback.scrollTop=feedback.scrollHeight
 }catch(err){feedback.textContent=recognizer?'Listening for the next action…':err.message}
}
draft.oninput=()=>{clearTimeout(previewTimer);previewTimer=setTimeout(preview,110)}
$('mode').addEventListener('change',preview)
$('mic').onclick=()=>{
 if(recognizer){
  $('mic').textContent='Finishing…'
  recognizer.stop()
  return
 }
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!Speech)return msg('Speech recognition is unavailable. Try Chrome or Edge, or use system dictation.')
 if(!consent&&!confirm('Your browser may send audio to its speech service. Use only approved content. Enable dictation for this session?'))return
 consent=true
 const r=new Speech(),base=draft.value.trim()
 r.lang='en-US';r.continuous=true;r.interimResults=true
 let failed=false
 r.onresult=e=>{
  // Rebuild the session from the current hypotheses. Interim words can be revised.
  const parts=[base]
  for(let i=0;i<e.results.length;i++)parts.push(e.results[i][0].transcript.trim())
  draft.value=parts.filter(Boolean).join(' ').slice(0,draft.maxLength)
  draft.scrollTop=draft.scrollHeight
  draft.oninput()
 }
 function finish(){
  if(recognizer!==r)return
  recognizer=null;draft.readOnly=false;$('apply').disabled=false
  $('mic').textContent='◉ Dictate';preview()
  if(!failed&&draft.value.trim()===base)msg('No new speech detected. Check your microphone or try system dictation.')
 }
 r.onerror=e=>{failed=true;msg('Voice input stopped ('+e.error+'). Review any captured words before applying.');finish()}
 r.onend=finish
 recognizer=r;draft.readOnly=true;$('apply').disabled=true
 $('mic').textContent='■ Stop'
 try{r.start()}catch{failed=true;finish();msg('Could not start your microphone.')}
}
$('read').onclick=()=>{
 if(!window.speechSynthesis)return msg('Speech playback is unavailable in this browser.')
 if(speechSynthesis.speaking){speechSynthesis.cancel();return}
 const u=new SpeechSynthesisUtterance(d.steps.map((s,i)=>'Step '+(i+1)+'. '+s.role+'. '+s.action+'. '+s.next.map(e=>e.label+' go to '+e.to).join('. ')).join('. '))
 u.onend=u.onerror=()=>$('read').textContent='▷ Read aloud'
 $('read').textContent='■ Stop reading';speechSynthesis.speak(u)
}
for(const s of ['Insert Security: Check access after 2','Move step 3 to Operations','At step 2, if approved go to 3, otherwise go to 1','Show a flowchart']){
 const b=document.createElement('button');b.textContent=s;b.onclick=()=>{if(draft.readOnly)return;$('prompt').value=s;preview();$('prompt').focus()};$('examples').append(b)
}
draw();msg('Start with New for your own process, or edit this diagram. The local demo understands role descriptions and short commands.');msg('Try one of these edits ↓')
