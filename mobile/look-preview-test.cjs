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
