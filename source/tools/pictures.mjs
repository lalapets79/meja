/* Photographs every 3D dish for the lists: writes looks.webp next to the site and src/looks.json. Needs Google Chrome on this computer.
   npm run pictures      (or CHROME=/path/to/chrome npm run pictures) */
import {chromium} from "playwright-core"; import {build} from "esbuild"; import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import {fileURLToPath} from "node:url";
const here = path.dirname(path.dirname(fileURLToPath(import.meta.url))), site = fs.existsSync(path.join(here, "site")) ? path.join(here, "site") : path.dirname(here);
const {outputFiles: [js]} = await build({entryPoints: [path.join(here, "tools/icons.js")], bundle: true, minify: true, format: "iife", write: false});
const page0 = '<!DOCTYPE html><meta charset=utf-8><canvas width=64 height=64 style="width:64px;height:64px"></canvas><script src="/icons.js"></script>';
const srv = http.createServer((q, a) => { a.writeHead(200, {"content-type": q.url === "/icons.js" ? "text/javascript" : "text/html"}); a.end(q.url === "/icons.js" ? js.text : page0); }).listen(0); await new Promise((r) => srv.once("listening", r));
const b = await chromium.launch(process.env.CHROME ? {executablePath: process.env.CHROME, args: ["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]} : {channel: "chrome"}), p = await b.newPage(); p.on("pageerror", (e) => console.log("error:", e.message));
await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForFunction(() => window.result, null, {timeout: 6e5}); const r = await p.evaluate(() => window.result);
fs.writeFileSync(path.join(site, "looks.webp"), Buffer.from(r.webp.split(",")[1], "base64")); fs.writeFileSync(path.join(here, "src/looks.json"), JSON.stringify({cols: r.cols, rows: r.rows, at: r.meta})); console.log(Object.keys(r.meta).length + " dishes photographed. Now run ./build.sh"); await b.close(); srv.close();
