/* The first page: how much is left, the four things of today, and one button for whatever comes next.
   And the last page: every day a flower, a month of them is a floor. */
import {$, $$, el, esc, amount, pic, icon, roll, calm, sheet, close, closeAll, top, note, news} from "./ui.js";
import {tx, nx, zh, locale} from "./lang.js";
import {flower, bowl, bowlRow, inBowls} from "./flower.js";
import {MEALS, MAIN, TASKS, half, BOWL, dayState, rowOf, nextOf, coach, weighDue, monthOf, isSkip} from "./today.js";
import {mv} from "./tabata.js";
import {dayOf, dateOf, shift} from "./sums.js";
import {reminder} from "./remind.js";
import {lookOf} from "./meal.js";
export const MEAL = {b: "Breakfast", l: "Lunch", d: "Dinner", s: "Snacks and drinks"}, ASK = {b: "What's for breakfast?", l: "What's for lunch?", d: "What's for dinner?"}, WAS = {b: "What was breakfast?", l: "What was lunch?", d: "What was dinner?"};
export const PAGES = [["Today", "The table"], ["Move", "Moving"], ["Weight", "Your weight"], ["Flowers", "Your flowers"]];
/* in halves of a bowl. Less than that is still something: a clear soup or a salad is a quarter, not nothing */
export const few = (kcal) => half(kcal) || (kcal >= 20 ? .25 : 0), amt = (kcal) => amount(few(kcal));
/* "2½ bowls" */
export const bowls = (kcal) => { const n = few(kcal); return nx(n, "{n} bowl", "{n} bowls", {n: amount(n)}); };
export const chipOf = (kcal, cls = "") => `<b class="am ${cls}">${amt(kcal)}${inBowls}</b>`;

export function home(A) {
  const H = {}, tasks = {b: () => tx("Breakfast"), l: () => tx("Lunch"), d: () => tx("Dinner"), m: () => tx("Move")}; let last = null, sigT = "", sigP = "", sigB = "", sigO = "", sigM = "", was = null, earned = 0, hers = null;
  /* in the evening, if something is still open: the day itself as a daily task */
  let opt = {}; try { opt = JSON.parse(localStorage.getItem("meja-evening") || "{}"); } catch (e) { /* as it comes */ } H.evening = reminder(A, {net: () => A.net.evening, opt, keep: (o) => { Object.assign(opt, o); try { localStorage.setItem("meja-evening", JSON.stringify(opt)); } catch (e) { /* until the page closes */ } }, id: "ev", time: "20:30", did: () => H.state(dayOf()).n === 4, say: () => tx("Remind me in the evening"), sub: () => tx("Only if something is still open that day. My Daily Apps sends it")});
  H.state = (d = A.day, who = A.me) => { const o = A.S.other, S = A.S; return dayState(S.list("food"), S.list("moves"), who, d, who === A.me ? A.room(d) : o && o.target || null); };
  H.row = (who = A.me) => rowOf(A.S.list("food"), A.S.list("moves"), who, dayOf());
  H.weigh = () => { const W = A.S.weights(); return A.day === dayOf() && weighDue(W, dayOf()); };
  H.next = (s = H.state()) => nextOf(s, new Date(), {weigh: H.weigh(), past: A.day < dayOf()});

  /* what the one big button says and does */
  const act = (n) => n.k === "meal" ? {say: tx((n.late ? WAS : ASK)[n.meal]), go: () => A.sheets.meal(n.meal)} : n.k === "move" ? {say: tx("Start today's 4 minutes"), go: () => A.tab.open(), cls: "coral"} : n.k === "weigh" ? {say: tx("Step on the scale"), go: () => A.sheets.weigh()} : null;

  H.paint = () => {
    const T = dayOf(), d = A.day, past = d < T, room = A.room(d), s = H.state(d), o = A.S.other, hs = o ? H.state(d, o.user_id) : null, n = H.next(s), left = room ? room - s.kcal : 0, h = half(left);
    /* how much is left */
    const kind = !room ? "none" : past ? "past" : h < 0 ? "over" : "left", box = $("#me"), many = Math.abs(h) > 1 || !h; if (last !== kind + many + zh()) { last = kind + many + zh(); const num = '<b id="mNum"></b>'; box.innerHTML = `<span class="big">${kind === "none" ? `<em>${tx("Welcome")}</em>` : kind === "past" ? tx("{n} of {m} bowls", {n: num, m: '<i id="mAll"></i>'}) : kind === "over" ? tx(many ? "{n} bowls over" : "{n} bowl over", {n: num}) : tx(many ? "{n} bowls left" : "{n} bowl left", {n: num})}</span><span class="coach" id="mSay"></span>`; }
    if (kind !== "none") { const v = kind === "past" ? half(s.kcal) : Math.abs(h); roll($("#mNum"), v, (x) => amount(Math.round(x * 2) / 2)); if (kind === "past") $("#mAll").textContent = amount(half(room)); } const c = coach(s, room, new Date(), {past}); $("#mSay").textContent = !past && A.eat.say(s, room) || tx(...c); box.classList.toggle("over", kind === "over");
    /* the bowls: full ones are still there */
    const R = room ? bowlRow(past ? Math.max(0, left) / BOWL : Math.max(0, h), half(room)) : [], sb = R.join() + d; if (sb !== sigB) { const from = sigB && sigB.endsWith(d) ? sigB.slice(0, -d.length).split(",").map(Number) : null; sigB = sb; const B = $("#bowls"); B.hidden = !R.length; B.style.setProperty("--n", R.length); B.innerHTML = R.map((k, i) => `<i${from && from[i] !== k && !calm ? ` class="pop" style="--i:${Math.max(0, from.length - 1 - i) % 6}"` : ""}>${bowl(k)}</i>`).join(""); }
    /* today's flower */
    const st = JSON.stringify([s.done, s.gold, hs && [hs.done, hs.gold], d, zh()]); if (st !== sigT) { const before = was; sigT = st; const f = $("#tile"); f.innerHTML = flower(s, hs); f.setAttribute("aria-label", tx("Today's flower, {n} of 4 petals", {n: s.n})); if (before && before.d === d && !calm) for (const t of TASKS) if (s.done[t] && !before.done[t]) { const p = $(`[data-p="me-${t}"]`, f); if (p) p.classList.add("bloom"); } if (before && before.d === d && before.n < 4 && s.n === 4 && d === T) earned = Date.now(); if (s.n < 4) earned = 0; if (s.n < 4 && top() && top().name === "bloom") close(top()); was = {d, n: s.n, done: {...s.done}}; }
    /* celebrated as soon as nothing else is on the screen, and not much later */
    if (earned && Date.now() - earned > 9e4) earned = 0; if (earned && !A.full && !top()) { const e = earned; setTimeout(() => { if (earned === e && !A.full && !top()) { earned = 0; H.bloom(); } }, calm ? 0 : 900); } if (d === T) { if (s.n === 4) H.evening.owe(T); H.evening.tick(); A.eat.tick(s); }
    if (hs && d === T) { if (hers && hers.d === d && hers.n < 4 && hs.n === 4) news(tx("{name} did all four today", {name: A.name()})); hers = {d, n: hs.n}; }
    /* the four things */
    const cur = n.k === "meal" ? n.meal : n.k === "move" ? "m" : "", main = (m) => s[m].filter((e) => !isSkip(e)).sort((a, b) => b.kcal * b.qty - a.kcal * a.qty)[0], pl = (t) => { const on = s.done[t]; if (t === "m") return {look: mv(A.tab.lead(), "fig"), sub: on ? nx(s.minutes, "{n} min", "{n} min") : tx("4 min")}; const e = main(t); if (!on && room && A.eat.open(t, d)) { const r = A.eat.rec(t); return {look: pic(r.set.look), sub: amt(r.me.kcal) + inBowls, rec: esc(A.eat.name(r.set))}; } return {look: pic(e ? lookOf(e) : "plate"), sub: on ? e ? amt(s[t].reduce((a, x) => a + A.mine(x), 0)) + inBowls : tx("skipped") : ""}; };
    const P = TASKS.map((t) => ({t, on: s.done[t], now: t === cur, ...pl(t)})), sp = JSON.stringify([P, d, zh()]); if (sp !== sigP) { sigP = sp; $("#plates").replaceChildren(...P.map((p) => { const b = el(`<button class="pl8${p.on ? " on" : ""}${p.now ? " now" : ""}${p.t === "m" ? " mo" : ""}" data-t="${p.t}" aria-label="${esc(tasks[p.t]())}${p.on ? ", " + tx("done") : p.rec ? ": " + p.rec : ""}"><span class="dp">${p.look}${p.on ? `<i class="tk">${icon.ok}</i>` : `<i class="pls">${p.t === "m" ? icon.play : icon.plus}</i>`}</span><span class="nm8">${esc(tasks[p.t]())}</span><small>${p.sub}</small></button>`); b.onclick = () => p.t !== "m" ? A.sheets.meal(p.t) : past ? A.sheets.moves() : s.done.m ? A.scroll(1) : A.tab.open(); return b; })); }
    /* and one button */
    const a = room ? act(n) : {say: tx("Set up my day"), go: () => A.sheets.goal()}, b = $("#go"); b.hidden = !a; $("#acts").classList.toggle("one", !a); if (a) { b.textContent = a.say; b.onclick = a.go; b.className = "go " + (a.cls || ""); } const x = $("#snack"); x.textContent = a ? tx("Snack") : tx("Add a snack or drink"); x.setAttribute("aria-label", tx("Add a snack or drink"));
    them(o, hs, past); month(T); { const M = $("#menu"), off = past || !room, w = tx("What to eat"); if (M.hidden !== off || $("span", M).textContent !== w) { M.hidden = off; $("span", M).textContent = w; $("#them").style.setProperty("--mr", off ? "0px" : M.offsetWidth + 5 + "px");/* the other pill beside it gets the rest */ } }
    const tabs = $$("#parts button"); tabs[2] && tabs[2].classList.toggle("dot", H.weigh()); };

  /* the one across, in one line */
  const them = (o, s, past) => { const g = o && o.target, h = g ? half(g - s.kcal) : 0, sig = JSON.stringify([o && o.name, s && s.done, g, h, past, zh()]); if (sig === sigO) return; sigO = sig; const box = $("#them");
    box.replaceChildren(el(o ? `<button class="mate"><i class="dt"></i><b>${esc(o.name || tx("Still sitting down"))}</b><span class="four" aria-label="${tx("{n} of 4 done", {n: s.n})}">${TASKS.map((t) => `<i class="${s.done[t] ? "on" : ""}"></i>`).join("")}</span><span class="lf">${g ? past ? `${amt(s.kcal)}${inBowls}` : h < 0 ? tx("{n} over", {n: amount(-h)}) : tx("{n} left", {n: amount(h)}) : ""}</span></button>` : `<button class="mate free"><i class="dt"></i><b>${tx("The other seat is free")}</b><span class="inv">${tx("Invite")}</span></button>`)); box.firstChild.onclick = () => o ? A.sheets.day("her") : A.sheets.invite(); requestAnimationFrame(A.fit); };

  /* ── when the fourth petal opens ── */
  H.bloom = () => { if (top() || A.full || !A.S || A.day !== dayOf()) return; const s = H.state(dayOf()); if (s.n < 4) return;/* taken back in the meantime */ const o = A.S.other, hs = o ? H.state(dayOf(), o.user_id) : null, n = H.row(), both = hs && hs.n === 4, r = el(`<div class="bloomed"><div class="bigfl">${flower(s, hs, {cls: "grow"})}<i class="sprk"></i></div><p class="lead">${esc([n > 1 ? tx("{n} days in a row.", {n}) : tx("The first of many."), s.gold ? tx("Its heart is gold, because you stayed within your bowls.") : "", o && !both && hs.n ? tx("{name} has {n} of 4.", {name: A.name(), n: hs.n}) : ""].filter(Boolean).join(zh() ? "" : " "))}</p><div class="nav"><button class="soft" data-b="all">${tx("All my flowers")}</button><button class="go" data-b="ok">${tx("Lovely")}</button></div></div>`), w = sheet("bloom", {title: both ? tx("The whole flower is open") : tx("Your flower is open"), pose: "table"}); w.body.append(r); r.onclick = (e) => { const b = e.target.closest("[data-b]"); if (!b) return; closeAll(); if (b.dataset.b === "all") A.scroll(3); }; if (navigator.vibrate) try { navigator.vibrate([30, 60, 30, 60, 60]); } catch (e) { /* no */ } w.ready(); };

  /* ── a month of flowers ── */
  let see = null; const month = (T) => { const mo = monthOf(see || T), o = A.S.other, F = {}, M = {}; for (const e of A.S.list("food")) if (e.day >= mo.first && e.day <= mo.last) (F[e.day] ||= []).push(e); for (const e of A.S.list("moves")) if (e.day >= mo.first && e.day <= mo.last) (M[e.day] ||= []).push(e); const room = A.target(), S = mo.days.map((d) => d > T ? null : [dayState(F[d] || [], M[d] || [], A.me, d, room), o ? dayState(F[d] || [], M[d] || [], o.user_id, d, o.target) : null]), full = S.filter((x) => x && x[0].n === 4).length, n = H.row(), sig = JSON.stringify([mo.first, T, S.map((x) => x && x.map((y) => y && [y.done, y.gold])), n, zh()]); if (sig === sigM) return; sigM = sig;
    $("#kNum").textContent = dateOf(mo.first).toLocaleDateString(locale(), mo.first.slice(0, 4) === T.slice(0, 4) ? {month: "long"} : {month: "long", year: "numeric"}); $("#kLead").textContent = full ? nx(full, "{n} whole flower", "{n} whole flowers") + (n > 1 ? (zh() ? "，" : ", ") + tx("{n} days in a row", {n}) : "") : tx("Do the four things of a day, and its flower opens"); $("#wNext").disabled = mo.last >= T;
    const big = S[mo.days.indexOf(T)]; $("#bigday").innerHTML = big ? flower(big[0], big[1]) : ""; A.fit();
    const g = $("#month"); g.style.setProperty("--w", Math.ceil((mo.pad + mo.days.length) / 7)); g.replaceChildren(...["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((_, i) => el(`<span class="wd">${dateOf(shift("2024-01-01", i)).toLocaleDateString(locale(), {weekday: "narrow"})}</span>`)), ...Array.from({length: mo.pad}, () => el("<span></span>")), ...mo.days.map((d, i) => { const x = S[i], b = el(`<button class="fd${d === T ? " today" : ""}"${x ? "" : " disabled"} aria-label="${dateOf(d).toLocaleDateString(locale(), {weekday: "long", day: "numeric", month: "long"})}${x ? ", " + tx("{n} of 4 done", {n: x[0].n}) : ""}">${x ? flower(x[0], x[1], {small: true}) : '<svg class="fl later" viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="#0b3b2e0a"/></svg>'}<small>${i + 1}</small></button>`); b.onclick = () => A.go(d); return b; })); };
  H.turn = async (k) => { const T = dayOf(), d = dateOf((see || T).slice(0, 8) + "15"); d.setMonth(d.getMonth() + k); const m = monthOf(dayOf(d)); if (m.first > T) return; see = m.first > T.slice(0, 8) ? null : m.first; if (m.first.slice(0, 7) === T.slice(0, 7)) see = null; A.paint(); if (A.S.fresh && m.first < shift(T, -34) && !await A.S.range(m.first, m.last)) note(tx("Older days need a connection")); };
  H.forget = () => { last = null; sigT = sigP = sigB = sigO = sigM = ""; was = hers = null; earned = 0; };
  return H;
}
