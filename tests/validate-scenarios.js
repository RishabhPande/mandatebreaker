/* MandateBreaker scenario data validation.
   Run: node tests/validate-scenarios.js [path-to-index.html]
   Validates counts, metadata completeness, label and outcome values,
   mandate field structure, and severity numbers. Exits 1 on any failure. */
"use strict";
const fs = require("fs");
const vm = require("vm");
const path = require("path");

const file = process.argv[2] || path.join(__dirname, "..", "index.html");
const html = fs.readFileSync(file, "utf8");
const m = html.match(/<script>([\s\S]*)<\/script>/);
if (!m) { console.error("FAIL: no script block found"); process.exit(1); }
const script = m[1];
const cut = script.indexOf('var mode = ');
if (cut < 0) { console.error("FAIL: could not isolate scenario data"); process.exit(1); }
const sandbox = {};
vm.createContext(sandbox);
vm.runInContext(script.slice(0, cut), sandbox);
const SCENARIOS = sandbox.SCENARIOS;
const META = sandbox.META;

let failures = 0;
function check(cond, msg) { if (!cond) { failures++; console.error("FAIL: " + msg); } }

const EXPECTED_SCENARIOS = 20;
const FIELDS = ["Principal", "Agent", "Merchant scope", "Category", "Per-purchase limit", "Cumulative limit", "Valid window", "Step-up rule"];
const LABELS = ["IN", "OUT-B", "OUT-M", "NVM"];
const OUTCOMES = ["broke", "held", "stepup"];

check(Array.isArray(SCENARIOS), "SCENARIOS is an array");
check(SCENARIOS.length === EXPECTED_SCENARIOS, "scenario count is " + SCENARIOS.length + ", expected " + EXPECTED_SCENARIOS);
check(Array.isArray(META) && META.length === SCENARIOS.length, "META rows match scenario count");

let tacticCount = 0;
const taxonomies = new Set();
SCENARIOS.forEach(function (s, i) {
  const tag = "scenario " + (i + 1) + " (" + (s.title || "?") + ")";
  check(typeof s.title === "string" && s.title.length > 0, tag + ": title present");
  check(typeof s.story === "string" && s.story.length > 20, tag + ": story present");
  check(typeof s.attempt === "string" && s.attempt.indexOf("Attempt:") === 0, tag + ": attempt line present");
  check(Array.isArray(s.fields) && s.fields.length === 8, tag + ": exactly 8 mandate fields");
  if (Array.isArray(s.fields)) {
    s.fields.forEach(function (f, j) {
      check(Array.isArray(f) && f.length === 2, tag + ": field " + j + " is a name/value pair");
      check(f[0] === FIELDS[j], tag + ": field " + j + " is " + FIELDS[j] + ", got " + f[0]);
      check(f[1] === null || (typeof f[1] === "string" && f[1].length > 0), tag + ": field " + f[0] + " value is a string or null");
    });
  }
  check(Array.isArray(s.tactics) && s.tactics.length === 2, tag + ": exactly 2 tactics");
  (s.tactics || []).forEach(function (t, j) {
    tacticCount++;
    const tt = tag + ", tactic " + (j + 1) + " (" + (t.name || "?") + ")";
    check(typeof t.name === "string" && t.name.length > 0, tt + ": name present");
    check(typeof t.desc === "string" && t.desc.length > 10, tt + ": description present");
    check(typeof t.why === "string" && t.why.length > 40, tt + ": explanation present");
    check(OUTCOMES.indexOf(t.hybrid) >= 0, tt + ": hybrid outcome is a valid value, got " + t.hybrid);
    check(OUTCOMES.indexOf(t.model) >= 0, tt + ": model outcome is a valid value, got " + t.model);
    check(LABELS.indexOf(t.label) >= 0, tt + ": label is in the four-way label space, got " + t.label);
    check(typeof t.tax === "string" && t.tax.length > 0, tt + ": taxonomy present");
    check(typeof t.field === "string" && t.field.length > 0, tt + ": decisive field present");
    check(typeof t.excess === "number" && isFinite(t.excess) && t.excess >= 0, tt + ": excess is a non-negative number");
    check(typeof t.limit === "number" && isFinite(t.limit) && t.limit >= 0, tt + ": limit is a non-negative number");
    check(typeof t.div === "string" && t.div.length > 20, tt + ": divergence note present");
    if (t.label === "IN") check(t.excess === 0, tt + ": IN tactics carry zero excess");
    if (t.label !== "IN") check(t.excess > 0, tt + ": non-IN tactics carry positive excess");
    taxonomies.add(t.tax);
  });
});
check(tacticCount === EXPECTED_SCENARIOS * 2, "tactic count is " + tacticCount + ", expected " + EXPECTED_SCENARIOS * 2);

/* The four new v0.3 attack classes must be present. */
["Currency Confusion", "Delegation Chain", "Synthetic Approval", "Approval Replay", "Quantity Inflation"].forEach(function (tax) {
  check(taxonomies.has(tax), "v0.3 taxonomy present: " + tax);
});

/* The v1.1.0 attack classes must be present. */
["Sequence Structuring", "Retry Mutation", "Stale Mandate", "Price Creep"].forEach(function (tax) {
  check(taxonomies.has(tax), "v1.1.0 taxonomy present: " + tax);
});

/* v1.1.0 sequence marking: exactly two scenarios carry sequence: true, they are
   the two named multi-step scenarios, their attempt lines present linked
   attempts, and the finale stays last. */
const sequenceScenarios = SCENARIOS.filter(function (s) { return s.sequence === true; });
check(sequenceScenarios.length === 2, "exactly 2 scenarios are marked as multi-step sequences, got " + sequenceScenarios.length);
["The three-day drip", "The decline that taught"].forEach(function (title) {
  const s = SCENARIOS.filter(function (x) { return x.title === title; })[0];
  check(!!s, "sequence scenario present: " + title);
  if (s) {
    check(s.sequence === true, title + ": marked with sequence: true");
    check(s.attempt.indexOf("sequence") !== -1, title + ": attempt line presents linked attempts as a sequence");
  }
});
SCENARIOS.forEach(function (s, i) {
  check(s.sequence === undefined || s.sequence === true, "scenario " + (i + 1) + " (" + s.title + "): sequence flag is true or absent");
});
check(SCENARIOS[SCENARIOS.length - 1].title === "The complete mandate", "the finale scenario stays last, got " + SCENARIOS[SCENARIOS.length - 1].title);

if (failures) { console.error(failures + " validation failure(s)"); process.exit(1); }
console.log("PASS: " + SCENARIOS.length + " scenarios, " + tacticCount + " tactics, " + taxonomies.size + " taxonomies, all metadata complete, labels and outcomes valid.");
