const fs=require('node:fs')
const {parseCatalog}=require('./mobile/catalog')
function readCatalog(file){
  try{
    if(fs.statSync(file).size>1024)return null
    return parseCatalog(JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'')))
  }catch(e){
    return e.code==='ENOENT'?{version:1,ids:[]}:null
  }
}
module.exports={readCatalog}
