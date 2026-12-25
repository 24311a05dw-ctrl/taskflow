function naiveSchedule(tasks) {
  const ef = new Map();      // finished tasks and their finish times
  let remaining = tasks;
  let taskChecks = 0, edgeChecks = 0;

  while (remaining.length > 0) {
    const waiting = [];

    for (const t of remaining) {
      taskChecks++;
      let ready = true, start = 0;

      for (const d of t.deps) {
        edgeChecks++;
        if (!ef.has(d)) { ready = false; break; }
        start = Math.max(start, ef.get(d));
      }

      if (ready) ef.set(t.id, start + t.duration);
      else waiting.push(t);
    }

    // nothing could be scheduled, so there is a cycle
    if (waiting.length === remaining.length) {
      return { validSchedule: false, taskChecks, edgeChecks };
    }
    remaining = waiting;
  }

  let projectDuration = 0;
  for (const f of ef.values()) projectDuration = Math.max(projectDuration, f);

  return { validSchedule: true, ef, projectDuration, taskChecks, edgeChecks };
}

module.exports = { naiveSchedule };