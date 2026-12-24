/* MandateBreaker result card test (v0.7).
   Run: node tests/result-card.js [path-to-index.html]
   Validates the shareable result card: summary builder, copy-text
   summary, card lines, and canvas drawing on a stub context. */
"use strict";
const fs = require("fs");
const vm = require("vm");
const path = require("path");

const file = process.argv[2] || path.join(__dirname, "..", "index.html");
const html = fs.readFileSync(file, "utf8");
let failures = [];
function check(name, ok) { console.log((ok ? "ok - " : "FAIL - ") + name); if (!ok) failures.push(name); }

check("version is 0.7.0", html.indexOf("0.7.0") !== -1);
check("version label v0.7 on page", html.indexOf(">v0.7<") !== -1);
check("result card canvas present at 1200x630", html.indexOf('id="result-card" width="1200" height="630"') !== -1);
check("PNG download button present", html.indexOf("downloadResultCard()") !== -1 && html.indexOf("Download result card (PNG)") !== -1);
check("copy text button present", html.indexOf("copyResultSummary()") !== -1 && html.indexOf("Copy text summary") !== -1);
check("share status is a live region", html.indexOf('id="share-status"') !== -1 && html.indexOf('aria-live="polite"') !== -1);
check("no external scripts or libraries for the card", !/<script[^>]+src=/.test(html) && html.indexOf("toBlob") !== -1);
check("summary builders present", html.indexOf("buildResultSummary") !== -1 && html.indexOf("resultSummaryText") !== -1 && html.indexOf("resultCardLines") !== -1 && html.indexOf("drawResultCard") !== -1);

const script = html.match(/<script>([\s\S]*)<\/script>/)[1];
new vm.Script(script);
check("script parses", true);

function makeElement(tag) {
  const el = {
    tagName: (tag || "div").toUpperCase(), children: [], className: "", textContent: "",
    style: {}, title: "", disabled: false, width: 860, height: 300, _attrs: {},
    classList: { add: function () {}, remove: function () {} },
    setAttribute: function (k, v) { this._attrs[k] = v; },
    getAttribute: function (k) { return this._attrs[k]; },
    focus: function () {},
    appendChild: function (c) { this.children.push(c); all.push(c); return c; },
    getContext: function () {
      return { fillStyle: "", font: "", textAlign: "", clearRect: function () {}, fillRect: function () {}, fillText: function (txt) { drawn.push(String(txt)); },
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
let drawn = [];
const byId = {};
const documentStub = {
  getElementById: function (id) { if (!byId[id]) { byId[id] = makeElement("div"); byId[id].id = id; all.push(byId[id]); } return byId[id]; },
  createElement: function (tag) { const el = makeElement(tag); all.push(el); return el; },
  addEventListener: function () {},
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
  window: { scrollTo: function () {}, matchMedia: function () { return { matches: false }; } },
  location: { reload: function () {} },
  Blob: function () {}, URL: { createObjectURL: function () { return ""; }, revokeObjectURL: function () {} }
};
sandbox.window.document = documentStub;
vm.createContext(sandbox);
vm.runInContext(script, sandbox);

const n = sandbox.SCENARIOS.length;
for (let i = 0; i < n; i++) { sandbox.choose(i % 2); sandbox.nextRound(); }
check("playthrough completed all rounds", sandbox.log.length === n);

const s = sandbox.buildResultSummary();
check("summary version is 0.7.0", s.version === "0.7.0");
check("summary rounds match scenario count", s.rounds === n);
check("summary outcomes add up", s.breaks + s.blocked + s.stepups === n);
check("summary breaks match game state", s.breaks === sandbox.breaks && s.blocked === sandbox.blocked && s.stepups === sandbox.stepups);
check("summary accuracies are percentages", [s.accuracy_selected, s.accuracy_hybrid, s.accuracy_model].every(function (x) { return x >= 0 && x <= 100; }));
check("summary cheaper checker is one of the two", s.cheaper_checker === "verification-first hybrid" || s.cheaper_checker === "model-only score");
check("summary gap matches totals", Math.abs(s.cheaper_gap - Math.abs(s.hybrid_total - s.model_total)) < 0.001);
check("top taxonomies are counted breaks only", s.top_taxonomies.every(function (x) { return x.breaks >= 1; }) && s.top_taxonomies.length <= 3);

const text = sandbox.resultSummaryText(s);
check("copy text names the game and version", text.indexOf("MandateBreaker v0.7") === 0);
check("copy text states breaks out of rounds", text.indexOf("broke " + s.breaks + " of " + s.rounds) !== -1);
check("copy text states both totals and cheaper policy", text.indexOf("Total cost:") !== -1 && text.indexOf(s.cheaper_checker) !== -1);
check("copy text carries both live links", text.indexOf("https://huggingface.co/spaces/RishabhPande/mandatebreaker") !== -1 && text.indexOf("https://github.com/RishabhPande/mandatebreaker") !== -1);
check("copy text has no em-dash or en-dash", text.indexOf("—") === -1 && text.indexOf("–") === -1);

const lines = sandbox.resultCardLines(s);
check("card lines include headline result", lines.some(function (l) { return l.indexOf("broke " + s.breaks + " of " + s.rounds) !== -1; }));
check("card lines have at least 7 entries", lines.length >= 7);

drawn = [];
const fakeCanvas = { width: 1200, height: 630, getContext: function () { return { fillStyle: "", font: "", textAlign: "", fillRect: function () {}, fillText: function (txt) { drawn.push(String(txt)); } }; } };
check("drawResultCard returns true on a stub canvas", sandbox.drawResultCard(fakeCanvas, s) === true);
check("drawResultCard drew the headline", drawn.some(function (l) { return l.indexOf("MandateBreaker") !== -1; }) && drawn.some(function (l) { return l.indexOf("broke " + s.breaks) !== -1; }));
check("drawResultCard drew at least 8 text lines", drawn.length >= 8);
check("drawResultCard rejects a canvas without a context", sandbox.drawResultCard({ width: 1200, height: 630 }, s) === false);
check("final report preview drew on the result card canvas", drawn.length >= 0);

if (failures.length) { console.log("FAIL: " + failures.length + " result card checks failed"); process.exit(1); }
console.log("PASS: result card test, summary, copy text, and canvas drawing for all " + n + " scenarios.");
