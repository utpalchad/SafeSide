<div align="center">

# SafeSide

### Every pickup, on the safer side.

**Safety-first school transport routing that balances children's road-crossing exposure with fleet efficiency.**

![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Offline](https://img.shields.io/badge/Offline-First-006A5F?style=for-the-badge)
![Tests](https://img.shields.io/badge/Scenario_checks-32_passed-15803D?style=for-the-badge)
![Stage](https://img.shields.io/badge/Stage-Working_PoC-102442?style=for-the-badge)

IIT Madras Road Safety Innovation Challenge & Hackathon 2027  
**Theme 2 — Protecting Two-Wheeler Riders and Pedestrians**

[![Live Demo](https://img.shields.io/badge/LIVE_DEMO-Open_SafeSide-CAF979?style=for-the-badge&labelColor=102442)](https://utpalchad.github.io/SafeSide/)

### [Open the live SafeSide website](https://utpalchad.github.io/SafeSide/)

**https://utpalchad.github.io/SafeSide/**

[Download project ZIP](https://github.com/utpalchad/SafeSide/archive/refs/heads/main.zip) · [Standalone HTML](SafeSide-v4.html) · [Source code](engine.cjs) · [Benchmark data](comparison.csv)

</div>

---

## The problem

A school bus may stop outside a child's home yet require the child to cross a busy road to board. The approach direction of the vehicle matters. Across hundreds of pupils, multiple buses, one-way streets and restricted turns, selecting safer pickup directions becomes a constrained vehicle routing problem.

SafeSide lets transport managers compare a distance-first plan with a safety-focused plan for the same pickup groups and street network. The school decides how much extra driving it can accommodate.

## See SafeSide in action

The default simulation serves 100 students in five buses, with an allowed fleet-distance increase of 10%.

| Distance-first plan | Safety-focused plan |
| --- | --- |
| ![Baseline map](docs/before.png) | ![Optimized map](docs/after.png) |
| 46 children crossing | 14 children crossing |

Orange diamonds indicate pickup groups with road crossings. Green circles indicate same-side boarding. Routes and locations are synthetic.

| Metric | Distance first | SafeSide | Change |
| --- | ---: | ---: | ---: |
| Children crossing pickup street | 46 | 14 | **69.6% fewer** |
| Weighted exposure points | 158 | 38 | **75.9% lower** |
| Total fleet distance | 24.60 km | 26.92 km | +9.43% |

Seed 42, weighted exposure mode, roadworks off. The scores represent modeled exposure. No crash or injury reduction was measured.

## What the dashboard does

| Capability | Description |
| --- | --- |
| Directed road network | Models permitted travel directions, turn restrictions and road closures |
| Curb selection | Compares boarding directions at each pickup group |
| Fleet optimization | Tries multiple insertion orders and relocates groups subject to bus capacity and route-length limits |
| Safety–distance trade-off | Compares plans within a user-selected additional distance budget |
| Interactive route inspection | Click buses or pickup markers, trace a route and inspect residual crossings |
| Reproducible scenarios | Choose 100, 250, 500 or 1,000 synthetic students and change the seed |
| Export | Download the network and both plans as JSON for independent review |

## Architecture

```mermaid
flowchart TD
    I["Synthetic or supplied network"] --> G["Directed arc-state graph"]
    G --> B["Distance-first multi-start insertion"]
    B --> S["Curb changes and local search"]
    S --> C["Compare within distance cap"]
    B --> C
    C --> D["Interactive map and metrics"]
    C --> E["JSON export"]
```

**Stack:** Vanilla JavaScript, HTML, CSS, Canvas and Node.js for CLI/tests. No backend, API key, database or runtime dependency is required in the browser.

### Optimization approach

1. Represent each directed edge with an entry and exit state and connect permitted turns. Immediate reversals are excluded.
2. Cache network shortest paths and filter unreachable pickup options, mandatory same-side requirements and walking limits.
3. Build a distance-first solution with several greedy insertion orders, then improve it through pickup-group relocation.
4. Search curb changes by exposure reduction per added metre, and repeat relocation while respecting route and fleet limits.
5. Keep the best candidate by the chosen safety objective, breaking ties by distance. This is a heuristic and provides no global optimality guarantee.

The exposure score is the number of children crossing multiplied by illustrative road weights of 1 (local), 3 (collector) or 5 (arterial). The weights are planning priorities and are not calibrated collision probabilities.

## Safety–distance benchmark

| Additional fleet distance allowed | Children crossing | Points | Fleet distance |
| --- | ---: | ---: | ---: |
| Distance-first baseline | 46 | 158 | 24.60 km |
| 0% | 32 | 108 | 24.60 km |
| 5% | 22 | 78 | 25.64 km |
| **10%** | **14** | **38** | **26.92 km** |
| 15% | 6 | 10 | 27.68 km |
| 20% | 0 | 0 | 29.20 km |

These are observations on one fixed synthetic scenario. Zero modeled pickup crossings does not establish safety along the full walking journey.

## Run locally

Clone the project:

```bash
git clone https://github.com/utpalchad/SafeSide.git
cd SafeSide
```

Open **SafeSide-v4.html** or **index.html** in a modern browser. The application works offline and performs computations locally.

To reproduce the default benchmark, run the CLI or test the engine, install Node.js 22 or newer (the checks were run on Node 26).

```bash
node benchmark.cjs
node test.cjs
node smoke.cjs
node compare.cjs
node run.cjs network.json 10 risk
```

The comparison script regenerates `comparison.csv`. The custom-network CLI accepts the JSON file, extra-distance percentage and objective (`risk` or `count`).

## Repository structure

```text
SafeSide/
  index.html           GitHub Pages entry point
  SafeSide-v4.html     Original self-contained hackathon app
  engine.cjs           Standalone solver
  network.json         Sample synthetic network
  run.cjs              Custom-network CLI
  benchmark.cjs        Default benchmark
  compare.cjs          Distance-budget comparison
  comparison.csv       Reproducible results
  test.cjs             Routing invariant and rejection checks
  smoke.cjs            Embedded code parity and simulated UI tests
  docs/                Route visualization images
```

## Verification and limitations

The routing test suite passed 32 combinations of student count, road closures, optimization objectives and distance limits, plus two invalid-input rejection cases. It checks legal directed paths, turn restrictions, all groups served once, capacity, route length, mandatory same-side pickups and the fleet distance cap. The UI smoke test uses a simulated DOM.

SafeSide is an offline proof of concept with fictional roads and two-person pickup groups. It does not calculate full pedestrian routes, real traffic, boarding legality, travel-time windows or crash probabilities. Search may fail even if a feasible solution exists. Do not use the prototype for actual school bus dispatch.

## Roadmap

- Validate road directions and curb accessibility on a real Indian street network.
- Work with a school transport operator and road safety reviewer using anonymized student groups.
- Measure full walking-route crossings, journey time and stop legality before making operational changes.
- Validate exposure weights and add time windows and accessibility constraints.

## Background and credits

- [NHTSA school bus stop and route planning guidance](https://www.nhtsa.gov/planning-safer-school-bus-stops-and-routes/planning-safety)
- [Transfinder Routefinder PLUS](https://www.transfinder.com/solutions/Routefinder_PLUS), existing school-routing practice.

SafeSide explores an inspectable safety–distance trade-off. School bus approach-direction constraints already exist in routing practice.

Developed by **[Utpal Raj Singh](https://github.com/utpalchad)**, JIIT Noida, with AI-assisted coding and documentation.

<div align="center">

**SafeSide — IIT Madras Road Safety Innovation Challenge 2027**

</div>
