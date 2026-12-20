const fs=require('node:fs'),{routePlan}=require('./engine.cjs')
const g=JSON.parse(fs.readFileSync(process.argv[2]||'network.json','utf8').replace(/^\uFEFF/,''))
const r=routePlan(g,Number(process.argv[3]||10),process.argv[4]||'risk')
console.log(JSON.stringify(r,null,2))
