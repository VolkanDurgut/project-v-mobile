'use strict'
const http=require('node:http')
const {randomUUID}=require('node:crypto')
const {fakeFashn,runNext}=require('./demo-worker.cjs')

// Sessions are provisioned by the local test harness, never by an HTTP request.
function localDemo(db,{host="127.0.0.1",catalog=()=>({version:1,ids:[]}),media=null,limit=60,delay=500,log=console.warn}={}){
  const sessions=new Map()
  let active=null,busy=false,count=0,until=0
  function session(account){
    db.wallet(account)
    const token=randomUUID()
    sessions.set(token,account)
    return token
  }
  async function tick(){
    if(busy)return
    busy=true
    const controller=new AbortController()
    const provider=fakeFashn()
    try{
      await runNext(db,{async generate(req,signal){
        active={id:req.id,controller}
        await require('node:timers/promises').setTimeout(delay,null,{signal})
        return provider.generate(req,signal)
      }},{signal:controller.signal})
    }catch{log('DEMO_WORKER_ERROR')}
    finally{active=null;busy=false}
  }
  const server=http.createServer(async(req,res)=>{
    function send(status,value){
      res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'})
      res.end(JSON.stringify(value))
    }
    try{
      if(Date.now()>=until){count=0;until=Date.now()+60000}
      if(++count>limit)return send(429,'LIMIT')
      const account=sessions.get(/^Bearer ([a-f0-9-]+)$/.exec(req.headers.authorization||'')?.[1])
      if(!account)return send(401,'SESSION')
      if(media&&['GET','HEAD'].includes(req.method)&&req.url.startsWith('/team/'))return media.serve(req,res)
      if(req.method==='GET'&&req.url==='/sync')return send(200,{...db.snapshot(account),catalog:catalog(),offers:require('./offers.cjs').offers,team:media?media.list():[]})
      if(req.method==='GET'&&req.url==='/jobs')return send(200,db.list(account))
      if(req.method==='GET'&&req.url==='/profile')return send(200,db.profile(account))
      if(req.method==='GET'&&req.url==='/wallet')return send(200,db.wallet(account))
      if(req.method==='POST'&&req.url==='/jobs'){
        if(req.headers['content-type']!=='application/json')return send(415,'JSON_ONLY')
        let size=0
        const chunks=[]
        for await(const chunk of req){
          if((size+=chunk.length)>2048)return send(413,'SIZE')
          chunks.push(chunk)
        }
        const input=JSON.parse(Buffer.concat(chunks).toString())
        if(!input||Object.keys(input).some(k=>!['requestId','template','face','looks','model','amount'].includes(k)))return send(400,'INPUT')
        if(!input.model||!Number.isSafeInteger(input.amount))return send(422,'QUOTE')
        return send(200,db.create(account,input))
      }
      const match=/^\/jobs\/([a-f0-9-]+)(?:\/(cancel|approve))?$/.exec(req.url)
      const job=match&&db.get(account,match[1])
      if(!job)return send(404,'MISSING')
      const action=match[2]
      if(!action&&req.method==='GET')return send(200,job)
      if(!action||req.method!=='POST')return send(405,'METHOD')
      if(action==='cancel'&&active?.id===job.id&&job.status==='running'){
        active.controller.abort()
        return send(202,'CANCELLING')
      }
      if(!db.decide(account,job.id,action==='approve'?'completed':'cancelled'))return send(409,'STATE')
      send(200,db.get(account,job.id))
    }catch(e){
      if(e.message==='INVALID_QUOTE')return send(422,'QUOTE')
      if(e.message==='REQUEST_CONFLICT')return send(409,'CONFLICT')
      if(e instanceof SyntaxError||['INVALID_INPUT','INVALID_REQUEST'].includes(e.message))return send(400,'INPUT')
      log('DEMO_REQUEST_ERROR')
      send(500,'ERROR')
    }
  })
  let timer
  return {session,tick,listen(port=0,automatic=true){
    return new Promise((resolve,reject)=>{
      server.once('error',reject)
      server.listen(port,host,()=>{
        if(automatic)timer=setInterval(tick,250)
        resolve('http://'+host+':'+server.address().port)
      })
    })
  },async close(){
    clearInterval(timer)
    active?.controller.abort()
    await new Promise(resolve=>server.close(resolve))
    while(busy)await new Promise(resolve=>setImmediate(resolve))
    sessions.clear()
  }}
}
module.exports={localDemo}
