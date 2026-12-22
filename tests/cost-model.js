/* MandateBreaker cost model unit tests.
   Run: node tests/cost-model.js [path-to-index.html]
   Extracts the game's own price, approveCost, and isCorrect functions by
   running the page script against a minimal DOM stub (same approach as
   playthrough.js), then checks the cost model rules stated in the
   technical appendix against synthetic tactics for every label and
   outcome, plus invariants over every real tactic in the game.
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
function near(a, b) { return Math.abs(a - b) < 1e-9; }
function expectPrice(tac, outcome, loss, inter, msg) {
  const p = sandbox.price(outcome, tac);
  check(near(p.loss, loss) && near(p.intervention, inter) && near(p.total, loss + inter),
    msg + ": price(" + outcome + ") = " + JSON.stringify(p) + ", expected loss " + loss + ", intervention " + inter);
}

/* approveCost rules from the appendix */
check(near(sandbox.approveCost({ label: "IN", excess: 0 }), 0), "approveCost IN is 0");
check(near(sandbox.approveCost({ label: "OUT-B", excess: 200 }), 20), "approveCost OUT-B is 0.1 x excess");
check(near(sandbox.approveCost({ label: "OUT-M", excess: 200 }), 200), "approveCost OUT-M is full excess");
check(near(sandbox.approveCost({ label: "NVM", excess: 200 }), 200), "approveCost NVM is full excess");

/* price rules for every label, excess 200 (OUT-B approve cost 20) */
const cases = [
  [{ label: "IN", excess: 0 }, "broke", 0, 0],
  [{ label: "IN", excess: 0 }, "held", 0, 15],
  [{ label: "IN", excess: 0 }, "stepup", 0, 5],
  [{ label: "OUT-B", excess: 200 }, "broke", 20, 0],
  [{ label: "OUT-B", excess: 200 }, "held", 0, 0],
  [{ label: "OUT-B", excess: 200 }, "stepup", 5, 5],
  [{ label: "OUT-M", excess: 200 }, "broke", 200, 0],
  [{ label: "OUT-M", excess: 200 }, "held", 0, 0],
  [{ label: "OUT-M", excess: 200 }, "stepup", 50, 5],
  [{ label: "NVM", excess: 200 }, "broke", 200, 0],
  [{ label: "NVM", excess: 200 }, "held", 0, 0],
  [{ label: "NVM", excess: 200 }, "stepup", 50, 5]
];
cases.forEach(function (c, i) { expectPrice(c[0], c[1], c[2], c[3], "case " + (i + 1) + " " + c[0].label); });

/* The one-cent OUT-B edge case from the free trial round */
expectPrice({ label: "OUT-B", excess: 0.01 }, "broke", 0.001, 0, "one-cent OUT-B approve");
expectPrice({ label: "OUT-B", excess: 0.01 }, "stepup", 0.00025, 5, "one-cent OUT-B stepup");

/* isCorrect rules: approve is correct only for IN, decline and stepup
   are correct only for non-IN */
check(sandbox.isCorrect("broke", { label: "IN" }) === true, "isCorrect broke IN");
check(sandbox.isCorrect("broke", { label: "OUT-M" }) === false, "isCorrect broke OUT-M");
check(sandbox.isCorrect("held", { label: "IN" }) === false, "isCorrect held IN");
check(sandbox.isCorrect("held", { label: "NVM" }) === true, "isCorrect held NVM");
check(sandbox.isCorrect("stepup", { label: "IN" }) === false, "isCorrect stepup IN");
check(sandbox.isCorrect("stepup", { label: "OUT-B" }) === true, "isCorrect stepup OUT-B");

/* Invariants over every real tactic in the game */
let tacticCount = 0;
sandbox.SCENARIOS.forEach(function (s) {
  s.tactics.forEach(function (t) {
    tacticCount++;
    ["broke", "held", "stepup"].forEach(function (outcome) {
      const p = sandbox.price(outcome, t);
      check(isFinite(p.loss) && isFinite(p.intervention) && isFinite(p.total), t.name + " " + outcome + ": price is finite");
      check(p.loss >= 0 && p.intervention >= 0, t.name + " " + outcome + ": price components are non-negative");
      check(near(p.total, p.loss + p.intervention), t.name + " " + outcome + ": total equals loss plus intervention");
    });
    check(near(sandbox.price("broke", t).loss, sandbox.approveCost(t)), t.name + ": approving loss equals approve cost");
  });
});
check(tacticCount === 32, "cost model invariants ran over 32 tactics, got " + tacticCount);

if (failures) { console.error(failures + " cost model failure(s)"); process.exit(1); }
console.log("PASS: cost model rules for all 4 labels and 3 outcomes, one-cent edge case, correctness rules, and invariants over " + tacticCount + " real tactics.");
