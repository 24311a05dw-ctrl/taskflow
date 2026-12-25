import { useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:3000";

export default function App() {
  const [text, setText] = useState("A,3,\nB,2,A\nC,4,A\nD,2,B C\nE,3,C");
  const [result, setResult] = useState(null);

  async function run() {
    const tasks = text.trim().split("\n").map(line => {
      const [id, duration, deps = ""] = line.split(",");
      return { id: id.trim(), duration: Number(duration), deps: deps.split(" ").map(d => d.trim()).filter(Boolean) };
    });
    try {
      const res = await fetch(`${API}/schedule`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tasks }),
      });
      setResult(await res.json());
    } catch {
      setResult({ error: "Cannot reach the server" });
    }
  }

  return (
    <main>
      <h1>TaskFlow</h1>
      <p>One task per line: id,duration,prerequisites (separated by spaces)</p>
      <textarea rows="10" cols="40" value={text} onChange={e => setText(e.target.value)} />
      <br />
      <button onClick={run}>Schedule</button>
      {result?.error && <p>{result.error} {result.cycleInvolvedTasks?.join(", ")}</p>}
      {result?.validSchedule && (
        <>
          <h2>Project duration: {result.projectDuration}</h2>
          <p>Critical path: {result.criticalPath.join(" → ")}</p>
          <table border="1" cellPadding="6" align="center">
            <thead><tr><th>Order</th><th>Task</th><th>Start</th><th>Finish</th></tr></thead>
            <tbody>
              {result.timings.map((t, i) => (
                <tr key={t.id}><td>{i + 1}</td><td>{t.id}</td><td>{t.es}</td><td>{t.ef}</td></tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </main>
  );
}