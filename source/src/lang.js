/* Two languages. The code is written in English; zh.js has the Chinese for every sentence in it (try/words.mjs checks that none is missing).
   Everything asks tx() at the moment it is drawn, so switching needs no reload. */
import ZH from "./zh.js";
const KEY = "meja-lang", ok = (x) => x === "zh" || x === "en";
const pick = () => { try { const q = new URLSearchParams(location.search).get("lang"); if (ok(q)) return q; const s = localStorage.getItem(KEY); if (ok(s)) return s; } catch (e) { /* the phone's own language then */ } if (ok(globalThis.mejaLang)) return globalThis.mejaLang; const P = typeof navigator === "undefined" ? [] : navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""]; for (const l of P) { if (/^zh/i.test(l)) return "zh"; if (/^en/i.test(l)) return "en"; } return "en"; };
export let lang = pick(); export const zh = () => lang === "zh", locale = () => lang === "zh" ? "zh-CN" : "en-GB";
export const missing = new Set();
/* tx("{n} bowls left", {n: 7}) */
export const tx = (s, v) => { let t = s; if (lang === "zh") { t = ZH[s]; if (t === undefined) { missing.add(s); t = s; } } return v ? t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "") : t; };
/* the same with one or many: English has two words for it, Chinese one */
export const nx = (n, one, many, v) => tx(+n > 0 && +n <= 1 ? one : many, {n, ...v});
const F = new Set(); export const onLang = (f) => F.add(f);
const mark = () => { if (typeof document !== "undefined") document.documentElement.lang = lang === "zh" ? "zh-Hans" : "en"; }; mark();
export const setLang = (l) => { if (!ok(l) || l === lang) return; lang = l; try { localStorage.setItem(KEY, l); } catch (e) { /* until the page closes */ } mark(); for (const f of F) f(); };
