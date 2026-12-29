/* Which Tabata it is today, how its minutes run, and how many days in a row. No screen and no database in here (try/plan.mjs checks it).
   20 seconds on, 10 seconds off, eight times: Tabata and colleagues, 1996. Hard interval training is usually advised two or three times a week with
   easier days between, so Monday, Wednesday and Friday are the hard ones, and Sunday is for stretching. */
import {DRILLS} from "./drills.js";
import {dayOf, dateOf, shift, apart} from "./sums.js";
export const WORK = 20, REST = 10, ROUNDS = 8, BREAK = 60, READY = 10;
export const LEVELS = [["easy", "Easy"], ["normal", "Normal"], ["hard", "Hard"]];
/* the same move in three strengths: without jumping, as usual, and hard */
const M = {squat: "halfsquat squat jumpsquat", lunge: "lungeshort lunge splitjump", side: "sidelunge", skate: "sidestep skater skater", bridge: "bridge bridge onebridge", calves: "calves",
  plank: "kneeplank plank plank", sideplank: "birddog sideplank sideplank", crunch: "crunch", bicycle: "elbowknee bicycle bicycle", legs: "toetap legraise legraise", flutter: "deadbug flutter flutter", twist: "heeltwist twist twist", climb: "slowclimber climber climber",
  jacks: "stepjacks jacks jacks", knees: "march highknees highknees", punch: "punch", feet: "elbowknee fastfeet fastfeet", kick: "halfsquat buttkick buttkick", burpee: "walkout burpee burpee",
  push: "kneepushup pushup pushup", taps: "birddog shouldertap shouldertap", plankjack: "kneeplank plankjack plankjack", superman: "superman"};
/* met: 2024 Adult Compendium, for easy, normal and hard; the rests are part of it */
export const THEMES = {
  legs: {name: "Legs", tag: "Legs", line: "Thighs and calves", hard: 1, met: [5, 6, 7.5], pool: "squat lunge side skate bridge calves"},
  core: {name: "Core", tag: "Core", line: "Belly and back, all on the floor", met: [3.8, 5, 6], pool: "plank crunch bicycle legs flutter twist sideplank"},
  heart: {name: "Heart", tag: "Heart", line: "Get your pulse up", hard: 1, met: [5, 7.5, 7.5], pool: "jacks knees skate punch feet kick climb burpee"},
  arms: {name: "Arms and core", tag: "Arms", line: "Shoulders, chest and belly", met: [3.8, 5, 6], pool: "push taps plankjack punch superman climb"},
  whole: {name: "Whole body", tag: "Body", line: "A bit of everything", hard: 1, met: [5, 7.5, 7.5], pool: "burpee squat push jacks climb lunge knees"},
  light: {name: "Easy day", tag: "Easy", line: "No jumping, keep moving", met: [3.8, 3.8, 3.8], pool: "=march =sidestep =punch =elbowknee =stepjacks =bridge =birddog =halfsquat =deadbug"},
  stretch: {name: "Stretch", tag: "Stretch", line: "Slow and soft", met: [2.3, 2.3, 2.3], pool: "=sidebend =quad =fold =hipstretch =catcow =child =cobra =seatfold =butterfly =lietwist"},
};
const WEEK = ["stretch", "legs", "core", "heart", "arms", "whole", "light"];/* from Sunday on */
export const themeOf = (day) => WEEK[dateOf(day).getDay()];
const seeded = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h |= 0; h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const shuffled = (L, r) => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
/* four moves out of the pool. Everything in it comes by before something comes back, and the same day gives the same four on every phone */
const ORDER = {stand: 0, front: 1, side: 1, sit: 2, back: 3};
export function four(theme, day, level = "normal") {
  const pool = THEMES[theme].pool.split(" "), week = Math.floor(apart("2024-01-01", day) / 7), block = Math.floor(week / 12), r = seeded(theme + block), out = []; let bag = [], last = [];
  for (let w = 0; w <= ((week % 12) + 12) % 12; w++) { out.length = 0; while (out.length < 4) { if (!bag.length) bag = shuffled(pool, r).sort((a, b) => last.includes(a) - last.includes(b)); const i = bag.findIndex((m) => !out.includes(m)); if (i < 0) { bag = []; continue; } out.push(bag.splice(i, 1)[0]); } last = [...out]; }
  const n = {easy: 0, normal: 1, hard: 2}[level] ?? 1, one = (m) => { if (m[0] === "=") return m.slice(1); const v = M[m].split(" "); return v[Math.min(n, v.length - 1)]; };
  return out.map(one).sort((a, b) => ORDER[DRILLS[a].on] - ORDER[DRILLS[b].on]);
}
/* today, or another theme that somebody likes better today */
export const plan = (day, {level = "normal", theme = themeOf(day), sets = 1, warm = true} = {}) => { const t = THEMES[theme]; return {day, theme, level, sets, warm: warm && theme !== "stretch", name: t.name, tag: t.tag, line: t.line, hard: !!t.hard, soft: theme === "stretch", moves: four(theme, day, level)}; };

/* the minutes, one piece after the other: {kind, from, len, drill, side, round, set} */
export const WARM = ["march", "armcircles", "halfsquat"], COOL = [["sidebend", 1], ["quad", 1], ["quad", -1], ["fold", 1]];
export function minutes(p) {
  const L = []; let t = 0; const add = (kind, len, more) => { L.push({kind, from: t, len, side: 1, ...more}); t += len; };
  if (p.cool) { add("ready", 5, {drill: COOL[0][0]}); COOL.forEach(([d, side], i) => add("cool", 20, {drill: d, side, round: i + 1})); L.total = t; return L; }
  if (p.warm) { add("ready", 6, {drill: WARM[0], warm: 1}); WARM.forEach((d, i) => add("warm", WORK, {drill: d, round: i + 1})); }
  add("ready", READY, {drill: p.moves[0], round: 1, set: 1});
  for (let s = 1; s <= p.sets; s++) for (let i = 0; i < ROUNDS; i++) { const at = (k) => ({drill: p.moves[k % 4], side: k % ROUNDS >= 4 ? -1 : 1, round: k % ROUNDS + 1}); add("work", WORK, {...at(i), set: s}); if (i < ROUNDS - 1) add("rest", REST, {...at(i + 1), set: s}); else if (s < p.sets) add("break", BREAK, {...at(0), set: s + 1}); }
  L.total = t; return L;
}
/* which piece it is after so many seconds */
export const at = (L, t) => { if (t >= L.total) return {i: L.length, seg: null, gone: 0, left: 0}; let i = L.length - 1; while (i > 0 && L[i].from > t) i--; const seg = L[i], g = Math.max(0, t - seg.from); return {i, seg, gone: g, left: seg.len - g}; };
/* how much of it has been done: rounds of 20 seconds, and minutes for the notebook. `gaps` are the stretches that were skipped, they don't count */
export function done(p, L, t, gaps = []) {
  let rounds = 0, tab = 0, soft = 0; for (const s of L) { const till = Math.min(s.from + s.len, t), g = Math.max(0, till - s.from - gaps.reduce((a, [x, y]) => a + Math.max(0, Math.min(till, y) - Math.max(s.from, x)), 0)); if (s.kind === "work") { if (g >= s.len * .6) rounds++; tab += g; } else if (s.kind === "rest") tab += g; else if (s.kind === "warm" || s.kind === "cool") soft += g; else if (s.kind === "break") soft += g * .5; }
  const n = {easy: 0, normal: 1, hard: 2}[p.level] ?? 1, m1 = p.cool ? 2.3 : THEMES[p.theme].met[n], tm = tab / 60, sm = soft / 60, min = tm + sm, minutes = Math.max(1, Math.round(min + .17)), sets = Math.floor(rounds / ROUNDS);
  return {rounds, sets, whole: sets >= 1, minutes, met: Math.max(1, Math.round((tm * m1 + sm * (p.cool || p.soft ? 2.3 : 3.8)) / minutes * 10) / 10)};
}

/* ── day after day ── */
export const isTabata = (m) => (m.move || "").startsWith("tabata"), counts = (m) => isTabata(m) && m.minutes >= 4;
export const daysOf = (moves, who) => new Set(moves.filter((m) => m.user_id === who && counts(m)).map((m) => m.day));
/* days in a row. One day off in a week doesn't break it: rest belongs to it */
export function streak(days, today) { let d = days.has(today) ? today : shift(today, -1), n = 0, free = 0; for (let i = 0; i < 4000; i++) { if (days.has(d)) { n++; free = Math.max(0, free - 1); } else { if (free > 0 || !days.has(shift(d, -1)) || !n && d !== shift(today, -1)) break; free = 6; } d = shift(d, -1); } return n; }
/* the last seven days, today at the end */
export const weekOf = (day) => Array.from({length: 7}, (_, i) => shift(day, i - 6));
export {dayOf};
