// 检查 T5/T6 结果：人物去重、阶段越界、终年一致性、早期时代穿帮
const fs = require("fs");
const path = require("path");

function load(f) {
  return JSON.parse(fs.readFileSync(path.join(__dirname, f), "utf8"));
}

for (const name of ["t5", "t6"]) {
  const j = load(`${name}-result.json`);
  if (!j.success) {
    console.log(`${name}: FAIL ${j.error}`);
    continue;
  }
  const t = j.data.timeline;
  const lr = j.data.lifeReview;
  const persons = t.persons;
  const keys = persons.map((p) => `${p.name}|${p.relation}`);
  const dup = keys.filter((k, i) => keys.indexOf(k) !== i);
  const last = t.years[t.years.length - 1];
  const over = t.stages.filter((s) => parseInt(s.stageRange.split("-")[0], 10) > t.endAge);
  const beyond = t.years.filter((y) => y.age > t.endAge);
  const endWords = ["离世", "去世", "病逝", "身亡", "遇难", "心梗"];
  const word = endWords.find((w) => (last.keyEvent + last.annualReport + lr.closing).includes(w));

  console.log(`\n=== ${name} endAge=${t.endAge} years=${t.years.length} stages=${t.stages.length} chances=${t.chances.length}`);
  console.log(`persons=${persons.length} dup=${dup.length ? dup.join(",") : "无"}`);
  console.log(`persons: ${persons.map((p) => `${p.name}/${p.relation}/${p.lifecycle}`).join("; ")}`);
  console.log(`越界阶段=${over.length} 越界年份=${beyond.length} 终年词=${word || "缺失"}`);
  console.log(`last: ${last.age}岁 ${last.keyEvent} | ${last.annualReport}`);
  console.log(`closing(${lr.closing.length}): ${lr.closing}`);
  console.log(`bio(${lr.biography.length}) 首120字: ${lr.biography.slice(0, 120)}`);

  // 早年时代穿帮检查（0-24 岁，仅中文关键词）
  const banned = ["智能手机", "微信", "高铁", "互联网", "比特币", "直播", "外卖", "网约车", "二维码"];
  const early = t.years.filter((y) => y.age <= 24);
  const hits = [];
  for (const y of early) {
    const text = `${y.keyEvent}${y.annualReport}${y.innerThought}`;
    for (const b of banned) if (text.includes(b)) hits.push(`${y.age}岁:${b}`);
  }
  const bioEarly = banned.filter((b) => lr.biography.slice(0, 200).includes(b));
  console.log(`早期穿帮: ${hits.length ? hits.join(",") : "无"} | bio前200字: ${bioEarly.length ? bioEarly.join(",") : "无"}`);
}
