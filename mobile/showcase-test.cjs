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
    pressAll(ui.Shelves(props))
    assert.deepEqual([...new Set(hearts)].sort(),expected)
    assert.deepEqual(opened.slice(1),hearts)
    pressAll(ui.Header({...props,balance:100}))
    assert.deepEqual(tabs.slice(-3),[4,2,3])
    pressAll(ui.Dock(props))
    assert.deepEqual(tabs.slice(-5),[0,8,1,6,9])
  }
}
console.log('PASS showcase: all categories, favorites and navigation at 3 simulated widths')
