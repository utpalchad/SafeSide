# SafeSide v4
## 1. Theme and problem
Theme 2. Reduce avoidable school pickup road crossings.
## 2. Solution overview
Offline planning dashboard for school transport managers.
## 3. How it works
Directed arc-state graph, turn-aware shortest paths, multi-start insertion and heuristic local search. Compares crossing count or illustrative weighted exposure within a distance budget.
## 4. Setup and run
Open SafeSide-v4.html in a modern browser. No server required. Run `node benchmark.cjs` with Node.js for the default benchmark.
## 5. Data or components
Embedded fictional network, seed 42; no real children or maps. Weights 1/3/5 are illustrative. NHTSA school bus stop planning guidance and Transfinder Routefinder PLUS are background references.
## 6. Results
100 students, 5 buses, 10% budget: 46 to 14 crossings, 158 to 38 exposure points, 24600 to 26920 metres. Heuristic baseline, no global optimality guarantee. Not validated for real dispatch, actual walking paths, traffic or crash reduction.
## 7. Demo and pitch links
Add final Google Drive video and pitch links before submission.
## 8. Team
Utpal Raj Singh (JIIT Noida); confirm additional team members and contributions if applicable. AI-assisted implementation and documentation.
