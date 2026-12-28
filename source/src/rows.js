/* what a row of each kind looks like, in the database and on the phone */
export const TABLES = {food: ["meja_food", "id"], moves: ["meja_moves", "id"], weights: ["meja_weights", "user_id,day"], dishes: ["meja_dishes", "id"], people: ["meja_people", "user_id"], body: ["meja_body", "user_id"]};
const COLUMNS = {food: "id user_id with_id day at food name look serving kcal qty part", moves: "id user_id day at move name met minutes kcal", weights: "user_id day kg", dishes: "id user_id food name look serving kcal", people: "user_id name target show_weight adds_moves", body: "user_id sex born height life aim pace burn typed"};
const NUM = ["kcal", "qty", "part", "met", "minutes", "kg", "target", "height", "life", "pace", "burn", "typed", "born"];
/* numbers as numbers and times in one way of writing, wherever a row comes from */
export const clean = (t, r) => { const o = {}; for (const c of COLUMNS[t].split(" ")) { let v = r[c] ?? null; if (v !== null && NUM.includes(c)) v = +v; if (c === "at" && v) v = new Date(v).toISOString(); o[c] = v; } return o; };
