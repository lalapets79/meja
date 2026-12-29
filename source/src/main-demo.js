/* the preview. It always opens in the early evening, so that there is something left to do today */
const Real = Date, d0 = new Real(), off = new Real(d0.getFullYear(), d0.getMonth(), d0.getDate(), 18, 40).getTime() - d0.getTime();
window.Date = class extends Real { constructor(...a) { if (a.length) super(...a); else super(Real.now() + off); } static now() { return Real.now() + off; } };
/* and in Chinese, until somebody chooses something else */
window.mejaLang = "zh";
import("./start-demo.js");
