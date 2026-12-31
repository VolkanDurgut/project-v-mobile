// Simulate native controls and the app lifecycle without opening any photos.
const assert=require('node:assert/strict')
const src=require('node:fs').readFileSync(require.resolve('./App'),'utf8')
const {code}=require('@babel/core').transformSync(src.slice(src.indexOf('function LookPreview('),src.indexOf('function Studio(')),{
  cwd:__dirname,babelrc:false,configFile:false,plugins:['@babel/plugin-transform-react-jsx']
})
let tick,change,cleanup,delay,edited,cursor
const state=[]
const mocks={
 React:require('react'),Image:'Image',Button:'Button',View:'View',Pressable:'Pressable',Text:'Text',s:{},
 useWindowDimensions:()=>({height:780}),
 useState(value){
  const i=cursor++
  state[i]??=value
  return [state[i],v=>{state[i]=typeof v==='function'?v(state[i]):v}]
 },
 useEffect(fn){cleanup?.();cleanup=fn()},
 AppState:{currentState:'active',addEventListener(_,fn){change=fn;return {remove(){change=null}}}},
 setInterval(fn,ms){tick=fn;delay=ms;return 1},
 clearInterval(){tick=null}
}
const preview=new Function(...Object.keys(mocks),code+';return LookPreview')(...Object.values(mocks))
function render(expected){
 cursor=0
 const [,image,strip,toggle,edit]=preview({looks:['C','A','B'],seconds:9,edit:i=>edited=i}).props.children
 assert.equal(image.props.source.uri,expected)
 return {select:i=>strip.props.children[i].props.onPress(),toggle:toggle.props.onPress,edit:edit.props.onPress}
}
render('C')
assert.equal(delay,3000)
change('background');tick();change('active')
assert.equal(state[0],0)
tick()
render('A').toggle()
render('A').select(2)
assert.equal(tick,null)
render('B').edit()
assert.equal(edited,2)
render('B').toggle()
render('B')
tick()
render('C')
cleanup()
assert.equal(tick,null)
assert.equal(change,null)
console.log('PASS 043-E order, duration, background, pause, selection, edit, loop and cleanup')

{
 const {code}=require('@babel/core').transformSync(src.slice(src.indexOf('function DemoResult('),src.indexOf('function DemoScreen(')),{
   cwd:__dirname,babelrc:false,configFile:false,plugins:['@babel/plugin-transform-react-jsx']
 })
 let sample=false
 const host={...mocks,Preview:'Preview',Player:'Player',ClipActions:'ClipActions',
   useState:()=>[sample,value=>{sample=value}]}
 const result=new Function(...Object.keys(host),code+';return DemoResult')(...Object.values(host))
 const photos=['selfie','look']
 function screen(quick,clip){
   const [tabs,body]=result({quick,clip,photos,seconds:8}).props.children
   return {tabs:tabs&&tabs.props.children,media:body.props.children.slice(1)}
 }
 let view=screen(false,42)
 assert.deepEqual(view.media.map(x=>x.type),['Preview'])
 assert.equal(view.media[0].props.photos,photos)
 view.tabs[1].props.onPress()
 view=screen(false,42)
 assert.deepEqual(view.media.map(x=>x.type),['Player','ClipActions'])
 assert.equal(view.media[1].props.clip,42)
 assert.equal(view.media[1].props.photos,undefined)
 assert.equal(view.tabs[1].props.accessibilityState.selected,true)
 view.tabs[0].props.onPress()
 assert.equal(screen(false,42).media[0].type,'Preview')
 assert.equal(screen(false,null).tabs,false)
 assert.equal(screen(false,null).media[0].type,'Preview')
 assert.equal(screen(true,42).tabs,false)
 assert.equal(screen(true,42).media[0].type,'Player')
 console.log('PASS 043-V separate local preview, sample sharing, quick and no-clip results')
}

{
 const {code}=require('@babel/core').transformSync(src.slice(src.indexOf('function ResultNotice('),src.indexOf('function DemoResult(')),{
   cwd:__dirname,babelrc:false,configFile:false,plugins:['@babel/plugin-transform-react-jsx']
 })
 let opened=null
 const host={...mocks,Sheet:'Sheet',Player:'Player',templates:require('./studio').templates,
   useState:()=>[opened,value=>{opened=value}]}
 const notice=new Function(...Object.keys(host),code+';return ResultNotice')(...Object.values(host))
 const results=require('./sync').resultQueue()
 const client={results,video:id=>'clip/'+id}
 const jobs=[{id:'a',template:0,hasVideo:true},{id:'b',template:3}]
 for(const status of ['running','completed'])results.observe(jobs.map(j=>({...j,status})))
 notice({client}).props.onPress()
 const sheet=notice({client})
 assert.equal(sheet.props.children[1].props.children[1].props.uri,'clip/a')
 sheet.props.close()
 notice({client}).props.onPress()
 const summary=notice({client})
 assert.equal(summary.props.title,'Luxury Walk')
 assert.equal(summary.props.children[1].type,'Text')
 summary.props.close()
 assert.equal(notice({client}),null)
 console.log('PASS 043-Z one tap result sheet and summary')
}

{
 const {code}=require('@babel/core').transformSync(src.slice(src.indexOf('function DemoScreen('),src.indexOf('function LookPreview(')),{
   cwd:__dirname,babelrc:false,configFile:false,plugins:['@babel/plugin-transform-react-jsx']
 })
 for(const teamMode of [false,true]){
   const ref={current:false},sent=[]
   let failed=false
   const host={...mocks,teamMode,SafeAreaView:'Safe',ScrollView:'Scroll',useRef:()=>ref,
     useState:v=>v===false?[failed,value=>{failed=value}]:[true],useEffect:fn=>fn()}
   const render=new Function(...Object.keys(host),code+';return DemoScreen')(...Object.values(host))
   const props={session:{status:'review',amount:40,balance:60},photos:['face','look'],send:a=>sent.push(a)}
   render(props)
   render(props)
   assert.deepEqual(sent.map(a=>a.type),teamMode?[]:['approve'])
   if(!teamMode){
     assert.equal(sent[0].photos,props.photos)
     ref.current=false
     let attempts=0
     const retryProps={...props,send:a=>{assert.equal(a.type,'approve');return ++attempts>1}}
     render(retryProps)
     const screen=render(retryProps)
     assert.equal(attempts,1)
     const [scroll,footer]=screen.props.children
     assert.equal(footer.props.children.props.label,'İptal et ve 40 jetonu geri al')
     const panel=scroll.props.children.find(el=>el?.props?.children?.[1]?.props?.label==='Kaydı tekrar dene')
     panel.props.children[1].props.onPress()
     assert.equal(attempts,2)
     assert.equal(failed,false)
   }
 }
 console.log('PASS 044-B single automatic completion and manual team review')
}

{
 const playbackCode=require('@babel/core').transformSync(src.slice(src.indexOf('function Playback('),src.indexOf('function TokenSummary(')).split('const teamMode=')[0],{
   cwd:__dirname,babelrc:false,configFile:false,plugins:['@babel/plugin-transform-react-jsx']
 }).code
 let paused=false
 const player={currentTime:4}
 const host={...mocks,VideoView:'VideoView',FeedProgress:'FeedProgress',theme:{accent:'#c6abff'},
   useRef:()=>({}),useEffect:()=>{},useVideoPlayer:()=>player}
 let first
 host.useState=v=>first?(first=false,[paused,next=>{paused=typeof next==='function'?next(paused):next}]):[v,()=>{}]
 const Playback=new Function(...Object.keys(host),playbackCode+';return Playback')(...Object.values(host))
 const control=label=>{
   first=true
   return Playback({uri:1,feed:true}).props.children.find(el=>el?.props?.accessibilityLabel===label)
 }
 assert.equal(control('Baştan oynat'),undefined)
 control('Duraklat').props.onPress()
 control('Baştan oynat').props.onPress()
 assert.equal(player.currentTime,0)
 assert.equal(paused,false)
 console.log('PASS 044-H pause and restart at zero')
}

{
 const {code}=require('@babel/core').transformSync(src.slice(src.indexOf('function Preview('),src.indexOf('function Photo(')),{
   cwd:__dirname,babelrc:false,configFile:false,plugins:['@babel/plugin-transform-react-jsx']
 })
 const result=new Function(...Object.keys(mocks),code+';return Preview')(...Object.values(mocks))
 state.length=0
 const draw=(photos=['face','a','b'])=>{
   cursor=0
   const [image,,bar]=result({photos,seconds:9}).props.children
   return {uri:image.props.source.uri,buttons:bar&&bar.props.children.map(el=>el.props)}
 }
 assert.equal(draw().uri,'face')
 assert.equal(delay,3000)
 change('background')
 tick()
 change('active')
 const stale=tick
 draw().buttons[0].onPress()
 stale()
 assert.equal(draw().uri,'b')
 assert.equal(tick,null)
 draw().buttons[2].onPress()
 assert.equal(draw().uri,'face')
 assert.equal(draw().buttons[1].label,'Devam et')
 draw().buttons[1].onPress()
 draw()
 tick()
 assert.equal(draw().uri,'a')
 draw().buttons[1].onPress()
 assert.equal(draw().uri,'a')
 assert.equal(tick,null)
 state.length=0
 assert.equal(draw(['face']).buttons,false)
 assert.equal(tick,null)
 console.log('PASS 044-M result and history playback, pause, navigation, portrait')
}

{
 const {code}=require('@babel/core').transformSync(src.slice(src.indexOf('function TemplatePicker('),src.indexOf('function Studio(')),{
   cwd:__dirname,babelrc:false,configFile:false,plugins:['@babel/plugin-transform-react-jsx']
 })
 const studio=require('./studio')
 const host={...mocks,ScrollView:'ScrollView',KeepLooks:'KeepLooks',...studio}
 const picker=new Function(...Object.keys(host),code+';return TemplatePicker')(...Object.values(host))
 state.length=0
 let selected
 function draw(count,face='face'){
   cursor=0
   const draft={...studio.initial,face,looks:Array(count).fill('look'),custom:{min:5,max:5}}
   const [toggle,rail]=picker({state:draft,select:id=>{selected=id}}).props.children
   return [toggle.props.onPress,rail.props.children]
 }
 draw(2)[0]()
 for(const [count,expected] of [[0,[4]],[1,[3,4,6]],[2,[0,6,7]],[3,[0,1,5,6,7]],[4,[0,1,5,7]],[5,[1,2,5,7]]]){
   const cards=draw(count)[1]
   assert.deepEqual(cards.map(card=>{card.props.onPress();return selected}),expected)
 }
 assert.equal(draw(2,null)[1].length,8)
 draw(2)[0]()
 assert.equal(draw(2)[1].length,8)
 console.log('PASS 044-O ready filter, original IDs, missing selfie and reset')
 state.length=0
 const original={...studio.initial,template:2,face:'face',looks:['a','b','c','d','e']}
 let result=original
 function drawOverflow(){
   cursor=0
   const [,rail,sheet]=picker({state:original,select:(id,keep)=>{
     result=studio.update(original,{type:'template',id,keep})
   }}).props.children
   return {cards:rail.props.children,sheet}
 }
 drawOverflow().cards[0].props.onPress()
 assert.equal(drawOverflow().sheet.props.id,0)
 drawOverflow().sheet.props.close()
 assert.ok(!drawOverflow().sheet)
 assert.equal(result,original)
 drawOverflow().cards[0].props.onPress()
 drawOverflow().sheet.props.apply([4,1])
 assert.equal(result.template,0)
 assert.deepEqual(result.looks,['b','e'])
 assert.equal(result.face,'face')
 assert.equal(original.looks.length,5)
 console.log('PASS 044-T studio overflow, cancel, ordered subset and selfie')
}
