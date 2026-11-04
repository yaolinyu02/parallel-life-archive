// 检查 T3（1990 年生）在少年阶段是否出现超出时代的名词
const fs = require("fs");
const path = require("path");

const j = JSON.parse(fs.readFileSync(path.join(__dirname, "t3-result.json"), "utf8"));
const t = j.data.timeline;

const terms = [
  ["微信", 2011], ["抖音", 2016], ["智能手机", 2010], ["直播", 2016], ["外卖", 2013],
  ["移动支付", 2010], ["支付宝", 2004], ["网购", 2003], ["微博", 2009], ["淘宝", 2003],
  ["网购", 2003], ["网约车", 2012], ["朋友圈", 2012], ["短视频", 2016], ["B站", 2009],
  ["京东", 2004], ["电竞", 2005], ["双十一", 2009], ["人工智能", 2010], ["大数据", 2012],
  ["共享单车", 2016], ["扫码", 2012], ["手机支付", 2012], ["QQ", 1999], ["网吧", 1997],
];

function scan(label, text) {
  const hits = [];
  for (const [word] of terms) {
    const i = text.indexOf(word);
    if (i >= 0) hits.push(`${word}@${label}`);
  }
  return hits;
}

const out = [];
for (const y of t.years) {
  if (y.age > 19) continue;
  const text = [y.keyEvent, y.annualReport, y.innerThought, y.goalProgress].join(" ");
  out.push(...scan(`岁${y.age}(${1990 + y.age})`, text));
}
for (const s of t.stages) {
  const start = parseInt(s.stageRange.split("-")[0], 10);
  if (start > 19) continue;
  out.push(...scan(`阶段${s.stageRange}(${1990 + start}起)`, `${s.summary} ${s.keyTurning}`));
}
console.log("少年阶段越界词:", out.length ? out.join(" | ") : "无");
const bioHits = scan("biography", j.data.lifeReview.biography);
console.log("biography 命中:", bioHits.length ? bioHits.join(" | ") : "无");
console.log("---- 0-14 岁关键年份原文 ----");
for (const y of t.years) {
  if (y.age > 14) continue;
  console.log(`[${y.age}岁/${1990 + y.age}] ${y.keyEvent} | ${y.annualReport}`);
}
