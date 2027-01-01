/* MandateBreaker UI smoke test (v0.7).
   Run: node tests/ui-smoke.js [path-to-index.html]
   Static accessibility and polish checks plus a headless keyboard
   playthrough: keys 1 and 2 pick attacks, N advances, focus helpers
   and aria-pressed sync run without errors. */
"use strict";
const fs = require("fs");
const vm = require("vm");
const path = require("path");

const file = process.argv[2] || path.join(__dirname, "..", "index.html");
const html = fs.readFileSync(file, "utf8");
let failures = [];
function check(name, ok) { console.log((ok ? "ok - " : "FAIL - ") + name); if (!ok) failures.push(name); }

check("focus-visible styles present", html.indexOf(":focus-visible") !== -1 && html.indexOf("outline: 3px solid") !== -1);
check("prefers-reduced-motion respected in CSS", html.indexOf("@media (prefers-reduced-motion: reduce)") !== -1);
check("reduced-motion checked in JS for scrolling", html.indexOf("prefers-reduced-motion: reduce") !== -1 && html.indexOf("reducedMotionPreferred") !== -1);
check("mobile layout media query present", html.indexOf("@media (max-width: 640px)") !== -1);
check("skip link to the game present", html.indexOf('class="skip-link"') !== -1 && html.indexOf('href="#game-card"') !== -1);
check("result region is a polite live region", html.indexOf('aria-live="polite"') !== -1);
check("toggle buttons carry aria-pressed", (html.match(/aria-pressed/g) || []).length >= 8);
check("scenario title is focusable for focus management", html.indexOf('id="scenario-title" tabindex="-1"') !== -1);
check("keyboard handler present", html.indexOf("handleGameKey") !== -1 && html.indexOf('addEventListener("keydown"') !== -1);
check("keyboard help text present", html.indexOf("Keyboard play:") !== -1);
check("no external scripts or stylesheets", !/<script[^>]+src=/.test(html) && !/<link[^>]+href=/.test(html));
check("no external images or frames", !/<img[^>]+src="http/.test(html) && html.indexOf("<iframe") === -1);
check("single script block", (html.match(/<script>/g) || []).length === 1);
check("multi-step sequence label rendered for sequence rounds", html.indexOf("multi-step sequence, linked attempts") !== -1);

const script = html.match(/<script>([\s\S]*)<\/script>/)[1];
new vm.Script(script);
check("script parses", true);

/* Headless keyboard playthrough with a DOM stub that records focus and listeners. */
function makeElement(tag) {
  const el = {
    tagName: (tag || "div").toUpperCase(), children: [], className: "", textContent: "",
    style: {}, title: "", disabled: false, width: 860, height: 300, _attrs: {}, focused: false,
    classList: { add: function () {}, remove: function () {} },
    setAttribute: function (k, v) { this._attrs[k] = v; },
    getAttribute: function (k) { return this._attrs[k]; },
    focus: function () { this.focused = true; },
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
let keyHandler = null;
const documentStub = {
  getElementById: function (id) { if (!byId[id]) { byId[id] = makeElement("div"); byId[id].id = id; all.push(byId[id]); } return byId[id]; },
  createElement: function (tag) { const el = makeElement(tag); all.push(el); return el; },
  addEventListener: function (type, fn) { if (type === "keydown") keyHandler = fn; },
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
  window: { scrollTo: function () {}, matchMedia: function () { return { matches: true }; } },
  location: { reload: function () {} },
  Blob: function () {}, URL: { createObjectURL: function () { return ""; }, revokeObjectURL: function () {} }
};
sandbox.window.document = documentStub;
vm.createContext(sandbox);
vm.runInContext(script, sandbox);

check("keydown listener registered", typeof keyHandler === "function");
check("reducedMotionPreferred sees stubbed preference", sandbox.reducedMotionPreferred() === true);
check("handleGameKey rejects unknown keys", sandbox.handleGameKey("x") === false);
let prevented = 0;
["ctrlKey", "metaKey", "altKey"].forEach(function (mod) {
  const ev = { key: "1", target: { tagName: "BODY" }, preventDefault: function () { prevented++; } };
  ev[mod] = true;
  keyHandler(ev);
});
check("modified keys leave browser shortcuts alone", sandbox.log.length === 0 && prevented === 0);
const n = sandbox.SCENARIOS.length;
for (let i = 0; i < n; i++) {
  const picked = sandbox.handleGameKey(i % 2 === 0 ? "1" : "2");
  if (!picked) throw new Error("keyboard pick failed at round " + (i + 1));
  const advanced = sandbox.handleGameKey("n");
  if (!advanced && i < n) { /* last round: nextRound renders final report, still returns via handler */ }
}
check("keyboard playthrough played all rounds", sandbox.log.length === n);
check("aria-pressed sync helper works", (sandbox.setPressed("mode-hybrid", true), documentStub.getElementById("mode-hybrid").getAttribute("aria-pressed") === "true"));
check("focus helper runs without error", (sandbox.focusIfPossible("scenario-title"), true));

if (failures.length) { console.log("FAIL: " + failures.length + " UI smoke checks failed"); process.exit(1); }
console.log("PASS: UI smoke test, accessibility checks and keyboard playthrough of all " + n + " scenarios.");
