/* One version everywhere: page header, VERSION constant and CHANGELOG.
   Run: node tests/version.js */
"use strict";
const fs = require("fs");
const path = require("path");

const read = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const html = read("index.html");
const changelog = (read("CHANGELOG.md").match(/^## v(\d+\.\d+\.\d+)/m) || [])[1];
const constant = (html.match(/var VERSION = "([^"]+)"/) || [])[1];
const header = (html.match(/<span class="version">v([^<]+)<\/span>/) || [])[1];

if (!changelog || constant !== changelog || header !== changelog) {
  console.error("FAIL: versions differ: CHANGELOG " + changelog + ", VERSION " + constant + ", header " + header);
  process.exit(1);
}
console.log("PASS: version " + changelog + " matches in CHANGELOG, VERSION and page header.");
