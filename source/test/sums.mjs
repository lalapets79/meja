import * as S from "../src/sums.js";import {FOOD_BY} from "../src/foods.js";let ok=0,bad=0;const t=(n,c,x)=>{c?ok++:(bad++,console.log("✗",n,x===undefined?"":x))},near=(a,b,e=1)=>Math.abs(a-b)<=e;
const now=new Date(2026,11,27,12,0),man={sex:"m",born:1996,height:172,life:1.2,aim:"keep",pace:0},her={sex:"f",born:1999,height:160,life:1.2,aim:"keep",pace:0};
/* Mifflin: 10*72.4+6.25*172-5*30+5 = 1654 */
t("resting man",near(S.resting(man,72.4,now),1654),S.resting(man,72.4,now));t("resting woman",near(S.resting(her,52,now),520+1000-135-161),S.resting(her,52,now));
let g=S.goal(man,72.4,now);t("keep = burn",g.target===2000&&g.pace===0,g);
g=S.goal({...man,aim:"lose",pace:.5},72.4,now);t("0.5 kg stops at 1500",g.target===1500&&g.low&&g.pace<-.4&&g.pace>-.46,g);
g=S.goal({...man,life:1.55,aim:"lose",pace:.5},72.4,now);t("0.5 kg a week = 550 less",near(g.target,2563.7-550,26)&&!g.low&&g.pace===-.5,g);
g=S.goal({...man,aim:"lose",pace:1},72.4,now);t("1 kg not for 72 kg",g.pace>=-.76,g);t("paces 72",S.paces(72.4).join()===".25,.5,.75".replace(/\b\./g,"0.").replace(/^\./,"0.")||S.paces(72.4).join()==="0.25,0.5,0.75",S.paces(72.4));t("paces 52",S.paces(52).join()==="0.25,0.5",S.paces(52));t("paces 100",S.paces(100).length===4);t("paces 40",S.paces(40).join()==="0.25");
g=S.goal({...her,aim:"lose",pace:.5},55,now);t("woman stops at 1200",g.target===1200&&g.low,g);g=S.goal({...her,aim:"lose",pace:.5},45,now);t("light: no losing",g.no==="light"&&g.pace===0&&g.target>=1300,g);g=S.goal({...her,born:2010,aim:"lose",pace:.5},60,now);t("young: no losing",g.no==="young"&&g.pace===0,g);
g=S.goal({...her,aim:"gain",pace:.25},45,now);t("gain adds",near(g.target,g.burn+275,26)&&g.pace===.25,g);t("small old woman never below 1200",S.goal({...her,born:1945,height:145},42,now).target===1200);
t("burn wins over formula",S.goal({...man,burn:2400},72.4,now).target===2400);
/* shared */
const e={user_id:"a",with_id:"b",kcal:200,qty:2,part:.6};t("shares",near(S.kcalOf(e,"a"),240)&&near(S.kcalOf(e,"b"),160)&&S.kcalOf(e,"c")===0);t("alone",S.kcalOf({user_id:"a",with_id:null,kcal:130,qty:1,part:1},"b")===0);
/* sport */
const m={met:5.5,minutes:60};t("badminton 72 kg",near(S.gross(m,72),396),S.gross(m,72));const liv=1654*1.2;t("adds less than the table says",near(S.extra(m,72,liv),396-82.7,1),S.extra(m,72,liv));t("a watch is taken as it is",S.extra({kcal:320},72,liv)===320);
t("whole day adds up",near(liv-liv/24+S.gross(m,72),liv+S.extra(m,72,liv),.01));
/* days */
t("days",S.shift("2026-12-31",1)==="2027-01-01"&&S.shift("2026-03-01",-1)==="2026-02-28"&&S.apart("2026-12-20","2026-12-27")===7&&S.dayOf(now)==="2026-12-27");t("gone",S.gone("2026-12-27",now)===.5&&S.gone("2026-12-26",now)===1&&S.gone("2026-12-28",now)===0);
/* weight */
const R=(i)=>{const x=Math.sin(i*127.1+3.3)*43758.5453;return x-Math.floor(x)};const W=Array.from({length:43},(_,i)=>({day:S.shift("2026-11-15",i),kg:+(75-.4/7*i+(R(i)-.5)*1.2).toFixed(1)}));const tr=S.trend(W);t("line is calmer than dots",Math.max(...tr.slice(1).map((v,i)=>Math.abs(v.line-tr[i].line)))<.17,Math.max(...tr.slice(1).map((v,i)=>Math.abs(v.line-tr[i].line))));t("line runs through the middle",tr.every((v,i)=>near(v.line,75-.4/7*i,.4)),Math.max(...tr.map((v,i)=>Math.abs(v.line-(75-.4/7*i)))));{const b=tr.reduce((q,v,i)=>q+v.line-(75-.4/7*i),0)/43;t("and isn't late",near(b,0,.12),b);const X=W.map(w=>({...w}));X[42].kg+=1;const d=S.trend(X)[42].line-tr[42].line;t("one heavy morning moves it little",d>0&&d<.22,d)}{const G=W.filter((_,i)=>i%7===0),g=S.trend(G);t("once a week is enough",g.every((v,i)=>near(v.line,75-.4/7*i*7,.55)),g.map((v,i)=>+(v.line-(75-.4*i)).toFixed(2)))}t("one weigh-in",S.trend([{day:"2026-12-27",kg:70}])[0].line===70);t("pace",near(S.pace(W,"2026-12-27"),-.4,.12),S.pace(W,"2026-12-27"));t("pace needs time",S.pace(W.slice(-5),"2026-12-27")===null);t("no weights",S.pace([],"2026-12-27")===null&&S.trend([]).length===0);
t("a gap counts",(()=>{const x=S.trend([{day:"2026-12-01",kg:70},{day:"2026-12-25",kg:68}]);return x[1].line<68.2})(),S.trend([{day:"2026-12-01",kg:70},{day:"2026-12-25",kg:68}]));
/* the real burn: ate 1,900 and lost 0.4 kg a week = 1,900 + 440 */
const D=Array.from({length:28},(_,i)=>({day:S.shift("2026-12-27",-i-1),kcal:1900+(R(i+99)-.5)*500}));let q=S.real(man,D,W,"2026-12-27",72.4);t("measured",near(q.measured,2340,130),q);t("between formula and measured",q.burn>q.formula&&q.burn<q.measured+5,q);q=S.real(man,D.slice(0,5),W,"2026-12-27",72.4);t("too few days",q.need===9||q.need>0,q);q=S.real(man,D.map((d,i)=>i%2?d:{...d,kcal:300}),W,"2026-12-27",72.4);t("half days left out",q.days===14&&near(q.food,1900,90),q);q=S.real(man,[],[],"2026-12-27",72.4);t("nothing yet",q.need===14,q);
console.log(ok+" right, "+bad+" wrong");
