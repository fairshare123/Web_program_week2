// Exercise 2: module.exports vs exports
// Run: node app.js

const { add, average } = require("./math-utils");
console.log("add(2, 3) =", add(2, 3));
console.log("average([80, 90, 100]) =", average([80, 90, 100]));

const good = require("./greet-good");
console.log("greet-good exports:", good);
console.log(good.greet("Dipika"));

const broken = require("./greet-broken");
console.log("greet-broken exports:", broken); // {} because exports was reassigned
console.log("typeof broken:", typeof broken);
