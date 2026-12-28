'use strict'
const assert=require('node:assert/strict')
const html=require('node:fs').readFileSync(__dirname+'/EKIP-KATALOG.html','utf8')
const script=html.split('<script>')[1].split('</script>')[0]
new Function(script)
const {score,rank}=new Function(script.slice(script.indexOf('function score'),script.indexOf('const targets='))+'return {score,rank}')()
const goals={speed:1000,margin:30}
const a={before:1000,after:2500,hours:2,tokens:40,net:2,cost:50,rights:true,format:true,motion:true,identity:true,tested:true}
const b={...a,after:20000,rights:false}
const c={...a,cost:95,after:8000}
const ordered=rank([b,c,a],goals)
assert.equal(ordered[0].row,a)
assert.equal(ordered[0].points,92.5)
assert.equal(ordered[0].ratio,37.5)
assert.deepEqual(ordered.map(x=>x.ready),[true,false,false])
for(const key of ['format','motion','identity','tested','rights'])assert.equal(score({...a,[key]:false},goals).ready,false)
assert.equal(score({...a,cost:80},goals).ready,false)
assert.equal(score({...a,net:.29,tokens:100,cost:29},goals).ready,false)
assert.equal(score(a,{speed:500,margin:50}).profit,22.5)
assert.equal(score(b,goals).trend,30)
assert.equal(score(c,goals).profit,0)
console.log('PASS priority, rights, technical gates, cost, rounding and targets')
function element(){
 return {children:[],style:{},append(child){this.children.push(child)},replaceChildren(){this.children=[]}}
}
const elements={}
const document={createElement:element,querySelector:key=>elements[key]??=element()}
new Function('document',script)(document)
const list=elements['#list']
elements['#example'].onclick()
elements['#example'].onclick()
assert.equal(list.children.length,3)
assert.match(list.children[0].children[0].textContent,/92,5/)
elements['#targets'].elements={speed:{valueAsNumber:500},margin:{valueAsNumber:30}}
elements['#targets'].onsubmit({preventDefault(){}})
assert.match(list.children[0].children[0].textContent,/100 . 100/)
list.children[0].children.at(-1).onclick()
assert.equal(list.children.length,2)
assert.match(elements['#summary'].textContent,/0 . 2/)
console.log('PASS simulated panel add, recalculate and remove')
const {canonical,record,acceleration,serialize,selectRows}=new Function(script.slice(script.indexOf('function score'),script.indexOf('const targets='))+'return {canonical,record,acceleration,serialize,selectRows}')()
assert.equal(canonical('https://www.instagram.com/reels/ABC123/?igsh=abc'),'https://instagram.com/reel/ABC123')
assert.equal(canonical('https://www.tiktok.com/@test/video/123?x=123'),'https://tiktok.com/@test/video/123')
for(const link of ['https://instagram.com.example.org/reel/abc','javascript:void(0)','http://instagram.com/p/123','https://instagram.com/'])assert.throws(()=>canonical(link))
const hour=3600000
const row={...a,source:'https://instagram.com/reel/test',titleText:'Test',approved:true,clip:'private',url:'blob:fake',log:[{time:hour,value:1000},{time:3*hour,value:2500}]}
assert.equal(acceleration(row),null)
assert.equal(selectRows([row,{...row,rights:false}],goals,'queue').length,1)
record(row,4*hour,3500)
assert.equal(acceleration(row),250)
assert.equal(selectRows([row],goals,'queue').length,0)
assert.equal(selectRows([row],goals,'rising').length,1)
assert.throws(()=>record(row,4*hour,3600))
assert.throws(()=>record(row,5*hour,3400))
assert.throws(()=>record(row,Date.now()+hour,4000))
assert.equal(row.log.length,3)
const saved=serialize([row,{...b,sample:true}],goals)
assert.ok(!saved.includes('private')&&!saved.includes('blob:'))
assert.equal(JSON.parse(saved).rows.length,1)
element=()=>({children:[],style:{},elements:{speed:{},margin:{},measured:{}},setAttribute(){},append(child){this.children.push(child)},replaceChildren(){this.children=[]}})
const dom={}
const doc={createElement:element,querySelector:k=>dom[k]??=element()}
let persisted=saved
new Function('document','localStorage',script)(doc,{getItem:()=>persisted,setItem:(_,v)=>persisted=v})
const buttons=dom['#list'].children[0].children
buttons.find(b=>b.textContent==='Onayla ve kuyruğa al').onclick()
assert.equal(JSON.parse(persisted).rows[0].approved,true)
assert.equal(JSON.parse(persisted).rows[0].log.length,3)
console.log('PASS URL cleanup, time series, eligibility, reapproval, simulated reload and queue save')
const {publish,compatible,options}=new Function(script.slice(script.indexOf('function score'),script.indexOf('const targets='))+'return {publish,compatible,options}')()
const {templates}=require('./mobile/studio')
assert.deepEqual(options,templates.map(t=>t[0]))
for(const [i,[,min,max]] of templates.entries()){
  for(let n=0;n<7;n++)assert.equal(compatible({mobileId:String(i),looks:n}),n>=min&&n<=max)
}
const match={...a,looks:2,mobileId:'0',approved:true,source:'private',titleText:'internal'}
const faster={...match,looks:1,mobileId:'3',after:12000}
const candidates=[match,faster,match,{...match,mobileId:'7',rights:false},{...match,mobileId:'2'},
 {...match,mobileId:'7',sample:true},{...match,mobileId:'7',cost:100}]
assert.deepEqual(publish(candidates,goals),{version:1,ids:[3,0]})
faster.approved=false
assert.deepEqual(publish(candidates,goals).ids,[0])
console.log('PASS approved mappings, metadata exclusion, order, revoked approval and deduplication')
