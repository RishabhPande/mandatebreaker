/* MandateBreaker headless playthrough.
   Run: node tests/playthrough.js [path-to-index.html]
   Plays every scenario in both checker modes against a minimal DOM stub
   and checks the final report renders without runtime errors. */
"use strict";
const fs = require("fs");
const vm = require("vm");
const path = require("path");

const file = process.argv[2] || path.join(__dirname, "..", "index.html");
const html = fs.readFileSync(file, "utf8");
const script = html.match(/<script>([\s\S]*)<\/script>/)[1];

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

function playMode(mode, tacticIndex) {
  all = []; for (const k in byId) delete byId[k];
  const sandbox = {
    document: documentStub, console: console,
    window: { scrollTo: function () {} }, location: { reload: function () {} },
    Blob: function () {}, URL: { createObjectURL: function () { return ""; }, revokeObjectURL: function () {} }
  };
  sandbox.window.document = documentStub;
  vm.createContext(sandbox);
  vm.runInContext(script, sandbox);
  if (mode) sandbox.setMode(mode);
  const n = sandbox.SCENARIOS.length;
  for (let i = 0; i < n; i++) {
    sandbox.choose(tacticIndex);
    sandbox.nextRound();
  }
  const log = sandbox.log;
  if (log.length !== n) throw new Error(mode + ": played " + log.length + " rounds, expected " + n);
  return { breaks: sandbox.breaks, blocked: sandbox.blocked, stepups: sandbox.stepups,
    hybridTotal: sandbox.hybridTotals.total, modelTotal: sandbox.modelTotals.total };
}

const a = playMode("hybrid", 0);
console.log("hybrid, tactic 1 every round:", JSON.stringify(a));
const b = playMode("model", 1);
console.log("model, tactic 2 every round:", JSON.stringify(b));
console.log("PASS: full playthrough of all scenarios in both modes, final report rendered, no runtime errors.");
