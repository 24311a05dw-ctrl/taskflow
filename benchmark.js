const fs = require("fs");
const { schedule } = require("./scheduler");
const { naiveSchedule } = require("./naive");

let seed = 42;
const rand = n => (seed = (seed * 16807) % 2147483647) % n;

function generate(n, e) {
  const chain = 500;
  const tasks = Array.from({ length: n }, (_, i) => ({ id: "T" + i, duration: 1 + rand(10), deps: [] }));
  let edges = 0;
  const add = (v, u) => {
    if (!tasks[v].deps.includes("T" + u)) { tasks[v].deps.push("T" + u); edges++; }
  };
  for (let i = 1; i < chain; i++) add(i, i - 1);                      // long chain
  for (let i = chain; i < n; i++) if (i % 10) add(i, chain - 1);      // many branches wait on it
  while (edges < e) {
    const v = chain + rand(n - chain);
    if (v % 10) add(v, rand(v));                                      // every 10th stays independent
  }
  return tasks;
}

const shuffle = a => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

function time(fn, tasks) {
  let total = 0, result;
  for (let i = 0; i < 5; i++) {
    const start = performance.now();
    result = fn(tasks);
    total += performance.now() - start;
  }
  return { ms: total / 5, result };
}

const rows = [];
for (const [n, e] of [[1000, 3000], [5000, 15000], [10000, 50000], [50000, 200000], [100000, 500000]]) {
  const tasks = shuffle(generate(n, e));
  const k = time(schedule, tasks);
  const s = time(naiveSchedule, tasks);
  const same = k.result.timings.every(t => s.result.ef.get(t.id) === t.ef);

  // make a cycle and check that both detect it
  const cyclic = tasks.map(t => t.id === "T0" ? { ...t, deps: ["T499"] } : t);
  const cycleOk = !schedule(cyclic).validSchedule && !naiveSchedule(cyclic).validSchedule;

  rows.push({
    tasks: n, edges: e,
    kahnMs: +k.ms.toFixed(1), naiveMs: +s.ms.toFixed(1),
    naiveTaskChecks: s.result.taskChecks, naiveEdgeChecks: s.result.edgeChecks,
    duration: k.result.projectDuration, same, cycleOk,
  });
  console.log(`Done: ${n} tasks, critical path has ${k.result.criticalPath.length} tasks`);
}

console.table(rows);
fs.writeFileSync("results.csv", [Object.keys(rows[0]), ...rows.map(Object.values)].join("\n"));