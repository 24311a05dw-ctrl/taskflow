const { naiveSchedule } = require("./naive");

console.log(naiveSchedule([
  { id: "E", duration: 3, deps: ["C"] },
  { id: "D", duration: 2, deps: ["B", "C"] },
  { id: "C", duration: 4, deps: ["A"] },
  { id: "B", duration: 2, deps: ["A"] },
  { id: "A", duration: 3, deps: [] },
]));