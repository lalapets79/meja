/* The database side: signing in, reading, writing, and hearing about what happens on the other phone.
   The key below is the public one that every visitor's browser gets. What it may do is decided by the rules in sql/setup.sql */
import {createClient} from "@supabase/supabase-js";
import {TABLES, clean} from "./rows.js";
import {HOME} from "./links.js";
import {tx} from "./lang.js";
const SITE = "https://wbubirbdsofaffzmotuc.supabase.co", KEY = "sb_publishable_oJecGwWRbmlNZJI9SS9Ozw_oBHba4Pu";
export function cloud() {
  const sb = createClient(SITE, KEY), box = "sb-" + new URL(SITE).hostname.split(".")[0] + "-auth-token"; let me = null, ch = null;
  /* who is signed in on this device, also when there is no connection to ask */
  const stored = () => { try { const s = JSON.parse(localStorage.getItem(box) || "null"); return s && s.user && s.refresh_token ? s.user : null; } catch (e) { return null; } };
  /* Without a valid login the database answers as if nothing was there, so every question first makes sure of it */
  const sure = async () => { const {data} = await sb.auth.getSession(); if (!data.session || data.session.user.id !== me) throw Object.assign(new Error("not signed in"), {wait: true}); };
  const later = (r) => r.status === 0 || r.status === 401 || r.status === 408 || r.status === 429 || r.status >= 500;
  const ask = async (q) => { const r = await q; if (r.error) throw Object.assign(new Error(r.error.message), {code: r.error.code, status: r.status, wait: later(r)}); return r.data; };
  const all = async (make) => { const out = []; for (let i = 0; ; i += 1000) { const L = await ask(make().range(i, i + 999)); out.push(...L); if (L.length < 1000) return out; } };
  const days = (t, us, from, to) => () => { let q = sb.from(TABLES[t][0]).select("*").gte("day", from); if (to) q = q.lte("day", to); q = t === "food" ? q.or(`user_id.in.(${us.join(",")}),with_id.eq.${me}`) : q.in("user_id", us); return q.order("day").order("id"); };
  return {
    stored, get me() { return me; }, set me(v) { me = v; },
    onAuth: (f) => sb.auth.onAuthStateChange((e, s) => { setTimeout(() => f(e, s && s.user), 0); }),
    signIn: async (email, password) => { const {data, error} = await sb.auth.signInWithPassword({email, password}); if (error) throw error; return data.user; },
    signUp: async (email, password) => { const {data, error} = await sb.auth.signUp({email, password, options: {emailRedirectTo: location.origin + location.pathname}}); if (error) throw error; return data.session ? data.user : null; },
    reset: async (email) => { const {error} = await sb.auth.resetPasswordForEmail(email, {redirectTo: HOME}); if (error) throw error; },
    signOut: async () => { if (ch) sb.removeChannel(ch); ch = null; await sb.auth.signOut({scope: "local"}); },
    open: async () => { await sure(); return ask(sb.rpc("meja_open")); },
    join: async (code) => { await sure(); return ask(sb.rpc("meja_join", {join_code: code})); },
    leave: async () => { await sure(); return ask(sb.rpc("meja_leave")); },
    forget: async () => { await sure(); return ask(sb.rpc("meja_forget")); },
    pull: async (us, from) => { await sure(); const [food, moves, weights, dishes, body] = await Promise.all([all(days("food", us, from)), all(days("moves", us, from)), all(() => sb.from("meja_weights").select("*").order("day").order("user_id")), all(() => sb.from("meja_dishes").select("*").order("id")), ask(sb.from("meja_body").select("*"))]); return {food, moves, weights, dishes, body}; },
    range: async (us, from, to) => { await sure(); const [food, moves] = await Promise.all([all(days("food", us, from, to)), all(days("moves", us, from, to))]); return {food, moves}; },
    send: async ({t, op, row}) => { await sure(); const [table, keys] = TABLES[t], r = clean(t, row), where = Object.fromEntries(keys.split(",").map((k) => [k, r[k]]));
      if (op === "del") return ask(sb.from(table).delete().match(where));
      const {day, at, name, look, serving, kcal, qty, part, with_id} = r, change = () => sb.from(table).update({day, at, name, look, serving, kcal, qty, part, with_id}).match(where);
      if (r.user_id !== me) return ask(change());
      try { return await ask(sb.from(table).upsert(r, {onConflict: keys})); } catch (e) { /* once shared with somebody who has left since: it may still be changed, only not be written as new */ if (e.code === "42501" && t === "food" && with_id && (await ask(change().select("id"))).length) return; throw e; } },
    /* The daily reminders, for the Tabata, for the evening, and before lunch and dinner. Each is an ordinary repeating task of yours in My Daily Apps, the first site, because that one
       can already send notifications. A task there has a number that goes up with every change, so that two phones never overwrite each other */
    ...(() => { const T = "planner_tasks", stamp = () => ({updated_at: new Date().toISOString(), updated_by: me}), daily = (ID, words) => { const get = async () => { await sure(); return (await ask(sb.from(T).select("data,rev").eq("owner", me).eq("id", ID)))[0] || null; };
      const change = async (f) => { for (let i = 0; i < 4; i++) { const r = await get(); if (!r) return null; const data = f(r.data); if ((await ask(sb.from(T).update({data, rev: r.rev + 1, ...stamp()}).eq("owner", me).eq("id", ID).eq("rev", r.rev).select("rev"))).length) return data; } throw Object.assign(new Error("busy"), {wait: true}); };
      return {get: async () => { const r = await get(); return r && {time: r.data.time || ""}; }, done: (day) => change((d) => ({...d, doneDates: [...new Set([...(d.doneDates || []), day])].sort()})),
        set: async (time, day) => { if (!time) { await sure(); await ask(sb.from(T).delete().eq("owner", me).eq("id", ID)); return null; } if (await change((d) => ({...d, time}))) return {time}; const [title, note] = words(); await ask(sb.from(T).insert({owner: me, id: ID, rev: 1, data: {id: ID, title, date: day, time, rep: "daily", imp: false, loc: "", note, done: false, doneDates: [], subs: [], created: Date.now()}, ...stamp()})); return {time}; }}; };
      return {remind: daily("meja-tabata", () => ["Tabata", tx("Four minutes, in Meja")]), evening: daily("meja-day", () => [tx("Is today's flower open?"), tx("Three meals and four minutes, in Meja")]), lunch: daily("meja-lunch", () => [tx("What's for lunch?"), tx("Your plate is ready in Meja")]), dinner: daily("meja-dinner", () => [tx("What's for dinner?"), tx("Your plate is ready in Meja")])}; })(),
    /* short messages between the two phones of one table while they do a Tabata together. Nothing of it is stored */
    gym: (table) => { let f = () => {}, up = false; const c = sb.channel("meja-gym-" + table, {config: {broadcast: {self: false}}}); c.on("broadcast", {event: "g"}, (p) => f(p.payload)); c.subscribe((s) => { up = s === "SUBSCRIBED"; }); return {on: (g) => { f = g; }, send: (m) => { if (up) c.send({type: "broadcast", event: "g", payload: m}); }, close: () => { sb.removeChannel(c); }}; },
    listen: (f) => { if (ch) sb.removeChannel(ch); ch = sb.channel("meja"); for (const t of ["food", "moves", "people", "dishes"]) ch.on("postgres_changes", {event: "*", schema: "public", table: TABLES[t][0]}, (p) => f(t, p.eventType, p.eventType === "DELETE" ? p.old : p.new)); ch.on("postgres_changes", {event: "*", schema: "public", table: "meja_seats"}, () => f("seats")); ch.subscribe((s) => { if (s === "SUBSCRIBED") f("live"); }); },
  };
}
