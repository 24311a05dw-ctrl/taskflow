# TaskFlow

A dependency-aware project scheduler. Given tasks with durations and prerequisites, it finds a valid execution order, the earliest start and finish of every task, the critical path and the minimum project duration, and it detects circular dependencies.

- **Live app:** https://taskflow-pearl-nu.vercel.app/
- **API:** https://taskflow-vm26.onrender.com (POST `/schedule`)

The free server sleeps when unused, so the first request can take up to a minute.

![TaskFlow screenshot](Screenshot.png)

## Real-world use

Planning a software release: some work can't start until other work is finished. TaskFlow shows which chain of tasks decides the release date.

## Algorithm

**Kahn's topological sort + dynamic programming.**

Each task keeps an *indegree*, the number of unfinished prerequisites. Tasks with indegree 0 go into a queue. When a task is processed, the indegree of its dependents drops.

- `ES(v)` = largest `EF(u)` over all prerequisites `u` (0 if none)
- `EF(v)` = `ES(v)` + duration of `v`

The critical path is traced back from the task that finishes last. If some tasks never reach indegree 0, there is a cycle. We walk back through the stuck prerequisites to report the tasks in one cycle.

**Why this algorithm:** it handles each task and dependency a fixed number of times, and it detects cycles in the same run.

## Complexity

V = tasks, E = dependencies.

| Approach | Time | Extra space |
|---|---|---|
| Naive repeated scanning | O(V × (V + E)) worst case | O(V) besides the input |
| Kahn + DP | O(V + E) | O(V + E) |

## Benchmark results

Times are the average of 5 runs.

| Tasks | Dependencies | Kahn (ms) | Naive (ms) | Kahn (MB) | Naive (MB) |
|---:|---:|---:|---:|---:|---:|
| 1,000 | 3,000 | 3.0 | 6.4 | 45.2 | 48.0 |
| 5,000 | 15,000 | 13.7 | 38.7 | 54.8 | 54.5 |
| 10,000 | 50,000 | 42.8 | 100.5 | 64.1 | 64.1 |
| 50,000 | 200,000 | 274.9 | 1949.4 | 131.2 | 121.9 |
| 100,000 | 500,000 | 618.8 | 5114.2 | 211.8 | 186.1 |

![Kahn vs naive scheduling time](graph.png)

- Both versions gave identical earliest finish times and both detected the cyclic graphs.
- Test graphs contain a 500-task chain, many branches that wait on it and some independent tasks. This shape is hard for the naive method, so the speedup will differ on other graphs.
- Memory is the peak for the whole process, including Node.js and the generated graph.
- Full results are in `results.csv`, and the critical paths are in `critical-paths.txt`.

## Trade-offs

- Kahn's version stores extra adjacency lists, so it used more memory on the largest graphs.
- The naive version is simpler but rescans waiting tasks again and again.
- Only one cycle is reported, even if there are several.
- Resources, retries and failures are not modelled.

## Run it locally

Needs Node.js.

```bash
npm install
node test.js        # sample schedules
node benchmark.js   # benchmarks
node server.js      # API on port 3000
```

In a second terminal:

```bash
cd client
npm install
npm run dev
```

Input format on the page, one task per line: `id,duration,prerequisites` (prerequisites separated by spaces).

## Tech stack

JavaScript, Node.js, Express, React (Vite), Render, Vercel.