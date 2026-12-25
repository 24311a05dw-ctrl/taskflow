const fs = require("fs");
const { execFileSync } = require("child_process");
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
  for (let i = 1; i < chain; i++) add(i, i - 1);
  for (let i = chain; i < n; i++) if (i % 10) add(i, chain - 1);
  while (edges < e) {
    const v = chain + rand(n - chain);
    if (v % 10) add(v, rand(v));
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

const sizes = [[1000, 3000], [5000, 15000], [10000, 50000], [50000, 200000], [100000, 500000]];

// memory mode: run one algorithm once and print the peak memory in MB
if (process.argv[2]) {
  const tasks = shuffle(generate(...sizes[process.argv[3]]));
  (process.argv[2] === "kahn" ? schedule : naiveSchedule)(tasks);
  console.log((process.resourceUsage().maxRSS / 1024).toFixed(1));
  process.exit();
}

const memory = (algo, i) => Number(execFileSync(process.execPath, [__filename, algo, String(i)]));

const rows = [], paths = [];
sizes.forEach(([n, e], i) => {
  const tasks = shuffle(generate(n, e));
  const k = time(schedule, tasks);
  const s = time(naiveSchedule, tasks);
  const same = k.result.timings.every(t => s.result.ef.get(t.id) === t.ef);

  const cyclic = tasks.map(t => t.id === "T0" ? { ...t, deps: ["T499"] } : t);
  const cycleOk = !schedule(cyclic).validSchedule && !naiveSchedule(cyclic).validSchedule;

  rows.push({
    tasks: n, edges: e,
    kahnMs: +k.ms.toFixed(1), naiveMs: +s.ms.toFixed(1),
    kahnMB: memory("kahn", i), naiveMB: memory("naive", i),
    naiveTaskChecks: s.result.taskChecks, naiveEdgeChecks: s.result.edgeChecks,
    duration: k.result.projectDuration, same, cycleOk,
  });
  paths.push(`${n} tasks: ${k.result.criticalPath.join(" -> ")}`);
  console.log(`Done: ${n} tasks`);
});

console.table(rows);
fs.writeFileSync("results.csv", [Object.keys(rows[0]), ...rows.map(Object.values)].join("\n"));
fs.writeFileSync("critical-paths.txt", paths.join("\n"));