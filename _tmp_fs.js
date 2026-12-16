const fs = require("fs");
const html = fs.readFileSync("lib/department-seo/pages/fire-safety__bsc-fire-industrial-safety.html", "utf8");
const i = html.indexOf("bsc-hero");
const j = html.indexOf("bsc-overview");
let chunk = html.slice(Math.max(0, i - 80), j + 40);
chunk = chunk.replace(/></g, ">\n<");
fs.writeFileSync("_tmp_fs.html", chunk);
console.log("len", chunk.length);
