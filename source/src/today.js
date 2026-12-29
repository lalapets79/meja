/* What a day asks of you, in plain things: three meals and a little moving. No screen and no database in here (try/today.mjs checks it).

   Food is counted in bowls of rice instead of calories. One bowl is two scoops of white rice, 200 kcal in Bank Kalori Makanan 2022.
   Each of the four things opens one petal. Somebody who stays within the day's bowls gets a golden heart in the flower. */
import {dayOf, dateOf, shift, apart, partOf, kcalOf, eaten} from "./sums.js";
import {FOOD_BY} from "./foods.js";
import {streak} from "./plan.js";
export const BOWL = 200, half = (kcal) => Math.round(kcal / (BOWL / 2)) / 2;

/* ── meals ── from and to: when it is usually eaten; at: the hour that is written down when somebody adds it later */
export const MEALS = {b: {from: 4, to: 10.5, at: 8.5}, l: {from: 10.5, to: 15.5, at: 12.75}, d: {from: 17, to: 24, at: 19.5}, s: {from: 0, to: 24, at: 16}}, MAIN = ["b", "l", "d"], TASKS = ["b", "l", "d", "m"];
const CODE = "blds";/* which meal it was is kept in the last digits of the time: 0.101 to 0.104 seconds */
const hour = (d) => d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
export const mealNow = (now = new Date()) => { const h = hour(now); return MAIN.find((m) => h >= MEALS[m].from && h < MEALS[m].to) || "s"; };
/* the time to write down for a meal of that day */
export const stamp = (day, meal, now = new Date()) => { const m = MEALS[meal], h = hour(now), d = dateOf(day); if (day === dayOf(now) && h >= m.from && h < m.to) d.setHours(now.getHours(), now.getMinutes(), now.getSeconds()); else d.setHours(Math.floor(m.at), Math.round(m.at % 1 * 60), 0); d.setMilliseconds(101 + CODE.indexOf(meal)); return d.toISOString(); };
/* the same dish at another meal */
export const restamp = (at, meal) => { const d = new Date(at), m = MEALS[meal], h = hour(d); if (h < m.from || h >= m.to || meal === "s" && mealOf({at}) !== "s") d.setHours(Math.floor(m.at), Math.round(m.at % 1 * 60), 0); d.setMilliseconds(101 + CODE.indexOf(meal)); return d.toISOString(); };
const LIGHT = new Set(["drinks", "sweet", "fruit", "extras"]);
/* which meal something belongs to. What was written down before meals had a name goes by the clock, and a drink on its own is no lunch */
export const mealOf = (e) => { const d = new Date(e.at), c = d.getMilliseconds() - 101; if (c >= 0 && c < 4) return CODE[c]; const h = hour(d), f = FOOD_BY[e.food], light = f && LIGHT.has(f.part); if (h >= 4 && h < 10.5) return "b"; if (light) return "s"; return h >= 10.5 && h < 15.5 ? "l" : h >= 17 ? "d" : "s"; };

/* when somebody only wants to say how much it was, in bowls */
export const QUICK = {b: [1, 2, 3], l: [1.5, 3, 4.5], d: [1.5, 3, 4.5], s: [.5, 1, 2]}, QUICKS = ["q-little", "q-normal", "q-much"], SKIP = "skip";
export const isQuick = (k) => QUICKS.includes(k), isSkip = (e) => e.food === SKIP;

/* ── one day of one person ── */
export function dayState(food, moves, who, day, room = null) {
  const o = {b: [], l: [], d: [], s: [], minutes: 0, done: {b: false, l: false, d: false, m: false}, n: 0, kcal: 0, gold: false};
  for (const e of food) if (e.day === day && partOf(e, who) > 0) o[mealOf(e)].push(e); for (const m of MAIN.concat("s")) o[m].sort((a, b) => a.at === b.at ? (a.id < b.id ? -1 : 1) : a.at < b.at ? -1 : 1);
  o.kcal = eaten(o.b.concat(o.l, o.d, o.s), who); let skipped = 0;/* one meal a day may be left out, not more */
  for (const m of MAIN) { const real = o[m].some((e) => !isSkip(e)); o.done[m] = real || o[m].length > 0 && !skipped++; }
  for (const x of moves) if (x.day === day && x.user_id === who) o.minutes += x.minutes || (x.kcal ? 20 : 0); o.done.m = o.minutes >= 4;
  o.n = TASKS.filter((t) => o.done[t]).length; o.gold = !!room && MAIN.every((m) => o.done[m]) && o.kcal <= room * 1.05 && o.kcal >= room * .6;/* far too little is no prize either */
  return o;
}
/* the days that keep a row going: three petals or more. One day off a week is allowed */
export const rowOf = (food, moves, who, today, back = 60) => { const D = new Map(), get = (d) => { if (!D.has(d)) D.set(d, [[], []]); return D.get(d); }; for (const e of food) if (partOf(e, who) > 0) get(e.day)[0].push(e); for (const m of moves) if (m.user_id === who) get(m.day)[1].push(m); const good = new Set(); for (const [d, [f, m]] of D) if (d <= today && dayState(f, m, who, d).n >= 3) good.add(d); return streak(good, today); };

/* ── what comes now ── */
export function nextOf(s, now = new Date(), {weigh = false, past = false} = {}) {
  const open = MAIN.filter((m) => !s.done[m]); if (past) return open.length ? {k: "meal", meal: open[0], late: true} : {k: "done"};
  const h = hour(now), cur = mealNow(now), meal = (m) => ({k: "meal", meal: m, late: h >= MEALS[m].to});
  if (h < 4) return s.n === 4 ? {k: "done"} : {k: "rest", until: "b"};
  if (weigh && h < 11 && !s.done.b) return {k: "weigh"};
  if (cur !== "s" && !s.done[cur]) return meal(cur);
  const gone = open.filter((m) => h >= MEALS[m].to); if (gone.includes("l")) return meal("l");
  if (!s.done.m && h >= 7) return {k: "move"};
  if (weigh) return {k: "weigh"};
  if (gone.length) return meal(gone[0]);
  return open.length ? {k: "rest", until: open[0]} : {k: "done"};
}
/* how much of what is left suits this meal, in kcal */
const SHARE = {b: .22, l: .34, d: .34, s: .1};
export function suits(meal, s, room) { if (!room) return null; const left = room - s.kcal, todo = MAIN.filter((m) => !s.done[m] && MAIN.indexOf(m) >= MAIN.indexOf(meal)); if (meal === "s") { const need = MAIN.filter((m) => !s.done[m]).reduce((a, m) => a + SHARE[m], 0); return Math.max(0, Math.min(room * .15, left - need * room * .8)); } if (!todo.includes(meal)) todo.push(meal); const w = todo.reduce((a, m) => a + SHARE[m], 0); return Math.max(0, Math.min(room * .45, left * SHARE[meal] / w)); }

/* one line that says how it stands: [the sentence, what goes in it] */
export function coach(s, room, now = new Date(), {past = false} = {}) {
  if (!room) return ["Tell Meja a little about you, and it works out your day."]; const left = room - s.kcal, b = half(left), h = hour(now), open = MAIN.filter((m) => !s.done[m] && (past || h < MEALS[m].to || m === "d")), any = s.kcal > 0;
  if (past) return s.n === 4 ? [s.gold ? "A golden day." : "All four done that day."] : !any && !s.n ? ["Nothing written down that day."] : ["Something missing? You can still add it."];
  if (left < -room * .05) return h >= 17 || !open.length ? ["A little over today. That happens. Tomorrow starts fresh."] : ["Already over. Keep the rest of the day light."];
  if (!any && h < 4) return ["Good night. The new day starts with breakfast."]; if (!any && h < 10.5) return ["Good morning. Start with breakfast."]; if (!any) return ["Nothing written down yet. One tap is enough."];
  if (!open.length) { if (h >= 20 && s.kcal < room * .6 && MAIN.every((m) => s.done[m])) return ["That was very little today. Have some more, you need it."]; return b >= 1 ? ["All meals done, and still room for a snack."] : ["All meals done, right on target."]; }
  const each = left / room / open.reduce((a, m) => a + SHARE[m], 0), names = open.length === 1 ? open[0] : "two", big = each >= 1.3, ok = each >= .8, light = each >= .45;
  return [{b: ["Room for a big breakfast.", "A normal breakfast fits.", "Keep breakfast light.", "Only something small fits now."], l: ["Room for a big lunch.", "A normal lunch fits.", "Keep lunch light.", "Only something small fits now."], d: ["Room for a big dinner.", "A normal dinner fits.", "Keep dinner light.", "Only soup or vegetables fit now."], two: ["Plenty left for the rest of the day.", "Normal meals fit for the rest of the day.", "Keep the next meals light.", "Only a little left for today."]}[names][big ? 0 : ok ? 1 : light ? 2 : 3]];
}

/* ── the way to your weight ── small steps, because a far number helps nobody. Two and a half percent at a time, rounded to half a kilo */
export function road(W, now, body, planned, measured, today) {
  if (!W.length || !now || !body) return null; const start = W[0].kg, step = Math.max(1, Math.round(start * .025 * 2) / 2), sg = body.aim === "lose" ? -1 : body.aim === "gain" ? 1 : 0, r1 = (v) => Math.round(v * 10) / 10; if (!sg) return {keep: true, start, now, off: r1(now - start)};
  const bmi = (kg) => kg / (body.height / 100) ** 2, moved = (now - start) * sg, k = moved < -.3 ? 0 : Math.floor((moved + .05) / step) + 1, next = r1(start + sg * step * k), from = r1(k ? start + sg * step * (k - 1) : now); if (sg < 0 && bmi(next) < 20) return {there: true, start, now, off: r1(now - start)};
  const p = measured !== null && measured !== undefined && measured * sg > .08 ? Math.abs(measured) : Math.abs(planned || 0), togo = Math.max(0, r1((next - now) * sg)), weeks = p > .04 ? togo / p : null;
  return {start, now, next, from, step, steps: Math.max(0, k - 1), togo, done: r1(Math.max(0, moved)), k: Math.max(0, Math.min(1, k ? (now - from) / (next - from) : 0)), day: weeks !== null && weeks < 60 ? shift(today, Math.max(3, Math.round(weeks * 7))) : null};
}
/* time to step on the scale: once a week */
export const weighDue = (W, today) => !W.length || apart(W[W.length - 1].day, today) >= 7;

/* ── meals you had before, whole ── the last weeks' lunches as they were, the most usual first */
export function again(food, who, meal, today, max = 3) {
  const D = new Map(); for (const e of food) { const n = apart(e.day, today); if (n < 0 || n > 45 || partOf(e, who) <= 0 || isSkip(e) || isQuick(e.food) || mealOf(e) !== meal) continue; const k = e.day; if (!D.has(k)) D.set(k, []); D.get(k).push(e); }
  const S = {}; for (const [d, L] of D) { if (d === today) continue; const keys = [...new Set(L.map((e) => e.food || e.name))].sort().join("+"), n = apart(d, today), o = S[keys] ||= {keys, score: 0, n: 0, last: ""}; o.score += Math.exp(-n / 18); o.n++; if (d > o.last) { o.last = d; o.list = L; } }
  return Object.values(S).filter((o) => o.list.length > 1 || o.n > 1).sort((a, b) => b.score * (b.list.length > 1 ? 1.4 : 1) - a.score * (a.list.length > 1 ? 1.4 : 1)).slice(0, max).map((o) => ({...o, kcal: o.list.reduce((a, e) => a + e.kcal * e.qty, 0)}));
}
/* the days of a month, in weeks from Monday */
export const monthOf = (day) => { const d = dateOf(day.slice(0, 8) + "01"), first = dayOf(d), pad = (d.getDay() + 6) % 7, n = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); return {first, last: shift(first, n - 1), pad, days: Array.from({length: n}, (_, i) => shift(first, i))}; };
