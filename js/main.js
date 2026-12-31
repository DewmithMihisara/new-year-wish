// The story: countdown, gift, unicorn, fireworks, reasons, letter, finale.
(() => {
  const $ = (id) => document.getElementById(id);
  const cfg = window.WISH, wait = Sky.wait;
  let token = 0, current = "", finishLetter = null;

  /* ---------- Unicorn drawing ---------- */
  const leg = (cls, x, y, fill) => `<g class="leg ${cls}" style="transform-origin:${x}px ${y}px"><rect x="${x - 17}" y="${y - 14}" width="34" height="56" rx="17" fill="${fill}"/>
    <g class="shin" style="transform-origin:${x}px ${y + 30}px"><rect x="${x - 14}" y="${y + 18}" width="28" height="52" rx="13" fill="${fill}"/><path d="M${x - 15} ${y + 58}h30l3 15q0 5-5 5h-26q-5 0-5-5z" fill="url(#uLilac)"/></g></g>`;
  const UNICORN = `<svg viewBox="0 0 400 360"><g class="bob">
    <g class="tail"><path d="M112 196C70 160 28 176 18 222c-6 28 6 48-10 70 40 0 62-22 66-48 3-18 14-26 38-26z" fill="url(#uPink)"/><path d="M112 202C78 182 48 198 42 236c-3 24 4 40-6 60 32-8 46-28 48-50 2-16 12-24 28-26z" fill="url(#uLilac)"/><path d="M112 208c-24-8-42 6-44 32-1 18 2 30-4 44 22-10 32-26 33-42 1-12 6-18 15-20z" fill="url(#uBlue)"/></g>
    ${leg("hind far", 138, 258, "#cdbcf3")}${leg("fore far", 240, 258, "#cdbcf3")}
    <path d="M96 222c0-38 34-58 78-56 22 1 36-6 44-24l14-36 78 22c-14 40-24 58-30 84-8 40-40 68-94 68-58 0-90-22-90-58z" fill="url(#uCoat)"/>
    ${leg("hind", 122, 256, "#f3ecff")}${leg("fore", 224, 260, "#f3ecff")}
    <path d="M246 74c-8-26-2-44 12-54 14 14 20 32 16 54z" fill="#f3ecff"/><path d="M253 68c-4-16-1-27 6-35 7 10 9 21 7 35z" fill="#ffb8dc"/>
    <path d="M286 72l36-72q4-4 5 2L314 82z" fill="url(#uHorn)"/><path d="M294 58l24 8M302 42l20 6M310 26l14 4" stroke="#f79a3e" stroke-width="3" stroke-linecap="round" opacity=".7"/>
    <path d="M218 118c0-36 28-60 64-60 34 0 56 20 64 48 6 20 28 24 28 48 0 20-18 30-40 30-20 0-30-4-46-4-42 0-70-24-70-62z" fill="url(#uCoat)"/>
    <path d="M344 122c18 6 30 16 30 32 0 20-18 30-40 30-10 0-17-1-24-2 4-26 14-46 34-60z" fill="#ffdcee"/>
    <ellipse cx="359" cy="146" rx="3.500" ry="5" fill="#c77fae"/><path d="M340 168q12 4 20-4" stroke="#b0628f" stroke-width="3.500" fill="none" stroke-linecap="round"/>
    <ellipse cx="290" cy="150" rx="15" ry="9" fill="#ff9fd2" opacity=".6"/>
    <g class="open"><ellipse cx="308" cy="118" rx="12" ry="16" fill="#3b1d66"/><circle cx="312" cy="111" r="5" fill="#fff"/><circle cx="304" cy="124" r="2.500" fill="#fff"/><path d="M297 110l-11-6M299 104l-8-9" stroke="#3b1d66" stroke-width="3.500" stroke-linecap="round"/></g>
    <path class="shut" d="M294 118q14 14 28 0M296 122l-7 6M305 127l-3 8" stroke="#3b1d66" stroke-width="4" fill="none" stroke-linecap="round"/>
    <g class="mane"><path d="M262 54C214 48 186 84 192 126c4 26-18 34-30 54 38 6 60-8 66-34 4-22 0-46 40-60z" fill="url(#uPink)"/><path d="M264 56c-34 2-52 30-48 64 3 26-10 40-24 54 34 0 50-18 52-44 1-20 2-36 30-50z" fill="url(#uLilac)"/><path d="M268 58c-24 8-36 28-32 54 2 18-4 32-14 44 24-4 36-20 36-40 0-18 4-28 20-38z" fill="url(#uBlue)"/><path d="M256 60c14-14 38-14 52 2 10 12 8 26-2 34-4-14-20-16-50-36z" fill="url(#uPink)"/><path d="M258 60c14-6 30-2 38 10 6 9 4 18-1 24-6-14-18-18-37-34z" fill="url(#uGold)"/></g>
  </g></svg>`;
  document.querySelectorAll(".uni").forEach((el) => (el.innerHTML = UNICORN));
  document.querySelectorAll("[data-nick]").forEach((el) => (el.textContent = cfg.nickname));

  /* ---------- Scenes ---------- */
  const enter = {
    countdown() {}, gift() { $("open").classList.remove("opened"); $("open").disabled = false; },
    unicorn: flight, fireworks: showFireworks, reasons: showReasons, letter: writeLetter,
    finale() { Sky.show(.55); },
  };
  function go(name) {
    const mine = ++token;
    Sky.clear(); $("runner").style.visibility = "hidden"; $("minis").innerHTML = ""; finishLetter = null;
    document.querySelectorAll(".scene").forEach((s) => { const on = s.id === name; s.classList.toggle("on", on); s.inert = !on; });
    document.querySelectorAll(".late").forEach((b) => b.classList.remove("show"));
    current = name; enter[name](() => mine === token);
  }

  /* ---------- Countdown ---------- */
  const unlock = new Date(cfg.unlockAt).getTime();
  function tick() {
    const left = Math.ceil((unlock - Date.now()) / 1000);
    if (!(left > 0)) return true;
    const parts = { d: (left / 86400) | 0, h: ((left / 3600) | 0) % 24, m: ((left / 60) | 0) % 60, s: left % 60 };
    for (const k in parts) document.querySelector(`[data-t=${k}]`).textContent = k === "d" ? parts[k] : String(parts[k]).padStart(2, "0");
    document.querySelector(".days").classList.toggle("none", !parts.d);
    return false;
  }

  /* ---------- Gift ---------- */
  $("open").onclick = async () => {
    $("open").disabled = true; $("open").classList.add("opened");
    Sound.start(); $("mute").hidden = false; Sound.chime();
    const r = $("open").getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    for (let i = 0; i < 8; i++) { Sky.dust(x, y, 9, 40); await wait(.09); }
    Sky.burst(x, y, "heart", 1.3);
    await wait(1); go("unicorn");
  };

  /* ---------- Unicorn flight ---------- */
  async function flight(alive) {
    const el = $("runner"), { W, H } = Sky, w = Math.min(320, W * .64), h = w * .9;
    el.style.setProperty("--w", w + "px"); el.classList.add("run");
    const place = (x, y, s, dir, rot = 0) => { el.style.transform = `translate(${x - w / 2}px,${y - h / 2}px) rotate(${rot}deg) scale(${s * dir},${s})`; };
    await wait(.7); if (!alive()) return;

    // Runs one pass; at(p) gives the position for progress p from 0 to 1
    const pass = (dur, s, dir, at) => new Promise((done) => {
      const t = Sky.trail(w * s * .05); let p = 0, prev = at(0);
      const f = (dt) => {
        if (!alive()) { Sky.tickers.delete(f); t.done = true; return done(); }
        p = Math.min(1, p + dt / dur);
        const [x, y] = at(p), slope = Math.atan2(y - prev[1], Math.abs(x - prev[0]) || 1) * 57.3;
        prev = [x, y]; place(x, y, s, dir, Math.max(-22, Math.min(22, slope)) * dir * .7);
        el.style.visibility = "visible";
        const tx = x - dir * w * s * .2, ty = y + h * s * .12;
        t.pts.push({ x: tx, y: ty }); Sky.dust(tx - dir * w * s * .2, ty, Math.random() < .6 ? 1 : 0, w * s * .2);
        if (p === 1) { Sky.tickers.delete(f); t.done = true; done(); }
      };
      Sky.tickers.add(f);
    });
    if (!Sky.calm) {
      await pass(2.6, .42, 1, (p) => [W * (-.25 + 1.5 * p), H * (.3 - .12 * Math.sin(p * Math.PI))]);
      if (!alive()) return;
      await pass(2.5, .68, -1, (p) => [W * (1.35 - 1.7 * p), H * (.6 - .13 * Math.sin(p * Math.PI))]);
      if (!alive()) return;
    }
    await pass(Sky.calm ? .1 : 2.4, 1, 1, (p) => { const e = 1 - (1 - p) ** 2.2; return [W * (-.45 + .95 * e), H * (.74 - .3 * e)]; });
    if (!alive()) return;
    Sound.chime(5);
    for (let i = 0; i < 22; i++) {
      Sky.dust(W / 2 + w * .33, H * .44 - h * .45, 3, 24);
      if (i === 4) Sky.burst(W / 2, H * .44, "heart", 1.6);
      await wait(.1); if (!alive()) return;
    }
    if (Sky.calm) await wait(1.5); else await pass(1.5, 1, 1, (p) => [W * (.5 + p * p * 1.1), H * (.44 - .3 * p * p)]);
    if (alive()) go("fireworks");
  }

  /* ---------- Fireworks and glowing words ---------- */
  async function showFireworks(alive) {
    const say = (lines) => { Sky.write(lines); $("say").textContent = lines.join(" "); Sound.chime(); };
    await document.fonts.load('700 100px "Dancing Script"').catch(() => {});
    if (!alive()) return;
    Sky.show(2.2);
    const { W, H } = Sky;
    Sky.rocket(W * .3, H * .28, "heart"); Sky.rocket(W * .7, H * .34, "heart");
    await wait(3); if (!alive()) return;
    Sky.show(.7); say(["Happy", "New Year"]);
    await wait(4.6); if (!alive()) return;
    Sky.scatter(); await wait(.35); if (!alive()) return;
    say([cfg.year]);
    await wait(3.6); if (!alive()) return;
    Sky.scatter(); await wait(.35); if (!alive()) return;
    say([cfg.nickname]);
    await wait(1.8); if (!alive()) return;
    Sky.rocket(W * .5, H * .2, "heart");
    document.querySelector("#fireworks .btn").classList.add("show");
  }

  /* ---------- Reasons ---------- */
  function showReasons(alive) {
    const n = cfg.reasons.length, box = $("stars"), field = box.parentElement, found = new Set();
    box.innerHTML = ""; field.classList.remove("whole"); $("reason").textContent = "Touch all the stars"; $("reason").classList.remove("in");
    const heart = (t) => [50 + Sky.heartX(t) * 44, 46 + Sky.heartY(t) * 44];
    $("heartline").setAttribute("d", "M" + Array.from({ length: 81 }, (_, i) => heart((i / 80) * Math.PI * 2).map((v) => v.toFixed(2)).join(" ")).join("L") + "Z");
    cfg.reasons.forEach((text, i) => {
      const b = document.createElement("button"), a = i * 2.4 + .6, r = 43 * Math.sqrt((i + .5) / n);
      b.className = "star"; b.setAttribute("aria-label", `Star ${i + 1} of ${n}`);
      b.style.cssText = `left:${50 + Math.cos(a) * r}%;top:${50 + Math.sin(a) * r}%;--d:${-i * .37}s`;
      b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.500c1 5 3.500 7.500 9.500 10.500-6 3-8.500 5.500-9.500 10.500C11 17.500 8.500 15 2.500 12 8.500 9 11 6.500 12 1.500z"/></svg>`;
      b.onclick = () => {
        const q = b.getBoundingClientRect(), out = $("reason");
        Sky.dust(q.left + 30, q.top + 30, 26, 10); Sound.chime(i % 5);
        out.textContent = text; out.classList.remove("in"); void out.offsetWidth; out.classList.add("in");
        b.classList.add("found"); found.add(i);
        if (found.size === n && !field.classList.contains("whole")) join();
      };
      box.append(b);
    });
    if (!n) document.querySelector("#reasons .btn").classList.add("show");
    async function join() {
      await wait(1.6); if (!alive()) return;
      field.classList.add("whole");
      [...box.children].forEach((b, i) => { const [x, y] = heart(((i + .5) / n) * Math.PI * 2); b.style.left = x + "%"; b.style.top = y + "%"; });
      await wait(3); if (!alive()) return;
      document.querySelector("#reasons .btn").classList.add("show");
      Sound.chime(12); Sky.rocket(Sky.W * .2, Sky.H * .2, "heart"); Sky.rocket(Sky.W * .8, Sky.H * .2, "heart");
    }
  }

  /* ---------- Letter ---------- */
  async function writeLetter(alive) {
    const paper = $("paper"), words = [];
    paper.innerHTML = ""; paper.scrollTop = 0;
    const add = (text, cls) => {
      const p = document.createElement("p"); if (cls) p.className = cls;
      text.split(/( |\n)/).forEach((t) => {
        if (!t.trim()) return p.append(t);
        const s = document.createElement("span"); s.textContent = t; p.append(s); words.push(s);
      });
      paper.append(p);
    };
    cfg.letter.forEach((t) => add(t));
    const name = (cfg.signature || "").trim();
    add(name ? `Forever yours,\n${name}` : "Forever yours", "sign");

    let all = false;
    finishLetter = () => { all = true; words.forEach((w) => w.classList.add("w")); };
    await wait(1.1);
    for (const w of words) {
      if (!alive()) return;
      if (all) break;
      w.classList.add("w");
      const low = w.offsetTop - paper.offsetTop + w.offsetHeight + 40 - paper.clientHeight;
      if (low > paper.scrollTop) paper.scrollTo({ top: low, behavior: Sky.calm ? "auto" : "smooth" });
      await wait(/[.,:!]$/.test(w.textContent) ? .42 : .15);
    }
    if (alive()) document.querySelector("#letter .btn").classList.add("show");
  }
  $("paper").onclick = () => finishLetter && finishLetter();
  $("paper").onkeydown = (e) => { if (e.key === "Enter" && finishLetter) finishLetter(); };

  /* ---------- Finale ---------- */
  let taps = 0;
  addEventListener("pointerdown", (e) => {
    if (current !== "finale" || e.target.closest("button")) return;
    Sky.burst(e.clientX, e.clientY, ["heart", "round", "heart", "ring", "willow"][taps % 5]);
    if (taps++ % 2 === 0) {
      const m = document.createElement("div"), left = e.clientX > Sky.W / 2;
      m.className = "uni mini run" + (left ? " left" : ""); m.innerHTML = UNICORN;
      m.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;--dx:${left ? -170 : 170}px`;
      m.onanimationend = (ev) => ev.target === m && m.remove();
      $("minis").append(m); if ($("minis").children.length > 6) $("minis").firstChild.remove();
    }
  });
  $("replay").onclick = () => go("gift");
  document.querySelectorAll("[data-next]").forEach((b) => (b.onclick = () => go(b.dataset.next)));
  $("mute").onclick = () => { const on = $("mute").getAttribute("aria-pressed") !== "true"; $("mute").setAttribute("aria-pressed", on); $("mute").setAttribute("aria-label", on ? "Turn sound on" : "Mute sound"); Sound.mute(on); };

  /* ---------- Start ---------- */
  const preview = new URLSearchParams(location.search).has("preview");
  if (preview || cfg.countdown === false || tick()) go("gift");
  else {
    go("countdown");
    const timer = setInterval(() => {
      if (!tick()) return;
      clearInterval(timer); go("gift");
      [.25, .5, .75].forEach((x) => Sky.rocket(Sky.W * x, Sky.H * .18, "heart"));
    }, 200);
  }
})();
