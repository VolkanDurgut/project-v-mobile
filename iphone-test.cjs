const assert=require('node:assert/strict')
const {wifi}=require('./iphone.cjs')
const ip=address=>({address,family:'IPv4',internal:false})
for(const address of ['192.168.1.21','192.168.1.124','10.0.0.4']){
  assert.equal(wifi({'Wi-Fi':[ip(address)],VPN:[ip('10.1.1.1')]}),address)
}
assert.throws(()=>wifi({'Wi-Fi':[ip('169.254.0.1')]}))
assert.throws(()=>wifi({'Wi-Fi':[ip('192.168.1.1'),ip('192.168.1.2')]}))
console.log('PASS Wi-Fi changes, VPN exclusion, ambiguous address')
