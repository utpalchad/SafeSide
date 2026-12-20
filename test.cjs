const {routePlan,scenario}=require('./engine.cjs'),assert=require('node:assert/strict')
let runs=0
for(const n of [100,250,500,1000])for(const closed of [false,true])for(const pct of [0,10])for(const mode of ['risk','count']){
 const g=scenario(n,42,closed)
 g.banned=[[0,1,2]]
 const {baseline:b,plan:p,cap}=routePlan(g,pct,mode)
 const roads=new Map(g.edges.filter(a=>!a[3]).map(([a,b,m])=>[a+'/'+b,m]))
 for(const z of [b,p]){
 let seen=new Set(),total=0
 for(const r of z.fleet){
 const path=r.path
 assert.equal(path[0],g.school);assert.equal(path.at(-1),g.school)
 let m=0
 for(let i=1;i<path.length;i++){
 m+=roads.get(path[i-1]+'/'+path[i])
 if(i>=2){assert.notEqual(path[i],path[i-2]);assert.notEqual(path.slice(i-2,i+1).join(), '0,1,2')}
 }
 assert.equal(m,r.metres);total+=m
 assert(m<=g.buses[r.bus-1].maxM&&r.load<=g.buses[r.bus-1].capacity)
 assert.equal(r.load,r.stops.reduce((s,o)=>s+g.groups[o.id].size,0))
 r.stops.forEach((o,j)=>{
 const h=g.groups[o.id]
 assert(!seen.has(o.id));seen.add(o.id)
 assert(!h.must||o.cross===0);assert(o.walk<=h.maxWalk)
 assert(h.options.some(v=>v.join()===[o.a,o.b,o.cross,o.walk].join()))
 assert.deepEqual(path.slice(r.service[j],r.service[j]+2),[o.a,o.b])
 })
 }
 assert.equal(total,z.metres);assert.equal(seen.size,n/2)
 }
 assert(p.metres<=cap);assert(mode==='risk'?p.risk<=b.risk:p.cross<=b.cross)
 if(pct===10&&mode==='risk')console.log(n,closed,b.metres,p.metres,b.cross,p.cross,b.risk,p.risk)
 runs++
}
const g=scenario()
g.buses.pop();assert.throws(()=>routePlan(g),/seats/)
g.groups[0].maxWalk=5;assert.throws(()=>routePlan(g),/curb/)
console.log(runs,'scenario checks + 2 failure cases passed')
