const {routePlan, scenario} = require('./engine.cjs')
const g = scenario(100,42,false); g.banned=[[0,1,2]]
for (const pct of [0,5,10,15,20]) {
  const {baseline:b,plan:p}=routePlan(g,pct,'risk');
  console.log(JSON.stringify({pct,baselineCrossings:b.cross,crossings:p.cross,exposurePoints:p.risk,fleetMetres:p.metres}));
}
