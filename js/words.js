/* words.js - every sentence about every result, in one place. One short reason each. */
(function (root) {
  "use strict";
  const WORDS = {
    bike: {
      ask: "How well do you know how a bicycle works?", thing: "bike", good: "ride",
      backWheel: ["Your back wheel left without you.", "Nothing was holding the back wheel."],
      frontWheel: ["Your front wheel left without you.", "Nothing was holding the front wheel."],
      seat: ["You sat down. So did the seat.", "Nothing was holding the seat up."],
      handlebars: ["The handlebars came off in your hands.", "Nothing was holding the handlebars."],
      pedals: ["Your pedals fell off.", "Nothing was holding the pedals."],
      split: ["You built two bikes.", "These parts are not joined to the rest."],
      fold: ["Your bike folded in half.", "Squares squash. Triangles don’t. Your frame needs a triangle."],
      noChain: ["You pedalled. A snail overtook you.", "Nothing joins the pedals to a wheel. You need a chain."],
      chainWheels: ["You pedalled. A snail overtook you.", "The chain joins the two wheels. Your pedals turn nothing."],
      steer: ["You went for a swim.", "This bar locks the front wheel. It can’t turn at the bend."],
      chainFront: ["Your chain jumped off at the bend.", "The front wheel has to turn. That twists the chain off."],
      ride: ["You built a bicycle.", "The chain pulls the back wheel. The front wheel is free to steer."],
    },
    bulb: {
      ask: "How well do you know how to light a bulb?", thing: "bulb", good: "light",
      noWire: ["Still dark.", "Nothing joins the battery to the bulb."],
      oneWire: ["Still dark.", "Electricity needs a way out and a way back."],
      noLoop: ["Still dark.", "Your wires don’t make a loop yet. Use both ends of the battery."],
      skips: ["Hot wires. No light.", "The electricity took a shortcut. It skipped the inside of the bulb."],
      short: ["Ouch. That wire got hot.", "You joined + straight to −. Never do this for real. It can burn you."],
      light: ["Let there be light.", "Out of one end, through the bulb, and back to the other end."],
    },
    summer: {
      ask: "How well do you know why summer is hot?", thing: "summer", good: "summer",
      same: ["Nothing changed.", "Both cities get the same kind of weather."],
      allHot: ["Too much summer.", "Now both cities are hot. But in July, Sydney has winter."],
      allCold: ["Winter for everyone.", "Now both cities are cold. In July, London should be warm."],
      january: ["You made January.", "Sydney leans towards the Sun now. Tilt the other way."],
      both: ["So close.", "The tilt did all the work. Put the distance back to normal."],
      summer: ["You made summer.", "London leans towards the Sun, so the Sun climbs higher. Sydney leans away."],
    },
  };
  if (typeof module !== "undefined" && module.exports) module.exports = WORDS; else root.Words = WORDS;
})(typeof self !== "undefined" ? self : this);
