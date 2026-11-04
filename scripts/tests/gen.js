// 通用生成脚本：node gen.js <body.json> <out.json>
// 直接 POST 本地 dev 的 /api/generate（与界面同一管线），node 原生按 UTF-8 解析，避免 PowerShell 5.1 乱码。
const fs = require("fs");
const path = require("path");

const bodyPath = process.argv[2];
const outPath = process.argv[3];
if (!bodyPath || !outPath) {
  console.error("用法: node gen.js <body.json> <out.json>");
  process.exit(1);
}

(async () => {
  const body = fs.readFileSync(path.join(__dirname, bodyPath), "utf8");
  const t0 = Date.now();
  const res = await fetch("http://localhost:3000/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  });
  const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
  const json = await res.json();
  fs.writeFileSync(path.join(__dirname, outPath), JSON.stringify(json, null, 2), "utf8");
  if (!json.success) {
    console.log(`FAIL status=${res.status} elapsed=${elapsed}s error=${json.error}`);
    process.exit(2);
  }
  const t = json.data.timeline;
  const lr = json.data.lifeReview;
  const last = t.years[t.years.length - 1];
  console.log(`ok elapsed=${elapsed}s endAge=${t.endAge} years=${t.years.length} stages=${t.stages.length} chances=${t.chances.length} persons=${t.persons.length}`);
  console.log(`stages=${t.stages.map((s) => s.stageRange).join(",")}`);
  console.log(`lastAge=${last.age} keyEvent=${last.keyEvent}`);
  console.log(`closingLen=${lr.closing.length} bioLen=${lr.biography.length}`);
})();
