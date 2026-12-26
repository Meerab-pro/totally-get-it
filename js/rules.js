/*
  rules.js - what really happens. No drawing here, so the tests can use the same file.

  Bicycle joints: B back wheel, F front wheel, P pedals, S seat, H handlebars.
  A bar joins two joints ("BP"). The chain goes around two of B, F and P.
*/
(function (root) {
  "use strict";
  const JOINTS = ["B", "F", "P", "S", "H"];
  const key = (a, b) => [a, b].sort().join("");
  const ALL_BARS = JOINTS.flatMap((a, i) => JOINTS.slice(i + 1).map((b) => key(a, b)));
  const REAL = { bars: ["BP", "BS", "PS", "HS", "HP", "FH"], chain: "BP" };

  function groups(bars) {                      // which joints hang together?
    const left = new Set(JOINTS), out = [];
    while (left.size) {
      const queue = [[...left][0]], group = [];
      left.delete(queue[0]);
      while (queue.length) {
        const j = queue.pop(); group.push(j);
        for (const b of bars) if (b.includes(j)) { const k = b.replace(j, ""); if (left.delete(k)) queue.push(k); }
      }
      out.push(group);
    }
    return out;
  }
  const triangles = (bars) => {
    const has = new Set(bars), out = [];
    JOINTS.forEach((a, i) => JOINTS.slice(i + 1).forEach((b, k) => JOINTS.slice(i + k + 2).forEach((c) => { if (has.has(key(a, b)) && has.has(key(b, c)) && has.has(key(a, c))) out.push([a, b, c]); })));
    return out;
  };

  // The first thing that goes wrong, in the order you would notice it on the road.
  function bike(bars, chain) {
    const holds = (j) => bars.some((b) => b.includes(j));
    if (!holds("B")) return { id: "backWheel", glow: ["B"] };
    if (!holds("F")) return { id: "frontWheel", glow: ["F"] };
    if (!holds("S")) return { id: "seat", glow: ["S"] };                       // you sit down
    if (!holds("H")) return { id: "handlebars", glow: ["H"] };                 // you hold on
    if (!holds("P")) return { id: "pedals", glow: ["P"] };                     // you put your feet down
    if (groups(bars).length > 1) return { id: "split", glow: groups(bars).find((g) => !g.includes("S")) };
    if (!triangles(bars).length) return { id: "fold", glow: bars };            // the frame takes your weight
    if (!chain) return { id: "noChain", glow: ["P"] };                         // you pedal
    if (chain === "BF") return { id: "chainWheels", glow: ["chain"] };
    const stuck = bars.filter((b) => b.includes("F") && b !== "FH");           // you reach the first bend
    if (stuck.length) return { id: "steer", glow: stuck };
    if (chain === "FP") return { id: "chainFront", glow: ["chain"] };
    return { id: "ride", glow: [], strong: triangles(bars).length >= 2 };
  }

  /*
    Bulb: the points are plus and minus (battery), tip and side (bulb). Inside the bulb, a thin
    wire joins tip and side. Electricity needs a loop, and the loop has to go through the bulb.
  */
  function joined(wires, from, to) {
    const seen = new Set([from]), queue = [from];
    while (queue.length) { const p = queue.pop(); for (const [a, b] of wires) for (const [x, y] of [[a, b], [b, a]]) if (x === p && !seen.has(y)) { seen.add(y); queue.push(y); } }
    return seen.has(to);
  }
  function bulb(wires) {
    if (!wires.length) return { id: "noWire" };
    if (joined(wires, "plus", "minus")) return { id: wires.length === 1 ? "short" : "skips" };
    if (joined([...wires, ["tip", "side"]], "plus", "minus")) return { id: joined(wires, "tip", "side") ? "skips" : "light" };
    return { id: wires.length === 1 ? "oneWire" : "noLoop" };
  }

  /*
    Summer: "closer" goes from -1 (far) to 1 (close). "tilt" is how far north leans to the Sun, in degrees.
    The height of the Sun at noon is real maths: 90 - (how far the city is from the spot under the Sun).
  */
  const CITIES = { london: 51.5, sydney: -33.9 };
  const sunHeight = (latitude, tilt) => Math.max(0, 90 - Math.abs(latitude - tilt));
  function summer(closer, tilt) {
    const north = sunHeight(CITIES.london, tilt), south = sunHeight(CITIES.sydney, tilt);
    if (tilt >= 10) return { id: Math.abs(closer) > 0.25 ? "both" : "summer", north, south };
    if (tilt <= -10) return { id: "january", north, south };
    if (closer > 0.25) return { id: "allHot", north, south };
    if (closer < -0.25) return { id: "allCold", north, south };
    return { id: "same", north, south };
  }

  const api = { JOINTS, ALL_BARS, REAL, key, groups, triangles, bike, bulb, summer, sunHeight, CITIES };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Rules = api;
})(typeof self !== "undefined" ? self : this);
