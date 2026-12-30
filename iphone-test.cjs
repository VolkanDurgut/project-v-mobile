const assert=require('node:assert/strict')
const {wifi}=require('./iphone.cjs')
const ip=address=>({address,family:'IPv4',internal:false})
for(const address of ['192.168.1.21','192.168.1.124','10.0.0.4']){
  assert.equal(wifi({'Wi-Fi':[ip(address)],VPN:[ip('10.1.1.1')]}),address)
}
assert.throws(()=>wifi({'Wi-Fi':[ip('169.254.0.1')]}))
assert.throws(()=>wifi({'Wi-Fi':[ip('192.168.1.1'),ip('192.168.1.2')]}))
console.log('PASS Wi-Fi changes, VPN exclusion, ambiguous address')
const {sameProject,qr}=require('./iphone.cjs')
const root=require('node:path').join(__dirname,'mobile')
assert.ok(sameProject(encodeURI(root)))
for(const other of [null,root+'-other','%XY'])assert.equal(sameProject(other),false)
const code=qr('exp://192.168.1.124:8083')
assert.ok(code.startsWith('████'))
assert.ok(code.split('\n').every(line=>line.length===code.indexOf('\n')))
console.log('PASS Metro project identity and QR layout')

async function bundleTest(){
  const {verifyBundle}=require('./iphone.cjs')
  const session={version:require('./mobile/package.json').version,url:'http://127.0.0.1:8082/index.bundle'}
  const reply=(body,type,status=200)=>async(url,options)=>{
    assert.equal(url,session.url)
    assert.equal(options.redirect,'error')
    return new Response(body,{status,headers:{'Content-Type':type}})
  }
  assert.equal(await verifyBundle(session,reply('abc','application/javascript')),3)
  await assert.rejects(verifyBundle(session,reply('','application/javascript')),/boş/)
  await assert.rejects(verifyBundle(session,reply('error','application/json',500)),/500/)
  await assert.rejects(verifyBundle(session,reply('html','text/html')),/alınamadı/)
  await assert.rejects(verifyBundle({...session,version:'old'},async()=>assert.fail()),/eşleşmiyor/)
  console.log('PASS 043-A iOS bundle download, version, empty, HTTP and HTML responses')
}
bundleTest().catch(e=>{console.error(e);process.exitCode=1})
