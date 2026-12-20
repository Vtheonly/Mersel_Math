import {readFileSync, writeFileSync, readdirSync} from "node:fs";
import {createHash} from "node:crypto";

// Include Vite's hashed files even for first visits directly to a lesson.
const files = readdirSync("dist/assets").filter(name => /\.(js|css)$/.test(name));
const hash = createHash("sha256");
for (const name of readdirSync("dist",{recursive:true}).sort()) {
  if (/\.(html|svg|js|css|png|json)$/.test(name)) hash.update(readFileSync("dist/"+name));
}
const worker = readFileSync("dist/sw.js","utf8")
  .replace("mersel-math-v14", "mersel-math-"+hash.digest("hex").slice(0,12))
  .replace("const CORE_ASSETS = [", "const CORE_ASSETS = [" + files.map(name=>JSON.stringify("/assets/"+name)+",").join(""));
writeFileSync("dist/sw.js",worker);
