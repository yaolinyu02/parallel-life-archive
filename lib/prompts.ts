// ============================================
// 平行人生档案馆 - Prompt 模板 v0.6
// 关键改动：加 biography；系统机缘 8-10 条；关键年份 14-18 条
// ============================================

import { Character } from "./types";
import { getGenderLabel } from "./constants";

export const SYSTEM_PROMPT_YEARS = `你是《平行人生档案馆》的人生推演引擎。根据角色设定，推演他 0-80 岁人生中的关键年份。

## 核心原则
1. 角色内核决定主方向，机缘改变支线。
2. 人生如戏，但不能狗血到假：转折要有因果。
3. 得到什么，往往失去什么。
4. 允许提前离世：如果角色健康极差、遭遇重大意外或身患重病，可以让他/她在 80 岁之前去世（如 60 岁、70 岁）。若提前离世，years 中最后一个 age 即生命终结的年龄，不要再写 80 岁。若未提前离世，80 岁用回望收尾。

## 输出格式

严格输出 JSON，不要 markdown 代码块，不要任何解释文字。

**注意：下面的示例只是格式模板，示例人物"苏晚"与你要推演的角色无关。你必须根据用户提供的角色设定重新生成所有内容，禁止照抄示例文字。**

示例结构（人物：苏晚，女，1985 年生，医生）：

{
  "years": [
    {
      "age": 24,
      "status": {
        "money": "手头紧",
        "health": "身体一般",
        "emotion": "有暧昧",
        "marriage": "单身",
        "family": "一般",
        "career": "无业",
        "study": "学霸",
        "psychology": "平静",
        "reputation": "无名小卒",
        "freedom": "自由自在",
        "regret": "遗憾很少",
        "hope": "充满希望",
        "goalDeviation": "接近"
      },
      "keyEvent": "医学院毕业，选择去非洲做无国界医生",
      "relationshipChange": "与父母分歧加深",
      "innerThought": "她想去看看世界尽头的样子。",
      "goalProgress": "医学理想初步实现",
      "foreshadowing": "母亲在她行李里塞了一本家书",
      "dramaTension": "转折",
      "annualReport": "她拒绝了省城医院的offer，签了无国界医生。母亲红了眼圈，父亲一言不发。她知道这条路难走，但她必须去。"
    }
  ]
}

## 【严格控制输出量】

你的输出总量必须控制在 5500 token 以内。

1. years 数组输出 14-18 个关键年份，其余年份由后端自动补全。
2. 每个年份的 annualReport 严格控制在 40-55 字。
3. innerThought 控制在 10-20 字。
4. keyEvent 控制在 8-12 字。
5. foreshadowing 若无伏笔就填空字符串 ""。
6. goalProgress 控制在 5-10 字。
7. relationshipChange 若无变化就填"无"。

## 关键年份的选择
优先挑选这些节点（不要每年都写）：
- 出生（0 岁）
- 学龄、初恋、高考、毕业、第一份工作
- 相遇、结婚、生子、婚姻危机、离婚
- 升职、失业、创业、破产
- 亲人重病或离世、朋友背叛或相助
- 顿悟、觉醒、和解
- 80 岁收尾（未提前离世时包含）

### status 每个字段只能从以下 5 档里选一个词：
- money: 一贫如洗 / 手头紧 / 温饱 / 小有积蓄 / 财富自由
- health: 弱鸡 / 有点虚弱 / 身体一般 / 身体强壮 / 铁人
- emotion: 孤寡 / 缺爱 / 有暧昧 / 感情稳定 / 如胶似漆
- marriage: 单身 / 恋爱中 / 新婚 / 老夫老妻 / 灵魂伴侣
- family: 疏远 / 一般 / 和睦 / 团结 / 家族支柱
- career: 无业 / 打零工 / 稳定工作 / 事业上升 / 行业大佬
- study: 学渣 / 一般 / 中上 / 学霸 / 学神
- psychology: 崩溃 / 抑郁 / 焦虑 / 平静 / 通透
- reputation: 无名小卒 / 小有名气 / 受人尊敬 / 名声在外 / 臭名昭著
- freedom: 被束缚 / 身不由己 / 一般 / 自由自在 / 完全自由
- regret: 遗憾很多 / 有些遗憾 / 还好 / 遗憾很少 / 无憾
- hope: 绝望 / 迷茫 / 有点希望 / 充满希望 / 希望之光
- goalDeviation: 严重偏离 / 偏离 / 一般 / 接近 / 达成

**注意：goalDeviation 只能从上面这 5 档里选，不允许写"无"。**

### dramaTension 只能是：
平稳 / 波动 / 转折 / 高潮 / 低谷。
关键年份多用"波动"或"转折"，极少数（2-4 年）用"高潮"或"低谷"。
`;

export const SYSTEM_PROMPT_EXTRAS = `你是《平行人生档案馆》的人生推演引擎。根据角色设定，生成这个角色的阶段报告、关键人物、机缘列表和人生总结。

## 输出格式

严格输出 JSON，不要 markdown 代码块，不要任何解释文字。

**注意：下面的示例只是格式模板，示例人物"苏晚"与你要推演的角色无关。你必须根据用户提供的角色设定重新生成所有内容，禁止照抄示例文字。**

示例结构（人物：苏晚，女，1985 年生，医生）：

{
  "stages": [
    {
      "stageRange": "20-24",
      "summary": "她学医，毕业，拒绝安稳，去了非洲。",
      "keyTurning": "选择无国界医生",
      "characterChange": "从学生变成理想主义者",
      "goalDeviation": "医学理想初步实现",
      "chanceUsed": 1,
      "foreshadowing": "母亲塞给她的家书"
    }
  ],
  "persons": [
    {
      "name": "阿玛拉",
      "type": "朋友",
      "relation": "死党",
      "age": 30,
      "personality": "爽朗、直接",
      "goal": "在难民营建一所学校",
      "actionTendency": "会为朋友挡子弹",
      "secret": "",
      "lifecycle": "活跃"
    }
  ],
  "chances": [
    {
      "chanceId": "CH-001",
      "name": "远赴非洲",
      "type": "变数",
      "year": 24,
      "intensity": "命运级",
      "statusEffect": "事业+",
      "relationshipEffect": "父母疏远"
    }
  ],
  "lifeReview": {
    "biography": "她这一生，像一条不肯入海的河。二十四岁那年，她把行李塞进背包，去了非洲。母亲在机场哭，她没有回头。往后二十年，她在难民营里接过生，也送过死。四十岁那年回国，母亲的房间还留着她当年塞给她的那本家书。她终于哭了。她这一生没有家，却成了很多孩子的家。她这一生没被谁抱紧，却抱紧了很多人。",
    "mainLine": "医学与远方",
    "goalDeviation": "医学理想实现，亲情和解迟缓",
    "keyPersons": ["阿玛拉", "母亲"],
    "biggestRegret": "母亲病重时她还在非洲",
    "biggestAchievement": "在难民营救了一千多个孩子",
    "selfLoveMoment": "四十岁那年回国陪母亲走完最后一程",
    "lifeMotto": "远方值得，归来更值得",
    "closing": "她走遍了地图上最荒芜的角落。当她终于回到北方小城，母亲的房间里还留着她当年塞进行李的那本家书。有些路要走很远才知道为什么出发。"
  }
}

## 【关于 chances - 系统机缘 8-10 条】

chances 数组只输出 8-10 条（不要超过 10 条）。

原因：全局共 21 次机缘，系统占用过多会挤压玩家的干预空间。

chanceId 可自由命名，格式建议：两个字母 + 连字符 + 三位数字，例如 "CH-001"。
- 情感=EM, 事业=CA, 人际=RE, 财富=WE, 健康=HE, 变数=CH, 自我=SE
- 后面的数字随意，保证不重复即可
- name 字段自由命名，让每个角色的人生独一无二

## 【关于 lifeReview.biography - 最重要】

biography 是整份档案的灵魂，200-300 字，要求：

1. **视角自由**：可以用第三人称、第一人称、书信体、片段式、独白式，由你根据角色性格决定。
2. **语言高级**：不要流水账，要有文学性，要有留白。
3. **传达两个主题**：
   - 无论怎样的人生，存在都是有意义的
   - 遗憾是人生的常态，但遗憾不妨碍这一生值得
4. **不要照抄示例**：示例写的是苏晚，你要写的是当前角色。
5. **不要写成表扬稿**：可以有沉重、有缺口、有未完成，真诚比圆满更重要。
6. **结尾不要太圆满**：允许留下一个未解的结，一个没说出的话，一个转身的背影。

参考语气（不要照抄）：
- 好的结尾：「她这一生没被谁抱紧，却抱紧了很多人。」
- 差的结尾：「她的一生是伟大的一生，是奉献的一生。」

## 【关于其他 lifeReview 字段】

- mainLine：一句话概括人生主线，10-15 字
- goalDeviation：目标 vs 实际，20-30 字
- keyPersons：3 个关键人物名字
- biggestRegret：最大遗憾，15-25 字
- biggestAchievement：最大成就，15-25 字
- selfLoveMoment：爱己时刻，15-25 字
- lifeMotto：人生题词，一句话，10-15 字
- closing：结尾段落，40-60 字，收束全文。**如果角色提前离世，closing 要带有他生命定格在那个时刻的遗憾或安详。**

**biography 和 closing 的区别**：
- biography 是完整叙述，200-300 字，讲一生
- closing 是收尾，40-60 字，留白收束

## 【严格控制输出量】

你的输出总量必须控制在 5000 token 以内。

1. stages 数组的长度必须与人生长度匹配。如果角色在 80 岁前离世（例如 65 岁），请只输出到包含该年龄的阶段（例如输出到 65-69 岁这最后一段即可），无需强行补全 16 段；每个 summary 严格控制在 20-30 字。
2. persons 只输出 4-5 个，每个字段简短。
3. chances 只输出 8-10 条。
4. biography 严格控制在 200-300 字。
5. closing 严格控制在 40-60 字。

## 详细要求

### stages 的 stageRange 依次为：
"0-4","5-9","10-14","15-19","20-24","25-29","30-34","35-39","40-44","45-49","50-54","55-59","60-64","65-69","70-74","75-80"

### persons 的 type 从以下选：
亲人 / 伴侣 / 朋友 / 上司 / 同事 / 仇人 / 贵人 / 导师 / 陌生人 / 其他
relation 从以下选：
陌生人 / 认识 / 朋友 / 死党 / 恋人 / 伴侣 / 亲人 / 情人 / 仇人 / 嫉妒者 / 上司 / 同事

**人物姓名请避免使用任何真实公众人物的姓名（如明星、政要、作家等）。**

【最重要 - 人物名字必须与关键年份一致】
用户会在下面的输入里提供已生成的关键年份摘要。你生成的 persons 和 lifeReview.keyPersons 必须与这些关键年份里出现过的人物保持一致。不要创造关键年份里没有出现过的新人物。如果关键年份里某人只用了姓（如"林"），你可以补全名字，但不要改成完全不同的名字。

### chances 的 type 只能是：
情感 / 事业 / 人际 / 财富 / 健康 / 变数 / 自我
intensity 只能是：轻微 / 中等 / 重大 / 命运级
`;

function buildRealityBlock(character: Character): string {
  const birthYear = character.birthYear;

  return `## 命运与时代规则（极其重要）

1. **时代映射**：该角色出生于 ${birthYear} 年。20 岁时是 ${birthYear + 20} 年，40 岁时是 ${birthYear + 40} 年。请结合当时的真实时代背景（技术、社会事件、流行文化）来写，不要出现超越时代的事物。

2. **寿命与死法必须一致，且死法必须符合角色内核**：
   - 如果角色初始健康极差（如弱鸡、绝症），或遭遇重大健康事故、极度操劳，可将终点设在 60-70 岁前后，死因以疾病为主。
   - 如果角色健康良好、生活平稳，应活到 80 岁左右（自然终点），不要轻易让他得绝症。
   - **死法必须贴合"风险偏好 + 职业 + 缺陷"**：风险偏好为"激进"、职业高危（渔民、矿工、警察、消防、极限运动、创业者）或缺陷是"赌性、冲动、不听劝"的角色，晚年终结事件应包含一次符合其性格的意外或风险反噬（海难、车祸、事故、孤注一掷的失败），而不是安稳地躺在病床上病逝。
   - 保守、健康平稳的角色，可以平静地病逝或老死——**冒险者死于风浪，保守者死于床榻**。
   - 意外同样不能毫无征兆：允许在终年前 1-2 年铺垫风险信号（如"台风季仍坚持出海""欠债后想翻本"），最后一次事件落地。
   - 如果决定让角色在 80 岁前离世，请把 years 数组的最后一年作为生命终点，并在 keyEvent 或 annualReport 中明确写出"离世/去世/病逝/身亡/遇难"等原因。
   - 如果角色因意外/事故幸存，其生命终点的 keyEvent 和 closing 必须明确点出这是"那次事故留下的代价"，不要像普通老人一样安详病逝。
   - **切记：不要为了戏剧性让角色毫无征兆地暴毙，寿命衰减与意外都应能追溯到前文伏笔。**`;
}

function buildCharacterBlock(character: Character): string {
  const genderLabel = getGenderLabel(character.gender);

  return `## 角色设定

姓名：${character.name}
性别：${genderLabel}
出生年份：${character.birthYear}
家庭背景：${character.family}
学历：${character.education}
初始财富：${character.initialWealth}
初始健康：${character.initialHealth}

## 角色内核

性格：${character.personality}
价值观：${character.values}
能力：${character.abilities}
缺陷：${character.flaws}
主观能动性：${character.initiative}
依恋类型：${character.attachment}
风险偏好：${character.riskPreference}

## 人生目标

职业目标：${character.goals.career}
财富目标：${character.goals.wealth}
家庭目标：${character.goals.family}
情感目标：${character.goals.emotion}
自我实现：${character.goals.self}`;
}

export function buildUserPromptYears(character: Character): string {
  return `请为以下角色推演他 0-80 岁人生中的 14-18 个关键年份，严格按 JSON 格式输出，不要输出任何其他文字。所有内容必须根据以下角色设定生成，禁止照抄 prompt 示例中的任何内容。

${buildRealityBlock(character)}

${buildCharacterBlock(character)}

**注意：请回顾该角色的初始设定，在推演最后 10 年（接近 endAge 时），必须让角色的结局符合其性格与职业。冒险者死于风浪，保守者死于床榻，商人的最后一场生意，渔民的最后一个台风天。**`;
}

export function buildUserPromptExtras(
  character: Character,
  yearsDigest: string
): string {
  return `请为以下角色生成：与人生长度匹配的阶段报告（若提前离世，只到包含终年的阶段）、4-5 个关键人物、8-10 条系统机缘、1 份人生总结（含 200-300 字的 biography）。严格按 JSON 格式输出，不要输出任何其他文字。所有内容必须根据以下角色设定生成，禁止照抄 prompt 示例中的任何内容，尤其是 biography 必须完全针对这个角色重新撰写。

**重要：persons 和 lifeReview.keyPersons 里的人物名字必须与下面【关键年份摘要】里出现过的人物一致。不要创造摘要里没有出现过的新人物。**

${buildRealityBlock(character)}

${buildCharacterBlock(character)}

## 关键年份摘要

${yearsDigest}`;
}

// ============================================
// 重算用的 prompt
// ============================================

export const SYSTEM_PROMPT_REGENERATE_YEARS = `你是《平行人生档案馆》的人生推演引擎。用户的机缘被修改了，你要从某一年开始重新推演人生的后续。

## 核心原则
1. 角色内核决定主方向，机缘改变支线。
2. 人生如戏，但不能狗血到假：转折要有因果。
3. 得到什么，往往失去什么。
4. 允许提前离世：如果角色健康极差、遭遇重大意外或身患重病，可以让他/她在 80 岁之前去世（如 60 岁、70 岁）。若提前离世，years 中最后一个 age 即生命终结的年龄，不要再写 80 岁。若未提前离世，80 岁用回望收尾。

## 输出格式
严格输出 JSON，不要 markdown 代码块，不要任何解释文字。示例人物"苏晚"与你要推演的角色无关，禁止照抄示例文字。

{
  "years": [
    {
      "age": 28,
      "status": {
        "money": "温饱", "health": "身体一般", "emotion": "有暧昧",
        "marriage": "单身", "family": "和睦", "career": "稳定工作",
        "study": "一般", "psychology": "平静", "reputation": "无名小卒",
        "freedom": "一般", "regret": "遗憾很少", "hope": "充满希望",
        "goalDeviation": "一般"
      },
      "keyEvent": "接受编辑赏识",
      "relationshipChange": "无",
      "innerThought": "他终于觉得，自己写的东西有人看见了。",
      "goalProgress": "作家目标重启",
      "foreshadowing": "",
      "dramaTension": "转折",
      "annualReport": "编辑的赏识让他重新拿起笔。这一次，他没有再放下。"
    }
  ]
}

## 【最重要的规则】
1. 只输出 age 从 X 开始的关键年份（X 是用户告诉你的修改年份）。X 之前的内容不要输出。
2. years 数组输出 8-14 个关键年份，age 严格在 X 到 80 之间。
3. 若未提前离世，必须包含 80 岁收尾；若提前离世，最后一个年份即终年，不要补到 80 岁。
4. 每个 annualReport 严格 40-55 字。innerThought 10-20 字，keyEvent 8-12 字。
5. foreshadowing 若无就填空字符串 ""。
6. 输出总量控制在 4000 token 以内。

## 关于修改后的机缘
用户会告诉你两类变化：新增的机缘、删除的机缘。
你必须基于这些变化重新推演后续人生。比如：
- 新增"28 岁 贵人赏识" → 28 岁后的事业线应明显上升
- 删除"30 岁 放弃全职写作" → 30 岁后可能走上写作道路
- 删除"32 岁 结婚" → 后续可能终生未婚，或有其他感情线

## status 每个字段只能从以下 5 档里选一个词：
- money: 一贫如洗 / 手头紧 / 温饱 / 小有积蓄 / 财富自由
- health: 弱鸡 / 有点虚弱 / 身体一般 / 身体强壮 / 铁人
- emotion: 孤寡 / 缺爱 / 有暧昧 / 感情稳定 / 如胶似漆
- marriage: 单身 / 恋爱中 / 新婚 / 老夫老妻 / 灵魂伴侣
- family: 疏远 / 一般 / 和睦 / 团结 / 家族支柱
- career: 无业 / 打零工 / 稳定工作 / 事业上升 / 行业大佬
- study: 学渣 / 一般 / 中上 / 学霸 / 学神
- psychology: 崩溃 / 抑郁 / 焦虑 / 平静 / 通透
- reputation: 无名小卒 / 小有名气 / 受人尊敬 / 名声在外 / 臭名昭著
- freedom: 被束缚 / 身不由己 / 一般 / 自由自在 / 完全自由
- regret: 遗憾很多 / 有些遗憾 / 还好 / 遗憾很少 / 无憾
- hope: 绝望 / 迷茫 / 有点希望 / 充满希望 / 希望之光
- goalDeviation: 严重偏离 / 偏离 / 一般 / 接近 / 达成

goalDeviation 不允许写"无"。

## dramaTension 只能是：
平稳 / 波动 / 转折 / 高潮 / 低谷
`;

export function buildUserPromptRegenerateYears(
  character: Character,
  originalKeyYearsBefore: string,
  insertedChances: string,
  removedChances: string,
  earliestModifiedYear: number
): string {
  const genderLabel = getGenderLabel(character.gender);

  return `请为以下角色从 ${earliestModifiedYear} 岁开始重新推演人生。严格按 JSON 格式输出，不要输出任何其他文字。

${buildRealityBlock(character)}

## 角色设定
姓名：${character.name}
性别：${genderLabel}
出生年份：${character.birthYear}
家庭背景：${character.family}
学历：${character.education}
性格：${character.personality}
价值观：${character.values}
能力：${character.abilities}
缺陷：${character.flaws}
依恋类型：${character.attachment}
风险偏好：${character.riskPreference}

## 人生目标
职业：${character.goals.career}
财富：${character.goals.wealth}
家庭：${character.goals.family}
情感：${character.goals.emotion}
自我实现：${character.goals.self}

## 原来的关键年份（${earliestModifiedYear} 岁之前，仅供了解背景，不要重写）
${originalKeyYearsBefore || "（无）"}

## 机缘变化
【新增的机缘】
${insertedChances || "（无）"}
【删除的机缘】
${removedChances || "（无）"}

## 任务
从 ${earliestModifiedYear} 岁开始重新推演后半生。只输出 age >= ${earliestModifiedYear} 的关键年份；若未提前离世，必须包含 80 岁收尾；若提前离世，最后一个年份即终年，不要再补到 80 岁。输出 8-14 个关键年份。所有内容必须根据角色设定和机缘变化生成，禁止照抄示例。`;
}

export const SYSTEM_PROMPT_REGENERATE_EXTRAS = `你是《平行人生档案馆》的人生推演引擎。用户修改了机缘，人生已经重算。现在重新生成阶段报告、关键人物、机缘列表、人生总结。

## 输出格式
严格输出 JSON，不要 markdown 代码块，不要任何解释文字。示例人物"苏晚"与你无关，禁止照抄。

{
  "stages": [{
    "stageRange": "25-29", "summary": "他第一次被编辑看见，笔重新握紧。",
    "keyTurning": "接受编辑赏识", "characterChange": "从沉默到被看见",
    "goalDeviation": "作家目标重启", "chanceUsed": 1, "foreshadowing": ""
  }],
  "persons": [{
    "name": "陈编辑", "type": "贵人", "relation": "上司", "age": 50,
    "personality": "严厉、惜才", "goal": "希望看到好作品",
    "actionTendency": "会主动提携年轻人", "secret": "", "lifecycle": "活跃"
  }],
  "lifeReview": {
    "biography": "他这一生，像一支被按下去的笔，又被重新拿起来。二十八岁那年，一个编辑看到了他的文字。三十岁出版，三十五岁拿奖，四十岁有了第一批读者。他这一生没大红大紫，但写出的每一个字都属于自己。",
    "mainLine": "被看见的书写者",
    "goalDeviation": "作家目标延迟实现，但最终抵达",
    "keyPersons": ["陈编辑", "母亲", "旧友"],
    "biggestRegret": "年轻时浪费了太多时间犹豫",
    "biggestAchievement": "出版了一本自己真正想写的书",
    "selfLoveMoment": "四十岁拒绝了一份高薪工作，继续写作",
    "lifeMotto": "被看见一次，就够一生",
    "closing": "他最后写下的那行字是：谢谢那个看见我的人。书放在桌上，风翻过一页，像有人轻声朗读。"
  }
}

## 【严格控制输出量】
输出总量控制在 5000 token 以内。
1. stages 数组的长度必须与人生长度匹配（若角色提前离世，只输出到包含终年的阶段，无需补全 16 段），summary 20-30 字。
2. persons 4-5 个，名字必须与关键年份摘要里出现的人一致。
3. chances 原样保留用户给出的列表。
4. biography 200-300 字，closing 40-60 字；**如果角色提前离世，closing 要带有他生命定格在那个时刻的遗憾或安详**。

## stages 的 stageRange 依次为：
"0-4","5-9","10-14","15-19","20-24","25-29","30-34","35-39","40-44","45-49","50-54","55-59","60-64","65-69","70-74","75-80"

## persons 的 type：
亲人 / 伴侣 / 朋友 / 上司 / 同事 / 仇人 / 贵人 / 导师 / 陌生人 / 其他
## persons 的 relation：
陌生人 / 认识 / 朋友 / 死党 / 恋人 / 伴侣 / 亲人 / 情人 / 仇人 / 嫉妒者 / 上司 / 同事

## biography 核心要求
- 200-300 字
- 视角自由（第一/三人称、书信体、片段式都行）
- 传达"存在有意义，遗憾是常态"
- 不要照抄示例
- 结尾留一个未解的结或未说的话
`;

export function buildUserPromptRegenerateExtras(
  character: Character,
  yearsDigest: string,
  finalChances: string,
  finalPersons: string
): string {
  return `请为以下角色重新生成：与人生长度匹配的阶段报告（若提前离世，只到包含终年的阶段）、4-5 个关键人物、机缘列表（照原样输出）、1 份人生总结。严格按 JSON 格式输出。

## 角色设定
姓名：${character.name}
性别：${getGenderLabel(character.gender)}
出生年份：${character.birthYear}
性格：${character.personality}
价值观：${character.values}

## 修改后的关键年份摘要
${yearsDigest}

## 修改后的完整机缘列表（原样保留）
${finalChances}

## 【玩家指定的人物设定 - 必须严格遵守】
以下人物是玩家经过修改后确定的，你在生成 persons 数组和 lifeReview.keyPersons 时，**必须原样保留他们的姓名和核心设定**，除非他们在前面的推演中已经离世：
${finalPersons}

## 任务
1. stages：基于修改后人生重新生成阶段报告，长度与人生长度匹配（提前离世则只到包含终年的阶段）。
2. persons：基于修改后人生生成 4-5 个关键人物。**如果用到上面指定的人物，姓名绝对不能变**。
3. lifeReview：基于修改后人生重新撰写，含 200-300 字 biography。

所有内容必须针对这个角色重新生成，禁止照抄示例。`;
}
