// Exercise 3: print every file in a folder with its size
// Run: node list-files.js            (this folder)
//      node list-files.js ../../node-lab   (any other folder)

const fs = require("fs/promises");
const path = require("path");

async function listFiles(folder) {
  const names = await fs.readdir(folder);
  let total = 0;

  for (const name of names.sort()) {
    const stat = await fs.stat(path.join(folder, name));
    if (stat.isFile()) {
      console.log(`${name}: ${stat.size} bytes`);
      total += stat.size;
    }
  }
  console.log(`Total: ${total} bytes`);
}

const folder = process.argv[2] || __dirname;
listFiles(folder).catch((err) => console.error("Error:", err.message));
