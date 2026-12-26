/* bike-scene.js - draws the bicycle world, and every crash as a little film: time goes in, a picture comes out. */
(function (root) {
  "use strict";
  const HOME = { B: [300, 378], F: [700, 378], P: [474, 392], S: [404, 196], H: [628, 172] }, GROUND = 474, WHEEL = 92;
  const C = { ink: "#1d1d1f", bar: "#ff7a1a", chain: "#3a3a3f", glow: "#ff2d55", skin: "#ffcf9f", shirt: "#0071e3", leg: "#27407a", helmet: "#ffd21f" };
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (x) => 1 - (1 - clamp(x)) ** 3, into = (x) => clamp(x) ** 2;
  const bounce = (x) => { x = clamp(x); const n = 7.56, d = 2.75; return x < 1 / d ? n * x * x : x < 2 / d ? n * (x -= 1.5 / d) * x + .75 : x < 2.5 / d ? n * (x -= 2.25 / d) * x + .94 : n * (x -= 2.63 / d) * x + .984; };
  const mix = (a, b, t) => a + (b - a) * t, r1 = (n) => Math.round(n * 10) / 10;
  const line = (a, b, colour, w, more = "") => `<path d="M${r1(a[0])} ${r1(a[1])}L${r1(b[0])} ${r1(b[1])}" stroke="${colour}" stroke-width="${w}" ${more}/>`;
  const circle = (c, r, fill, more = "") => `<circle cx="${r1(c[0])}" cy="${r1(c[1])}" r="${r1(r)}" fill="${fill}" ${more}/>`;

  // ---------- The world behind the bike. "far" is how far we have ridden. ----------
  function world({ far = 0, sunset = 0, bend = null, pond = null, splash = 0 }) {
    const loop = (gap, speed) => { const out = [], move = (far * speed) % gap; for (let x = -700 - move; x < 1900; x += gap) out.push(x); return out; };
    const index = (x, gap, speed) => Math.round((x + (far * speed)) / gap);
    const sky = sunset ? `<rect x="-900" y="-700" width="2900" height="1300" fill="#ffb36b" opacity="${r1(sunset * .55)}"/>` : "";
    const sun = circle([760, mix(-20, 180, sunset)], mix(46, 120, sunset), sunset ? "#ffe08a" : "#ffe9a8");
    const hills = loop(620, .15).map((x) => `<ellipse cx="${r1(x + 310)}" cy="${GROUND + 20}" rx="390" ry="150" fill="#dff1dc"/>`).join("");
    const trees = loop(430, .45).map((x) => { const s = .8 + (Math.abs(index(x, 430, .45)) % 3) * .16; return `<g transform="translate(${r1(x + 120)} ${GROUND - 8}) scale(${r1(s)})"><path d="M0 0V-70" stroke="#b98d62" stroke-width="13"/><circle cy="-112" r="56" fill="#a8d99b"/></g>`; }).join("");
    const marks = loop(170, 1).map((x) => `<path d="M${r1(x)} ${GROUND + 26}h74" stroke="#fff" stroke-width="7"/>`).join("");
    let road = `<rect x="-900" y="${GROUND}" width="2900" height="700" fill="#c9e6bf"/><rect x="-900" y="${GROUND}" width="2900" height="52" fill="#d3d3da"/>${marks}`;
    if (bend !== null) {                       // the road turns away, and the pond is straight on
      road = `<rect x="-900" y="${GROUND}" width="2900" height="700" fill="#c9e6bf"/><path d="M-900 ${GROUND}H${bend}C${bend + 150} ${GROUND} ${bend + 190} ${GROUND - 44} ${bend + 420} ${GROUND - 62}L${bend + 440} ${GROUND - 40}C${bend + 280} ${GROUND - 10} ${bend + 250} ${GROUND + 52} ${bend} ${GROUND + 52}H-900Z" fill="#d3d3da"/><path d="M-900 ${GROUND + 26}H${bend + 20}C${bend + 190} ${GROUND + 20} ${bend + 230} ${GROUND - 34} ${bend + 420} ${GROUND - 50}" stroke="#fff" stroke-width="6" stroke-dasharray="70 80" fill="none"/>`
        + `<g transform="translate(${bend - 40} ${GROUND - 6})"><path d="M0 0V-120" stroke="#8e8e93" stroke-width="9"/><rect x="-42" y="-196" width="84" height="84" rx="16" fill="#ffd21f" transform="rotate(45 0 -154)"/><path d="M-13 -128V-150Q-13 -164 14 -164M4 -178L20 -164L4 -150" stroke="${C.ink}" stroke-width="8" fill="none"/></g>`;
    }
    const water = pond === null ? "" : `<ellipse cx="${pond + 400}" cy="${GROUND + 40}" rx="420" ry="76" fill="#7cc4f5"/><path d="M${pond + 160} ${GROUND + 6}q24 -10 48 0t48 0M${pond + 480} ${GROUND - 6}q24 -10 48 0t48 0" stroke="#fff" stroke-width="5" opacity=".8" fill="none"/>`;
    return { back: `<rect x="-900" y="-700" width="2900" height="1300" fill="#eaf5ff"/>${sky}${sun}${hills}${trees}${road}${water}`,
      front: pond === null || !splash ? "" : `<path d="M${pond - 20} ${GROUND + 40}Q${pond + 90} ${GROUND + 28} ${pond + 200} ${GROUND + 38}T${pond + 420} ${GROUND + 38}T${pond + 640} ${GROUND + 38}T${pond + 820} ${GROUND + 40}A420 76 0 0 1 ${pond - 20} ${GROUND + 40}Z" fill="#5fb2ea" opacity=".9"/><path d="M${pond + 60} ${GROUND + 76}q24 -10 48 0t48 0M${pond + 520} ${GROUND + 84}q24 -10 48 0t48 0" stroke="#fff" stroke-width="5" opacity=".8" fill="none"/>` };
  }

  // ---------- The bike and the rider ----------
  function wheel(c, turn, { squash = 1, glow = false, rot = 0 } = {}) {
    const spokes = [0, 45, 90, 135].map((a) => { const x = Math.cos((a + turn) * Math.PI / 180) * (WHEEL - 8), y = Math.sin((a + turn) * Math.PI / 180) * (WHEEL - 8); return `<path d="M${r1(-x)} ${r1(-y)}L${r1(x)} ${r1(y)}" stroke="#b9b9c1" stroke-width="3"/>`; }).join("");
    return `<g transform="translate(${r1(c[0])} ${r1(c[1])}) rotate(${r1(rot)}) scale(${squash} 1)">${glow ? `<circle r="${WHEEL + 12}" fill="none" stroke="${C.glow}" stroke-width="10" opacity=".55" class="pulse"/>` : ""}<circle r="${WHEEL}" fill="#fff" fill-opacity=".35" stroke="${C.ink}" stroke-width="13"/>${spokes}<circle r="11" fill="${C.ink}"/></g>`;
  }
  function chainPath(p, q, r, s) {             // a loop around two cogs
    const a = Math.atan2(q[1] - p[1], q[0] - p[0]), n = [Math.sin(a), -Math.cos(a)], at = (c, k, side) => `${r1(c[0] + n[0] * k * side)} ${r1(c[1] + n[1] * k * side)}`;
    return `M${at(p, r, 1)}L${at(q, s, 1)}A${s} ${s} 0 0 1 ${at(q, s, -1)}L${at(p, r, -1)}A${r} ${r} 0 0 1 ${at(p, r, 1)}Z`;
  }
  const COG = { B: 17, F: 17, P: 29 };
  function chain(j, which, { glow = false, off = null, run = 0 } = {}) {
    if (!which) return "";
    const [a, b] = [which[0], which[1]].sort((x, y) => j[x][0] - j[y][0]), d = chainPath(j[a], j[b], COG[a], COG[b]);
    const move = off ? `transform="translate(${r1(off.x)} ${r1(off.y)}) rotate(${r1(off.r)} ${r1(j[a][0])} ${r1(j[a][1])})"` : "";
    return `<g ${move} fill="none">${glow ? `<path d="${d}" stroke="${C.glow}" stroke-width="20" opacity=".45" class="pulse"/>` : ""}<path d="${d}" stroke="${glow ? C.glow : C.chain}" stroke-width="8"/><path d="${d}" stroke="#c4c4cc" stroke-width="3" stroke-dasharray="7 7" stroke-dashoffset="${r1(-run)}"/></g>`;
  }
  const pedalEnd = (p, turn, side) => { const a = turn * Math.PI / 180 + (side > 0 ? 0 : Math.PI); return [p[0] + Math.cos(a) * 42, p[1] + Math.sin(a) * 42]; };
  const crankBack = (p, turn) => { const e = pedalEnd(p, turn, -1); return line(p, e, "#77777d", 10) + line([e[0] - 17, e[1]], [e[0] + 17, e[1]], "#77777d", 10); };
  const crankFront = (p, turn, glow) => { const e = pedalEnd(p, turn, 1); return (glow ? circle(p, 48, "none", `stroke="${C.glow}" stroke-width="10" opacity=".55" class="pulse"`) : "") + circle(p, 27, "none", `stroke="${C.ink}" stroke-width="9"`) + line(p, e, C.ink, 11) + line([e[0] - 18, e[1]], [e[0] + 18, e[1]], C.ink, 11); };
  const seat = (s, rot = 0, glow = false) => `<g transform="translate(${r1(s[0])} ${r1(s[1])}) rotate(${r1(rot)})">${glow ? `<circle cy="-16" r="50" fill="none" stroke="${C.glow}" stroke-width="10" opacity=".55" class="pulse"/>` : ""}<path d="M0 0V-20" stroke="${C.ink}" stroke-width="11"/><path d="M-46 -26Q-10 -38 44 -24Q20 -10 -16 -12Q-44 -12 -46 -26Z" fill="${C.ink}"/></g>`;
  const handle = (h, rot = 0, glow = false) => `<g transform="translate(${r1(h[0])} ${r1(h[1])}) rotate(${r1(rot)})" fill="none">${glow ? `<circle cy="-24" r="48" stroke="${C.glow}" stroke-width="10" opacity=".55" class="pulse"/>` : ""}<path d="M0 0L-7 -44Q14 -56 34 -46" stroke="${C.ink}" stroke-width="12"/><path d="M12 -52L36 -45" stroke="#ff7a1a" stroke-width="15"/></g>`;

  function limb(a, b, len, side, colour, w) {  // an arm or leg with a knee
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), len * 2 - .1) || 1, up = Math.sqrt(len * len - d * d / 4), k = [a[0] + dx / 2 - dy / d * up * side, a[1] + dy / 2 + dx / d * up * side];
    return `<path d="M${r1(a[0])} ${r1(a[1])}L${r1(k[0])} ${r1(k[1])}L${r1(b[0])} ${r1(b[1])}" stroke="${colour}" stroke-width="${w}" fill="none"/>`;
  }
  const FACES = {
    happy: '<path d="M8 6Q20 18 32 4" stroke="#1d1d1f" stroke-width="5" fill="none"/><circle cx="8" cy="-10" r="5"/><circle cx="30" cy="-11" r="5"/>',
    oh: '<ellipse cx="21" cy="12" rx="8" ry="11"/><circle cx="7" cy="-12" r="8" fill="#fff" stroke="#1d1d1f" stroke-width="3"/><circle cx="31" cy="-13" r="8" fill="#fff" stroke="#1d1d1f" stroke-width="3"/><circle cx="9" cy="-12" r="3"/><circle cx="33" cy="-13" r="3"/>',
    flat: '<path d="M9 9H30" stroke="#1d1d1f" stroke-width="5"/><circle cx="8" cy="-10" r="5"/><circle cx="30" cy="-11" r="5"/>',
    puff: '<path d="M10 10q5 -7 10 0t10 0" stroke="#1d1d1f" stroke-width="5" fill="none"/><path d="M2 -14l12 5l-12 4M37 -14l-12 5l12 4" stroke="#1d1d1f" stroke-width="4" fill="none"/>',
  };
  const head = (c, face, rot = 0, extra = "") => `<g transform="translate(${r1(c[0])} ${r1(c[1])}) rotate(${r1(rot)})"><circle r="43" fill="${C.skin}"/>${FACES[face]}<path d="M-45 -8A45 45 0 0 1 45 -12L-45 -8Z" fill="${C.helmet}"/><path d="M-46 -7L52 -13" stroke="#e0a800" stroke-width="8"/>${extra}</g>`;
  function rider({ hip, lean = 0, hand, feet, face, hr = 0, extra }) {
    const a = (-58 + lean) * Math.PI / 180, neck = [hip[0] + Math.cos(a) * 118, hip[1] + Math.sin(a) * 118], top = [neck[0] + 22 + lean * .35, neck[1] - 50];
    return { back: limb(hip, feet[1], 134, -1, "#1b2f5c", 27), front: line(hip, neck, C.shirt, 58) + limb(hip, feet[0], 134, -1, C.leg, 30) + head(top, face, lean * .4 + hr, extra) + limb([neck[0] - 2, neck[1] + 12], hand, 72, 1, "#0a5bb0", 23) + circle(hand, 14, C.skin) };
  }
  const DUCK = '<g transform="translate(-4 -62)"><ellipse rx="25" ry="16" fill="#ffd21f"/><circle cx="20" cy="-17" r="13" fill="#ffd21f"/><path d="M31 -18h14l-13 8z" fill="#ff7a1a"/><circle cx="24" cy="-20" r="2.6"/></g>';

  /* Draw one moment. Everything has a resting value, so each film only says what changes. */
  function draw(bars, which, s = {}) {
    const j = {}; for (const k in HOME) j[k] = [HOME[k][0] + (s.move?.[k]?.[0] || 0), HOME[k][1] + (s.move?.[k]?.[1] || 0)];
    const glow = s.glow || [], turn = s.turn || 0, crank = s.crank || 0, w = s.world ? world(s.world) : { back: "", front: "" };
    const p = s.crankAt || j.P, sat = s.seatAt || j.S, held = s.handleAt || j.H;
    const body = s.rider === null ? null : rider({ hip: [sat[0] + 2, sat[1] - 46], hand: [held[0] + 22, held[1] - 50], feet: [pedalEnd(p, crank, 1), pedalEnd(p, crank, -1)].map((f) => [f[0], f[1] - 12]), face: "happy", ...(s.rider || {}) });
    const bike = `${body && s.rider !== undefined ? body.back : ""}${crankBack(p, crank)}${s.loose === "B" ? "" : wheel(j.B, turn, { glow: glow.includes("B") })}${s.loose === "F" ? "" : wheel(j.F, turn, { squash: s.steer || 1, glow: glow.includes("F") })}`
      + [...bars].sort((a, b) => glow.includes(a) - glow.includes(b)).map((b) => { const hot = glow.includes(b), at = (k) => (k === "H" && s.barH) || j[k]; return (hot ? line(at(b[0]), at(b[1]), C.glow, 44, 'opacity=".4" class="pulse"') : "") + line(at(b[0]), at(b[1]), hot ? C.glow : C.bar, hot ? 21 : 17, `data-bar="${b}"`); }).join("")
      + chain(j, s.loose && which?.includes(s.loose) ? null : which, { glow: glow.includes("chain"), off: s.chainOff, run: s.run || 0 }) + seat(sat, s.seatRot || 0, glow.includes("S")) + crankFront(p, crank, glow.includes("P")) + handle(held, s.handleRot || 0, glow.includes("H"))
      + (body && s.rider !== undefined ? body.front : "");
    const spin = s.rot ? ` rotate(${r1(s.rot)} ${s.around?.[0] ?? 500} ${s.around?.[1] ?? GROUND})` : "";
    const rolling = s.loose ? wheel([HOME[s.loose][0] + s.rolled, 380], s.rolled * .62) : "";      // a loose wheel rolls along the road on its own
    return `${w.back}${rolling}<g transform="translate(${r1(s.x || 0)} ${r1(s.y || 0)})${spin}${s.size ? ` translate(500 ${GROUND}) scale(${s.size}) translate(-500 ${-GROUND})` : ""}">${bike}</g>${s.over || ""}${w.front}${s.top || ""}`;
  }

  // ---------- The films ----------
  const SPEED = 430, roll = (t) => { const g = Math.min(t, 1); return SPEED * (g * g / 2 + Math.max(0, t - 1)); };       // start slowly, then keep going
  const riding = (t) => { const far = roll(t), turn = far / WHEEL * 57.3; return { world: { far }, turn, crank: turn / 2.2, run: far * .4, rider: {}, y: Math.sin(t * 13) * 1.5 }; };
  const snail = (x) => `<g transform="translate(${r1(x)} ${GROUND + 8})"><path d="M-46 0Q-30 -14 40 -4Q58 -4 60 -26" stroke="#e7b87a" stroke-width="17" fill="none"/><circle cx="-4" cy="-28" r="30" fill="#c98b4b"/><path d="M-4 -28m-16 0a16 16 0 1 1 16 16a9 9 0 1 1 -8 -12" stroke="#8a5a2b" stroke-width="5" fill="none"/><path d="M58 -30l-6 -20M63 -30l7 -18" stroke="#e7b87a" stroke-width="5"/><circle cx="52" cy="-52" r="4"/><circle cx="71" cy="-50" r="4"/></g>`;
  const drops = (x, y, t, n = 16) => Array.from({ length: n }, (_, i) => { const a = (-168 + i * (156 / n)) * Math.PI / 180, v = 380 + (i * 97 % 160), px = x + Math.cos(a) * v * t, py = y + Math.sin(a) * v * t * 1.5 + 900 * t * t; return t > 0 && py < GROUND + 60 ? circle([px, py], 7 + i % 4 * 3, "#7cc4f5") : ""; }).join("");
  const BEND = 1380, POND = 1640;

  // Each film: how long it lasts, the moment it goes wrong (for slow motion), and the picture at time t.
  const FILMS = {
    backWheel: { long: 2.6, hit: .7, at: (t) => { const k = into((t - .5) / 1.3), d = bounce((t - .6) / .8); return { world: {}, rider: { face: t > .5 ? "oh" : "happy" }, ...(t > .5 ? { loose: "B", rolled: -900 * k } : {}), rot: -15 * d, around: [700, GROUND] }; } },
    frontWheel: { long: 2.6, hit: .7, at: (t) => { const k = into((t - .5) / 1.3), d = bounce((t - .6) / .8); return { world: {}, rider: { face: t > .5 ? "oh" : "happy" }, ...(t > .5 ? { loose: "F", rolled: 900 * k } : {}), rot: 15 * d, around: [300, GROUND] }; } },
    seat: { long: 2.2, hit: .75, at: (t) => { const down = t < .5 ? -70 * (1 - into(t / .5)) : 0, d = bounce((t - .75) / .8) * 232; return { world: {}, seatAt: [404, 196 + d], seatRot: -14 * clamp(d / 100), rider: { hip: [406, 150 + down + d], face: t > .75 ? "oh" : "happy", lean: -14 * clamp(d / 150), feet: [[560, mix(420, 462, d / 232)], [530, 462]], hand: [mix(650, 600, d / 232), mix(122, 250, d / 232)] } }; } },
    handlebars: { long: 2.6, hit: .8, at: (t) => { const k = ease((t - .8) / .9), d = bounce((t - .9) / 1); return { world: {}, handleAt: [628 - 330 * k, 172 - 60 * Math.sin(k * 3.1) + 40 * k], handleRot: -60 * k, rider: { lean: -96 * d, face: t > .8 ? "oh" : "happy", hip: [406 - 40 * d, 150 + 20 * d], feet: [[516 + 20 * d, 380 - 120 * d], [470, 400 - 80 * d]] } }; } },
    pedals: { long: 2.4, hit: .7, at: (t) => { const d = bounce((t - .7) / .7), k = ease((t - .9) / 1.2); return { world: {}, crankAt: [474 + 70 * k, 392 + 54 * d], crank: 260 * k, rider: { face: t > .7 ? "oh" : "happy", feet: [[500, 404 + 8 * Math.sin(t * 9)], [462, 404 - 8 * Math.sin(t * 9)]] } }; } },
    split: { long: 2.6, hit: .7, at: (t, bars) => { const parts = Rules.groups(bars), mine = parts.find((g) => g.includes("S")), k = into((t - .6) / 1.4), move = {}; for (const g of parts) if (g !== mine) { const side = g.includes("F") ? 1 : g.includes("B") ? -1 : 0; for (const x of g) move[x] = [side * 760 * k, side ? 0 : 40 * bounce((t - .6) / .7)]; } return { world: {}, move, rider: { face: t > .6 ? "oh" : "happy", hand: mine.includes("H") ? undefined : [560, 110] }, turn: 500 * k, rot: (mine.includes("F") ? -1 : mine.includes("B") ? 1 : 0) * 10 * bounce((t - .8) / .7), around: mine.includes("F") ? [700, GROUND] : [300, GROUND] }; } },
    fold: { long: 2.6, hit: .9, at: (t) => { const d = bounce((t - .8) / 1), wob = t < .8 ? Math.sin(t * 26) * 7 * t : 0; return { world: {}, move: { S: [wob - 30 * d, 196 * d], H: [wob + 70 * d, 196 * d], P: [0, 44 * d], B: [-84 * d, 0], F: [84 * d, 0] }, rider: { face: t > .6 ? "oh" : "happy", lean: 6 * d, feet: [[560, mix(410, 462, d)], [480, 455]] } }; } },
    noChain: { long: 3.6, hit: 1, at: (t) => { const c = 520 * Math.max(0, t - .3) * Math.min(1, t / 1.2); return { world: {}, crank: c, y: Math.sin(t * 40) * 1.6, rider: { face: t > 1.4 ? "puff" : "happy", hr: Math.sin(t * 22) * 3 }, over: snail(-60 + 330 * Math.max(0, t - .5)) + (t > 1 ? sweat(t) : "") }; } },
    chainWheels: { long: 3.6, hit: 1, at: (t) => FILMS.noChain.at(t) },
    steer: { long: 5.6, hit: 3.95, bend: 3.2, at: (t) => { const stop = 3.95, far = roll(Math.min(t, stop)) + 150 * ease((t - stop) / .9), s = riding(Math.min(t, stop)), sink = ease((t - stop) / .8), back = ease((t - 4.9) / .5); return { ...s, y: s.y + 120 * sink - 26 * back, rot: 13 * sink * (1 - back), around: [600, GROUND], turn: far / WHEEL * 57.3, world: { far, bend: BEND - far, pond: POND - far, splash: sink > .1 ? 1 : 0 }, rider: { face: t > 4.9 ? "flat" : t > 3.1 ? "oh" : "happy", extra: t > 4.9 ? DUCK : "" }, top: drops(700, GROUND + 30, t - stop) }; } },
    chainFront: { long: 4.8, hit: 3.35, bend: 3.2, at: (t) => { const stop = 3.3, k = ease((t - stop) / 1), far = roll(Math.min(t, stop)) + 190 * k, s = riding(Math.min(t, stop)), f = Math.max(0, t - stop); return { ...s, turn: far / WHEEL * 57.3, crank: s.crank + 700 * f * (1 - k * .8), steer: 1 - .55 * clamp((t - 3) / .35), world: { far, bend: BEND - far, pond: POND - far + 260 }, chainOff: f > 0 ? { x: 40 * f, y: Math.min(-260 * f + 620 * f * f, 74), r: 26 * clamp(f / .6) } : null, rider: { face: f > .1 ? "oh" : "happy" }, rot: 0 }; } },
    ride: { long: 5.2, hit: 9, at: (t) => { const s = riding(t), k = ease((t - .6) / 3); return { ...s, world: { ...s.world, sunset: k }, size: null, rider: { face: "happy", hand: t > 2.6 && t < 4.6 ? [610 + 16 * Math.sin(t * 12), -70] : undefined }, top: t > 2.4 ? stars(t - 2.4) : "" }; } },
  };
  const sweat = (t) => [0, 1, 2].map((i) => { const u = (t * 1.6 + i / 3) % 1; return circle([430 - 60 * u - i * 12, 0 + 90 * u * u + i * 8], 7 * (1 - u) + 2, "#7cc4f5"); }).join("");
  const stars = (t) => Array.from({ length: 26 }, (_, i) => { const x = (i * 193) % 1150 - 60, y = -240 + (t * (150 + (i * 37) % 130)) + (i * 71) % 90; return y < GROUND ? `<rect x="${x}" y="${r1(y)}" width="13" height="20" rx="4" fill="${["#ff7a1a", "#0071e3", "#34c759", "#ffd21f", "#ff2d55"][i % 5]}" transform="rotate(${r1(t * 200 + i * 40)} ${x + 6} ${r1(y + 10)})"/>` : ""; }).join("");
  // Missing hands and feet fall back to the bike.
  for (const f of Object.values(FILMS)) { const at = f.at; f.at = (t, bars) => { const s = at(t, bars); if (s.rider) for (const k of Object.keys(s.rider)) if (s.rider[k] === undefined) delete s.rider[k]; return s; }; }

  const api = { HOME, GROUND, WHEEL, C, draw, world, FILMS, COG };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.BikeScene = api;
})(typeof self !== "undefined" ? self : this);
