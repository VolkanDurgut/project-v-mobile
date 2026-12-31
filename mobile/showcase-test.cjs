'use strict'
// Component action checks with simulated native controls, not a device layout test.
const assert=require('node:assert/strict')
const React=require('react')
const code=require('@babel/core').transformFileSync(require.resolve('./Showcase'),{
  cwd:__dirname,babelrc:false,configFile:false,plugins:['@babel/plugin-transform-react-jsx','@babel/plugin-transform-modules-commonjs']
}).code
const ui={}
const fs=require('node:fs')
const covers=[]
new Function('require','module',fs.readFileSync(require.resolve('./covers'),'utf8'))(file=>{
  assert.ok(fs.statSync(require.resolve(file)).size>10000)
  covers.push(file)
  return file
},{})
assert.equal(new Set(covers).size,require('./studio').templates.length)
const stills={0:'look0',2:'weekly2',3:'luxury0'}
covers.forEach((file,id)=>assert.equal(file,stills[id]?'./clips/'+stills[id]+'.jpg':'./covers/look-'+id+'.jpg'))

let width=320
const native=new Proxy({StyleSheet:{create:s=>s},useWindowDimensions:()=>({width,height:700})},{get:(o,k)=>o[k]||k})
const react={...React,useState:x=>[x,()=>{}]}
new Function('require','exports',code)(n=>n==='./covers'?covers:n==='react'?react:n.startsWith('react-native')?native:(n.endsWith('.jpg')||n.endsWith('.png'))?n:require(n),ui)
function pressAll(el){
  if(Array.isArray(el))return el.forEach(pressAll)
  if(!React.isValidElement(el))return
  if(typeof el.type==='function')return pressAll(el.type(el.props))
  if(el.type==='Pressable')el.props.onPress()
  pressAll(el.props.children)
}
for(width of [320,390,430]){
  for(const [tag,expected] of [[null,[0,1,2,3,4,5,6,7]],[0,[0,1,2,3,6]],[1,[0,1,2,6]],[2,[1,2,5]],[3,[3,7]],[4,[4]]]){
    const opened=[],hearts=[],tabs=[]
    const props={tag,set:()=>{},open:i=>opened.push(i),go:i=>tabs.push(i),favorites:[0],toggle:i=>hearts.push(i),
      demos:{0:1,2:2,3:3},search:()=>{},trial:()=>{},picks:[],team:[]}
    const shelves=ui.Shelves(props)
    const feature=shelves.props.children[0]
    assert.deepEqual(feature.props.children[1].props.children.map(image=>image.props.source),
      ['./clips/weekly3.jpg',covers[2]])
    pressAll(shelves)
    assert.deepEqual([...new Set(hearts)].sort(),expected)
    assert.deepEqual(opened.slice(1),hearts)
    pressAll(ui.Header({...props,balance:100}))
    assert.deepEqual(tabs.slice(-3),[4,2,3])
    pressAll(ui.Dock(props))
    assert.deepEqual(tabs.slice(-5),[0,8,1,6,9])
  }
}
console.log('PASS showcase: all categories, favorites and navigation at 3 simulated widths')

function component(path,name='default'){
  const result={}
  const compiled=require('@babel/core').transformFileSync(require.resolve(path),{
    cwd:__dirname,babelrc:false,configFile:false,plugins:['@babel/plugin-transform-react-jsx','@babel/plugin-transform-modules-commonjs']
  }).code
  new Function('require','exports',compiled)(n=>n==='react'?react:n==='react-native'?native:
    n==='./covers'?covers:n==='./EmptyState'?component(n):n.endsWith('.png')?n:require(n),result)
  return result[name]
}
function labels(el){
  if(Array.isArray(el))return el.map(labels).join(' ')
  if(!React.isValidElement(el))return typeof el==='string'?el:''
  return labels(typeof el.type==='function'?el.type(el.props):el.props.children)
}
const Account=component('./AccountScreen')
for(const [page,message] of [[5,'Henüz işlem yok'],[6,'Henüz üretimin yok']]){
  const tabs=[]
  const props={page,go:id=>tabs.push(id),session:{balance:100}}
  const empty=Account(props)
  assert.ok(labels(empty).includes(message))
  if(page===6){pressAll(empty);assert.ok(tabs.includes(1))}
  const session={balance:60,history:[{label:'Deneme',delta:-40,balance:60}],productions:[{title:'Outfit Spin',count:2,seconds:8}]}
  const populated=labels(Account({...props,session}))
  assert.ok(!populated.includes(message))
  assert.ok(populated.includes(page===5?'Deneme':'Outfit Spin'))
}
console.log('PASS 042-B28 empty and populated history, studio navigation')

// Exercise the actual detail and back handlers with a small in-memory hook host.
const slots=[]
let cursor=0, selected=null
const hooks={...React,useState:initial=>{
  const i=cursor++
  if(!(i in slots))slots[i]=initial
  return [slots[i],value=>{slots[i]=typeof value==='function'?value(slots[i]):value}]
},useRef:current=>({current}),useEffect:()=>{}}
const discovery={}
const source=require('@babel/core').transformFileSync(require.resolve('./Discover'),{
  cwd:__dirname,babelrc:false,configFile:false,plugins:['@babel/plugin-transform-react-jsx','@babel/plugin-transform-modules-commonjs']
}).code
const controls={...native,Keyboard:{dismiss:()=>{}},View:'View',Text:'Text',ScrollView:'ScrollView',Pressable:'Pressable'}
new Function('require','exports',source)(n=>n==='react'?hooks:n==='react-native'?controls:
  n.endsWith('.mp4')?n:['./Visuals','./Navigation','./Showcase','./Feed'].includes(n)?{}:require(n),discovery)
function renderFeed(){
  cursor=0
  return discovery.default({stream:true,id:selected??0,select:id=>{selected=id},openDetail:selected!==null,
    team:[],favorites:[],videos:{},picks:[],Player:'Player'})
}
function findBack(el,label="‹  Akışa dön"){
  if(Array.isArray(el))return el.map(child=>findBack(child,label)).find(Boolean)
  if(!React.isValidElement(el))return
  if(el.type==='Pressable'&&el.props.children?.props?.children===label)return el.props.onPress
  return findBack(el.props.children,label)
}
const feed=renderFeed()
const nextClip=feed.props.items[1]
feed.props.detail(nextClip)
assert.equal(selected,nextClip.id)
const back=findBack(renderFeed())
assert.equal(typeof back,'function')
back()
assert.equal(selected,null)
assert.equal(renderFeed().props.items[0].key,nextClip.key)
console.log('PASS 042-B29 feed detail returns to selected clip')

const {previewLabel,browseCatalog}=require('./catalog')
const ids=require('./studio').templates.map((_,i)=>i)
const samples=discovery.demos
assert.deepEqual(browseCatalog(ids,[7,3],samples,{},false),[3,0,2])
assert.deepEqual(browseCatalog(ids,[7,3],samples,{7:'local'},false),[7,3,0,2])
assert.deepEqual(browseCatalog([1,4],[7,3],samples,{},false),[])
assert.deepEqual(browseCatalog(ids,[7,3],samples,{},true),[7,3,0,1,2,4,5,6])
assert.equal(previewLabel(0,samples),'Örnek video')
assert.equal(previewLabel(0,samples,{0:'local'}),'Galeri videosu')
assert.equal(previewLabel(7,samples),'Görsel önizleme')
console.log('PASS 042-B30 preview labels, video filter, team picks, gallery and empty results')

const Library=component('./Navigation','Library')
const opened=[],entered=[]
pressAll(Library({favorites:[3,0],persistent:true,demos:samples,videos:{},
  toggle:()=>{},go:()=>{},open:id=>opened.push(id),enter:id=>entered.push(id)}))
assert.deepEqual(opened,[3,0])
assert.deepEqual(entered,[3,0])
slots.length=cursor=0
selected=0
const favorite=discovery.default({fromFavorites:true,openDetail:true,id:selected,select:id=>{selected=id},
  team:[],favorites:[0],videos:{},picks:[],Player:'Player'})
findBack(favorite,'‹  Favorilere dön')()
assert.equal(selected,null)
console.log('PASS 043-G favorite preview, direct studio selection and back')

const remember=require('./scrollMemory')
const memory={}
for(const [key,horizontal] of [['saved',false],['results',false],['group0',true]]){
  const props=remember(memory,key,horizontal)
  const moves=[]
  const view={scrollTo:args=>moves.push(args)}
  const layout=()=>props.onLayout({nativeEvent:{layout:{width:300,height:500}}})
  const scroll=n=>props.onScroll({nativeEvent:{contentOffset:horizontal?{x:n,y:0}:{x:0,y:n}}})
  props.ref(view)
  scroll(375)
  props.ref(null)
  assert.equal(remember(memory,key,horizontal),props)
  props.ref(view)
  scroll(0)
  props.onContentSizeChange(900,1000)
  assert.equal(moves.length,0)
  layout()
  layout()
  assert.deepEqual(moves,[{[horizontal?'x':'y']:375,animated:false}])
  props.ref(null)
  props.ref(view)
  layout()
  props.onContentSizeChange(400,600)
  assert.equal(moves[1][horizontal?'x':'y'],100)
}
console.log('PASS 043-H vertical and horizontal restore, layout order and shorter lists')

{
  const values=[]
  let tick
  const player={duration:0,
    addListener(event,callback){
      assert.equal(event,'timeUpdate')
      tick=currentTime=>callback({currentTime})
      return {remove(){tick=null}}
    }}
  const stop=require('./feedProgress').listen(player,value=>values.push(value))
  tick(1)
  player.duration=12
  for(const t of [-1,3,6,13,0,NaN])tick(t)
  assert.deepEqual(values,[0,25,50,100,0])
  stop()
  assert.equal(tick,null)
  console.log('PASS 043-N feed progress, duration, bounds, loop and cleanup')
}

for(width of [320,390,430]){
  const actions=[]
  const tools=ui.Tools({open:id=>actions.push(id),trial:()=>actions.push('trial'),go:id=>actions.push(id)})
  pressAll(tools)
  assert.deepEqual(actions,[0,4,2,'trial'])
  pressAll(ui.Tools({teamMode:true,open:()=>{},trial:()=>{},go:id=>actions.push(id)}))
  assert.deepEqual(actions,[0,4,2,'trial',7])
  for(const card of tools.props.children[1]){
    const image=card.props.children[0]
    assert.equal(image.props.resizeMode,'contain')
    assert.equal(image.props.style.aspectRatio,358/539)
  }
  const shelves=ui.Shelves({tag:4,favorites:[],picks:[],team:[],demos:{}})
  function portrait(el){
    if(Array.isArray(el))return el.map(portrait).find(Boolean)
    if(!React.isValidElement(el))return
    if(el.props.source===covers[4]&&el.props.resizeMode==='contain')return el
    return portrait(el.props.children)
  }
  assert.ok(portrait(shelves))
}
console.log('PASS 043-O portrait and tool cover fit, five actions at three simulated widths')

for(width of [320,390,430]){
  for(const page of [0,8,1,6,9,5,2]){
    const tabs=ui.Dock({page,disabled:true}).props.children
    const selected=tabs.filter(t=>t.props.accessibilityState.selected)
    assert.equal(selected.length,1)
    assert.equal(Number(selected[0].key),[2,5].includes(page)?6:page)
    for(const tab of tabs){
      assert.ok(tab.props.style({pressed:false})[0].minHeight>=44)
      assert.ok(tab.props.disabled&&tab.props.accessibilityLabel)
    }
  }
}
console.log('PASS 044-F dock selection, accessible labels and disabled controls')

{
  const original=react.useState
  let choice=0,baseline
  react.useState=value=>value===0?[choice,next=>{choice=next}]:
    value?.count!==undefined?[baseline??=value,next=>{baseline=next}]:original(value)
  function radios(el){
    if(Array.isArray(el))return el.flatMap(radios)
    if(!React.isValidElement(el))return []
    return el.props.accessibilityRole==='radio'?[el]:radios(el.props.children)
  }
  try{
    const session={balance:100}
    const Store=component('./AccountScreen')
    const render=()=>Store({page:4,session,send:()=>assert.fail('Selection charged')})
    for(const [index,total] of [140,220,340].entries()){
      radios(render())[index].props.onPress()
      const view=render()
      assert.deepEqual(radios(view).map(x=>x.props.accessibilityState.checked),[0,1,2].map(i=>i===index))
      assert.ok(labels(view).includes('Eklendiğinde bakiye · '+total+' jeton'))
      assert.equal(session.balance,100)
    }
    session.balance=300
    assert.ok(labels(render()).includes('Eklendiğinde bakiye · 540 jeton'))
    session.balance=540
    session.history=[{label:'Demo paketi',delta:240,balance:540}]
    assert.ok(labels(render()).includes('240 jeton eklendi · Bakiyen 540 jeton'))
    assert.ok(!labels(render()).includes('Eklendiğinde bakiye · 780 jeton'))
    radios(render())[0].props.onPress()
    assert.ok(labels(render()).includes('Eklendiğinde bakiye · 580 jeton'))
  }finally{react.useState=original}
  const Profile=component('./Navigation','Profile')
  for(const teamMode of [false,true]){
    const pages=[]
    pressAll(Profile({teamMode,balance:100,count:0,go:id=>pages.push(id),trial:()=>{},clearLocal:()=>{}}))
    assert.deepEqual(pages,teamMode?[4,6,5,1,7,2,10]:[4,6,5,1,2,10])
  }
  console.log('PASS 044-G profile routes, team visibility and three balance previews without a charge')
}

// Keep page height and selection stable when hiding the information panel.
{
 const state=[]
 let pos=0
 const host={...React,useState:value=>{
   const i=pos++
   if(!(i in state))state[i]=value
   return [state[i],next=>{state[i]=next}]
 }}
 const out={}
 const compiled=require('@babel/core').transformFileSync(require.resolve('./Feed'),{
   cwd:__dirname,babelrc:false,configFile:false,plugins:['@babel/plugin-transform-react-jsx','@babel/plugin-transform-modules-commonjs']
 }).code
 new Function('require','exports',compiled)(n=>n==='react'?host:n==='./covers'?covers:n==='./Navigation'?{Heart:'Heart'}:native,out)
 const items=[0,2].map(id=>({id,key:String(id),title:'Clip '+id,seconds:8,min:2,max:4,tokens:40}))
 let opened
 function render(){
   pos=0
   return out.default({items,favorites:[],detail:item=>{opened=item.id}}).props.children.props.children
 }
 const toggle=()=>render()[0].props.children[1].props.onPress()
 const pager=()=>render()[1].props.children.props
 render()[1].props.onLayout({nativeEvent:{layout:{height:600}}})
 pager().onScroll({nativeEvent:{contentOffset:{y:600}}})
 const clip=()=>pager().children[1].props.children[0].props.children[0]
 const original=clip().type
 toggle()
 assert.equal(pager().children[1].props.children[1],false)
 assert.equal(clip().type,original)
 assert.equal(clip().props.item.id,2)
 assert.equal(pager().children[1].props.style.height,600)
 toggle()
 pager().children[1].props.children[1].props.children[2].props.children[0].props.onPress()
 assert.equal(opened,2)
 console.log('PASS 044-H clean view preserves feed page and detail target')
}

for(width of [320,390,430]){
  let current=0
  const routes=[]
  const intro={}
  const host={...React,useEffect:()=>{},useState:value=>typeof value==='number'
    ?[current,next=>{current=next}]:[value,()=>{}]}
  new Function('require','exports',code)(n=>n==='./covers'?covers:n==='react'?host:
    n.startsWith('react-native')?native:n.endsWith('.png')||n.endsWith('.jpg')?n:require(n),intro)
  const demos={0:10,2:12,3:13}
  function render(){
    const tree=intro.Intro({Player:'Player',demos,go:id=>routes.push(id),trial:()=>routes.push('trial')})
    const controls=[]
    function collect(node){
      if(Array.isArray(node))return node.forEach(collect)
      if(!React.isValidElement(node))return
      if(typeof node.type==='function')return collect(node.type(node.props))
      if(['Pressable','Player'].includes(node.type))controls.push(node)
      collect(node.props.children)
    }
    collect(tree)
    return controls
  }
  for(const [i,id] of [0,2,3].entries()){
    render()[i+1].props.onPress()
    const [player,...buttons]=render()
    assert.equal(player.props.uri,demos[id])
    assert.equal(buttons[i].props.accessibilityState.selected,true)
    assert.equal(buttons.length,5)
  }
  assert.deepEqual(routes,[])
  render()[4].props.onPress()
  assert.deepEqual(routes,[0])
  render()[5].props.onPress()
  assert.deepEqual(routes,[0,0,'trial'])
}
console.log('PASS 044-I three intro clips, direct browse and photo-free trial with gallery return')

{
 const {matchingTemplates,initial}=require('./studio')
 assert.deepEqual(matchingTemplates(initial),[])
 for(width of [320,390,430]){
   for(const [count,expected] of [[0,[4]],[2,[0,6,7]],[5,[1,2,5,7]]]){
     const matches=matchingTemplates({...initial,face:'face',looks:Array(count).fill('look')})
     const opened=[],hearts=[]
     pressAll(ui.Shelves({matches,tag:'ready',set:()=>{},go:()=>{},search:()=>{},picks:[],team:[],
       favorites:[],demos:{},open:id=>opened.push(id),toggle:id=>hearts.push(id)}))
     assert.deepEqual(opened,expected)
     assert.deepEqual(hearts,expected)
   }
 }
 console.log('PASS 044-P matching gallery, detail and favorites at three widths')
}

{
 const {templateHint,initial}=require('./studio')
 const pages=[]
 for(const [id,count,expected] of [[3,3,'2 kombin çıkar · Seçimlerin korunur'],[0,2,'Fotoğraflar hazır'],[2,2,'3 kombin ekle']]){
   slots.length=0
   cursor=0
   const photoHint=templateHint({...initial,face:'face',looks:Array(count).fill('look')},id)
   const screen=discovery.default({photoHint,lookCount:count,id,openDetail:true,go:i=>pages.push(i),
     team:[],favorites:[],videos:{},picks:[],Player:'Player',enter:()=>assert.fail('Unexpected template change')})
   const footer=screen.props.children[1]
   assert.ok(labels(footer).includes(expected))
   const edit=findBack(footer,'Kombinleri seç')
   if(id===3)edit()
   else assert.ok(!edit&&labels(footer).includes('Demoyu dene'))
 }
 assert.deepEqual(pages,[])
 console.log('PASS 044-Q detail hints and non-destructive studio return')
}

{
 const {update,initial}=require('./studio')
 const draft={...initial,template:2,face:'face',looks:['a','b','c','d','e']}
 slots.length=0
 let result=draft
 function draw(){
   cursor=0
   const sheet=discovery.KeepLooks({id:0,looks:draft.looks,apply:keep=>{result=update(draft,{type:'template',id:0,keep})},close:()=>{}})
   const [,,row,confirm]=sheet.props.children
   return {cards:row.props.children,confirm:confirm.props,close:sheet.props.close}
 }
 draw().cards[4].props.onPress()
 assert.ok(draw().confirm.disabled)
 draw().close()
 assert.equal(result,draft)
 slots.length=0
 for(const index of [4,2,1,0])draw().cards[index].props.onPress()
 assert.ok(draw().cards[3].props.disabled)
 draw().cards[1].props.onPress()
 assert.equal(draw().confirm.disabled,false)
 draw().confirm.onPress()
 assert.deepEqual(result.looks,['a','c','e'])
 assert.equal(result.face,'face')
 assert.equal(result.template,0)
 assert.equal(draft.looks.length,5)
 for(const keep of [[1],[1,1],[1,7],[0,1,2,3,4],null])
   assert.equal(update(draft,{type:'template',id:0,keep}),draft)
 assert.deepEqual(update(draft,{type:'template',id:4,keep:[]}).looks,[])
 console.log('PASS 044-R cancel, limits, ordered subset, selfie and portrait')
}
