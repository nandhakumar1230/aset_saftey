const fs = require("fs");
const html = fs.readFileSync("lib/department-seo/pages/fire-safety__bsc-fire-industrial-safety.html", "utf8");
const a = html.indexOf('<section class="bsc-overview');
const b = html.indexOf("</section>", a);
let chunk = html.slice(a, b + 10).replace(/></g, ">\n<");
fs.writeFileSync("_tmp_ov2.html", chunk.slice(0, 4000));
console.log("overview chars", b - a);
