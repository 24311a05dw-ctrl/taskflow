fetch("http://localhost:3000/schedule", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ tasks: [
    { id: "A", duration: 3, deps: [] },
    { id: "B", duration: 2, deps: ["A"] },
  ] }),
}).then(r => r.json()).then(console.log);