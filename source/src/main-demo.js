/* the preview. It always opens in the early evening, so that there is something left to do today; ?at=11.8 shows another hour */
const Real = Date, d0 = new Real(), at = +new URLSearchParams(location.search).get("at") || 18.67, off = new Real(d0.getFullYear(), d0.getMonth(), d0.getDate(), Math.floor(at), Math.round(at % 1 * 60)).getTime() - d0.getTime();
window.Date = class extends Real { constructor(...a) { if (a.length) super(...a); else super(Real.now() + off); } static now() { return Real.now() + off; } };
/* and in Chinese, until somebody chooses something else */
window.mejaLang = "zh";
import("./start-demo.js");
