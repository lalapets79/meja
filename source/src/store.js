/* What this phone knows. Everything is written here first and shown at once; sending it follows when there is a connection.
   Each unsent change is a small note of its own in the phone's storage, so nothing is lost when the app is closed halfway. */
import {clean} from "./rows.js";
import {dayOf, shift} from "./sums.js";
export const BACK = 35;/* days that are always at hand */
const mem = new Map(), LS = {get: (k) => { try { return localStorage.getItem(k); } catch (e) { return mem.get(k) ?? null; } }, set: (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { mem.set(k, v); return false; } }, del: (k) => { try { localStorage.removeItem(k); } catch (e) { /* only in memory then */ } mem.delete(k); }, keys: (p) => { let L = []; try { L = Object.keys(localStorage); } catch (e) { /* only in memory then */ } return [...new Set([...L, ...mem.keys()])].filter((k) => k.startsWith(p)).sort(); }};
const KEY = {food: (r) => r.id, moves: (r) => r.id, dishes: (r) => r.id, weights: (r) => r.user_id + " " + r.day, people: (r) => r.user_id, body: (r) => r.user_id};

/* whose notes are on this phone; and clearing what belongs to somebody else who was signed in here before */
export const known = (box = LS) => box.keys("meja-now-").length > 0;
export const onlyFor = (me, box = LS) => { for (const k of box.keys("meja-now-")) if (k !== "meja-now-" + me) box.del(k); };

export function store(net, me, {box = LS, lock = globalThis.navigator && navigator.locks, now = () => new Date()} = {}) {
  net.me = me; const CK = "meja-now-" + me, QK = "meja-todo-" + me + "-", D = Object.fromEntries(Object.keys(KEY).map((t) => [t, new Map()])), F = new Set(); let info = {code: "", table: ""}, seq = 0, sent = null, away = false, dead = false, fresh = false, tries = 0, timer, saver; const touched = new Map(), fetched = new Set();
  /* what was here last time */
  try { const o = JSON.parse(box.get(CK) || "null"); if (o) { for (const t in D) for (const r of o[t] || []) D[t].set(KEY[t](r), r); info = o.info || info; } } catch (e) { /* start with nothing, the database has it all */ }
  const tell = (why, more) => { for (const f of F) f(why, more); };
  const save = () => { clearTimeout(saver); saver = null; const from = shift(dayOf(now()), -BACK), o = {info}; for (const t in D) o[t] = [...D[t].values()].filter((r) => t !== "food" && t !== "moves" || r.day >= from); if (dead) return; box.set(CK, JSON.stringify(o)); }, saveSoon = () => { if (!saver) saver = setTimeout(save, 250); };
  /* the unsent notes */
  const todo = () => box.keys(QK).map((k) => { try { return {...JSON.parse(box.get(k)), k}; } catch (e) { box.del(k); return null; } }).filter(Boolean);
  const note = (t, op, row) => { const id = KEY[t](row), same = todo().filter((q) => q.t === t && q.id === id && q.k !== sent); for (const q of same) box.del(q.k); box.set(QK + now().getTime().toString(36).padStart(9, "0") + "-" + String(++seq).padStart(5, "0") + Math.random().toString(36).slice(2, 5), JSON.stringify({t, op, id, row})); };
  const touch = (t, id) => touched.set(t + " " + id, ++seq);
  const put = (t, row, how) => { const r = clean(t, row), id = KEY[t](r); D[t].set(id, r); touch(t, id); note(t, "put", r); saveSoon(); tell("mine", {t, id, how}); flush(); return r; };
  const del = (t, id) => { const r = D[t].get(id); if (!r) return null; D[t].delete(id); touch(t, id); note(t, "del", r); saveSoon(); tell("mine", {t, id}); flush(); return r; };

  /* sending, one after the other, and only one window of the app at a time */
  let busy = false; const again = () => { clearTimeout(timer); if (!dead) timer = setTimeout(flush, [2500, 8000, 20000, 60000][Math.min(3, tries++)]); };
  async function run() { let q; while (!dead && (q = todo()[0])) { sent = q.k; try { await net.send(q); box.del(q.k); touch(q.t, q.id);/* an answer that is on its way was read before this arrived, so it doesn't count for this one */ if (away || tries) { away = false; tries = 0; } tell("sent"); } catch (e) {
        if (e.wait) { away = true; tell("away"); again(); return; }
        /* sharing with somebody who has left the table: keep the dish, without them */
        if (q.t === "food" && q.op === "put" && q.row.with_id && q.row.user_id === me && e.code === "42501") { box.del(q.k); const r = {...q.row, with_id: null}; if (!todo().some((x) => x.t === "food" && x.id === q.id)) { D.food.set(q.id, r); note("food", "put", r); } continue; }
        box.del(q.k); fresh = false; tell("refused", {...q, message: e.message}); syncSoon(300); } finally { sent = null; } } }
  async function flush() { if (busy || dead) return; busy = true; try { if (lock) await lock.request("meja-send", {ifAvailable: true}, async (l) => { if (l) await run(); else again(); }); else await run(); } catch (e) { again(); } finally { busy = false; } if (!dead && todo().length && !timer) again(); }

  /* reading. What was changed here while the answer was on its way, or is still unsent, stays as it is here */
  const waiting = () => new Set(todo().map((q) => q.t + " " + q.id));
  const merge = (t, rows, covers, since) => { const W = waiting(), keep = (id) => W.has(t + " " + id) || (touched.get(t + " " + id) || 0) > since, next = new Map(); for (const r0 of rows) { const r = clean(t, r0), id = KEY[t](r); if (!keep(id)) next.set(id, r); } for (const [id, r] of D[t]) if (!next.has(id) && (keep(id) || !covers(r))) next.set(id, r); D[t].clear(); for (const [id, r] of next) D[t].set(id, r); };
  const people = (o) => { info = {code: o.code, table: o.table, called: o.called || info.called || null, linked: o.linked || false}; const mine = D.people.get(me), W = waiting(); D.people.clear(); for (const p of o.people) D.people.set(p.user_id, p.user_id === me && mine && W.has("people " + me) ? mine : p); if (!D.people.has(me) && mine) D.people.set(me, mine); };
  let syncing = null, soon; const syncSoon = (ms = 400) => { clearTimeout(soon); soon = setTimeout(sync, ms); };
  const sync = () => syncing ||= (async () => { try { const since = seq, a = await net.open(); if (dead) return; people(a); const us = [...D.people.keys()], from = shift(dayOf(now()), -BACK), o = await net.pull(us, from); if (dead) return; const recent = (r) => r.day >= from; merge("food", o.food, recent, since); merge("moves", o.moves, recent, since); for (const t of ["weights", "dishes", "body"]) merge(t, o[t], () => true, since); away = false; tries = 0; fresh = true; saveSoon(); tell("news"); flush(); return true; } catch (e) { if (dead) return false; if (e.wait) away = true; tell(e.wait ? "away" : "trouble", e); return false; } finally { syncing = null; } })();
  /* days further back are fetched when somebody goes there */
  const range = async (from, to) => { const k = from + to; if (fetched.has(k) || from >= shift(dayOf(now()), -BACK)) return true; try { const since = seq, o = await net.range([...D.people.keys()], from, to), covers = (r) => r.day >= from && r.day <= to; merge("food", o.food, covers, since); merge("moves", o.moves, covers, since); fetched.add(k); setTimeout(() => fetched.delete(k), 12e4); tell("news"); return true; } catch (e) { tell("away"); return false; } };
  const heard = (t, how, r) => { if (dead) return; if (t === "seats") return syncSoon(); if (t === "live") { if (fresh) syncSoon(50); return; } if (!r) return; const id = KEY[t](r), W = waiting(); if (W.has(t + " " + id)) return; if (how === "DELETE") { if (!D[t].has(id)) return; D[t].delete(id); touch(t, id); } else { const n = clean(t, r), o = D[t].get(id); if (o && JSON.stringify(o) === JSON.stringify(n)) return; if (t === "people" && !D.people.has(id)) return syncSoon(); D[t].set(id, n); touch(t, id); if (!o) { saveSoon(); return tell("theirs", {t, id, row: n}); } } saveSoon(); tell("news"); };

  const list = (t) => [...D[t].values()];
  return {
    me, on: (f) => { F.add(f); return () => F.delete(f); }, put, del, sync, range, flush, save, listen: () => net.listen(heard), heard,
    get: (t, id) => D[t].get(id), list, get info() { return info; }, get mine() { return D.people.get(me); }, get body() { return D.body.get(me); }, get other() { for (const p of D.people.values()) if (p.user_id !== me) return p; return null; },
    weights: (who = me) => list("weights").filter((w) => w.user_id === who).sort((a, b) => a.day < b.day ? -1 : 1),
    get unsent() { return todo().length; }, get away() { return away; }, get fresh() { return fresh; },
    join: async (c) => { people(await net.join(c)); saveSoon(); tell("news"); await sync(); }, leave: async () => { people(await net.leave()); saveSoon(); tell("news"); await sync(); },
    /* leaving this device: nothing stays behind */
    wipe: () => { dead = true; clearTimeout(timer); clearTimeout(saver); clearTimeout(soon); box.del(CK); for (const k of box.keys(QK)) box.del(k); }, stop: () => { save(); dead = true; clearTimeout(timer); clearTimeout(soon); },
  };
}
