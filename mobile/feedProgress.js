'use strict'
function listen(player,update){
  const sub=player.addListener('timeUpdate',({currentTime})=>{
    const duration=player.duration
    if(Number.isFinite(duration)&&duration>0&&Number.isFinite(currentTime)){
      update(Math.max(0,Math.min(100,100*currentTime/duration)))
    }
  })
  return ()=>sub.remove()
}
module.exports={listen}
