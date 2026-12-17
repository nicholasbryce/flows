const test=require('node:test'),assert=require('node:assert/strict')
const parse=Function(require('node:fs').readFileSync(__dirname+'/engine.js','utf8')+'; return interpret')()
const fresh=()=>({title:'Untitled process',view:'lanes',steps:[]})
test('conversational role, action and reference',()=>{
 const d=parse(fresh(),'So like Finance kind of looks over the invoice and then they pay it')
 assert.deepEqual(d.steps.map(s=>[s.role,s.action]),[['Finance','Review the invoice'],['Finance','Pay the invoice']])
})
test('handoffs without invented tasks',()=>{
 const d=parse(fresh(),'so we have engineering that does the design and then it goes to procurement and then to the vendor')
 assert.deepEqual(d.steps.map(s=>s.role),['Engineering','Procurement','Vendor'])
 assert.equal(d.steps[1].action,'Define activity')
})
test('spoken numbers and edits',()=>{
 const d=parse(fresh(),'IT: Set up access. HR: Book orientation.')
 parse(d,'Okay, can you move step two to Training')
 assert.equal(d.steps[1].role,'Training')
 parse(d,'Insert Legal: Check rights before two')
 assert.equal(d.steps[1].role,'Legal')
 assert.equal(d.steps[0].role,'IT')
})
test('unpunctuated roles and spoken count',()=>{
 const d=parse(fresh(),'engineering design engineering review quality assurance review three steps')
 assert.deepEqual(d.steps.map(t=>[t.role,t.action]),[['Engineering','Design'],['Engineering','Review'],['Quality Assurance','Review']])
 assert.deepEqual(d.steps.map(t=>t.next.map(e=>e.to)),[[2],[3],[]])
})
test('dictated drawing process with repeated ending and shared rework rule',()=>{
 const d=parse(fresh(),'the process starts with engineering design then it progresses to engineering review then business review quality assurance review then it goes back to engineering at each step if an issue is identified then the final step should be drawing published start with engineering to design then engineering review quality assurance review')
 assert.deepEqual(d.steps.map(t=>t.role),['Engineering','Engineering','Business','Quality Assurance','Unassigned'])
 assert.equal(d.steps[4].action,'Publish drawing')
 for(const i of [1,2,3])assert.deepEqual(d.steps[i].next.map(e=>e.to),[i+2,1])
 assert.equal(d.steps[4].next.length,0)
})
test('stage lists work with other departments',()=>{
 const d=parse(fresh(),'sales intake legal review finance approval three steps')
 assert.deepEqual(d.steps.map(t=>t.role),['Sales','Legal','Finance'])
})
test('informal handoff becomes a role and an action',()=>{
 const d=parse(fresh(),'it lands with billing and they look over the invoice')
 assert.deepEqual(d.steps,[{role:'Billing',action:'Review the invoice',next:[]}])
})
test('unclear local wording requests more detail',()=>{
 assert.throws(()=>parse(fresh(),'someone checks the invoice'),/Who should handle/)
})
