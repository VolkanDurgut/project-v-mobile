// One stable set of handlers per list. Restore only after the new native view is measured.
module.exports=function scrollMemory(memory,key,horizontal=false){
  if(!memory)return {}
  if(memory[key])return memory[key]
  const axis=horizontal?'x':'y'
  let view,offset=0,viewport=0,content=0,pending=false
  function restore(){
    if(!view||!pending||!viewport||!content)return
    pending=false
    offset=Math.min(offset,Math.max(0,content-viewport))
    view.scrollTo({[axis]:offset,animated:false})
  }
  return memory[key]={
    ref(node){
      view=node
      viewport=content=0
      pending=offset>0
    },
    scrollEventThrottle:16,
    onLayout({nativeEvent:{layout}}){
      viewport=horizontal?layout.width:layout.height
      restore()
    },
    onContentSizeChange(width,height){
      content=horizontal?width:height
      restore()
    },
    onScroll({nativeEvent:{contentOffset}}){
      if(view&&!pending)offset=Math.max(0,contentOffset[axis])
    }
  }
}
