// Week 14 Friday practice challenge: Student Grade Calculator CLI
// Reads students.json, works out each average and grade,
// writes grades.json and prints a table.
// Run: node grades.js

const fs = require("fs/promises");
const path = require("path");

const INPUT = path.join(__dirname, "students.json");
const OUTPUT = path.join(__dirname, "grades.json");

// A (90+), B (80+), C (70+), D (60+), F (below 60)
function letterGrade(average) {
  if (average >= 90) return "A";
  if (average >= 80) return "B";
  if (average >= 70) return "C";
  if (average >= 60) return "D";
  return "F";
}

function average(scores) {
  const total = scores.reduce((sum, score) => sum + score, 0);
  return Math.round((total / scores.length) * 10) / 10; // one decimal place
}

// Korean letters take two columns in a terminal, so pad by display width
function padEnd(text, width) {
  const displayWidth = [...text].reduce((w, ch) => w + (/[ᄀ-ᇿ㄰-㆏가-힯]/.test(ch) ? 2 : 1), 0);
  return text + " ".repeat(Math.max(0, width - displayWidth));
}

function printTable(results) {
  const line = "-".repeat(44);
  console.log(line);
  console.log(`${padEnd("Name", 10)}${padEnd("Scores", 16)}${padEnd("Avg", 8)}Grade`);
  console.log(line);
  for (const r of results) {
    console.log(`${padEnd(r.name, 10)}${padEnd(r.scores.join(", "), 16)}${padEnd(r.average.toFixed(1), 8)}${r.grade}`);
  }
  console.log(line);
}

async function main() {
  try {
    const raw = await fs.readFile(INPUT, "utf8");
    const students = JSON.parse(raw);

    const results = students.map((student) => {
      const avg = average(student.scores);
      return { name: student.name, scores: student.scores, average: avg, grade: letterGrade(avg) };
    });

    await fs.writeFile(OUTPUT, JSON.stringify(results, null, 2) + "\n");

    printTable(results);
    const classAverage = average(results.map((r) => r.average));
    console.log(`Class average: ${classAverage.toFixed(1)}`);
    console.log(`Saved ${results.length} results to grades.json`);
  } catch (err) {
    console.error("Error:", err.message);
    process.exitCode = 1;
  }
}

main();
