/* the Chinese characters that headlines need: short sentences, exercises, sports. What people type themselves is never a headline */
import ZH from "../src/zh.js"; import {MOVES, nameIn} from "../src/foods.js"; import {DRILLS} from "../src/drills.js"; import {THEMES} from "../src/plan.js";
const S = new Set(), add = (s) => { for (const c of s || "") if (/[\u3000-\u9fff\uff00-\uffef“”]/.test(c)) S.add(c); };
for (const d of [...Object.values(DRILLS), ...Object.values(THEMES)]) add(ZH[d.name]); for (const v of Object.values(ZH)) if (v.replace(/\{\w+\}|<[^>]+>/g, "").length <= 9) add(v); for (const f of MOVES) add(nameIn(f, true)); add("一二三四五六七八九十月年，、：？！。");
process.stdout.write([...S].join(""));
