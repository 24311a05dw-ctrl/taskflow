function schedule(tasks) {
  const byId = new Map(tasks.map(t => [t.id, t]));
  const indegree = new Map(tasks.map(t => [t.id, 0]));
  const next = new Map(tasks.map(t => [t.id, []]));

  for (const t of tasks) {
    for (const d of t.deps) {
      if (!byId.has(d)) throw new Error(`Unknown dependency: ${d}`);
      next.get(d).push(t.id);
      indegree.set(t.id, indegree.get(t.id) + 1);
    }
  }

  const queue = tasks.filter(t => t.deps.length === 0).map(t => t.id);
  const es = new Map(tasks.map(t => [t.id, 0]));
  const ef = new Map();
  const parent = new Map();

  for (let head = 0; head < queue.length; head++) {
    const u = queue[head];
    ef.set(u, es.get(u) + byId.get(u).duration);
    for (const v of next.get(u)) {
      if (ef.get(u) > es.get(v)) {
        es.set(v, ef.get(u));
        parent.set(v, u);
      }
      indegree.set(v, indegree.get(v) - 1);
      if (indegree.get(v) === 0) queue.push(v);
    }
  }

  if (queue.length < tasks.length) {
    const done = new Set(queue);
    let cur = tasks.find(t => !done.has(t.id)).id;
    const path = [], seen = new Map();

    while (!seen.has(cur)) {
      seen.set(cur, path.length);
      path.push(cur);
      cur = byId.get(cur).deps.find(d => !done.has(d));
    }

    return {
      validSchedule: false,
      error: "Circular dependency detected",
      cycleInvolvedTasks: path.slice(seen.get(cur)).sort(),
    };
  }

  let end = null, duration = 0;
  for (const [id, f] of ef) {
    if (f > duration) { duration = f; end = id; }
  }
  const criticalPath = [];
    for (let c = end; c !== null; c = parent.get(c) ?? null) criticalPath.push(c);
  criticalPath.reverse();

  const timings = queue.map(id => ({ id, es: es.get(id), ef: ef.get(id) }));
  return { validSchedule: true, executionOrder: queue, timings, criticalPath, projectDuration: duration };
}

module.exports = { schedule };