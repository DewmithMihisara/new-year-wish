// Everything drawn on the canvas: stars, fireworks, rainbow trails, glowing words.
const Sky = (() => {
  const canvas = document.getElementById("sky"), ctx = canvas.getContext("2d");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const COLORS = ["#ff7dbd", "#ffd76e", "#b48cff", "#7fdcff", "#ffffff", "#ff9e7a", "#8dffce"];
  const RAINBOW = ["255,111,145", "255,170,100", "255,228,120", "130,235,170", "120,200,255", "190,140,255"];
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[(Math.random() * a.length) | 0];

  let W, H, small, clock = 0, last = 0, auto = 0, nextAuto = 0, nextShoot = 3;
  let stars = [], sparks = [], rockets = [], trails = [], words = [], shoot = null;
  const tasks = new Set(), tickers = new Set();

  function resize() {
    W = innerWidth; H = innerHeight; small = Math.min(W, H) < 600;
    const dpr = Math.min(devicePixelRatio || 1, small ? 1.75 : 2);
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    stars = Array.from({ length: small ? 110 : 220 }, () => ({ x: Math.random() * W, y: Math.random() ** 1.4 * H, r: rand(.4, 1.6), p: rand(0, 6.3), s: rand(.6, 2.2) }));
  }

  // Soft glowing dots are drawn once per colour, then reused
  const cache = {};
  function glow(color, core = "#fff") {
    const key = color + core;
    if (cache[key]) return cache[key];
    const c = document.createElement("canvas"); c.width = c.height = 32;
    const g = c.getContext("2d"), r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    r.addColorStop(0, core); r.addColorStop(.18, color); r.addColorStop(.45, color + "55"); r.addColorStop(1, color + "00");
    g.fillStyle = r; g.fillRect(0, 0, 32, 32);
    return (cache[key] = c);
  }

  const heartX = (t) => Math.sin(t) ** 3;
  const heartY = (t) => -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16;

  function spark(o) {
    if (sparks.length > (small ? 1300 : 2600)) return;
    sparks.push({ vx: 0, vy: 0, life: 1.6, age: 0, size: 5, color: "#ffffff", drag: .96, grav: 45, line: true, ...o });
  }

  function burst(x, y, type = pick(["heart", "round", "ring", "willow"]), k = 1) {
    // With drag .96 a spark travels about speed / 2.4 pixels
    const R = Math.min(W, H) * .24 * k, v = R * 2.4, c1 = pick(COLORS), c2 = pick(COLORS);
    const n = Math.round((small ? 70 : 120) * (calm ? .4 : 1));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      if (type === "heart") {
        const s = i % 3 ? 1 : .62;
        spark({ x, y, vx: heartX(a) * v * s, vy: heartY(a) * v * s, color: i % 3 ? "#ff7dbd" : "#ffd0ea", life: rand(1.7, 2.2), grav: 22, size: 6 });
      } else if (type === "ring") {
        const inner = i % 2;
        spark({ x, y, vx: Math.cos(a) * v * (inner ? .5 : 1), vy: Math.sin(a) * v * (inner ? .5 : 1), color: inner ? c1 : c2, life: rand(1.3, 1.8) });
      } else {
        const b = rand(0, 6.283), s = Math.sqrt(Math.random()) * v, w = type === "willow";
        spark({ x, y, vx: Math.cos(b) * s, vy: Math.sin(b) * s, color: w ? "#ffd76e" : i % 2 ? c1 : c2, life: w ? rand(2, 3) : rand(1.2, 2), grav: w ? 80 : 45 });
      }
    }
    if (window.Sound) Sound.pop();
  }

  function rocket(x = rand(.14, .86) * W, y = rand(.12, .45) * H, type) {
    rockets.push({ x0: x + rand(-40, 40), x, y, t: 0, dur: rand(.75, 1.05), type, color: pick(COLORS) });
  }

  function dust(x, y, n = 1, spread = 20) {
    for (let i = 0; i < n; i++) spark({ x: x + rand(-spread, spread), y: y + rand(-spread, spread), vx: rand(-40, 40), vy: rand(-50, 30), color: pick(COLORS), life: rand(.8, 1.9), size: rand(3, 8), line: false, grav: 25 });
  }

  // Turn text into glowing points
  function write(lines) {
    const c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true });
    c.width = W; c.height = H;
    const font = (s) => `700 ${s}px "Dancing Script", cursive`;
    g.font = font(100);
    const widest = Math.max(...lines.map((l) => g.measureText(l).width));
    const size = Math.min(((W * .86) / widest) * 100, (H * .46) / lines.length, 260);
    g.font = font(size); g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff";
    const top = H * .42 - ((lines.length - 1) * size * 1.12) / 2;
    lines.forEach((l, i) => g.fillText(l, W / 2, top + i * size * 1.12));
    const px = g.getImageData(0, 0, c.width, c.height).data, max = small ? 1100 : 2000;
    let pts, step = small ? 3 : 4;
    do {
      pts = [];
      for (let y = 0; y < c.height; y += step) for (let x = 0; x < c.width; x += step) if (px[(y * c.width + x) * 4 + 3] > 130) pts.push([x, y]);
      step++;
    } while (pts.length > max);
    const dot = (step - 1) * 1.5, wide = (widest * size) / 100, left = (W - wide) / 2;
    pts.sort(() => Math.random() - .5);
    words = pts.map(([tx, ty], i) => {
      const old = words[i], a = rand(0, 6.283), r = rand(.2, .8) * Math.max(W, H);
      return {
        x: old ? old.x : W / 2 + Math.cos(a) * r, y: old ? old.y : H * .42 + Math.sin(a) * r, vx: 0, vy: 0, tx, ty,
        color: ["#ff8cc6", "#ffc1a0", "#ffe08a", "#e9b8ff", "#a9d8ff"][Math.max(0, Math.min(4, ((tx - left) / wide * 5) | 0))], size: dot, p: rand(0, 6.3), wait: rand(0, .35),
      };
    });
  }
  function scatter() {
    words.forEach((w, i) => { if (i % 2 === 0) spark({ x: w.x, y: w.y, vx: rand(-260, 260), vy: rand(-300, 160), color: w.color, life: rand(.9, 1.8), size: w.size }); });
    words = [];
  }

  function trail(band) { const t = { pts: [], band, done: false, a: 1 }; trails.push(t); return t; }

  function step(dt) {
    clock += dt;
    for (const t of [...tasks]) if (clock >= t.at) { tasks.delete(t); t.fn(); }
    for (const f of [...tickers]) f(dt);
    if (auto && clock > nextAuto) { rocket(); nextAuto = clock + rand(.6, 1.4) / auto * (calm ? 3 : 1); }
    if (!shoot && clock > nextShoot && !calm) shoot = { x: rand(.2, 1) * W, y: rand(0, .3) * H, t: 0 };
    if (shoot && (shoot.t += dt) > .9) { shoot = null; nextShoot = clock + rand(3, 8); }

    rockets = rockets.filter((r) => {
      r.t += dt / r.dur;
      const e = 1 - (1 - r.t) ** 2;
      if (r.t >= 1) { burst(r.x, r.y, r.type); return false; }
      r.cx = r.x0 + (r.x - r.x0) * e; r.cy = H + 10 + (r.y - H - 10) * e;
      spark({ x: r.cx, y: r.cy, vx: rand(-12, 12), vy: rand(20, 60), color: "#ffd76e", life: .5, size: 4, line: false });
      return true;
    });
    sparks = sparks.filter((p) => {
      if ((p.age += dt) >= p.life) return false;
      const d = p.drag ** (dt * 60);
      p.vx *= d; p.vy = p.vy * d + p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      return true;
    });
    for (const w of words) {
      if ((w.wait -= dt) > 0) continue;
      const e = 1 - Math.exp(-dt * 4.2);
      w.x += (w.tx - w.x) * e; w.y += (w.ty - w.y) * e;
    }
    trails = trails.filter((t) => { if (t.done) t.a -= dt * .55; return t.a > 0; });
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#fff";
    for (const s of stars) {
      ctx.globalAlpha = calm ? .7 : .35 + .6 * Math.abs(Math.sin(clock * s.s * .6 + s.p));
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.3); ctx.fill();
    }
    if (shoot) {
      const x = shoot.x - shoot.t * W * .7, y = shoot.y + shoot.t * H * .3, g = ctx.createLinearGradient(x, y, x + 110, y - 48);
      g.addColorStop(0, "#fff"); g.addColorStop(1, "#ffffff00");
      ctx.globalAlpha = Math.sin((shoot.t / .9) * Math.PI); ctx.strokeStyle = g; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 110, y - 48); ctx.stroke();
    }
    ctx.lineJoin = "round";
    for (const t of trails) {
      const p = t.pts; if (p.length < 3) continue;
      const a = p[0], z = p[p.length - 1];
      ctx.globalAlpha = Math.max(0, t.a); ctx.lineWidth = t.band + .7;
      RAINBOW.forEach((c, i) => {
        const g = ctx.createLinearGradient(a.x, 0, z.x === a.x ? z.x + 1 : z.x, 0);
        g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(.6, `rgba(${c},.55)`); g.addColorStop(1, `rgba(${c},.9)`);
        ctx.strokeStyle = g; ctx.beginPath();
        p.forEach((q, j) => ctx[j ? "lineTo" : "moveTo"](q.x, q.y + (i - 2.5) * t.band));
        ctx.stroke();
      });
    }
    ctx.globalCompositeOperation = "lighter";
    for (const p of sparks) {
      const k = 1 - p.age / p.life, s = p.size * (.5 + k) * 1.6;
      ctx.globalAlpha = Math.min(1, k * 1.6);
      if (p.line) { ctx.strokeStyle = p.color; ctx.lineWidth = 1.4 * k + .3; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * .07, p.y - p.vy * .07); ctx.stroke(); }
      ctx.drawImage(glow(p.color), p.x - s, p.y - s, s * 2, s * 2);
    }
    ctx.globalCompositeOperation = "source-over";
    for (const w of words) {
      const s = w.size * (calm ? 1 : 1 + .25 * Math.sin(clock * 4 + w.p));
      ctx.globalAlpha = .95;
      ctx.drawImage(glow(w.color, w.color), w.x - s, w.y - s, s * 2, s * 2);
    }
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
  }

  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    step(dt); draw(); requestAnimationFrame(frame);
  }
  addEventListener("resize", resize); resize(); requestAnimationFrame(frame);

  return {
    calm, burst, rocket, dust, write, scatter, trail, heartX, heartY, tickers,
    // Waits on the animation clock, so everything pauses together when the tab is hidden
    wait: (s) => new Promise((fn) => tasks.add({ at: clock + s, fn })),
    show: (rate) => { auto = rate; nextAuto = clock; },
    clear: () => { words = []; rockets = []; auto = 0; trails.forEach((t) => (t.done = true)); },
    get W() { return W; }, get H() { return H; },
  };
})();
