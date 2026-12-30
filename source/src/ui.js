/* small helpers for the page: building pieces, sheets that slide up, the line of news at the top */
import LOOKS from "./looks.json";
import {tx} from "./lang.js";
export const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
export const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
export const el = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
export const nf = (n) => Math.round(n).toLocaleString("en-US");
/* half servings the way you would write them */
export const amount = (q) => { const w = Math.floor(q + 1e-6), f = {25: "¼", 50: "½", 75: "¾"}[Math.round((q - w) * 100)]; return f ? (w || "") + f : String(+(+q).toFixed(2)); };
export const kg1 = (v) => (Math.round(v * 10) / 10).toFixed(1);

const names = Object.keys(LOOKS.at); export const looks = names;
export const pic = (look, cls = "") => { const i = Math.max(0, names.indexOf(look)); return `<i class="pic ${cls}" style="background-position:${(i % LOOKS.cols) / (LOOKS.cols - 1) * 100}% ${Math.floor(i / LOOKS.cols) / (LOOKS.rows - 1) * 100}%"></i>`; };
export const icon = {
  x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>', back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 5-7 7 7 7"/></svg>', on: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 5 7 7-7 7"/></svg>', plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>', minus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>', again: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.500 12a7.500 7.500 0 1 1-2.300-5.400M19.800 3.800v4.400h-4.400"/></svg>', play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6L19 12z" fill="currentColor"/></svg>', ok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>', find: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>',
  share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3.5M7.5 7.5 12 3l4.5 4.5M7 11H5.5v9.5h13V11H17"/></svg>', add: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/></svg>', dots: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5.5v.01M12 12v.01M12 18.5v.01" stroke-width="3.4"/></svg>',
};

/* numbers roll to their new value */
export const roll = (e, to, f = nf) => { const from = e.v ?? to, me = e.k = (e.k || 0) + 1; e.v = to; cancelAnimationFrame(e.r); if (calm || from === to || !e.offsetParent) { e.textContent = f(to); return; } const s = performance.now(), go = (n) => { if (e.k !== me) return; const k = Math.min(1, Math.max(0, n - s) / 650), q = 1 - (1 - k) ** 4; e.textContent = f(from + (to - from) * q); if (k < 1) e.r = requestAnimationFrame(go); }; e.r = requestAnimationFrame(go); };

/* one line of news at the top, sometimes with a way back, or with something else to do */
let nt; export const note = (text, undo, word) => { const n = $("#note"); n.replaceChildren(el(`<span>${esc(text)}</span>`)); if (undo) { const b = el(`<button>${esc(word || tx("Undo"))}</button>`); b.onclick = () => { n.classList.remove("on"); undo(); }; n.append(b); } n.classList.toggle("act", !!undo); n.classList.add("on"); clearTimeout(nt); nt = setTimeout(() => n.classList.remove("on"), undo ? 6000 : 2800); };

/* ── sheets ── they slide up over the lower part, can lie on top of each other, and close by pulling down, tapping beside them, or going back */
const stack = []; let moved = () => {};
export const onSheets = (f) => { moved = f; };
export const top = () => stack[stack.length - 1] || null;
const covered = (o) => innerWidth >= 900 ? 0 : o.box.offsetHeight + (o.fixed ? 0 : 0);
const say = () => { const o = top(); document.body.dataset.sheet = o ? o.name : ""; if (!o) delete document.body.dataset.sheet; document.documentElement.classList.toggle("held", !!o); moved(o && o.pose !== undefined ? o.pose : o ? "table" : null, o ? covered(o) : 0, o); };
export function sheet(name, {title = "", label = name, sub = "", pose, fixed = false, tall = false, head = "", closed} = {}) {
  const wrap = el(`<div class="wrap" data-name="${name}"><div class="veil"></div><section class="sheet cloth${tall ? " tall" : ""}" role="dialog" aria-modal="true" aria-label="${esc(title || label)}"><div class="grab">${fixed ? "" : "<i></i>"}<div class="top"><div class="ttl">${title ? `<h3>${esc(title)}</h3>` : ""}${sub ? `<p>${sub}</p>` : ""}</div>${head}${fixed ? "" : `<button class="close${stack.length ? " bk" : ""}" aria-label="${stack.length ? tx("Back") : tx("Close")}">${stack.length ? icon.back : icon.x}</button>`}</div></div><div class="in"></div></section></div>`);
  const box = $(".sheet", wrap), o = {name, wrap, box, body: $(".in", box), pose, fixed, closed, from: document.activeElement, title: (t, s) => { const h = $("h3", box); if (h) h.textContent = t; box.setAttribute("aria-label", t); if (s !== undefined) { let p = $(".ttl p", box); if (!p) { p = el("<p></p>"); $(".ttl", box).append(p); } p.innerHTML = s; } }};
  const under = top(); if (under) under.wrap.classList.add("under"); stack.push(o); $("#sheets").append(wrap);
  if (!fixed) { $(".close", box).onclick = () => close(o); $(".veil", wrap).onclick = () => closeAll(); /* Android's back button and the Esc key */ if (window.CloseWatcher) { try { o.watch = new CloseWatcher(); o.watch.onclose = () => { o.watch = null; close(o); }; } catch (e) { /* the buttons do */ } } pull(o); }
  o.ready = () => { requestAnimationFrame(() => { wrap.classList.add("on"); say(); }); }; o.again = say; new ResizeObserver(() => { if (top() === o && wrap.classList.contains("on")) say(); }).observe(box); return o;
}
export function close(o = top()) { if (!o || !stack.includes(o)) return; while (top() !== o) close(top()); stack.pop(); if (o.watch) { const w = o.watch; o.watch = null; w.onclose = null; w.destroy(); } o.wrap.classList.remove("on"); o.wrap.classList.add("off"); setTimeout(() => o.wrap.remove(), calm ? 0 : 320); const u = top(); if (u) u.wrap.classList.remove("under"); say(); if (o.closed) o.closed(); if (o.from && o.from.isConnected && o.from.focus) o.from.focus({preventScroll: true}); }
export const closeAll = () => { while (top() && !top().fixed) close(top()); };
addEventListener("keydown", (e) => { if (e.key === "Escape" && !window.CloseWatcher && top() && !top().fixed) close(); });
/* news from the other phone waits until your own line, with its way back, is gone */
export const news = (text, go, word) => { const n = $("#note"); if (n.classList.contains("on") && n.classList.contains("act")) return void setTimeout(() => news(text, go, word), 900); note(text, go, word); };
/* keep the keyboard inside the open sheet */
addEventListener("keydown", (e) => { const o = top(); if (e.key !== "Tab" || !o) return; const L = $$('button,input,select,a[href],[tabindex="0"]', o.box).filter((x) => !x.disabled && x.offsetParent); if (!L.length) return; const i = L.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === L.length - 1 || i < 0) { e.preventDefault(); L[e.shiftKey ? L.length - 1 : 0].focus(); } });
function pull(o) { const g = $(".grab", o.box); let y0 = null, y = 0, t0 = 0; g.addEventListener("pointerdown", (e) => { if (innerWidth >= 900 || e.target.closest("button,input")) return; y0 = e.clientY; y = 0; t0 = e.timeStamp; g.setPointerCapture(e.pointerId); o.box.style.transition = "none"; }); g.addEventListener("pointermove", (e) => { if (y0 === null) return; y = Math.max(0, e.clientY - y0); o.box.style.transform = `translateY(${y}px)`; }); const up = (e) => { if (y0 === null) return; y0 = null; o.box.style.transition = ""; o.box.style.transform = ""; if (y > 120 || y > 36 && y / (e.timeStamp - t0) > .5) close(o); }; g.addEventListener("pointerup", up); g.addEventListener("pointercancel", up); }
/* the phone's keyboard covers the lower part of the page: lift the sheet above it */
if (window.visualViewport) { const f = () => { const v = visualViewport, k = Math.max(0, innerHeight - v.height - v.offsetTop); document.documentElement.style.setProperty("--keys", (k > 80 ? k : 0) + "px"); document.documentElement.classList.toggle("keys", k > 80); }; visualViewport.addEventListener("resize", f); visualViewport.addEventListener("scroll", f); }

/* choose one of a few */
export const seg = (label, options, value, cls = "") => `<div class="seg ${cls}" role="radiogroup" aria-label="${esc(label)}">${options.map(([v, t]) => `<button type="button" role="radio" aria-checked="${String(v) === String(value)}" data-v="${esc(v)}">${esc(t)}</button>`).join("")}</div>`;
export const onSeg = (root, f) => { root.addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (!b || b.disabled) return; $$("[data-v]", root).forEach((x) => x.setAttribute("aria-checked", x === b)); f(b.dataset.v, b); }); root.addEventListener("keydown", (e) => { const n = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[e.key]; if (!n) return; e.preventDefault(); const L = $$("[data-v]", root).filter((x) => !x.disabled), i = L.indexOf(document.activeElement), b = L[(i + n + L.length) % L.length]; b.focus(); b.click(); }); };
export const setSeg = (root, v) => $$("[data-v]", root).forEach((x) => x.setAttribute("aria-checked", x.dataset.v === String(v)));
export const toggle = (id, label, on, sub = "") => `<label class="see"><span>${label}${sub ? `<small>${sub}</small>` : ""}</span><input type="checkbox" id="${id}"${on ? " checked" : ""}><i></i></label>`;
export const busy = async (b, f) => { if (b.disabled) return; b.disabled = true; b.classList.add("busy"); try { return await f(); } finally { b.disabled = false; b.classList.remove("busy"); } };
