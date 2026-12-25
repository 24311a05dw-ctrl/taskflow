const express = require("express");
const cors = require("cors");
const { schedule } = require("./scheduler");

const app = express();
app.use(cors());
app.use(express.json({ limit: "5mb" }));

app.use(express.static("client/dist"));
app.post("/schedule", (req, res) => {
  const tasks = req.body?.tasks;
  const valid = Array.isArray(tasks) && tasks.every(
    t => t && t.id && t.duration >= 0 && typeof t.duration === "number" && Array.isArray(t.deps)
  );
  if (!valid || new Set(tasks.map(t => t.id)).size !== tasks.length) {
    return res.status(400).json({ error: "Each task needs a unique id, a duration and a deps list" });
  }
  try {
    res.json(schedule(tasks));
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Running on port ${PORT}`));