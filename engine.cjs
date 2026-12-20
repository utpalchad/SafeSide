function core(g,pct=10,mode='risk'){
const {nodes,edges,groups,buses,school}=g,N=nodes.length
const check=(x,m)=>{if(!x)throw Error(m)},pos=x=>Number.isSafeInteger(x)&&x>0
const G=nodes.map(()=>new Map()),cache=new Map()
check(G[school]&&groups.length&&buses.length&&Number.isFinite(pct)&&pct>=0,'Invalid input')
for(let [a,b,m,c] of edges){
 check(G[a]&&G[b]&&a!==b&&(pos(m)||m===0),'Invalid edge')
 if(!c)G[a].set(b,Math.min(G[a].get(b)??Infinity,m))
}
function tree(a){
 if(cache.has(a))return cache.get(a)
 let d=new Float64Array(N).fill(Infinity),prev=[],q=[a],inQ=new Set(q)
 d[a]=0
 for(let i=0;i<q.length;i++){
 const u=q[i];inQ.delete(u);if(u===school&&a!==school)continue
 for(const [v,m] of G[u])if(d[u]+m<d[v]){
 d[v]=d[u]+m;prev[v]=u
 if(!inQ.has(v)){q.push(v);inQ.add(v)}
 }
 }
 const t={d,prev};cache.set(a,t);return t
}
const D=(a,b)=>tree(a).d[b],sum=(r,k)=>r.reduce((s,o)=>s+o[k],0)
const opts=groups.map((h,id)=>{
 check(pos(h.size)&&pos(h.weight),'Invalid group')
 const list=[]
 for(let [a,b,cross,walk] of h.options){
 check(G[a]&&G[b]&&Number.isInteger(cross)&&cross>=0&&cross<=h.size&&Number.isFinite(walk)&&walk>=0,'Invalid pickup')
 if(!G[a].has(b)||h.must&&cross||walk>(h.maxWalk??Infinity)||!Number.isFinite(D(school,a)+D(b,school)))continue
 list.push({id,a,b,cross,walk,risk:cross*h.weight,size:h.size,m:G[a].get(b)})
 }
 check(list.length,'No permitted reachable curb for group '+(id+1));return list
})
for(const b of buses)check(pos(b.capacity)&&pos(b.maxM),'Invalid bus')
check(sum(buses,'capacity')>=sum(groups,'size'),'Insufficient seats')
function length(r){let u=school,s=0;for(let o of r){s+=D(u,o.a)+o.m;u=o.b}return s+D(u,school)}
function insert(R,id,choices){
 let best=Infinity,move
 R.forEach((r,k)=>{
 if(sum(r,'size')+groups[id].size>buses[k].capacity)return
 let m=length(r)
 for(let j=0;j<=r.length;j++){
 let a=r[j-1]?.b??school,b=r[j]?.a??school
 for(let o of choices){
 let delta=D(a,o.a)+o.m+D(o.b,b)-D(a,b)
 if(delta<best&&m+delta<=buses[k].maxM){best=delta;move={r,j,o,delta}}
 }
 }
 })
 return move
}
const ids=groups.map((_,i)=>i),far=opts.map(l=>Math.min(...l.map(o=>D(school,o.a)+o.m+D(o.b,school))))
let R,min=Infinity
const total=r=>r.reduce((a,v)=>a+length(v),0)
for(const order of [ids.slice().sort((a,b)=>groups[b].size-groups[a].size||far[b]-far[a]),ids,ids.slice().reverse(),ids.slice().sort((a,b)=>far[b]-far[a])]){
 let r=buses.map(()=>[]),ok=true
 for(let id of order){let m=insert(r,id,opts[id]);if(!m){ok=false;break}m.r.splice(m.j,0,m.o)}
 if(ok&&total(r)<min){min=total(r);R=r}
}
check(R,'No complete plan found. Check capacity, connectivity and distance limits.')
function refine(distanceOnly=false){
 for(let pass=0;pass<3;pass++){
 let changed=false
 for(let id of ids){
 let r=R.find(v=>v.some(o=>o.id===id)),j=r.findIndex(o=>o.id===id),m=length(r),o=r.splice(j,1)[0]
 let v=insert(R,id,distanceOnly?opts[id]:[o])
 if(v&&length(r)+v.delta<m){v.r.splice(v.j,0,o);changed=true}else r.splice(j,0,o)
 }
 if(!changed)break
 }
}
function report(){
 let fleet=R.map((r,k)=>{
 let path=[school],service=[]
 function drive(v){let a=path.at(-1),pr=tree(a).prev,tmp=[];while(v!==a){tmp.push(v);v=pr[v]}path.push(...tmp.reverse())}
 for(let o of r){drive(o.a);service.push(path.length-1);path.push(o.b)}
 drive(school)
 return {bus:k+1,path,service,stops:r.slice(),metres:length(r),load:sum(r,'size'),cross:sum(r,'cross'),risk:sum(r,'risk')}
 })
 return {fleet,metres:total(R),cross:sum(fleet,'cross'),risk:sum(fleet,'risk')}
}
refine(true)
const baseline=report(),cap=Math.floor(baseline.metres*(100+pct)/100),key=mode==='risk'?'risk':'cross'
let winner=baseline
const metric=mode==='risk'?'risk':'cross'
const budgets=[...new Set([0,5,10,15,20,25,30,pct].filter(x=>x<=pct))]
for(const allowance of budgets){
 const bound=Math.floor(baseline.metres*(100+allowance)/100)
 R=baseline.fleet.map(r=>r.stops.slice())
 for(let pass=0;pass<3;pass++){
 let used=total(R)
 for(;;){
 let best=0,v
 R.forEach((r,k)=>{
 let m=length(r)
 r.forEach((old,j)=>{
 const a=r[j-1]?.b??school,b=r[j+1]?.a??school
 for(let o of opts[old.id]){
 let delta=D(a,o.a)+o.m+D(o.b,b)-D(a,old.a)-old.m-D(old.b,b)
 let benefit=(old[key]-o[key])/Math.max(1,delta)
 if(benefit>best&&used+delta<=bound&&m+delta<=buses[k].maxM){best=benefit;v={r,j,o,delta}}
 }
 })
 })
 if(!v)break
 v.r[v.j]=v.o;used+=v.delta
 }
 refine()
}
const candidate=report()
 if(candidate[metric]<winner[metric]||candidate[metric]===winner[metric]&&candidate.metres<winner.metres)winner=candidate
}
return {baseline,plan:winner,cap,mode}
}
function scenario(n=100,seed=42,closure=false){
const side=Math.ceil(Math.sqrt(n/2))+4,nodes=[],edges=[],groups=[],roads=[]
const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
for(let i=0;i<side*side;i++){
 let x=i%side,y=Math.floor(i/side)
 nodes.push([x,y])
 if(x<side-1){
 let c=closure&&x===Math.floor(side/2)&&y>0&&y<side-1
 if(y%4!==1)edges.push([i,i+1,120,c])
 if(y%4!==3)edges.push([i+1,i,120,c])
 }
 if(y<side-1){edges.push([i,i+side,100],[i+side,i,100]);roads.push(i)}
}
for(let i=roads.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[roads[i],roads[j]]=[roads[j],roads[i]]}
for(let i=0;i<n/2;i++){
 const a=roads[i],b=a+side,w=[1,3,5][Math.floor(rand()*3)],west=rand()<.5
 groups.push({size:2,weight:w,maxWalk:300,must:i%17===0,options:[[b,a,west?0:2,90],[a,b,west?2:0,90]]})
}
return {nodes,edges,groups,school:Math.floor(side/2)*(side+1),buses:Array.from({length:Math.ceil(n/20)},()=>({capacity:20,maxM:30000}))}
}
if(typeof module!=='undefined')module.exports={routePlan,scenario}
function routePlan(g,pct=10,mode='risk'){
 const {edges,nodes,groups,school,buses}=g
 const index=new Map(),arcs=[],out=nodes.map(()=>[])
 for(const [a,b,m,closed] of edges){
 if(closed)continue
 if(!out[a]||!out[b]||a===b||!Number.isSafeInteger(m)||m<=0)throw Error('Invalid edge')
 const key=a+'/'+b
 if(index.has(key))throw Error('Duplicate directed road')
 index.set(key,arcs.length);out[a].push(arcs.length);arcs.push([a,b,m])
 }
 const hub=2*arcs.length,E=[]
 arcs.forEach(([a,b,m],i)=>{
 E.push([2*i,2*i+1,m])
 if(a===school)E.push([hub,2*i,0])
 if(b===school)E.push([2*i+1,hub,0])
 for(const j of out[b])if(arcs[j][1]!==a&&!g.banned?.some(t=>t[0]===a&&t[1]===b&&t[2]===arcs[j][1]))E.push([2*i+1,2*j,0])
 })
 const result=core({nodes:Array(hub+1).fill(0),school:hub,edges:E,buses,groups:groups.map(h=>({...h,options:h.options.flatMap(([a,b,c,w])=>{
 const i=index.get(a+'/'+b);return i===undefined?[]:[[2*i,2*i+1,c,w]]
 })}))},pct,mode)
 for(const sol of [result.baseline,result.plan])for(const r of sol.fleet){
 const p=[school],service=[]
 let n=0
 r.path.forEach((v,k)=>{
 if(v===hub||v%2)return
 if(k===r.service[n]){service.push(p.length-1);n++}
 p.push(arcs[v/2][1])
 })
 r.path=p;r.service=service
 r.stops=r.stops.map(o=>({...o,a:arcs[o.a/2][0],b:arcs[o.a/2][1]}))
 }
 return result
}
