const {server,limits24}=require('./pilot.cjs')
const assert=require('node:assert/strict')
const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
module.exports=async function(){
 const file=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'pv-limits-')),'test.sqlite')
 const policy={file,daily:200,perRequest:100,parallel:1,rates:{'product-to-model':100,'tryon-max':101}}
 const zero=limits24()
 assert.equal(zero.reserve('a','missing')[1],'disabled');zero.close()
 assert.throws(()=>limits24({daily:-1}))
 let clock=new Date('2026-12-28T20:59:59Z')
 const open=()=>limits24(policy,file,()=>clock)
 const a=open(),b=open()
 assert.equal(a.reserve('x','tryon-max')[1],'request_limit')
 assert.equal(a.reserve('x','product-to-model'),null)
 assert.equal(b.reserve('x','product-to-model')[1],'duplicate')
 assert.equal(b.reserve('y','product-to-model')[1],'busy')
 a.start('x',1);a.complete('x',1);a.finish('x');a.close()
 assert.equal(b.reserve('y','product-to-model'),null)
 b.start('y',1);b.complete('y',1);b.finish('y');b.close()
 const c=open()
 assert.equal(c.reserve('z','product-to-model')[1],'daily_limit')
 clock=new Date('2026-12-28T21:00:00Z')
 assert.equal(c.reserve('x','product-to-model')[1],'duplicate')
 assert.equal(c.reserve('z','product-to-model'),null)
 c.finish('z');c.close()
 const pic='data:image/jpeg;base64,YQ=='
 const pair=['product-to-model','tryon-max']
 const jobPolicy={daily:300,perRequest:101,rates:policy.rates}
 const jobs=limits24(jobPolicy)
 assert.equal(jobs.reserve('one',pair),null)
 jobs.start('one',1);jobs.complete('one',1)
 jobs.start('one',2);jobs.complete('one',2)
 jobs.finish('one')
 assert.equal(jobs.reserve('two',pair)[1],'daily_limit')
 jobs.close()
 const durable=path.join(path.dirname(file),'stages.sqlite')
 const initial=limits24({...jobPolicy,daily:301},durable)
 assert.equal(initial.reserve('failed',pair),null)
 assert.throws(()=>initial.start('failed',2))
 initial.start('failed',1)
 assert.throws(()=>initial.start('failed',1))
 assert.equal(initial.finish('failed'),true)
 initial.close()
 const reopened=limits24({...jobPolicy,daily:301},durable)
 assert.equal(reopened.finish('failed'),false)
 assert.deepEqual(reopened.report('failed').map(r=>[r.cents,r.state]),[[100,'uncertain'],[101,'released']])
 assert.equal(reopened.reserve('failed',pair)[1],'duplicate')
 assert.equal(reopened.reserve('next',pair),null)
 reopened.start('next',1);reopened.complete('next',1);reopened.start('next',2);reopened.finish('next')
 assert.deepEqual(reopened.report('next').map(x=>x.state),['completed','uncertain'])
 assert.equal(reopened.reserve('full','product-to-model')[1],'daily_limit')
 reopened.close()
 const five=limits24({...jobPolicy,daily:604})
 assert.equal(five.reserve('five',[pair[0],...Array(4).fill(pair[1])]),null)
 five.start('five',1);five.complete('five',1);five.start('five',2);five.finish('five')
 assert.deepEqual(five.report('five').map(x=>x.state),['completed','uncertain','released','released','released'])
 five.close()
 const cap=limits24({...jobPolicy,perJob:200})
 assert.equal(cap.reserve('one',pair)[1],'job_limit')
 cap.close()
 for(const [limits,error] of [[{daily:150,perJob:300},'daily_limit'],[{perRequest:100},'request_limit'],[{rates:{'product-to-model':100}},'disabled'],[{perJob:200},'job_limit']]){
  let invoked=0
  const blocked=server('fake',async()=>{invoked++;return pic},{...jobPolicy,...limits,file:':memory:'})
  await new Promise(r=>blocked.listen(0,'127.0.0.1',r))
  try{
   const origin='http://127.0.0.1:'+blocked.address().port
   const res=await fetch(origin+'/preview',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify({id:crypto.randomUUID(),face:pic,product:pic,secondProduct:pic,live:true,consent:true,amount:0})})
   assert.equal((await res.json()).error,error)
   assert.equal(invoked,0)
  }finally{blocked.close()}
 }
 let calls=0,release,started
 const ready=new Promise(r=>started=r)
 const s=server('fake',async()=>{
  calls++
  if(calls===1){started();await new Promise(r=>release=r);return pic}
  if(calls===2)return pic
  throw Error('unknown cost')
 },{...jobPolicy,daily:502,file:':memory:'})
 await new Promise(r=>s.listen(0,'127.0.0.1',r))
 try{
  const origin='http://127.0.0.1:'+s.address().port
  const post=async(id,extra={})=>{
   const response=await fetch(origin+'/preview',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify({id,face:pic,product:pic,secondProduct:pic,live:true,consent:true,amount:0,...extra})})
   return (await response.json()).error||response.status
  }
  const id=crypto.randomUUID(),id2=crypto.randomUUID()
  assert.equal(await post(id,{face:null,base:pic}),400)
  const first=post(id);await ready
  assert.equal(await post(id),'duplicate')
  assert.equal(await post(id2),'busy')
  release();assert.equal(await first,200)
  assert.equal(await post(id2),502)
  assert.equal(await post(id2),'duplicate')
  assert.equal(await post(crypto.randomUUID()),502)
  assert.equal(await post(crypto.randomUUID()),'daily_limit')
  assert.equal(calls,4)
 }finally{release?.();s.close()}
 console.log('PASS budget, concurrency, Istanbul midnight, persistence, duplicate and failure')
}
