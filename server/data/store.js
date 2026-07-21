const fs = require("fs");
const path = require("path");

const FILE = path.join(__dirname, "products.json");

function readAll() {
  const raw = fs.readFileSync(FILE, "utf-8");
  return JSON.parse(raw || "[]");
}

function writeAll(products) {
  fs.writeFileSync(FILE, JSON.stringify(products, null, 2), "utf-8");
}

function nextId(products) {
  const n = products.length + 1;
  return `prod_${String(n).padStart(3, "0")}_${Date.now().toString(36)}`;
}

module.exports = { readAll, writeAll, nextId };
