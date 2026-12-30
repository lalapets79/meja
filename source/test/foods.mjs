/* the list of dishes and sports: every picture exists, nothing is there twice, the numbers make sense */
import fs from "fs";import {FOODS,FOOD_BY,MOVES,find,nameIn} from "../src/foods.js";const L=JSON.parse(fs.readFileSync(new URL("../src/looks.json",import.meta.url))).at,PARTS=new Set("rice noodles bread dishes veg western snacks sweet fruit drinks extras".split(" "));let bad=0;const seen={};
for(const f of FOODS){const e=[];if(seen[f.key])e.push("twice");seen[f.key]=1;if(!L[f.look])e.push("no look "+f.look);if(!(f.kcal>=0&&f.kcal<=900))e.push("kcal");if(!PARTS.has(f.part))e.push("part "+f.part);if(!/^[mge]$/.test(f.from))e.push("from");if(!f.serving||!f.name)e.push("empty");if(!nameIn(f,true))e.push("no Chinese name");if(e.length){bad++;console.log(f.key,e.join())}}
for(const m of MOVES)if(!(m.met>1&&m.met<20)||!m.name){bad++;console.log(m.key)}
console.log(FOODS.length,"foods,",MOVES.length,"sports,",bad,"wrong;",Object.entries(FOODS.reduce((a,f)=>(a[f.from]=(a[f.from]||0)+1,a),{})).join(" "));
for(const [q,k] of [["跳绳","rope"],["badminton","badminton"],["跑步","run"],["gym","gym"],["walk","walk"],["游泳","swim"]]){const r=find(MOVES,q)[0];if(!r||!r.key.startsWith(k)){bad++;console.log("✗",q,r&&r.key)}}
process.exit(bad?1:0);
