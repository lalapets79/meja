/* The sums. Nothing in here touches the screen or the database, so all of it can be checked by itself (try/sums.mjs).
   Resting burn: Mifflin and St Jeor 1990. A day on top of that: the usual activity factors, without sport, because sport is logged.
   Sport: MET x kg x hours, 2024 Adult Compendium. One kilo of body weight: about 7,700 kcal. */
export const KILO = 7700;
export const LEAST = {f: 1200, m: 1500};/* no goal goes below this */
export const LIFE = [[1.2, "Mostly sitting"], [1.375, "On my feet part of the day"], [1.55, "On my feet most of the day"]];
export const PACES = [.25, .5, .75, 1];
const DAY = 864e5, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pad = (n) => String(n).padStart(2, "0"), sum = (L, f) => L.reduce((a, x) => a + f(x), 0);

/* days are written as 2026-12-27, always the date on the wall where you are */
export const dayOf = (d = new Date()) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
export const dateOf = (day) => { const [y, m, d] = day.split("-").map(Number); return new Date(y, m - 1, d, 12); };
export const shift = (day, n) => { const d = dateOf(day); d.setDate(d.getDate() + n); return dayOf(d); };
export const apart = (a, b) => Math.round((dateOf(b) - dateOf(a)) / DAY);
/* how much of that day has gone by */
export const gone = (day, now = new Date()) => { const t = dayOf(now); return day < t ? 1 : day > t ? 0 : (now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60) / 1440; };

export const age = (born, now = new Date()) => now.getFullYear() - born;
export const resting = (b, kg, now) => 10 * kg + 6.25 * b.height - 5 * age(b.born, now) + (b.sex === "m" ? 5 : -161);
export const bmi = (kg, cm) => kg / (cm / 100) ** 2;
/* losing: at most a kilo a week, and at most a hundredth of your weight */
export const fastest = (kg) => Math.min(1, kg / 100);
export const paces = (kg) => PACES.filter((p) => p === .25 || p <= fastest(kg) + .03);
export const mayLose = (b, kg, now) => age(b.born, now) < 18 ? "young" : bmi(kg, b.height) < 18.5 ? "light" : "";

/* the daily goal. `asked` is what the chosen pace would need; when that is too little food, the goal stops at the least and the pace gets slower */
export function goal(b, kg, now) {
  const rest = resting(b, kg, now), burn = b.burn || rest * b.life, no = b.aim === "lose" ? mayLose(b, kg, now) : "";
  const way = b.aim === "gain" ? 1 : b.aim === "lose" && !no ? -1 : 0, p = way < 0 ? Math.min(b.pace || .5, Math.max(.25, fastest(kg) + .03)) : Math.min(b.pace || .25, .5), least = LEAST[b.sex] || 1200;
  const asked = burn + way * p * KILO / 7, exact = clamp(asked, least, 6000), target = Math.round(exact / 50) * 50, low = way < 0 && asked < least;
  return {rest, burn, target, exact, least, low, no, pace: way ? (low ? Math.min(0, (target - burn) * 7 / KILO) : way * p) : 0};
}

/* what you ate of an entry: the one who wrote it down has `part`, the other has the rest */
export const partOf = (e, who) => e.user_id === who ? +e.part : e.with_id === who ? 1 - e.part : 0;
export const kcalOf = (e, who) => e.kcal * e.qty * partOf(e, who);
export const eaten = (food, who) => sum(food, (e) => kcalOf(e, who));

/* sport. `gross` is what tables and watches say for that hour; `extra` is what it adds, because you would have burned something in that hour anyway */
export const gross = (m, kg) => m.kcal != null ? +m.kcal : m.met * kg * m.minutes / 60;
export const extra = (m, kg, living) => m.kcal != null ? +m.kcal : Math.max(0, (m.met * kg - living / 24) * m.minutes / 60);

/* weight. Every weigh-in is a dot; the line follows slowly, so one salty dinner doesn't move it much.
   A line that only follows is always late, so the direction of the last weeks is added back, and it runs through the middle of the dots */
const straight = (P) => { const n = P.length; if (n < 5 || P[n - 1].x - P[0].x < 10) return null; const mx = sum(P, (p) => p.x) / n, my = sum(P, (p) => p.y) / n; let a = 0, b = 0; for (const p of P) { a += (p.x - mx) * (p.y - my); b += (p.x - mx) ** 2; } const m = clamp(a / b, -.25, .25); return {m, at: (x) => my + (x - mx) * m}; };
export function trend(list, a = .12) {
  if (!list.length) return []; const P = list.map((w) => ({x: apart(list[0].day, w.day), y: +w.kg})), first = straight(P.filter((p) => p.x <= 21)), late = (L) => { const g = L.length > 1 ? Math.max(1, (L[L.length - 1].x - L[0].x) / (L.length - 1)) : 1, w = 1 - (1 - a) ** g; return g * (1 - w) / w; }, near = P.slice(0, 3).filter((p) => p.x <= 7);
  let m = first ? first.m : 0, e = first ? first.at(0) - late(P.filter((p) => p.x <= 21)) * m : sum(near, (p) => p.y) / near.length;
  return P.map((p, i) => { if (i) e += (p.y - e) * (1 - (1 - a) ** Math.max(1, p.x - P[i - 1].x)); const L = P.slice(0, i + 1).filter((q) => q.x >= p.x - 28); if (p.x > 21) { const f = straight(L); m = f ? f.m : m * .85; } return {day: list[i].day, kg: p.y, line: e + late(p.x > 21 ? L : P.filter((q) => q.x <= 21)) * m}; });
}
/* kg a week, a straight line through the last four weeks; null while there is too little to say */
export function pace(list, today, back = 28) {
  const L = list.filter((w) => { const n = apart(w.day, today); return n >= 0 && n <= back; }); if (L.length < 4 || apart(L[0].day, L[L.length - 1].day) < 10) return null;
  const X = L.map((w) => apart(L[0].day, w.day)), Y = L.map((w) => +w.kg), mx = sum(X, (x) => x) / X.length, my = sum(Y, (y) => y) / Y.length; let a = 0, b = 0; X.forEach((x, i) => { a += (x - mx) * (Y[i] - my); b += (x - mx) ** 2; }); return a / b * 7;
}
/* what you really burn: what you ate, minus what your weight did. Only days that look complete count, and the formula keeps a say until there is a lot to go on */
export function real(b, days /* {day, kcal} */, weights, today, kg) {
  const g = goal({...b, burn: null}, kg, dateOf(today)), L = days.filter((d) => { const n = apart(d.day, today); return n >= 1 && n <= 28 && d.kcal >= g.rest * .6; }), W = weights.filter((w) => { const n = apart(w.day, today); return n >= 0 && n <= 28; }), span = W.length ? apart(W[0].day, W[W.length - 1].day) : 0, p = pace(weights, today);
  const from = L.length ? apart(L.reduce((a, d) => d.day < a ? d.day : a, today), today) : 0, need = Math.max(14 - span, 10 - L.length, W.length < 5 ? 5 - W.length : 0, 14 - from, 0);
  if (need > 0 || p === null) return {need: Math.max(1, need), days: L.length, weighins: W.length};
  const food = sum(L, (d) => d.kcal) / L.length, measured = clamp(food - p / 7 * KILO, g.burn * .7, g.burn * 1.4), sure = clamp((Math.min(span, from) - 6) / 24, .3, .85) * clamp(L.length / Math.min(from, 28), .5, 1);
  return {need: 0, burn: Math.round((measured * sure + g.burn * (1 - sure)) / 10) * 10, measured, food, formula: g.burn, days: L.length, weighins: W.length};
}

/* what you usually have at this time of the day comes first */
export function usual(food, who, now = new Date()) {
  const h = now.getHours() + now.getMinutes() / 60, today = dayOf(now), S = {}; for (const e of food) { const k = e.food; if (!k || partOf(e, who) <= 0) continue; const n = apart(e.day, today); if (n < 0 || n > 60) continue; const d = new Date(e.at), a = Math.abs(d.getHours() + d.getMinutes() / 60 - h), near = Math.min(a, 24 - a), o = S[k] ||= {key: k, score: 0, last: "", n: 0}; o.score += Math.exp(-n / 21) * (near < 2 ? 1 : near < 3.5 ? .45 : .12); o.n++; if (e.at > o.last) { o.last = e.at; o.qty = +e.qty; } } return Object.values(S).sort((a, b) => b.score - a.score);
}
/* and until there is anything to go by, what people here have at that hour */
export const START = [[4, 11, "nasilemak roticanai kayatoast kopi tehtarik softeggs wantanmee pauayam oats karipap banana milo"], [11, 15, "chickenrice mixedrice currymee nasikandar friedricekampung laksajohor asamlaksa limauais yongtaufoo salad tehais watermelon"], [15, 18, "karipap kuihlapis pisanggoreng cendol tehtarik bubbletea kopiais popiah rojak donut apple keropoklekor"], [18, 22, "mixedrice ckt satay chickenrice friedricechinese claypotrice hokkienmee tomyam steamedfish kangkung whiterice limauais"], [22, 28, "maggigoreng roticanai satay meegoreng tehtarik ramly porridge milo kayatoast nuggets banana tehokosong"]];
export const starters = (now = new Date()) => { const h = now.getHours() < 4 ? now.getHours() + 24 : now.getHours(); return START.find(([a, b]) => h >= a && h < b)[2].split(" "); };
