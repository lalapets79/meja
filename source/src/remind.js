/* A daily reminder. It is a repeating task in My Daily Apps, because that is where the notifications come from; doing the thing ticks it off there.
   net: what cloud.js offers for this one task. opt and keep: the settings of this phone. id: goes in front of the ids of the fields. did: is it done today? */
import {$, esc, note, toggle} from "./ui.js";
import {tx} from "./lang.js";
export function reminder(A, {net, opt, keep, id, time, say, sub, did}) {
  let rem, asked, saving = null, ticking = 0; const now = () => net() || null;
  /* one after the other, so the last choice is the one that stays */
  const save = (v) => { asked = v; return saving ||= (async () => { try { while (asked !== undefined) { const x = asked, fresh = !rem; asked = undefined; rem = await now().set(x, A.today()); keep({remind: !!rem, ...(rem ? {time: rem.time} : {}), ...(fresh ? {owed: null, ticked: null} : {})}); if (rem && fresh && did()) owe(A.today());/* done already: then it needn't ring tonight */ } } finally { saving = null; } })(); };
  const box = async (el) => { const n = now(); if (!n || !el) return; const draw = () => { if (!el.isConnected) return; const on = !!rem; el.innerHTML = `${toggle(id + "Rem", say(), on, sub())}<label class="at"${on ? "" : " hidden"}><span>${tx("at")}</span><input type="time" id="${id}Time" value="${esc(on && rem.time || opt.time || time)}" aria-label="${tx("Time of the reminder")}"></label>`; const c = $(`#${id}Rem`, el), L = $(".at", el), i = $(`#${id}Time`, el), told = () => note(rem ? tx("Every day at {time}", {time: rem.time}) : tx("No reminder")), failed = () => { c.checked = !!rem; L.hidden = !rem; if (rem) i.value = rem.time; note(tx("That needs a connection")); };
    c.onchange = () => { L.hidden = !c.checked; save(c.checked ? i.value || time : null).then(told, failed); }; i.onchange = () => { if (i.value) save(i.value).then(told, failed); }; i.onblur = () => { if (!i.value && rem) i.value = rem.time; }; }; if (rem !== undefined) draw(); try { const r = await n.get(); if (saving) return; const same = rem !== undefined && JSON.stringify(r) === JSON.stringify(rem); rem = r; keep({remind: !!r}); if (!same || !el.firstChild) draw(); } catch (e) { /* no connection, or My Daily Apps isn't there: then there is nothing to switch */ } };
  /* tick it off there, now or when there is a connection */
  const tick = async () => { if (!opt.owed || !now() || Date.now() - ticking < 60000 || navigator.onLine === false) return; ticking = Date.now(); const day = opt.owed; try { await now().done(day); if (opt.owed === day) keep({owed: null, ticked: day}); ticking = 0; } catch (e) { /* next time */ } };
  /* once a day, also when this phone knows of no reminder: it may have been switched on somewhere else */
  const owe = (day) => { if (opt.ticked === day || opt.owed === day) return; keep({owed: day}); ticking = 0; tick(); };
  return {box, tick, owe};
}
