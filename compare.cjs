const {routePlan,scenario}=require('./engine.cjs')
const assert=require('node:assert/strict')
const rows=['students,extra_pct,base_cross,plan_cross,base_points,plan_points,base_m,plan_m']
for(const n of [100,250]){
 const g=scenario(n);g.banned=[[0,1,2]]
 let last=Infinity
 for(let i=0;i<=30;i+=5){
 const {plan:p,baseline:b}=routePlan(g,i)
 assert(p.risk<=last);last=p.risk
 rows.push([n,i,b.cross,p.cross,b.risk,p.risk,b.metres,p.metres].join(','))
 }}
 console.log(rows.join('\n'))
 require('fs').writeFileSync('comparison.csv',rows.join('\n'))
