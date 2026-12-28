'use strict'
const {privateIp}=require('./mobile/sync')
const host=process.argv[2]||'127.0.0.1'
if(!privateIp(host))throw Error('Local IPv4 required')
const db=require('./job-service.cjs').createJobService()
const api=require('./local-demo.cjs').localDemo(db,{host,delay:1400})
api.listen(4188).then(()=>{
  console.log('Project V | HTTP demo | 30 min | Do not share')
  console.log(host+':4188:'+api.session('mobile_demo'))
  const timer=setTimeout(stop,1800000)
  process.once('SIGINT',stop)
  async function stop(){clearTimeout(timer);await api.close();db.close()}
}).catch(e=>{console.error(e.code);db.close();process.exitCode=1})
