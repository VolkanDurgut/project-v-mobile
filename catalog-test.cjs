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
