/* Doing it together on two phones. Nothing is stored for this: the two phones only send each other short messages while it lasts.
   One of them leads. It sends where the clock stands ("it ran 12.4 seconds at moment t"), and the other one works out by a few quick questions how far
   the two phones' own clocks are apart. So both count to the same moment, however slow the connection is. */
import {THEMES, LEVELS} from "./plan.js";
const num = (v) => typeof v === "number" && Number.isFinite(v);
/* what comes in is checked like anything from outside */
export const okPlan = (p) => p && THEMES[p.theme] && LEVELS.some(([k]) => k === p.level) && /^\d{4}-\d\d-\d\d$/.test(p.day) && [1, 2, 3, 4].includes(p.sets) && typeof p.warm === "boolean" ? {theme: p.theme, level: p.level, day: p.day, sets: p.sets, warm: p.warm, cool: !!p.cool} : null;
export const okState = (s) => s && num(s.seq) && num(s.at) && num(s.e) && s.e >= 0 && s.e < 7200 && typeof s.run === "boolean" ? {seq: s.seq, at: s.at, e: s.e, run: s.run} : null;
/* seconds gone, for a state and a moment (in milliseconds) */
export const elapsed = (s, now) => s.run ? s.e + Math.max(0, now - s.at) / 1000 : s.e;

export function pair(wire, who, on, {now = () => performance.now(), rid = () => Math.random().toString(36).slice(2, 10), every = 2500} = {}) {
  let id = null, lead = false, plan = null, state = null, off = 0, best = 1e9, here = 0, joined = false, theirs = null, timer = null, beat = null, seen = null, asked = 0, dismissed = new Set(), syncT = []; const send = (k, m = {}) => wire.send({k, id, from: who(), ...m});
  const clean = () => { clearInterval(timer); clearInterval(beat); syncT.forEach(clearTimeout); timer = beat = null; syncT = []; id = null; lead = false; plan = state = null; off = 0; best = 1e9; joined = false; theirs = null; asked = 0; };
  const alive = () => { here = now(); if (!beat) beat = setInterval(() => { if (!id) return; send("here", {lvl: plan && plan.level}); if (joined && now() - here > 9000) { joined = false; on("lost"); } }, 3000); };
  const ask = () => { best = 1e9; for (let i = 0; i < 6; i++) syncT.push(setTimeout(() => id && !lead && send("ping", {t0: now()}), i * 140)); };
  /* the leader's clock as this phone reads it, and back */
  const toLead = (t) => t + off, toMine = (t) => t - off;
  const hear = (m) => {
    if (!m || typeof m !== "object" || m.from === who() || typeof m.id !== "string" || m.id.length > 20) return; const k = m.k;
    if (k === "hi") { const p = okPlan(m.plan); if (!p || dismissed.has(m.id)) return; if (id === m.id) { alive(); return; } if (id) { /* both asked: whoever is already running leads, or else the smaller number */ if (lead && !joined && !state && (m.on || m.id < id)) clean(); else return; } seen = {id: m.id, plan: p, at: now()}; on("invited", {plan: p}); return; }
    if (k === "bye" && seen && seen.id === m.id && id !== m.id) { seen = null; on("uninvited"); return; }
    if (m.id !== id) return; if (k !== "ping" && k !== "pong") alive(); else here = now();
    if (k === "join" && lead) { const lvl = LEVELS.some(([v]) => v === m.lvl) ? m.lvl : "normal", fresh = !joined; joined = true; theirs = lvl; send("in", {lvl: plan.level}); if (state) send("st", {s: state}); if (fresh) on("joined", {level: lvl}); }
    else if (k === "in" && !lead) { const fresh = !joined; joined = true; theirs = LEVELS.some(([v]) => v === m.lvl) ? m.lvl : "normal"; if (fresh) on("joined", {level: theirs}); }
    else if (k === "ping" && lead && num(m.t0)) send("pong", {t0: m.t0, t1: now()});
    else if (k === "pong" && !lead && num(m.t0) && num(m.t1)) { const t2 = now(), rtt = t2 - m.t0; if (rtt >= 0 && rtt < best) { best = rtt; off = m.t1 - (m.t0 + t2) / 2; if (state) on("state", mine()); } }
    else if (k === "st" && !lead) { const s = okState(m.s); if (s && (!state || s.seq > state.seq)) { state = s; on("state", mine()); } }
    else if (k === "do" && lead) { const s = okState(m.s); if (s) set({run: s.run, e: s.e, at: s.at}); }
    else if (k === "here") { if (!joined) { joined = true; on("back"); } }
    else if (k === "bye") { joined = false; on("left", {done: !!m.done}); if (!lead) { /* go on alone, by this phone's own clock */ if (state) state = {...state, at: toMine(state.at)}; off = 0; lead = true; } }
  };
  const mine = () => state && {...state, at: toMine(state.at)};
  /* a change of the clock: the leader decides, the other one asks for it and goes ahead already */
  const set = (s) => { state = {seq: (state ? state.seq : 0) + 1, run: s.run, e: s.e, at: s.at}; if (id) send("st", {s: state}); on("state", mine()); };
  wire.on(hear);
  return {
    /* start asking the other phone; it is asked again and again, because Meja may only be opened there later */
    invite: (p) => { clean(); dismissed.clear(); id = rid(); lead = true; plan = p; const go = () => { if (id && lead && !joined && ++asked < 400) send("hi", {on: !!state, plan: {theme: p.theme, level: p.level, day: p.day, sets: p.sets, warm: p.warm, cool: !!p.cool}}); }; go(); timer = setInterval(go, every); alive(); },
    accept: (lvl) => { if (!seen) return null; const s = seen; clean(); seen = null; id = s.id; lead = false; plan = {...s.plan, level: lvl}; send("join", {lvl}); let n = 0; timer = setInterval(() => { if (joined || !id || lead || ++n > 8) return clearInterval(timer); send("join", {lvl}); }, 900); alive(); ask(); setTimeout(() => id && !lead && ask(), 4000); return s.plan; },
    refuse: () => { if (seen) dismissed.add(seen.id); seen = null; },
    /* run from second e, starting in `wait` milliseconds; or stand still at e */
    run: (e, wait = 0) => { const at = now() + wait; if (lead || !id) set({run: true, e, at}); else { const s = {seq: 0, run: true, e, at: toLead(at)}; send("do", {s}); state = {...s, seq: state ? state.seq : 0}; on("state", mine()); } },
    hold: (e) => { const at = now(); if (lead || !id) set({run: false, e, at}); else { const s = {seq: 0, run: false, e, at: toLead(at)}; send("do", {s}); state = {...s, seq: state ? state.seq : 0}; on("state", mine()); } },
    level: (l) => { if (plan) plan = {...plan, level: l}; }, leave: (done) => { if (id) send("bye", {done: !!done}); clean(); }, close: () => { clean(); wire.close && wire.close(); },
    get id() { return id; }, get leads() { return lead; }, get together() { return joined; }, get theirs() { return theirs; }, get state() { return mine(); }, get asked() { return seen; }, get apart() { return off; }, get trip() { return best; },
  };
}
