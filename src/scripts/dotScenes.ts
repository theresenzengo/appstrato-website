// The site's dot illustrations, one config per scene. See dotEngine.ts for how they run.
import { arc, circle, disc, line, person, quad, rect, mountDots, type Config, type P, type Shape } from './dotEngine';

const R = Math.PI;
const int = (v: number) => String(Math.round(v));

// Home hero: scattered estate → contract, seats and laptop with waste found → shield and savings.
const seat = (cx: number): Shape[] => [circle(cx, 128, 17), { pts: arc(cx, 200, 30, R, 2 * R) }];
const hero: Config = {
  T: 9.5, view: [600, 540, 30], still: 7.6,
  steps: [8.5, 2.5, 5.5],
  counters: [
    { vals: [312, 96, 14], fmt: int },
    { vals: [72, 94, 99], fmt: (v) => `${Math.round(v)}%` },
    { vals: [0, 86, 198], fmt: (v) => `£${Math.round(v)}k` },
  ],
  scenes: [
    {
      at: 2.5, dur: 1.05, spread: .35, warmAt: 1.6,
      acc: [...seat(450), line([112, 195], [192, 195])],
      nav: [
        { pts: [[90, 70], [200, 70], [232, 102], [232, 250], [90, 250]], closed: true },
        line([200, 70], [200, 102], [232, 102]),
        line([112, 120], [212, 120]), line([112, 145], [212, 145]), line([112, 170], [172, 170]),
        ...seat(378), ...seat(522),
        rect(210, 350, 180, 110),
        { pts: [[180, 480], [420, 480], [440, 500], [160, 500]], closed: true },
        { pts: [[250, 165], [330, 165]], step: 20 }, { pts: [[160, 270], [230, 340]], step: 20 }, { pts: [[450, 250], [380, 340]], step: 20 },
      ],
    },
    {
      at: 5.5, dur: 1.15, spread: .3, accLag: .25,
      acc: [line([178, 360], [240, 324], [298, 288], [356, 232], [412, 172]), line([374, 172], [412, 172], [412, 210])],
      nav: [
        { pts: [[300, 62], [474, 112], [474, 290], ...quad([474, 290], [466, 448], [300, 532]).slice(1), ...quad([300, 532], [134, 448], [126, 290]).slice(1), [126, 112]], closed: true },
        rect(190, 380, 34, 50), rect(248, 345, 34, 85), rect(306, 305, 34, 125), rect(364, 262, 34, 168),
        line([180, 446], [420, 446]),
      ],
    },
    { at: 8.5, dur: .7, wave: .3, cloud: true, warm: 'none' },
  ],
};

// Home "Three parts, one practice": specialists, technology and AI agents gather into the
// Appstrato mark (the logo's five dots, as halftone discs in vermilion).
const LOGO: [number, number, number][] = [[10.97, 39.69, 10.97], [31.49, 10.97, 10.97], [31.49, 68.41, 10.97], [10.97, 17.34, 5.47], [10.97, 62.11, 5.47]];
const logoAt = (cx: number, cy: number, s: number) => LOGO.map(([x, y, r]) => disc(cx + (x - 21.23) * s, cy + (y - 39.69) * s, r * s, 10));
const hex = (cx: number, cy: number, r: number): Shape => ({ pts: Array.from({ length: 6 }, (_, i) => [cx + r * Math.cos(i * R / 3 - R / 2), cy + r * Math.sin(i * R / 3 - R / 2)] as P), closed: true });
const practice: Config = {
  T: 9.5, view: [1000, 330, 0], still: 6,
  scenes: [
    {
      at: 1.6, dur: 1.1, spread: .35,
      nav: [
        ...person(200, 150, 1.25),
        rect(445, 108, 110, 70), line([500, 178], [500, 196]), line([465, 198], [535, 198]),
        hex(800, 150, 52), circle(800, 150, 15),
      ],
      decor: {
        rings: [{ x: 200, y: 150, r: 100 }, { x: 500, y: 150, r: 100 }, { x: 800, y: 150, r: 100 }],
        labels: [{ x: 200, y: 285, text: 'Specialists' }, { x: 500, y: 285, text: 'Technology' }, { x: 800, y: 285, text: 'AI agents' }],
      },
    },
    { at: 4.6, dur: 1.3, spread: .35, warm: 'all', nav: logoAt(500, 150, 3.2), decor: { labels: [{ x: 500, y: 305, text: 'One practice' }] } },
    { at: 7.8, dur: .9, wave: .4, cloud: true, warm: 'none' },
  ],
};

// Fractional: nobody owns it → a few days a month → a fraction of a full-time cost.
const MONTHS = ['January', 'February', 'March'];
const LIT = [[2, 9, 16], [1, 15, 22], [8, 17, 24]];
const cal = { nav: [] as Shape[], acc: [] as Shape[] };
// Each month: a frame, a header rule and a 7 x 5 grid of days. Lit days are 2 x 2 vermilion
// clusters so they read clearly against the single navy dots.
MONTHS.forEach((_, m) => {
  const x0 = 76 + m * 170, y0 = 268, days: P[] = [], lit: P[] = [];
  for (let d = 0; d < 35; d++) {
    const x = x0 + (d % 7) * 18, y = y0 + Math.floor(d / 7) * 18;
    if (LIT[m].includes(d)) lit.push([x - 3.5, y - 3.5], [x + 3.5, y - 3.5], [x - 3.5, y + 3.5], [x + 3.5, y + 3.5]);
    else days.push([x, y]);
  }
  cal.nav.push({ dots: days }, rect(x0 - 14, y0 - 42, 136, 130), line([x0 - 14, y0 - 20], [x0 + 122, y0 - 20]));
  cal.acc.push({ dots: lit });
});
const fractional: Config = {
  T: 10, view: [600, 540, 30], still: 7.8,
  steps: [9, 2.4, 5.6],
  scenes: [
    { at: 2.4, dur: 1.1, spread: .35, warmAt: 1.4, nav: cal.nav, acc: cal.acc, decor: { labels: MONTHS.map((t, m) => ({ x: 130 + m * 170, y: 204, text: t, size: 14 })) } },
    {
      at: 5.6, dur: 1.15, spread: .3, accLag: .2,
      nav: [line([150, 430], [150, 150], [250, 150], [250, 430]), line([110, 430], [490, 430])],
      acc: [line([350, 420], [350, 360], [450, 360], [450, 420])],
      decor: { labels: [{ x: 200, y: 462, text: 'Full-time hire' }, { x: 400, y: 462, text: 'Fractional' }] },
    },
    { at: 9, dur: .8, wave: .3, cloud: true, warm: 'none' },
  ],
};

// AI agents: your systems → an agent checks and flags → a person approves each change.
// A database cylinder: elliptical top, two sides and the front half of the base.
const ell = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number): P[] =>
  arc(0, 0, 1, a0, a1).map(([x, y]) => [cx + rx * x, cy + ry * y] as P);
const cyl = (cx: number, cy: number): Shape[] => [
  { pts: ell(cx, cy - 26, 48, 14, 0, 2 * R).slice(0, -1), closed: true },
  line([cx - 48, cy - 26], [cx - 48, cy + 26]), line([cx + 48, cy - 26], [cx + 48, cy + 26]),
  { pts: ell(cx, cy + 26, 48, 14, 0, R) },
];
const agents: Config = {
  T: 10.5, view: [600, 540, 30], still: 8,
  steps: [9.3, 1.8, 5.6],
  scenes: [
    {
      at: 1.8, dur: 1.2, spread: .35, warmAt: 1.5,
      nav: [
        ...cyl(110, 150), ...cyl(110, 290), ...cyl(110, 430),
        { pts: [[168, 150], [272, 262]], step: 20 }, { pts: [[168, 290], [262, 290]], step: 20 }, { pts: [[168, 430], [272, 318]], step: 20 },
        hex(330, 290, 62), circle(330, 290, 18),
      ],
      acc: [
        { pts: [[400, 290], [470, 220]], step: 20 }, { pts: [[400, 290], [470, 290]], step: 20 }, { pts: [[400, 290], [470, 360]], step: 20 },
        rect(482, 206, 28, 28), rect(482, 276, 28, 28), rect(482, 346, 28, 28),
      ],
      decor: { labels: [{ x: 110, y: 212, text: 'Intune', size: 13 }, { x: 110, y: 352, text: 'Entra ID', size: 13 }, { x: 110, y: 492, text: 'ServiceNow', size: 13 }, { x: 330, y: 382, text: 'Agent', size: 13 }] },
    },
    {
      at: 5.6, dur: 1.2, spread: .3, accLag: .2,
      nav: [...person(200, 290, 1.9)],
      acc: [circle(420, 290, 78), line([384, 292], [410, 318], [458, 262])],
      decor: { labels: [{ x: 200, y: 400, text: 'Your team', size: 14 }, { x: 420, y: 400, text: 'Approved', size: 14 }] },
    },
    { at: 9.3, dur: .8, wave: .3, cloud: true, warm: 'none' },
  ],
};


// ---- shared bits for the page scenes -----------------------------------------------------
const shift = (sh: Shape, dx: number, dy: number, a = 0, cx = 0, cy = 0): Shape => {
  const f = ([x, y]: P): P => { const c = Math.cos(a), sn = Math.sin(a), u = x - cx, v = y - cy; return [cx + u * c - v * sn + dx, cy + u * sn + v * c + dy]; };
  return 'dots' in sh ? { dots: sh.dots.map(f) } : { ...sh, pts: sh.pts.map(f) };
};
const lit = (x: number, y: number): P[] => [[x - 3.5, y - 3.5], [x + 3.5, y - 3.5], [x - 3.5, y + 3.5], [x + 3.5, y + 3.5]];
const grid = (x0: number, y0: number, cols: number, rows: number, gx: number, gy: number, skip: number[] = []) => {
  const on: P[] = [], off: P[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) (skip.includes(r * cols + c) ? off : on).push([x0 + c * gx, y0 + r * gy]);
  return { on, off };
};

// Who we help: organisations → outsourcers → IT resellers.
const tower = grid(258, 150, 4, 8, 28, 30, [5, 14, 19, 26]);
const ring = (n: number, cx: number, cy: number, r: number) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos(i * 2 * R / n - R / 2), cy + r * Math.sin(i * 2 * R / n - R / 2)] as P);
const sats = ring(6, 300, 290, 170);
const shopX = [150, 300, 450];
const who: Config = {
  T: 12, view: [600, 540, 30], still: 3.5,
  steps: [11.2, 3.6, 7.4],
  scenes: [
    {
      at: 1.2, dur: 1.2, spread: .35, warmAt: 1.4,
      nav: [rect(230, 110, 140, 340), { dots: tower.on }, line([285, 450], [285, 400], [315, 400], [315, 450]), line([150, 450], [450, 450])],
      acc: [{ dots: tower.off.flatMap(([x, y]) => lit(x, y)) }],
      decor: { labels: [{ x: 300, y: 485, text: 'Organisations', size: 15 }] },
    },
    {
      at: 4.6, dur: 1.2, spread: .35,
      nav: [...sats.map(([x, y]) => circle(x, y, 26)), ...sats.map(([x, y]) => ({ pts: [[300 + (x - 300) * .3, 290 + (y - 290) * .3], [300 + (x - 300) * .82, 290 + (y - 290) * .82]] as P[], step: 18 }))],
      acc: [circle(300, 290, 44), circle(300, 290, 16)],
      decor: { labels: [{ x: 300, y: 505, text: 'Outsourcers', size: 15 }] },
    },
    {
      at: 8, dur: 1.2, spread: .35,
      nav: [...shopX.flatMap((x) => [rect(x - 42, 330, 84, 120), { dots: grid(x - 18, 360, 3, 3, 18, 22).on }]), ...shopX.map((x) => ({ pts: [[300 + (x - 300) * .15, 205], [x, 318]] as P[], step: 18 })), line([90, 450], [510, 450])],
      acc: [circle(300, 160, 42), line([282, 162], [296, 176], [320, 148])],
      decor: { labels: [{ x: 300, y: 485, text: 'IT resellers and their customers', size: 15 }] },
    },
    { at: 11.2, dur: .7, wave: .3, cloud: true, warm: 'none' },
  ],
};

// Use cases: hidden issues → where the chain breaks → fixed.
const stadium = (cx: number, cy: number, w: number, h: number): Shape => ({
  pts: [...arc(cx + w / 2 - h / 2, cy, h / 2, -R / 2, R / 2, 16), ...arc(cx - w / 2 + h / 2, cy, h / 2, R / 2, 3 * R / 2, 16).slice(0, -1)], closed: true,
});
const half = (cx: number, cy: number, w: number, h: number, side: 1 | -1): Shape => ({
  pts: side < 0
    ? [[cx - 6, cy - h / 2], ...arc(cx - w / 2 + h / 2, cy, h / 2, -R / 2, -3 * R / 2, 16), [cx - 6, cy + h / 2]]
    : [[cx + 6, cy - h / 2], ...arc(cx + w / 2 - h / 2, cy, h / 2, -R / 2, R / 2, 16), [cx + 6, cy + h / 2]],
});
const LX = [96, 210, 324, 438, 552].map((x) => x - 24);
const chainY = 300, LW = 140, LH = 60;
const cases: Config = {
  T: 9.5, view: [600, 340, 130], still: 7,
  steps: [8.6, 1.4, 5],
  scenes: [
    {
      at: 1.4, dur: 1.2, spread: .35, warmAt: 1.3,
      nav: LX.filter((_, i) => i !== 2).map((x, i) => shift(stadium(x, chainY, LW, LH), i < 2 ? -22 : 34, 0)),
      acc: [shift(half(LX[2], chainY, LW, LH, -1), -14, 22, -.3, LX[2], chainY), shift(half(LX[2], chainY, LW, LH, 1), 22, -18, .35, LX[2], chainY)],
      decor: { labels: [{ x: LX[2], y: 395, text: 'A costly gap', size: 14 }] },
    },
    {
      at: 5, dur: 1.2, spread: .3,
      nav: LX.filter((_, i) => i !== 2).map((x) => stadium(x, chainY, LW, LH)),
      acc: [half(LX[2], chainY, LW, LH, -1), half(LX[2], chainY, LW, LH, 1)],
      decor: { labels: [{ x: LX[2], y: 395, text: 'Fixed', size: 14 }] },
    },
    { at: 8.6, dur: .7, wave: .3, cloud: true, warm: 'none' },
  ],
};

// Technology (365SAMPulse): a cloud settles into a health matrix; waste (vermilion) leaves the
// rows and stacks up as savings, and the rows fill in clean.
const ROWS = ['Licences', 'Copilot', 'AI tokens', 'Azure', 'Renewals'];
const WASTE = [[2, 9, 13], [5, 6, 11], [1, 8], [4, 12, 14], [3, 10]];
const mx = { nav: [] as P[], acc: [] as P[], all: [] as P[] };
ROWS.forEach((_, r) => { for (let c = 0; c < 16; c++) { const p: P = [250 + c * 28, 60 + r * 46]; (WASTE[r].includes(c) ? mx.acc : mx.nav).push(p); mx.all.push(p); } });
const saved: P[] = [];
[3, 5, 6].forEach((h, b) => { for (let k = 0; k < h; k++) saved.push([820 + b * 32, 244 - k * 26]); });
const rowLabels = ROWS.map((t, r) => ({ x: 222, y: 60 + r * 46, text: t, size: 14, align: 'right' as CanvasTextAlign }));
const pulse: Config = {
  T: 10, view: [1000, 300, 0], still: 7.5,
  scenes: [
    { at: 1.4, dur: 1.2, spread: .4, warmAt: 1.4, nav: [{ dots: mx.nav }], acc: [{ dots: mx.acc }], decor: { labels: rowLabels } },
    {
      at: 5, dur: 1.3, spread: .3, accLag: .1,
      nav: [{ dots: mx.all }], acc: [{ dots: saved }],
      decor: { labels: [...rowLabels, { x: 852, y: 282, text: 'Saved', size: 14 }] },
    },
    { at: 8.8, dur: .8, wave: .4, cloud: true, warm: 'none' },
  ],
};

// About: Steven's career as a timeline, ending with Appstrato.
const CAREER = [['1996', 'FAST'], ['2009', 'Infraware'], ['2019', 'SoftwareONE'], ['2021', 'KPMG'], ['2022', 'SSE plc'], ['2023', 'Appstrato']];
const cx6 = CAREER.map((_, i) => 50 + i * 100);
const career: Config = {
  T: 9, view: [600, 230, 0], still: 5,
  scenes: [
    {
      at: 1.2, dur: 1.5, wave: .9,
      nav: [line([20, 115], [580, 115]), ...cx6.slice(0, 5).map((x) => circle(x, 115, 9))],
      acc: [disc(cx6[5], 115, 14, 7)],
      decor: { labels: CAREER.flatMap(([y, n], i) => [{ x: cx6[i], y: 72, text: y, size: 15 }, { x: cx6[i], y: 160, text: n, size: 14 }]) },
    },
    { at: 7.6, dur: .8, wave: .3, cloud: true, warm: 'none' },
  ],
};

const configs: Record<string, Config> = { hero, practice, fractional, agents, who, cases, pulse, career };
export const mountAll = () => {
  document.querySelectorAll<HTMLElement>('[data-dscene]').forEach((fig) => {
    const cfg = configs[fig.dataset.dscene || ''];
    if (cfg) mountDots(fig, cfg);
  });
};
