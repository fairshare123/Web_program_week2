// Exercise 1: readFileSync (blocking) vs readFile (non-blocking)
// Run: node compare.js   and look at the ORDER of the lines.

const fs = require("fs");
const fsp = require("fs/promises");
const path = require("path");

const file = path.join(__dirname, "notes.txt");

console.log("--- readFileSync ---");
console.log("1. Before reading");
const text = fs.readFileSync(file, "utf8"); // everything waits here
console.log("2. File says:", text.trim());
console.log("3. After reading (always last)");

console.log("--- readFile with await ---");
async function readAsync() {
  console.log("A. Start reading");
  const data = await fsp.readFile(file, "utf8"); // Node is free to do other work
  console.log("C. File says:", data.trim());
}
readAsync();
console.log("B. This line runs BEFORE the file is ready");
