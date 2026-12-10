// Shared dot-morphing engine for the site's illustrations.
// A scene is a set of outlines (or explicit dots). Every outline is drawn with dots at one even
// spacing, with a dot on every corner and line end, so shapes read as crisp dotted drawings.
// Dots morph from scene to scene on a seamless loop. Navy dots by default; "accent" dots can turn
// vermilion (waste found, savings, action). Colours come from CSS variables on the canvas:
// --dmDot, --dmAcc, --dmMut (labels).

export type P = [number, number];
export type Shape = { pts: P[]; closed?: boolean; step?: number } | { dots: P[] };
export type Decor = {
  rings?: { x: number; y: number; r: number }[];
  labels?: { x: number; y: number; text: string; size?: number; align?: CanvasTextAlign }[];
};
export type Scene = {
  at: number; // loop time (s) when the morph into this scene starts
  dur?: number; // morph duration
  spread?: number; // random stagger across dots
  wave?: number; // stagger by x position instead (seconds across the width)
  accLag?: number; // extra delay for accent dots
  cloud?: boolean; // the breathing cloud of scattered dots
  nav?: Shape[];
  acc?: Shape[];
  warm?: 'acc' | 'all' | 'none'; // which dots are vermilion in this scene
  warmAt?: number; // seconds after `at` for the colour change (default: with the morph)
  decor?: Decor;
};
export type Counter = { vals: number[]; fmt: (v: number) => string };
export type Config = {
  T: number;
  view: [number, number, number]; // width, height, top offset in shape units
  step?: number;
  scenes: Scene[];
  steps?: number[]; // start time of each caption step
  counters?: Counter[]; // one value per caption step
  still: number; // frame shown when motion is reduced
};

// ---- geometry helpers ------------------------------------------------------------------
export const arc = (cx: number, cy: number, r: number, a0: number, a1: number, k = 32): P[] =>
  Array.from({ length: k + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / k; return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as P; });
export const circle = (cx: number, cy: number, r: number): Shape => ({ pts: arc(cx, cy, r, 0, Math.PI * 2).slice(0, -1), closed: true });
export const quad = (a: P, c: P, b: P, k = 20): P[] =>
  Array.from({ length: k + 1 }, (_, i) => { const t = i / k, u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]] as P; });
export const rect = (x: number, y: number, w: number, h: number): Shape => ({ pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], closed: true });
export const line = (...pts: P[]): Shape => ({ pts });
// A disc filled with dots on a grid (halftone).
export const disc = (cx: number, cy: number, r: number, s: number): Shape => {
  const dots: P[] = [];
  for (let y = -r; y <= r + .01; y += s) for (let x = -r; x <= r + .01; x += s) if (x * x + y * y <= r * r * 1.02) dots.push([cx + x, cy + y]);
  return { dots };
};
export const person = (cx: number, cy: number, s = 1): Shape[] => [
  circle(cx, cy - 36 * s, 17 * s),
  { pts: arc(cx, cy + 36 * s, 32 * s, Math.PI, Math.PI * 2) },
];

const runsOf = (pts0: P[], closed: boolean) => {
  const pts = closed ? [...pts0, pts0[0]] : pts0;
  const runs: P[][] = []; let cur: P[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    cur.push(pts[i]);
    const nx = pts[i + 1];
    if (nx) {
      const a1 = Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]);
      const a2 = Math.atan2(nx[1] - pts[i][1], nx[0] - pts[i][0]);
      let d = Math.abs(a2 - a1); if (d > Math.PI) d = 2 * Math.PI - d;
      if (d > .45) { runs.push(cur); cur = [pts[i]]; }
    }
  }
  runs.push(cur);
  return runs;
};
const place = (shapes: Shape[], step: number): P[] => {
  const out: P[] = [];
  for (const sh of shapes) {
    if ('dots' in sh) { out.push(...sh.dots); continue; }
    const st = sh.step ?? step, runs = runsOf(sh.pts, !!sh.closed);
    runs.forEach((run, ri) => {
      const acc = [0];
      for (let i = 1; i < run.length; i++) acc.push(acc[i - 1] + Math.hypot(run[i][0] - run[i - 1][0], run[i][1] - run[i - 1][1]));
      const len = acc[acc.length - 1], k = Math.max(1, Math.round(len / st));
      const last = !sh.closed && ri === runs.length - 1;
      for (let j = 0; j < k + (last ? 1 : 0); j++) {
        const d = (j / k) * len;
        let i = 1; while (i < acc.length - 1 && acc[i] < d) i++;
        const f = (d - acc[i - 1]) / (acc[i] - acc[i - 1] || 1);
        out.push([run[i - 1][0] + (run[i][0] - run[i - 1][0]) * f, run[i - 1][1] + (run[i][1] - run[i - 1][1]) * f]);
      }
    });
  }
  return out;
};

// ---- engine ----------------------------------------------------------------------------
const ease = (p: number) => (p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const mix = (a: number, b: number, p: number) => a + (b - a) * p;

export function mountDots(fig: HTMLElement, cfg: Config) {
  const cv = fig.querySelector<HTMLCanvasElement>('canvas');
  const ctx = cv?.getContext('2d');
  if (!cv || !ctx) return;
  const [VW, VH, VY] = cfg.view, STEP = cfg.step ?? 10, T = cfg.T, C: P = [VW / 2, VY + VH / 2];
  const fixed = parseFloat(new URLSearchParams(location.search).get('dmt') || '');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const still = !isNaN(fixed) || reduce;
  cv.style.aspectRatio = `${VW} / ${VH}`;

  const byAngle = (pts: P[]) => pts.sort((a, b) => Math.atan2(a[1] - C[1], a[0] - C[0]) - Math.atan2(b[1] - C[1], b[0] - C[0]));
  const scenes = [...cfg.scenes].sort((a, b) => a.at - b.at);
  const sets = scenes.map((s) => (s.cloud ? null : { nav: byAngle(place(s.nav || [], STEP)), acc: byAngle(place(s.acc || [], STEP)) }));
  const ACC = Math.max(0, ...sets.map((s) => (s ? s.acc.length : 0)));
  const NAV = Math.max(...sets.map((s) => (s ? s.nav.length : 0)));
  const N = ACC + NAV;
  const pad = (a: P[], n: number) => { if (!n) return []; const o = a.length ? [...a] : [C]; for (let i = 0; o.length < n; i++) o.push(o[i]); return o; };
  sets.forEach((s) => { if (s) { s.nav = pad(s.nav, NAV); s.acc = pad(s.acc, ACC); } });

  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const cloud = byAngle(Array.from({ length: N }, () => {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * (1 + .1 * Math.sin(3 * a + 1));
    return [C[0] + VW * .42 * r * Math.cos(a), C[1] + VH * .42 * r * Math.sin(a)] as P;
  }));
  const accIdx = new Set(Array.from({ length: ACC }, (_, i) => Math.floor(((i + .5) * N) / ACC)));
  type D = { pos: P[]; acc: boolean; ph: number[]; al: number; st: number };
  const dots: D[] = [];
  let ia = 0, ina = 0;
  cloud.forEach((c, i) => {
    const acc = accIdx.has(i), ja = ia, jn = ina;
    acc ? ia++ : ina++;
    dots.push({
      acc,
      pos: sets.map((s) => (s ? (acc ? s.acc[ja] : s.nav[jn]) : c)),
      ph: [rnd() * 6.283, rnd() * 6.283, 1 + Math.floor(rnd() * 2), 1 + Math.floor(rnd() * 2)],
      al: .4 + rnd() * .5,
      st: rnd(),
    });
  });
  const warmOf = (s: Scene, d: D) => { const w = s.warm ?? 'acc'; return w === 'all' ? 1 : w === 'acc' && d.acc ? 1 : 0; };

  // Colours from CSS variables, via a hidden probe that inherits the canvas's variables.
  const probe = document.createElement('span');
  probe.className = cv.className; probe.style.display = 'none'; cv.after(probe);
  const col: Record<string, number[]> = {};
  let font = 'sans-serif';
  const readColours = () => {
    for (const v of ['--dmDot', '--dmAcc', '--dmMut']) {
      probe.style.color = `var(${v})`;
      const m = getComputedStyle(probe).color.match(/[\d.]+/g) || ['0', '0', '0'];
      col[v] = [+m[0], +m[1], +m[2]];
    }
    font = getComputedStyle(fig).fontFamily || font;
  };
  const rgb = (k: string, a: number) => `rgba(${col[k][0]},${col[k][1]},${col[k][2]},${a})`;

  let size = 0, dpr = 1;
  const build = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    size = cv.clientWidth;
    cv.width = Math.round(size * dpr); cv.height = Math.round(size * (VH / VW) * dpr);
  };

  // Caption steps and counters follow the loop.
  const stepEls = [...fig.querySelectorAll<HTMLElement>('[data-dmsteps] li')];
  const countEls = [...fig.querySelectorAll<HTMLElement>('[data-dmcount]')];
  const stepAt = (t: number) => {
    const st = cfg.steps || [];
    let i = -1, best = Infinity;
    st.forEach((s, j) => { const e = (t - s + T) % T; if (e < best) { best = e; i = j; } });
    const next = st[(i + 1) % st.length], len = (next - st[i] + T) % T || T;
    return { i, e: best, p: best / len };
  };
  let shown = -1;
  const updateText = (t: number) => {
    if (!cfg.steps) return;
    const { i, e, p } = stepAt(t);
    if (i !== shown) { stepEls.forEach((el, j) => el.classList.toggle('on', j === i)); shown = i; }
    stepEls[i]?.style.setProperty('--p', still ? '1' : p.toFixed(3));
    const prev = (i - 1 + cfg.steps.length) % cfg.steps.length, q = still ? 1 : ease(clamp(e / 1.2));
    cfg.counters?.forEach((c, k) => { if (countEls[k]) countEls[k].textContent = c.fmt(mix(c.vals[prev], c.vals[i], q)); });
  };

  const drawDecor = (dc: Decor | undefined, a: number) => {
    if (!dc || a <= 0) return;
    for (const r of dc.rings || []) {
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, 6.283);
      ctx.fillStyle = rgb('--dmDot', .035 * a); ctx.fill();
      ctx.strokeStyle = rgb('--dmDot', .12 * a); ctx.lineWidth = 1; ctx.stroke();
    }
    for (const l of dc.labels || []) {
      ctx.font = `600 ${l.size ?? 15}px ${font}`; ctx.textAlign = l.align ?? 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = rgb('--dmMut', a); ctx.fillText(l.text, l.x, l.y);
    }
  };

  const draw = (t: number) => {
    updateText(t);
    const k = (size / VW) * dpr;
    ctx.setTransform(k, 0, 0, k, 0, -VY * k);
    ctx.clearRect(0, VY, VW, VH);
    let i = -1;
    scenes.forEach((s, j) => { if (s.at <= t) i = j; });
    const tt = i < 0 ? t + T : t;
    if (i < 0) i = scenes.length - 1;
    const pi = (i - 1 + scenes.length) % scenes.length;
    const s = scenes[i], pv = scenes[pi], el = tt - s.at, dur = s.dur ?? 1.1;
    drawDecor(pv.decor, 1 - clamp(el / .4));
    drawDecor(s.decor, clamp((el - dur * .6) / .5));
    for (const d of dots) {
      const from = d.pos[pi], to = d.pos[i];
      const delay = (s.wave != null ? (from[0] / VW) * s.wave : d.st * (s.spread ?? .3)) + (d.acc ? s.accLag ?? 0 : 0);
      const p = ease(clamp((el - delay) / dur));
      const cloudy = mix(pv.cloud ? 1 : 0, s.cloud ? 1 : 0, p);
      const q = s.warmAt != null ? clamp((el - s.warmAt) / .4) : p;
      const warm = mix(warmOf(pv, d), warmOf(s, d), q);
      // Breathing only in the cloud; periodic in the loop length, so the loop is seamless.
      const amp = 6 * cloudy, w = (2 * Math.PI) / T;
      const x = mix(from[0], to[0], p) + amp * Math.sin(w * d.ph[2] * t + d.ph[0]);
      const y = mix(from[1], to[1], p) + amp * Math.cos(w * d.ph[3] * t + d.ph[1]);
      const a = d.al + (.92 - d.al) * (1 - cloudy);
      const [nr, ng, nb] = col['--dmDot'], [ar, ag, ab] = col['--dmAcc'];
      ctx.fillStyle = `rgba(${mix(nr, ar, warm)},${mix(ng, ag, warm)},${mix(nb, ab, warm)},${a})`;
      ctx.beginPath(); ctx.arc(x, y, 2.7 - .6 * cloudy, 0, 6.283); ctx.fill();
    }
  };

  // Loop, pause button, visibility.
  let raf = 0, last = 0, clock = 0, visible = false, paused = false;
  const btn = fig.querySelector<HTMLButtonElement>('[data-dmpause]');
  const loop = (now: number) => {
    clock = (clock + Math.min(.1, (now - (last || now)) / 1000)) % T; last = now;
    draw(clock);
    raf = requestAnimationFrame(loop);
  };
  const start = () => { if (!raf && visible && !still && !paused && !document.hidden) { last = 0; raf = requestAnimationFrame(loop); } };
  const stop = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; } };
  const paint = () => draw(still ? (isNaN(fixed) ? cfg.still : fixed) : clock);
  if (btn) {
    if (still) btn.hidden = true;
    btn.addEventListener('click', () => {
      paused = !paused;
      btn.setAttribute('aria-pressed', String(paused));
      btn.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation');
      paused ? stop() : start();
    });
  }
  readColours(); build(); paint();
  new ResizeObserver(() => { build(); paint(); }).observe(cv);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }).observe(cv);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  const refresh = () => { readColours(); paint(); };
  new MutationObserver(refresh).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', refresh);
}
