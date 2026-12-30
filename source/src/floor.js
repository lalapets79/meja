/* What the table stands on. Everybody picks what they like on their own phone. A floor is drawn here, on the phone itself: nothing more to download. */
const {PI, sin, cos, floor} = Math;
/* always the same chance, so that a floor looks the same every day */
const dice = (s) => () => { s |= 0; s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const mix = (a, b, k) => { const p = (c, i) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16); return `rgb(${[0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * k)).join()})`; };

/* parquet, laid in herringbone: l long, l / 4 wide. A square of 2 l repeats without a seam */
function wood(x, S, {base, light, dark, gap}) {
  const l = S / 2, w = l / 4; x.fillStyle = gap; x.fillRect(0, 0, S, S);
  const plank = (px, py, across, seed) => { if (px >= S || py >= S || px + (across ? l : w) <= 0 || py + (across ? w : l) <= 0) return; const r = dice(seed), tone = r(), c = tone < .5 ? mix(base, light, r() * .9) : mix(base, dark, r() * .55); x.save(); x.translate(px, py); if (!across) { x.translate(w, 0); x.rotate(PI / 2); } x.beginPath(); x.rect(1.2, 1.2, l - 2.4, w - 2.4); x.clip(); x.fillStyle = c; x.fillRect(0, 0, l, w);
    /* the grain */ for (let i = 0; i < 9; i++) { const y = r() * w, a = .05 + r() * .09, bend = (r() - .5) * w * .22; x.strokeStyle = r() < .72 ? dark : light; x.globalAlpha = a; x.lineWidth = .7 + r() * 2.6; x.beginPath(); x.moveTo(-4, y); x.bezierCurveTo(l * .3, y + bend, l * .62, y - bend, l + 4, y + bend * .5); x.stroke(); }
    if (r() < .5) { const kx = l * (.2 + r() * .6), ky = w * (.3 + r() * .4); for (let i = 0; i < 4; i++) { x.globalAlpha = .1; x.strokeStyle = dark; x.lineWidth = 1.4; x.beginPath(); x.ellipse(kx, ky, 9 + i * 9, 3 + i * 3.6, 0, 0, 7); x.stroke(); } }
    /* a little rounded at the long edges */ const g = x.createLinearGradient(0, 0, 0, w); g.addColorStop(0, "rgba(255,255,255,.28)"); g.addColorStop(.09, "rgba(255,255,255,0)"); g.addColorStop(.9, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(70,35,10,.13)"); x.globalAlpha = 1; x.fillStyle = g; x.fillRect(0, 0, l, w); x.restore(); };
  /* the two directions, moved along the lattice; what sticks out on one side comes in on the other with the same seed */
  for (let j = -2; j <= 2; j++) for (let i = -9; i <= 13; i++) { const ox = i * w + j * l, oy = i * w - j * l, id = (((i % 4) + 4) % 4) + ((((i - (((i % 4) + 4) % 4)) / 4 + j) % 2 + 2) % 2) * 4; plank(ox, oy, true, 100 + id * 7); plank(ox, oy + w, false, 900 + id * 7); }
}
/* terrazzo: chips of stone in cement */
function stone(x, S, {base, chips, n = 620, size = 1}) {
  const r = dice(5); x.fillStyle = base; x.fillRect(0, 0, S, S); for (let i = 0; i < n; i++) { const big = r() ** 3, a = (3.5 + big * 21) * size * S / 1024, px = r() * S, py = r() * S, k = 5 + floor(r() * 3), t = r() * 7, P = []; for (let q = 0; q < k; q++) { const an = t + q / k * PI * 2 + (r() - .5) * .7, d = a * (.62 + r() * .5); P.push([cos(an) * d, sin(an) * d * (.7 + r() * .3)]); } x.fillStyle = chips[floor(r() * chips.length)]; for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { if (px + dx < -40 || px + dx > S + 40 || py + dy < -40 || py + dy > S + 40) continue; x.beginPath(); P.forEach(([a1, b1], q) => q ? x.lineTo(px + dx + a1, py + dy + b1) : x.moveTo(px + dx + a1, py + dy + b1)); x.closePath(); x.fill(); } }
}
const lens = (x, px, py, len, w, turn, fill) => { x.save(); x.translate(px, py); x.rotate(turn); x.fillStyle = fill; x.beginPath(); x.moveTo(0, -len / 2); x.quadraticCurveTo(w, 0, 0, len / 2); x.quadraticCurveTo(-w, 0, 0, -len / 2); x.fill(); x.restore(); }, dot = (x, px, py, r, fill) => { x.fillStyle = fill; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); };
/* kawung, the old batik of overlapping rings */
function rings(x, S, {base, leaf, inner, seed}) { x.fillStyle = base; x.fillRect(0, 0, S, S); const h = S / 2; for (let i = 0; i <= 2; i++) for (let j = 0; j <= 2; j++) { const px = i * h, py = j * h; for (let k = 0; k < 4; k++) { const a = PI / 4 + k * PI / 2, d = h * .354; lens(x, px + cos(a) * d, py + sin(a) * d, h * .6, h * .2, a + PI / 2, leaf); lens(x, px + cos(a) * d, py + sin(a) * d, h * .4, h * .1, a + PI / 2, inner); } dot(x, px, py, h * .055, seed); dot(x, px + h / 2, py + h / 2, h * .03, seed); } }
/* star and cross: eight-pointed stars whose tips meet, and the crosses that are left between them */
function stars(x, S, {star, cross, line, inner}) { const h = S / 2, P = (px, py, R) => { x.beginPath(); for (let k = 0; k < 16; k++) { const a = k * PI / 8, d = R * (k % 2 ? .7654 : 1); x[k ? "lineTo" : "moveTo"](px + cos(a) * d, py + sin(a) * d); } x.closePath(); }; x.fillStyle = cross; x.fillRect(0, 0, S, S); x.lineJoin = "round"; for (let i = 0; i <= 2; i++) for (let j = 0; j <= 2; j++) { const px = i * h, py = j * h; P(px, py, h / 2); x.fillStyle = star; x.fill(); x.strokeStyle = line; x.lineWidth = S / 90; x.stroke(); P(px, py, h * .26); x.fillStyle = inner; x.fill(); P(px, py, h * .13); x.fillStyle = star; x.fill(); } }
/* waves, one row over the other like the scales of a fish */
function waves(x, S, {base, edge, rib}) { x.fillStyle = base; x.fillRect(0, 0, S, S); const r = S / 4, dy = r / 2; for (let j = -3; j <= 10; j++) for (let i = -1; i <= 3; i++) { const px = i * r * 2 + (((j % 2) + 2) % 2 ? r : 0), py = j * dy; x.beginPath(); x.arc(px, py, r, 0, 7); x.fillStyle = base; x.fill(); for (const [k, c, w] of [[.96, edge, .055], [.7, rib, .035], [.44, rib, .035]]) { x.beginPath(); x.arc(px, py, r * k, 0, 7); x.strokeStyle = c; x.lineWidth = r * w; x.stroke(); } } }

/* air: far away, and behind the page. pill: the little mark on the page you are on. dark: the shadow under the table. tile: how much of the floor one picture covers */
export const FLOORS = {
  wood: {name: "Wood", air: "#f7e8d2", pill: "#f3dcb8", dark: "#5c3414", size: 1024, tile: 7.2, turn: 45, draw: (x, S) => wood(x, S, {base: "#e4cfae", light: "#f3e6cd", dark: "#b48c60", gap: "#bd9a70"})},
  stone: {name: "Terrazzo", air: "#f6efe3", pill: "#ecdfca", dark: "#463e3a", size: 1024, tile: 6, turn: 45, draw: (x, S) => stone(x, S, {base: "#f1eeea", chips: ["#d9d2c8", "#cfc8be", "#e3b7a0", "#efc777", "#b9c4c9", "#8e979c", "#e7ded2", "#d98f7d"]})},
  plain: {name: "Plain", air: "#e9edf1", pill: "#dbe2e9", dark: "#3f4852", size: 8, tile: 6, turn: 0, draw: (x, S) => { x.fillStyle = "#dde3ec"; x.fillRect(0, 0, S, S); }},
  peach: {name: "Peach", air: "#ffe3d2", pill: "#ffd2ba", dark: "#8a3f24", size: 512, tile: 2.4, turn: 45, draw: (x, S) => rings(x, S, {base: "#ffd9c6", leaf: "#ffe8dd", inner: "#ffc9b0", seed: "#ffb08e"})},
  sky: {name: "Sky", air: "#d9eafc", pill: "#c6dffa", dark: "#1f3f70", size: 512, tile: 3, turn: 45, draw: (x, S) => stars(x, S, {star: "#d8e9fd", cross: "#bcd8fb", line: "#eef6ff", inner: "#a9ccf8"})},
  lilac: {name: "Lilac", air: "#ece5fc", pill: "#dcd0f8", dark: "#43366e", size: 512, tile: 3, turn: 0, draw: (x, S) => waves(x, S, {base: "#e2d9fb", edge: "#f3eeff", rib: "#d2c5f6"})},
};
export const FIRST = "wood";
/* the one that was picked on this phone */
export const picked = () => { try { const k = localStorage.getItem("meja-floor"); return Object.keys(FLOORS).includes(k) ? k : FIRST; } catch (e) { return FIRST; } };
export const picture = (f) => { const c = document.createElement("canvas"); c.width = c.height = f.size; f.draw(c.getContext("2d"), f.size); return c; };
/* a small round piece of it, to choose from */
export const swatch = (f, d) => { const c = document.createElement("canvas"), x = c.getContext("2d"), p = picture(f.size < 9 ? {size: 8, draw: (y) => { y.fillStyle = f.air; y.fillRect(0, 0, 8, 8); }} : f), k = Math.min(1, d / 1.35 / f.size * (f.size > 600 ? 1.5 : 1)); c.width = c.height = d; x.translate(d / 2, d / 2); x.rotate(f.turn * PI / 180); x.scale(k, k); x.fillStyle = x.createPattern(p, "repeat"); const q = d / k; x.fillRect(-q, -q, q * 2, q * 2); return c; };
