/* other-scenes.js - the bulb and the summer pictures. */
(function (root) {
  "use strict";
  const r1 = (n) => Math.round(n * 10) / 10;

  // ---------- The bulb ----------
  const POINTS = { plus: [623, 234], minus: [623, 444], tip: [350, 446], side: [430, 372] };
  const AWAY = { plus: [-20, -95], minus: [0, 88], tip: [0, 88], side: [95, 0] };      // the way a wire leaves each point
  const wirePath = ([a, b]) => {
    const p = POINTS[a], q = POINTS[b];
    if ([a, b].sort().join() === "minus,plus") return `M${p}C${p[0] + 190} ${p[1] - 40} ${q[0] + 190} ${q[1] + 40} ${q}`;
    return `M${p}C${p[0] + AWAY[a][0]} ${p[1] + AWAY[a][1]} ${q[0] + AWAY[b][0]} ${q[1] + AWAY[b][1]} ${q}`;
  };
  function bulb(wires, { id = null, t = 9, picked = null } = {}) {
    const on = id === "light" ? Math.min(1, Math.max(0, (t - .7) / .5)) : 0, hot = (id === "short" || id === "skips") && t > .5, room = on;
    const cat = `<g opacity="${r1(room)}"><path d="M132 470q-8 -120 46 -128l10 -34l22 28h30l22 -28l10 34q52 16 44 128z" fill="#5b5b66"/><circle cx="208" cy="372" r="7" fill="#ffd21f"/><circle cx="246" cy="372" r="7" fill="#ffd21f"/><path d="M220 390q7 8 14 0" stroke="#fff" stroke-width="4" fill="none"/><rect x="820" y="40" width="190" height="150" rx="14" fill="#fff"/><path d="M838 172l48 -66l34 36l26 -24l46 54z" fill="#a8d99b"/><circle cx="960" cy="82" r="16" fill="#ffd21f"/></g>`;
    const rays = on ? Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, x = Math.cos(a), y = Math.sin(a); return `<path d="M${r1(350 + x * 128)} ${r1(210 + y * 128)}L${r1(350 + x * (150 + 26 * on))} ${r1(210 + y * (150 + 26 * on))}" stroke="#ffc400" stroke-width="10" opacity="${r1(on)}"/>`; }).join("") : "";
    const flow = on || hot ? wires.map((w) => `<path d="${wirePath(w)}" stroke="#fff" stroke-width="5" stroke-dasharray="4 26" stroke-dashoffset="${r1(-t * 90)}" fill="none"/>`).join("") : "";
    const smoke = hot ? [0, 1, 2].map((i) => { const u = (t * .7 + i / 3) % 1; return `<circle cx="${r1(560 + i * 34 + 14 * Math.sin(u * 7))}" cy="${r1(380 - 190 * u)}" r="${r1(12 + 22 * u)}" fill="#c9c9d1" opacity="${r1(.7 - .7 * u)}"/>`; }).join("") : "";
    const dots = Object.entries(POINTS).map(([k, p]) => `<g data-point="${k}" class="dot ${picked === k ? "picked" : ""}"><circle cx="${p[0]}" cy="${p[1]}" r="46" fill="transparent"/><circle cx="${p[0]}" cy="${p[1]}" r="15" fill="#fff" stroke="#ff7a1a" stroke-width="8" class="spot"/></g>`).join("");
    return `<rect x="-900" y="-700" width="2900" height="1900" fill="${room > .02 ? `rgb(${[38 + 217 * room, 42 + 205 * room, 58 + 164 * room].map(Math.round)})` : "#262a3a"}"/><rect x="-900" y="474" width="2900" height="900" fill="${room > .5 ? "#e8c9a0" : "#1a1d29"}"/>${cat}
      ${on ? `<circle cx="350" cy="210" r="${r1(150 + 60 * on)}" fill="#ffe680" opacity="${r1(.5 * on)}"/>` : ""}${rays}
      <path d="M350 96a114 114 0 0 1 66 206q-18 16 -20 44h-92q-2 -28 -20 -44a114 114 0 0 1 66 -206z" fill="${on ? "#fff3b0" : "#dfe6f5"}" fill-opacity="${on ? 1 : .22}" stroke="#aeb8d0" stroke-width="7"/>
      <path d="M350 432V300L322 214l14 18l14 -18l14 18l14 -18L386 300V350L420 372" stroke="${on ? "#ff9f0a" : "#c7cede"}" stroke-width="6" fill="none"/>
      <path d="M304 346h92v66q0 12 -12 12h-68q-12 0 -12 -12z" fill="#b4b8c4" fill-opacity=".75" stroke="#8b90a0" stroke-width="5"/><path d="M304 366h92M304 386h92M304 406h92" stroke="#8b90a0" stroke-width="5"/><path d="M396 372H424" stroke="#8b90a0" stroke-width="12"/><circle cx="350" cy="440" r="17" fill="#8b90a0"/>
      <rect x="598" y="430" width="50" height="16" rx="5" fill="#b4b8c4"/><rect x="560" y="252" width="126" height="184" rx="20" fill="#34c759"/><rect x="560" y="252" width="126" height="62" rx="20" fill="#ff7a1a"/><path d="M560 294h126v24h-126z" fill="#ff7a1a"/><rect x="598" y="236" width="50" height="20" rx="7" fill="#b4b8c4"/>
      <text x="606" y="298" font-size="44" font-weight="700" fill="#fff" text-anchor="middle">+</text><text x="606" y="410" font-size="50" font-weight="700" fill="#fff" text-anchor="middle">−</text>
      ${wires.map((w, i) => `<path d="${wirePath(w)}" data-wire="${i}" stroke="${hot ? "#ff453a" : "#4da3ff"}" stroke-width="13" fill="none" ${hot ? 'class="pulse"' : ""}/>`).join("")}${flow}${smoke}${id ? "" : dots}
      ${id ? "" : `<g font-size="22" font-weight="600" fill="#c9d2e6"><text x="318" y="470" text-anchor="end">tip</text><text x="462" y="352">metal side</text></g>`}`;
  }

  // ---------- Summer ----------
  const warm = (height, closer) => Math.max(0, Math.min(1, (height - 20) / 52 + closer * .55 - .06));
  function city(x, name, heat, hide) {
    if (hide) return `<rect x="${x - 20}" y="258" width="262" height="196" rx="26" fill="#2a3658"/><text x="${x + 111}" y="386" text-anchor="middle" font-size="92" font-weight="700" fill="#8ea0cc">?</text><text x="${x + 111}" y="486" text-anchor="middle" font-size="27" font-weight="700" fill="#fff">${name}</text>`;
    const hot = heat > .55, people = hot
      ? `<path d="M${x + 60} 430v-92" stroke="#b98d62" stroke-width="9"/><path d="M${x - 6} 344q66 -72 132 0z" fill="#ff453a"/><rect x="${x + 96}" y="410" width="104" height="17" rx="8" fill="#ffd21f"/><circle cx="${x + 104}" cy="396" r="17" fill="#ffcf9f"/><path d="M${x + 88} 390h34" stroke="#1d1d1f" stroke-width="8"/>`
      : `<circle cx="${x + 70}" cy="398" r="36" fill="#fff"/><circle cx="${x + 70}" cy="344" r="25" fill="#fff"/><path d="M${x + 70} 346l26 5l-26 5z" fill="#ff7a1a"/><circle cx="${x + 62}" cy="337" r="3.5"/><circle cx="${x + 78}" cy="337" r="3.5"/><path d="M${x + 48} 364q22 12 44 0" stroke="#0071e3" stroke-width="9" fill="none"/>` + [0, 1, 2, 3, 4].map((i) => `<circle cx="${x + 10 + i * 46}" cy="${290 + (i * 37) % 60}" r="5" fill="#fff"/>`).join("");
    return `<rect x="${x - 20}" y="258" width="262" height="196" rx="26" fill="${hot ? "#ffe2a8" : "#c4dcf5"}"/><path d="M${x - 20} 424h262v4q0 26 -26 26h-210q-26 0 -26 -26z" fill="${hot ? "#f6c667" : "#eef5fd"}"/>${people}<text x="${x + 111}" y="486" text-anchor="middle" font-size="27" font-weight="700" fill="#fff">${name}: ${hot ? "summer" : "winter"}</text>`;
  }
  function summer(closer, tilt, hide = false) {
    const r = Rules.summer(closer, tilt), x = 640 - closer * 170, y = 60, R = 78, at = (lat) => { const a = (lat - tilt) * Math.PI / 180; return [x - Math.cos(a) * R, y - Math.sin(a) * R]; };
    const pole = (tilt) * Math.PI / 180, px = -Math.sin(pole) * (R + 30), py = -Math.cos(pole) * (R + 30), L = at(Rules.CITIES.london), S = at(Rules.CITIES.sydney), lines = [-56, -28, 0, 28, 56].map((d) => `<path d="M236 ${y + d}H${r1(x - Math.sqrt(R * R - d * d) - 8)}" stroke="#ffd21f" stroke-width="5" stroke-dasharray="16 12"/>`).join("");
    return `<rect x="-900" y="-700" width="2900" height="1900" fill="#101a33"/>${[[60, -90], [420, -110], [830, -70], [930, 150], [480, 200], [900, 30], [330, 190]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3.5" fill="#fff" opacity=".7"/>`).join("")}
      <circle cx="140" cy="${y}" r="92" fill="#ffd21f"/><circle cx="140" cy="${y}" r="112" fill="#ffd21f" opacity=".25"/>${lines}
      <path d="M${r1(x + px)} ${r1(y + py)}L${r1(x - px)} ${r1(y - py)}" stroke="#fff" stroke-width="6"/><circle cx="${r1(x)}" cy="${y}" r="${R}" fill="#3b8ff0"/><g transform="rotate(${r1(-tilt)} ${r1(x)} ${y})"><path d="M${r1(x - 40)} ${y - 58}q30 -14 52 6q-4 30 -34 26q-26 -4 -18 -32zM${r1(x - 26)} ${y + 20}q34 -10 40 14q-14 26 -34 10z" fill="#7bd18b"/><path d="M${r1(x - R)} ${y}h${R * 2}" stroke="#fff" stroke-width="2.5" stroke-dasharray="7 7" opacity=".7"/></g><path d="M${r1(x)} ${y - R}a${R} ${R} 0 0 1 0 ${R * 2}z" fill="#0a1024" opacity=".45"/>
      ${[[L, "London", -10], [S, "Sydney", 26]].map(([p, n, d]) => `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="10" fill="#ff453a" stroke="#fff" stroke-width="4"/><text x="${r1(p[0] - 18)}" y="${r1(p[1] + d)}" text-anchor="end" font-size="23" font-weight="700" fill="#fff">${n}</text>`).join("")}
      <text x="${r1(x)}" y="${y + 146}" text-anchor="middle" font-size="20" fill="#b9c6e6">Not to scale</text>${city(210, "London", warm(r.north, closer), hide)}${city(560, "Sydney", warm(r.south, closer), hide)}`;
  }
  const api = { bulb, POINTS, summer, warm };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Other = api;
})(typeof self !== "undefined" ? self : this);
