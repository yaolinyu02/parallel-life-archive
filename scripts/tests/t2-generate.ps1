# 0.18.0 边缘测试 T2：健康差 + 65-70 岁预期早逝
# 直接调用本地 dev 的 /api/generate（与界面同一条管线），只做一次真实调用。
$json = @'
{
  "name": "周素芬",
  "gender": "female",
  "birthYear": 1958,
  "family": "丧偶独居，有一子在外地，关系疏远",
  "education": "小学",
  "initialWealth": "拮据",
  "initialHealth": "差",
  "personality": "沉默、坚韧、习惯独自消化痛苦",
  "values": "家庭平安",
  "abilities": "缝纫、操持家务",
  "flaws": "讳疾忌医",
  "initiative": "低",
  "attachment": "强",
  "riskPreference": "保守",
  "goals": {
    "career": "守住裁缝铺",
    "wealth": "攒够养老钱",
    "family": "与儿子和解",
    "emotion": "有个伴",
    "self": "安静终老"
  }
}
'@

$sw = [System.Diagnostics.Stopwatch]::StartNew()
$r = Invoke-RestMethod -Uri "http://localhost:3000/api/generate" -Method POST -Body $json -ContentType "application/json" -TimeoutSec 240
$sw.Stop()
$r | ConvertTo-Json -Depth 8 | Out-File -FilePath "scripts/tests/t2-result.json" -Encoding utf8

$d = $r.data
$years = $d.years
$last = $years | Select-Object -Last 1
$deathWords = @("离世","去世","逝世","身亡","病逝","安息","终年")
$lastText = "$($last.keyEvent) $($last.annualReport)"
$hit = ($deathWords | Where-Object { $lastText.Contains($_) }) -join ","

"ok=" + $r.success + " elapsed=" + $sw.Elapsed.TotalSeconds.ToString("0.0") + "s"
"years=" + $years.Count + " lastAge=" + $last.age + " keywordInLast=[" + $hit + "]"
"lastKeyEvent=" + $last.keyEvent
"stages=" + $d.stages.Count + " ranges=" + (($d.stages | ForEach-Object { $_.stageRange }) -join ",")
"persons=" + $d.persons.Count + " chances=" + $d.chances.Count
"closing=" + $d.lifeReview.closing
"biographyLen=" + $d.lifeReview.biography.Length
