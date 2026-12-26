// Run with:  node --test tests/
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const R = require("../js/rules.js"), W = require("../js/words.js");
const file = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const real = R.REAL.bars, without = (...x) => real.filter((b) => !x.includes(b));
const every = [];                                // all 1,024 ways to choose bars, with all 4 chains
for (let n = 0; n < 1024; n++) for (const chain of [null, "BP", "FP", "BF"]) every.push([R.ALL_BARS.filter((_, i) => n >> i & 1), chain]);

test("a real bicycle rides", () => assert.deepEqual(R.bike(real, "BP"), { id: "ride", glow: [], strong: true }));

test("each mistake gives its own crash", () => {
  const cases = [["backWheel", without("BP", "BS"), "BP"], ["frontWheel", without("FH"), "BP"], ["seat", without("BS", "PS", "HS"), "BP"],
    ["handlebars", ["BP", "BS", "PS", "FP"], "BP"], ["pedals", ["BS", "HS", "FH"], "BP"], ["split", ["BP", "BS", "PS", "FH"], "BP"],
    ["fold", ["BP", "HP", "HS", "FH"], "BP"], ["noChain", real, null], ["chainWheels", real, "BF"], ["steer", [...real, "BF"], "BP"], ["chainFront", real, "FP"]];
  for (const [id, bars, chain] of cases) assert.equal(R.bike(bars, chain).id, id);
});

test("all 4,096 possible bikes get exactly one known result", () => {
  const seen = {};
  for (const [bars, chain] of every) { const r = R.bike(bars, chain); assert.ok(W.bike[r.id], r.id); seen[r.id] = (seen[r.id] || 0) + 1; }
  for (const id of Object.keys(W.bike).filter((k) => !["ask", "thing", "good"].includes(k))) assert.ok(seen[id] > 0, id + " never happens");
});

test("no broken bike is ever called a bicycle", () => {
  for (const [bars, chain] of every) {
    if (R.bike(bars, chain).id !== "ride") continue;
    assert.equal(chain, "BP");                                                   // pedals pull the back wheel
    assert.deepEqual(bars.filter((b) => b.includes("F")), ["FH"]);               // the front wheel is free to steer
    assert.equal(R.groups(bars).length, 1);
    assert.ok(R.triangles(bars).length >= 1);
  }
});

test("the glowing part is really part of the problem", () => {
  for (const [bars, chain] of every) for (const g of R.bike(bars, chain).glow)
    assert.ok(g === "chain" ? chain : g.length === 2 ? bars.includes(g) : R.JOINTS.includes(g));
  for (const [bars, chain] of every) {           // if we say "this bar locks the front wheel", removing it must help
    const r = R.bike(bars, chain);
    if (r.id === "steer") assert.notEqual(R.bike(bars.filter((b) => !r.glow.includes(b)), chain).id, "steer");
  }
});

test("the bulb: every pair of wires", () => {
  const P = ["plus", "minus", "tip", "side"], wires = P.flatMap((a, i) => P.slice(i + 1).map((b) => [a, b]));
  assert.equal(R.bulb([]).id, "noWire");
  for (const w of wires) assert.equal(R.bulb([w]).id, w.join() === "plus,minus" ? "short" : "oneWire");
  const lights = [];
  wires.forEach((a, i) => wires.slice(i + 1).forEach((b) => { const r = R.bulb([a, b]); assert.ok(W.bulb[r.id]); if (r.id === "light") lights.push([a.join("-"), b.join("-")].join(" + ")); }));
  assert.deepEqual(lights.sort(), ["plus-side + minus-tip", "plus-tip + minus-side"]);   // only 2 ways work
  assert.equal(R.bulb([["plus", "tip"], ["minus", "tip"]]).id, "skips");
  assert.equal(R.bulb([["plus", "tip"], ["plus", "side"]]).id, "noLoop");
});

test("summer: only the tilt gives London summer while Sydney has winter", () => {
  assert.equal(R.summer(0, 23.4).id, "summer"); assert.equal(R.summer(1, 0).id, "allHot"); assert.equal(R.summer(-1, 0).id, "allCold");
  assert.equal(R.summer(0, -23.4).id, "january"); assert.equal(R.summer(0, 0).id, "same"); assert.equal(R.summer(1, 23.4).id, "both");
  for (let c = -10; c <= 10; c++) for (let t = -24; t <= 24; t++) {
    const r = R.summer(c / 10, t); assert.ok(W.summer[r.id]);
    if (r.id === "summer") assert.ok(r.north > r.south && t >= 10);
  }
  assert.equal(Math.round(R.sunHeight(51.5, 23.4)), 62); assert.equal(Math.round(R.sunHeight(-33.9, 23.4)), 33);   // noon in late June
});

test("the words are short, and never unkind", () => {
  for (const [name, set] of Object.entries(W)) for (const [id, w] of Object.entries(set)) if (Array.isArray(w)) for (const line of w) for (const s of line.split(/(?<=[.!?]) /)) assert.ok(s.split(" ").length <= 14, `${name} ${id}: ${s}`);
  assert.doesNotMatch(JSON.stringify(W) + file("index.html"), /\b(stupid|idiot|dumb|fail|failed|loser)\b/i);
});

test("the start screen is never blank", () => {
  assert.match(file("index.html"), /<h1/); assert.match(file("index.html"), /<noscript>/);
});
