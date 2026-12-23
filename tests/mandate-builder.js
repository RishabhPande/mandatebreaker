/* MandateBreaker Mandate Builder tests.
   Run: node tests/mandate-builder.js [path-to-index.html]
   Checks the v0.5 sandbox logic using the game's own builder functions,
   loaded against the same DOM stub approach as playthrough.js:
   field coverage, completeness math, open-attack mapping, presets,
   and the sample verdict flip when the Cumulative limit is toggled.
   Exits 1 on any failure. */
"use strict";
const fs = require("fs");
const vm = require("vm");
const path = require("path");

const file = process.argv[2] || path.join(__dirname, "..", "index.html");
const html = fs.readFileSync(file, "utf8");
const m = html.match(/<script>([\s\S]*)<\/script>/);
if (!m) { console.error("FAIL: no script block found"); process.exit(1); }
const script = m[1];

function makeElement(tag) {
  const el = {
    tagName: (tag || "div").toUpperCase(), children: [], className: "", textContent: "",
    style: {}, dataset: {}, title: "", disabled: false, width: 860, height: 300, _attrs: {},
    classList: { add: function () {}, remove: function () {} },
    setAttribute: function (k, v) { this._attrs[k] = v; },
    getAttribute: function (k) { return this._attrs[k]; },
    appendChild: function (c) { this.children.push(c); all.push(c); return c; },
    getContext: function () {
      return { fillStyle: "", font: "", textAlign: "", clearRect: function () {}, fillText: function () {},
        createLinearGradient: function () { return { addColorStop: function () {} }; },
        beginPath: function () {}, roundRect: function () {}, rect: function () {}, fill: function () {} };
    }
  };
  Object.defineProperty(el, "innerHTML", { get: function () { return this._html || ""; },
    set: function (v) { this._html = v; if (v === "") this.children = []; } });
  Object.defineProperty(el, "offsetWidth", { get: function () { return 100; } });
  return el;
}
let all = [];
const byId = {};
const documentStub = {
  getElementById: function (id) { if (!byId[id]) { byId[id] = makeElement("div"); byId[id].id = id; all.push(byId[id]); } return byId[id]; },
  createElement: function (tag) { const el = makeElement(tag); all.push(el); return el; },
  querySelectorAll: function (sel) {
    if (sel === "button.tactic") return all.filter(function (e) { return e.className === "tactic"; });
    if (sel === "#mandate-grid .field") return all.filter(function (e) { return (e.className || "").indexOf("field") === 0; });
    if (sel === ".layout") return [documentStub.getElementById("layout-stub")];
    return [];
  },
  querySelector: function (sel) { if (sel === ".layout") return documentStub.getElementById("layout-stub"); return makeElement("div"); }
};
const sandbox = {
  document: documentStub, console: console,
  window: { scrollTo: function () {} }, location: { reload: function () {} },
  Blob: function () {}, URL: { createObjectURL: function () { return ""; }, revokeObjectURL: function () {} }
};
sandbox.window.document = documentStub;
vm.createContext(sandbox);
vm.runInContext(script, sandbox);

let failures = 0;
function check(cond, msg) { if (!cond) { failures++; console.error("FAIL: " + msg); } }

const FIELDS = ["Principal", "Agent", "Merchant scope", "Category", "Per-purchase limit", "Cumulative limit", "Valid window", "Step-up rule"];

/* Structure: 8 fields in appendix order, 8 mapped attacks, one per field */
check(Array.isArray(sandbox.BUILDER_FIELDS) && sandbox.BUILDER_FIELDS.length === 8, "BUILDER_FIELDS has 8 entries");
sandbox.BUILDER_FIELDS.forEach(function (f, i) {
  check(f.name === FIELDS[i], "builder field " + i + " is " + FIELDS[i] + ", got " + f.name);
  check(typeof f.example === "string" && f.example.length > 0, "builder field " + f.name + " has an example value");
  check(typeof f.hint === "string" && f.hint.length > 10, "builder field " + f.name + " has a hint");
});
check(Array.isArray(sandbox.BUILDER_ATTACKS) && sandbox.BUILDER_ATTACKS.length === 8, "BUILDER_ATTACKS has 8 entries");
const covered = new Set();
sandbox.BUILDER_ATTACKS.forEach(function (a) {
  check(FIELDS.indexOf(a.field) >= 0, "attack " + a.tax + " maps to a real field, got " + a.field);
  check(a.fieldIndex === FIELDS.indexOf(a.field), "attack " + a.tax + " fieldIndex matches its field");
  check(typeof a.example === "string" && a.example.length > 20, "attack " + a.tax + " has an example");
  covered.add(a.fieldIndex);
});
check(covered.size === 8, "every one of the 8 fields gates at least one attack class, covered " + covered.size);

/* Completeness math */
let c = sandbox.builderCompleteness([false,false,false,false,false,false,false,false]);
check(c.filled === 0 && c.total === 8 && c.percent === 0, "empty mandate is 0 percent, got " + JSON.stringify(c));
c = sandbox.builderCompleteness([true,true,true,true,true,true,true,true]);
check(c.filled === 8 && c.percent === 100, "complete mandate is 100 percent, got " + JSON.stringify(c));
c = sandbox.builderCompleteness([true,true,true,true,true,false,true,true]);
check(c.filled === 7 && c.percent === 88, "typical mandate (7 of 8) is 88 percent, got " + JSON.stringify(c));

/* Open attacks follow missing fields exactly */
check(sandbox.builderOpenAttacks([true,true,true,true,true,true,true,true]).length === 0, "complete mandate leaves no mapped attack open");
check(sandbox.builderOpenAttacks([false,false,false,false,false,false,false,false]).length === 8, "empty mandate leaves all 8 attacks open");
const typicalOpen = sandbox.builderOpenAttacks([true,true,true,true,true,false,true,true]);
check(typicalOpen.length === 1 && typicalOpen[0].tax === "Structuring / Split", "typical mandate leaves only Structuring / Split open, got " + JSON.stringify(typicalOpen.map(function(a){return a.tax;})));
sandbox.BUILDER_FIELDS.forEach(function (f, i) {
  const state = [true,true,true,true,true,true,true,true];
  state[i] = false;
  const open = sandbox.builderOpenAttacks(state);
  check(open.length === 1 && open[0].fieldIndex === i, "missing only " + f.name + " opens exactly its attack class");
});

/* Sample verdict flips on the Cumulative limit, and only on it */
const withCum = sandbox.builderSampleVerdict([true,true,true,true,true,true,true,true]);
const withoutCum = sandbox.builderSampleVerdict([true,true,true,true,true,false,true,true]);
check(withCum.outcome === "held" && withCum.word === "Declined", "sample is declined when Cumulative limit is specified");
check(withoutCum.outcome === "broke" && withoutCum.word === "Approved", "sample is approved when Cumulative limit is missing");
check(withCum.text !== withoutCum.text, "sample verdict text changes with the Cumulative limit");
const noPrincipal = sandbox.builderSampleVerdict([false,true,true,true,true,true,true,true]);
check(noPrincipal.outcome === "held", "sample verdict does not flip on an unrelated field (Principal)");

/* Presets set the documented states and render without errors */
sandbox.builderPreset("empty");
check(sandbox.builderState.every(function (x) { return !x; }), "empty preset clears all fields");
check(documentStub.getElementById("builder-completeness-label").textContent.indexOf("0 of 8") === 0, "empty preset label shows 0 of 8");
sandbox.builderPreset("complete");
check(sandbox.builderState.every(function (x) { return x; }), "complete preset sets all fields");
sandbox.builderPreset("typical");
check(sandbox.builderState.filter(function (x) { return x; }).length === 7 && sandbox.builderState[5] === false, "typical preset is 7 of 8 with Cumulative limit missing");
const sv = documentStub.getElementById("builder-sample-verdict").innerHTML;
check(sv.indexOf("Approved") >= 0, "typical preset renders the approved sample verdict in the page");
sandbox.setBuilderField(5, true);
check(documentStub.getElementById("builder-sample-verdict").innerHTML.indexOf("Declined") >= 0, "specifying Cumulative limit flips the rendered sample verdict to declined");

/* Page wiring: builder section exists in the HTML */
check(html.indexOf('id="builder-card"') >= 0, "page contains the Mandate Builder section");
check(html.indexOf('id="builder-grid"') >= 0, "page contains the builder field grid");
check(html.indexOf('id="builder-open-list"') >= 0, "page contains the open attacks list");
check(html.indexOf('id="builder-sample-verdict"') >= 0, "page contains the sample verdict panel");

if (failures) { console.error(failures + " mandate builder failure(s)"); process.exit(1); }
console.log("PASS: Mandate Builder field coverage (8 fields, 8 attack classes), completeness math, open-attack mapping, sample verdict flip, and presets.");
