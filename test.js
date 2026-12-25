const { schedule } = require("./scheduler");

console.log(schedule([
  { id: "A", duration: 3, deps: [] },
  { id: "B", duration: 2, deps: ["A"] },
  { id: "C", duration: 4, deps: ["A"] },
  { id: "D", duration: 2, deps: ["B", "C"] },
  { id: "E", duration: 3, deps: ["C"] },
]));

console.log(schedule([
  { id: "A", duration: 2, deps: ["C"] },
  { id: "B", duration: 3, deps: ["A"] },
  { id: "C", duration: 4, deps: ["B"] },
  { id: "D", duration: 1, deps: ["A"] },
]));