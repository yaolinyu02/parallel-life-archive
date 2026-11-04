// 把 t2-result.json 里被 PowerShell 5.1 按 Latin-1 解码成乱码的中文还原为 UTF-8
const fs = require("fs");
const path = require("path");

const raw = fs.readFileSync(path.join(__dirname, "t2-result.json"), "utf8").replace(/^\uFEFF/, "");
const j = JSON.parse(raw);

function looksMojibake(s) {
  return /[ÃÂåæçèé]/.test(s) && /[åæçèé]/.test(s);
}
function fix(s) {
  if (typeof s !== "string" || !looksMojibake(s)) return s;
  const once = Buffer.from(s, "latin1").toString("utf8");
  return once;
}
function walk(v) {
  if (typeof v === "string") return fix(v);
  if (Array.isArray(v)) return v.map(walk);
  if (v && typeof v === "object") {
    const o = {};
    for (const k of Object.keys(v)) o[k] = walk(v[k]);
    return o;
  }
  return v;
}

const fixed = walk(j);
fs.writeFileSync(path.join(__dirname, "t2-result-fixed.json"), JSON.stringify(fixed, null, 2), "utf8");

const t = fixed.data.timeline;
const lr = fixed.data.lifeReview;
const last = t.years[t.years.length - 1];
const words = ["离世", "去世", "逝世", "身亡", "病逝", "安息", "终年"];
const text = `${last.keyEvent} ${last.annualReport}`;
const hit = words.filter((w) => text.includes(w));
console.log("endAge=", t.endAge, "years=", t.years.length, "lastAge=", last.age, "hit=", hit.join(","));
console.log("lastKeyEvent=", last.keyEvent);
console.log("lastReport=", last.annualReport);
console.log("stageRanges=", t.stages.map((s) => s.stageRange).join(","));
console.log("persons=", t.persons.map((p) => `${p.name}/${p.lifecycle}`).join(" | "));
console.log("closing=", lr.closing);
console.log("chances=", t.chances.length);
