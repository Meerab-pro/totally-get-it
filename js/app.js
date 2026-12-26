/* app.js - the screens: rate it, build it, ride it, see why, fix it, be honest. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id), svg = $("scene"), stage = $("stage"), panel = $("panel");
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NAMES = { B: "back wheel", F: "front wheel", P: "pedals", S: "seat", H: "handlebars" };
  const ORDER = ["bike", "bulb", "summer"], NEXT = { bike: "Now light a bulb", bulb: "Now make summer", summer: "Back to the start" };
  let run = 0, demo = false, timer = 0, done = new Set();
  const never = () => new Promise(() => {});
  const wait = async (ms, mine) => { await new Promise((go) => setTimeout(go, ms)); return mine === run ? undefined : never(); };

  // ---------- Little sounds, made here, off until you turn them on ----------
  let audio = null, loud = false;
  function beep(kind) {
    if (!loud) return;
    audio = audio || new AudioContext();
    const now = audio.currentTime, notes = { tap: [[520, 0, .06]], crash: [[190, 0, .16], [110, .1, .28]], win: [[523, 0, .14], [659, .13, .14], [784, .26, .3]] }[kind];
    for (const [f, at, long] of notes) { const o = audio.createOscillator(), g = audio.createGain(); o.type = kind === "crash" ? "triangle" : "sine"; o.frequency.setValueAtTime(f, now + at); if (kind === "crash") o.frequency.exponentialRampToValueAtTime(f / 2, now + at + long); g.gain.setValueAtTime(.16, now + at); g.gain.exponentialRampToValueAtTime(.001, now + at + long); o.connect(g).connect(audio.destination); o.start(now + at); o.stop(now + at + long); }
  }
  $("sound").onclick = () => { loud = !loud; $("sound").textContent = loud ? "Sound on" : "Sound off"; $("sound").setAttribute("aria-pressed", loud); beep("tap"); };

  // ---------- The picture: always show the important part, whatever the screen shape ----------
  let box = [150, 60, 700, 480];
  function frame(b) { if (b) box = b; const [x, y, w, h] = box, k = Math.max(.2, stage.clientWidth / Math.max(1, stage.clientHeight)), W = Math.max(w, h * k), H = Math.max(h, w / k); svg.setAttribute("viewBox", `${x + w / 2 - W / 2} ${y + h - H + (H - h) * .24} ${W} ${H}`); }
  new ResizeObserver(() => frame()).observe(stage);
  const paint = (html, words) => { svg.innerHTML = html; if (words) svg.setAttribute("aria-label", words); };
  const bubble = (words) => { $("bubble").textContent = words || ""; $("bubble").hidden = !words; };

  function show(html, name) {
    document.body.dataset.screen = name; panel.innerHTML = html; panel.classList.remove("in"); void panel.offsetWidth; panel.classList.add("in");
    $("foot").hidden = name !== "start";
    const h = panel.querySelector("h1, h2"); if (h && name !== "start") { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }
  const button = (words, go = "next", look = "main") => `<button type="button" class="${look}" data-go="${go}">${words}</button>`;
  const press = (mine) => new Promise((ok) => panel.querySelectorAll("[data-go]").forEach((b) => { b.onclick = () => { if (mine === run) { beep("tap"); ok(b.dataset.go); } }; }));

  // ---------- Films ----------
  function play(film, draw, mine, { from = 0, to = film.long, speed = 1 } = {}) {
    if (calm()) { draw(film.hit < film.long && to === film.long ? film.long : to); return wait(500, mine); }
    return new Promise((ok) => {
      const start = performance.now();
      const step = () => { if (mine !== run) return; const t = Math.min(to, from + (performance.now() - start) / 1000 * speed); draw(t); if (t < to) requestAnimationFrame(step); else ok(); };
      step();
    });
  }

  // ---------- Start ----------
  function start() {
    const mine = ++run; demo = false; clearTimeout(timer); bubble("");
    frame([150, 60, 700, 480]);
    paint(BikeScene.draw(["BS", "HP"], null, { world: {} }), "A bicycle with missing parts");
    show(`<h1>You know how a bicycle works. Right?</h1><div class="buttons">${button("Prove it", "bike")}${button("Watch a 30-second demo", "demo", "second")}</div>
      ${done.size ? `<div class="chips">${ORDER.map((c) => `<button type="button" class="chip" data-go="${c}">${{ bike: "Bicycle", bulb: "Bulb", summer: "Summer" }[c]}${done.has(c) ? " ✓" : ""}</button>`).join("")}</div>` : ""}`, "start");
    press(mine).then((go) => (go === "demo" ? showDemo() : challenge(go)));
  }
  $("home").onclick = start;

  // ---------- The slider, used twice ----------
  function slider(title, words, first) {
    show(`<h2>${title}</h2>${first === undefined ? "" : `<p class="sub">You said ${first} out of 10 before.</p>`}
      <div class="rate"><output id="num">${first ?? 5}</output><input type="range" id="range" min="1" max="10" value="${first ?? 5}" aria-label="Your score out of 10"><div class="ends"><span>No idea</span><span>I totally get it</span></div></div>
      <div class="buttons">${button(words)}</div>`, "rate");
    const r = $("range"), draw = () => { $("num").textContent = r.value; r.style.setProperty("--fill", (r.value - 1) / 9 * 100 + "%"); };
    r.oninput = draw; draw();
    return () => Number(r.value);
  }

  // ---------- One challenge, from the first guess to "now I get it" ----------
  async function challenge(kind) {
    const mine = ++run, words = Words[kind], game = GAMES[kind](mine);
    clearTimeout(timer); bubble("");
    game.preview();
    const read = slider(words.ask, "I’m sure");
    await press(mine);
    const said = read();
    let tries = 0, first = null;
    for (;;) {
      const result = await game.build(tries, first);
      tries++;
      show(`<h2 class="hush">${kind === "bike" ? "Here we go…" : kind === "bulb" ? "Click…" : "Let’s see…"}</h2>`, "film"); bubble("");
      await game.film(result);
      const good = result.id === words.good, [title, why] = words[result.id];
      beep(good ? "win" : "crash");
      if (!first) first = { result, picture: svg.innerHTML, view: svg.getAttribute("viewBox"), title };
      if (tries === 1) {
        show(`<h2 class="huge">You said ${said} out of 10.</h2><p class="punch">${good ? (said > 6 ? "And you were right!" : "You know more than you think!") : kind === "bike" ? game.lasted(result) : title}</p>
          <div class="buttons">${button(good ? "Why does it work?" : "What happened?")}</div><button type="button" class="link" id="save">Save this picture</button>`, "card");
        $("save").onclick = () => save(said, good ? (said > 6 ? "And I was right!" : "I know more than I think!") : kind === "bike" ? game.lasted(result).replace("Your", "My") : title, first);
        await press(mine);
      }
      if (!good) {
        await game.why(result);
        show(`<h2>${title}</h2><p class="sub">${why}</p><div class="buttons">${button("Fix it")}</div>`, "why");
        await press(mine);
        continue;
      }
      done.add(kind);
      if (tries === 1) { show(`<h2>${title}</h2><p class="sub">${why}</p><div class="buttons">${button(NEXT[kind])}</div>`, "end"); await press(mine); return following(kind); }
      show(`<h2>${title}</h2><p class="sub">${why}</p><div class="buttons">${button("Next")}</div>`, "end");
      await press(mine);
      const honest = slider("Be honest. What was your real score at the start?", "That’s the truth", said);
      await press(mine);
      const real = honest(), gap = said - real;
      show(`<h2 class="huge">You said ${said}. ${gap === 0 ? "Still " : "Really, "}${real}.</h2><p class="punch">${gap > 0 ? "Now you really get it." : "And now you’ve proved it."}</p><p class="sub">It took you ${tries} tries. That’s how you find out what you don’t know yet.</p><div class="buttons">${button(NEXT[kind])}</div>`, "end");
      await press(mine);
      return following(kind);
    }
  }
  function following(kind) { const i = ORDER.indexOf(kind) + 1; return i < ORDER.length ? challenge(ORDER[i]) : start(); }

  // ---------- The three games ----------
  const GAMES = {
    bike(mine) {
      let bars = [], chain = null;
      const S = BikeScene, RIDE = [90, -150, 830, 690], BUILD = [170, 70, 660, 440];
      const lasted = (r) => ({ noChain: "Your bike went 0 metres.", chainWheels: "Your bike went 0 metres." }[r.id] || `Your bike lasted ${S.FILMS[r.id].hit.toFixed(1)} seconds.`);
      const film = (r) => S.FILMS[r.id];
      return {
        lasted,
        preview() { frame(BUILD); paint(S.draw([], null, { world: {} }), "Two wheels, a seat, handlebars and pedals. Nothing joins them yet."); },
        async film(r) { frame(RIDE); const f = film(r); await play(f, (t) => paint(S.draw(bars, chain, f.at(t, bars))), mine); await wait(r.id === "ride" ? 200 : 700, mine); },
        async why(r) {                       // slow motion, then freeze with the problem glowing
          const f = film(r), stop = Math.min(f.hit + .04, f.long);
          show(`<h2 class="hush">Slow motion…</h2>`, "film");
          await play(f, (t) => paint(S.draw(bars, chain, f.at(t, bars))), mine, { from: Math.max(0, stop - .55), to: stop, speed: .35 });
          paint(S.draw(bars, chain, { ...f.at(stop, bars), glow: r.glow }));
        },
        set(b, c) { bars = b; chain = c; },
        build(tries) {
          frame(BUILD);
          let picked = null, chaining = false, link = [];
          const real = Rules.REAL;
          return new Promise((ok) => {
            show(`<h2>${tries ? "Now fix it." : "Build it."}</h2><p class="sub" id="hint"></p>
              <div class="tools" role="group" aria-label="What are you adding?"><button type="button" id="t-bar" aria-pressed="true">Frame bars</button><button type="button" id="t-chain" aria-pressed="false">Chain</button></div>
              <div class="buttons">${button("Ride it")}</div>${tries > 2 ? '<button type="button" class="link" id="peek">Show me a real one</button>' : ""}`, "build");
            const hint = () => { $("hint").textContent = chaining ? (link.length ? "Now tap where the chain goes to." : chain ? "Tap two cogs to move the chain." : "Tap two cogs to put the chain around them.") : picked ? "Now tap another dot to join them." : bars.length ? "Tap two dots to join them. Tap a bar to remove it." : "Tap two dots to join them with a bar."; };
            const draw = () => {
              const j = S.HOME, on = chaining ? ["B", "P", "F"] : Rules.JOINTS;
              const dots = on.map((k) => `<g class="dot ${picked === k || link.includes(k) ? "picked" : ""}" data-joint="${k}" tabindex="0" role="button" aria-label="${NAMES[k]}"><circle cx="${j[k][0]}" cy="${j[k][1]}" r="42" fill="transparent"/><circle cx="${j[k][0]}" cy="${j[k][1]}" r="${chaining ? 30 : 18}" fill="${chaining ? "rgba(255,255,255,.55)" : "#fff"}" stroke="${chaining ? "#0071e3" : "#ff7a1a"}" stroke-width="9" class="spot"/></g>`).join("");
              const ghosts = peeking ? real.bars.filter((b) => !bars.includes(b)).map((b) => `<path d="M${j[b[0]]}L${j[b[1]]}" stroke="#ff7a1a" stroke-width="12" stroke-dasharray="4 22" opacity=".8"/>`).join("") : "";
              const hits = chaining ? "" : bars.map((b) => `<path d="M${j[b[0]]}L${j[b[1]]}" stroke="transparent" stroke-width="44" data-bar="${b}" tabindex="0" role="button" aria-label="Remove the bar from ${NAMES[b[0]]} to ${NAMES[b[1]]}"/>`).join("");
              const focus = document.activeElement?.dataset?.joint;
              paint(S.draw(bars, chain, { world: {} }) + ghosts + hits + dots, `Your bike so far: ${bars.length} bars${chain ? " and a chain" : ", no chain"}.`);
              if (focus) svg.querySelector(`[data-joint="${focus}"]`)?.focus();
              hint(); $("t-bar").setAttribute("aria-pressed", !chaining); $("t-chain").setAttribute("aria-pressed", chaining);
            };
            let peeking = false;
            const tap = (el) => {
              if (!el || mine !== run) return;
              beep("tap");
              if (el.dataset.joint) {
                const k = el.dataset.joint;
                if (chaining) { link = link.includes(k) ? [] : [...link, k]; if (link.length === 2) { chain = Rules.key(...link); link = []; } }
                else if (!picked) picked = k;
                else { const b = Rules.key(picked, k); if (picked !== k && !bars.includes(b)) bars = [...bars, b]; picked = null; }
              } else if (el.dataset.bar) { bars = bars.filter((b) => b !== el.dataset.bar); picked = null; }
              draw();
            };
            const find = (e) => e.target.closest?.("[data-joint]") || e.target.closest?.("path[data-bar][tabindex]");
            // Tap one dot, then another. Dragging from dot to dot works too.
            let from = null;
            svg.onpointerdown = (e) => { from = find(e); };
            svg.onpointerup = (e) => { const to = document.elementFromPoint(e.clientX, e.clientY)?.closest?.("[data-joint], path[data-bar][tabindex]"); if (from?.dataset.joint && to?.dataset?.joint && from.dataset.joint !== to.dataset.joint && !picked && !link.length) { const a = from.dataset.joint, b = to.dataset.joint; tap({ dataset: { joint: a } }); tap({ dataset: { joint: b } }); } else if (from && to && from.dataset.joint === to.dataset.joint && from.dataset.bar === to.dataset.bar) tap(to); from = null; };
            svg.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(find(e)); } };
            $("t-bar").onclick = () => { chaining = false; link = []; draw(); }; $("t-chain").onclick = () => { chaining = true; picked = null; draw(); };
            if ($("peek")) $("peek").onclick = () => { peeking = true; $("hint").textContent = ""; draw(); };
            draw();
            press(mine).then(() => { svg.onpointerdown = svg.onpointerup = svg.onkeydown = null; ok(Rules.bike(bars, chain)); });
          });
        },
      };
    },

    bulb(mine) {
      let wires = [];
      const VIEW = [200, 40, 600, 490];
      return {
        preview() { frame(VIEW); paint(Other.bulb([], { id: "noWire", t: 0 }), "A battery and a bulb in a dark room"); },
        async film(r) { await play({ long: 2.8, hit: 1 }, (t) => paint(Other.bulb(wires, { id: r.id, t })), mine); await wait(300, mine); },
        async why() { await wait(50, mine); },
        build(tries) {
          frame(VIEW);
          return new Promise((ok) => {
            show(`<h2>${tries ? "Now fix it." : "Light the bulb."}</h2><p class="sub" id="hint"></p><div class="buttons">${button("Switch it on")}</div>`, "build");
            let picked = null;
            const label = { plus: "battery plus", minus: "battery minus", tip: "tip of the bulb", side: "metal side of the bulb" };
            const draw = () => {
              paint(Other.bulb(wires, { picked }), `A battery and a bulb. ${wires.length} of 2 wires used.`);
              svg.querySelectorAll("[data-point]").forEach((g) => { g.setAttribute("tabindex", 0); g.setAttribute("role", "button"); g.setAttribute("aria-label", label[g.dataset.point]); });
              svg.querySelectorAll("[data-wire]").forEach((g) => { g.setAttribute("tabindex", 0); g.setAttribute("role", "button"); g.setAttribute("aria-label", "Remove this wire"); });
              $("hint").textContent = picked ? "Now tap another dot." : wires.length === 2 ? "Both wires used. Tap a wire to remove it." : `Tap two dots to join them. ${2 - wires.length} ${wires.length ? "wire" : "wires"} left.`;
            };
            const tap = (el) => {
              if (!el || mine !== run) return; beep("tap");
              if (el.dataset.wire) { wires = wires.filter((_, i) => i !== Number(el.dataset.wire)); picked = null; }
              else { const k = el.dataset.point; if (!picked) { if (wires.length < 2) picked = k; } else { const same = wires.some((w) => w.includes(k) && w.includes(picked)); if (picked !== k && !same) wires = [...wires, [picked, k]]; picked = null; } }
              draw();
            };
            const find = (e) => e.target.closest?.("[data-point], [data-wire]");
            svg.onclick = (e) => tap(find(e)); svg.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(find(e)); } };
            draw();
            press(mine).then(() => { svg.onclick = svg.onkeydown = null; ok(Rules.bulb(wires)); });
          });
        },
      };
    },

    summer(mine) {
      let closer = 0, tilt = 0;
      const VIEW = [160, -110, 680, 620];
      return {
        preview() { frame(VIEW); paint(Other.summer(0, 0, true), "The Sun, and Earth with London and Sydney marked"); },
        async film() { await wait(calm() ? 100 : 700, mine); paint(Other.summer(closer, tilt), "Now you can see the weather in both cities"); await wait(calm() ? 100 : 1300, mine); },
        async why() { await wait(50, mine); },
        build(tries) {
          frame(VIEW);
          return new Promise((ok) => {
            show(`<h2>${tries ? "Try again." : "It’s July. Make London summer and Sydney winter."}</h2>
              <div class="dials"><label><b>Move Earth</b><input type="range" id="d-near" min="-10" max="10" value="${closer * 10}"><span>Far</span><span>Close</span></label><label><b>Tilt Earth</b><input type="range" id="d-tilt" min="-23" max="23" value="${tilt}"><span>Away</span><span>Towards the Sun</span></label></div>
              <div class="buttons">${button("Show the weather")}</div>`, "build");
            const draw = () => { closer = Number($("d-near").value) / 10; tilt = Number($("d-tilt").value); paint(Other.summer(closer, tilt, true), `Earth is ${closer > .25 ? "closer to the Sun" : closer < -.25 ? "further from the Sun" : "at its normal distance"} and tilted ${tilt} degrees towards it.`); document.querySelectorAll(".dials input").forEach((i) => i.style.setProperty("--fill", (i.value - i.min) / (i.max - i.min) * 100 + "%")); };
            $("d-near").oninput = $("d-tilt").oninput = draw; draw();
            press(mine).then(() => ok(Rules.summer(closer, tilt)));
          });
        },
      };
    },
  };

  // ---------- The picture to keep ----------
  function save(said, line, first) {
    const W = 1200, H = 1200, view = first.view.split(" ").map(Number), side = Math.min(view[2], 1000), art = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    art.setAttribute("xmlns", "http://www.w3.org/2000/svg"); art.setAttribute("width", W); art.setAttribute("height", 760); art.setAttribute("viewBox", `${view[0] + view[2] / 2 - side / 2} ${view[1] + view[3] - side * 760 / W} ${side} ${side * 760 / W}`);
    art.setAttribute("stroke-linecap", "round"); art.setAttribute("stroke-linejoin", "round"); art.innerHTML = first.picture;
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
      g.fillStyle = "#fff"; g.fillRect(0, 0, W, H); g.drawImage(img, 0, 0, W, 760); g.fillStyle = "#1d1d1f"; g.textAlign = "center";
      const text = (t, size, y, look = "700", colour = "#1d1d1f") => { g.fillStyle = colour; do { g.font = `${look} ${size}px -apple-system, "Helvetica Neue", Arial, sans-serif`; size -= 2; } while (g.measureText(t).width > W - 120); g.fillText(t, W / 2, y); };
      text(`I said ${said} out of 10.`, 96, 900); text(line, 62, 1002, "600", "#ff5a00"); text("I Totally Get It", 34, 1130, "600", "#6e6e73");
      c.toBlob((b) => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "i-totally-get-it.png"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); });
    };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(art));
  }

  // ---------- The 30-second demo, with a bar that is a very common mistake to make here ----------
  async function showDemo() {
    const mine = ++run, S = BikeScene, BUILD = [170, 70, 660, 440], RIDE = [90, -150, 830, 690], stop = `<button type="button" class="second" id="try">Let me try</button>`;
    const say = (h, sub = "") => { show(`<h2>${h}</h2><p class="sub">${sub}</p><div class="buttons">${stop}</div>`, "demo"); $("try").onclick = () => challenge("bike"); };
    const add = async (bars, chain, list) => { for (const b of list) { bars.push(b); beep("tap"); paint(S.draw(bars, chain, { world: {} })); await wait(430, mine); } };
    const ride = async (bars, chain, id) => { frame(RIDE); const f = S.FILMS[id]; await play(f, (t) => paint(S.draw(bars, chain, f.at(t, bars))), mine); };
    frame(BUILD); paint(S.draw([], null, { world: {} }));
    say("“How a bicycle works? Easy. 9 out of 10.”", "First you say how sure you are."); await wait(2800, mine);
    say("Then you build it.", "From memory. No looking."); const bars = []; await wait(500, mine);
    await add(bars, null, ["BP", "BS", "PS", "HS", "HP", "FH", "BF"]); paint(S.draw(bars, "BP", { world: {} })); await wait(1300, mine);
    say("Then you ride it."); await ride(bars, "BP", "steer"); beep("crash"); await wait(500, mine);
    say("“9 out of 10.” It lasted 4.0 seconds.", "Now you know what you didn’t know."); await wait(2600, mine);
    const f = S.FILMS.steer; paint(S.draw(bars, "BP", { ...f.at(f.hit, bars), glow: ["BF"] })); say("This bar locks the front wheel.", "It can’t turn at the bend."); await wait(3000, mine);
    frame(BUILD); bars.pop(); paint(S.draw(bars, "BP", { world: {} })); say("So you fix it."); await wait(1300, mine);
    await ride(bars, "BP", "ride"); beep("win");
    say("Now you really get it.", "Your turn."); $("try").className = "main"; $("try").textContent = "Prove it";
  }

  start();
})();
