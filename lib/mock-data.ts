// ============================================
// 平行人生档案馆 - 假数据 v0.1
// 角色：林远
// 用法：MVP 阶段前端用假数据跑通流程，不接后端
// ============================================

import {
  Character,
  Timeline,
  YearSnapshot,
  StageReport,
  Person,
  ChanceEvent,
  Branch,
  LifeReview,
  Status,
} from "./types";
import { TOTAL_CHANCE } from "./constants";

// ---------- 通用状态模板 ----------

const baseStatus: Status = {
  money: "温饱",
  health: "身体一般",
  emotion: "孤寡",
  marriage: "单身",
  family: "和睦",
  career: "稳定工作",
  study: "一般",
  psychology: "焦虑",
  reputation: "无名小卒",
  freedom: "一般",
  regret: "有些遗憾",
  hope: "有点希望",
  goalDeviation: "偏离",
};

// ---------- 角色：林远 ----------

export const mockCharacter: Character = {
  id: "char_001",
  name: "林远",
  gender: "male",
  birthYear: 1990,
  family: "小城市普通职工家庭，父母健在，有一个小 3 岁的妹妹",
  education: "本科中文系",
  initialWealth: "普通",
  initialHealth: "一般",
  personality: "内向、谨慎、敏感、念旧",
  values: "家庭优先",
  abilities: "写作强，社交弱，智力中上，情商中，体力一般",
  flaws: "拖延、回避冲突",
  initiative: "遇挫先退缩，但内心不甘，若有人推一把会反弹",
  attachment: "焦虑型",
  riskPreference: "保守",
  goals: {
    career: "成为作家，出版一本书",
    wealth: "温饱以上即可",
    family: "35 岁前结婚",
    emotion: "找到一个理解自己的人",
    self: "写出一本不后悔的书",
  },
};

// ---------- 关键年份覆盖 ----------

const yearOverrides: Record<number, Partial<YearSnapshot>> = {
  0: {
    keyEvent: "出生在小城市，父母是普通职工",
    innerThought: "他还不知道，这个世界会给他什么。",
    dramaTension: "平稳",
    annualReport: "他出生在一个普通的春天。父母抱着他，觉得日子有了盼头。",
  },
  7: {
    keyEvent: "上小学，第一次接触作文",
    innerThought: "他发现自己喜欢把心里的话写下来。",
    dramaTension: "平稳",
    annualReport: "他第一次在作文本上写下自己的名字，老师夸他写得好。那一刻他记住了笔尖划过纸面的声音。",
  },
  16: {
    keyEvent: "上高中，暗恋同桌",
    innerThought: "他不敢说，只是把她的名字写进日记。",
    dramaTension: "波动",
    annualReport: "他喜欢上同桌，却一个字也没说。日记本里写满了她的名字，然后又被划掉。",
  },
  19: {
    keyEvent: "考上中文系",
    innerThought: "他想，也许从这里，能走到作家那条路。",
    dramaTension: "波动",
    annualReport: "他离开小城，去了省城的大学。中文系的第一堂课，他坐在最后一排，觉得自己离梦想近了一点。",
  },
  22: {
    keyEvent: "进入出版社做编辑",
    innerThought: "稳定，是他给父母最好的交代。",
    dramaTension: "转折",
    annualReport: "他进入出版社做编辑。工作体面、稳定，父母放心了，可他心里知道，这不是他真正想要的那种写作。",
  },
  26: {
    keyEvent: "遇到周雨",
    innerThought: "他第一次觉得，有人真的愿意听他说话。",
    dramaTension: "转折",
    annualReport: "他在一次书展上遇到周雨。她喜欢他写在便签上的几句话，主动要了联系方式。他觉得自己被看见了。",
  },
  28: {
    keyEvent: "晋升机会被同事抢走",
    relationshipChange: "同事 → 对手",
    innerThought: "他沉默地接受了，但夜里翻来覆去。",
    goalProgress: "作家目标停滞，结婚目标进行中",
    foreshadowing: "周雨鼓励他继续写作",
    dramaTension: "波动",
    annualReport: "出版社内部晋升名额被同事拿走。林远没有争，只是沉默地接受了。周雨鼓励他继续写作，但他总说再等等。",
  },
  30: {
    keyEvent: "放弃全职写作，转做稳定编辑",
    innerThought: "他告诉自己，这是成熟。",
    goalProgress: "作家目标失败，结婚目标接近",
    dramaTension: "低谷",
    annualReport: "他正式放弃了全职写作的念头，转做稳定编辑。他对周雨说，这样挺好。周雨笑了笑，没有说话。",
  },
  32: {
    keyEvent: "与周雨结婚",
    relationshipChange: "恋人 → 伴侣",
    innerThought: "他觉得，这就是他想要的生活。",
    goalProgress: "结婚目标达成，作家目标停滞",
    dramaTension: "高潮",
    annualReport: "他和周雨结婚了。婚礼不大，来的都是熟人。他站在台上说，以后我会好好照顾你。那一刻他是真心的。",
  },
  35: {
    keyEvent: "孩子出生",
    relationshipChange: "伴侣 → 亲人",
    innerThought: "他第一次觉得，自己真的成了一个大人。",
    goalProgress: "家庭目标达成，作家目标停滞",
    dramaTension: "高潮",
    annualReport: "孩子出生。他抱着那个小小的生命，忽然明白了什么叫责任。写作的事，被他收进了抽屉。",
  },
  40: {
    keyEvent: "后悔但生活安稳",
    innerThought: "他偶尔会想，如果当年坚持写下去会怎样。",
    goalProgress: "家庭目标达成，作家目标失败",
    foreshadowing: "抽屉里那本没写完的稿子",
    dramaTension: "低谷",
    annualReport: "四十岁那年，他翻出抽屉里的旧稿子，看了很久。然后合上，放回去。窗外的孩子在喊爸爸，他应了一声，走了出去。",
  },
  50: {
    keyEvent: "孩子长大，他开始重读旧书",
    innerThought: "他不再想成为作家，但还喜欢文字。",
    dramaTension: "平稳",
    annualReport: "孩子上了高中，他重新翻起年轻时读过的书。不为写，只为那份熟悉的味道。",
  },
  60: {
    keyEvent: "退休，开始整理旧稿",
    innerThought: "他想，也许可以给孩子留点什么。",
    dramaTension: "转折",
    annualReport: "退休那年，他把所有旧稿子整理成一本小册子，印了几十份，只给家人和朋友。没有出版，但他觉得完成了一件事。",
  },
  70: {
    keyEvent: "周雨退休，两人常去公园",
    innerThought: "他想，这就是他的一生。",
    dramaTension: "平稳",
    annualReport: "他和周雨每天去公园散步。偶尔说起年轻时的事，两个人都笑。他不后悔了。",
  },
  80: {
    keyEvent: "回望一生",
    innerThought: "他想，安稳也是一种勇气。",
    dramaTension: "平稳",
    annualReport: "八十岁那年，他坐在阳台的藤椅上，看了一下午的云。他觉得，这一生，值了。",
  },
};

// ---------- 生成 0-80 岁年度快照 ----------

function buildYears(): YearSnapshot[] {
  const years: YearSnapshot[] = [];
  for (let age = 0; age <= 80; age++) {
    const override = yearOverrides[age];
    years.push({
      id: `y_${String(age).padStart(3, "0")}`,
      age,
      status: { ...baseStatus },
      keyEvent: override?.keyEvent ?? "平淡的一年",
      relationshipChange: override?.relationshipChange ?? "无",
      innerThought: override?.innerThought ?? "日子一天天过去。",
      goalProgress: override?.goalProgress ?? "目标缓慢推进",
      foreshadowing: override?.foreshadowing ?? "",
      dramaTension: override?.dramaTension ?? "平稳",
      annualReport: override?.annualReport ?? "这一年，日子平淡，没有值得特别记住的事。",
      ...override,
    });
  }
  return years;
}

// ---------- 阶段报告 ----------

export const mockStages: StageReport[] = [
  {
    id: "s_0_4",
    stageRange: "0-4",
    summary: "他在小城长大，父母上班，妹妹还小。世界很小，但很安全。",
    keyTurning: "出生",
    characterChange: "无",
    goalDeviation: "无",
    chanceUsed: 0,
    foreshadowing: "父母希望他将来安稳",
  },
  {
    id: "s_20_24",
    stageRange: "20-24",
    summary: "他走进出版社，梦想暂时被收进抽屉。",
    keyTurning: "进入出版社做编辑",
    characterChange: "从学生变成职场新人",
    goalDeviation: "作家目标暂缓",
    chanceUsed: 1,
    foreshadowing: "他的写作能力被同事注意到",
  },
  {
    id: "s_25_29",
    stageRange: "25-29",
    summary: "他在出版社站稳了脚跟，却离作家梦越来越远。爱情来了，野心却睡了。",
    keyTurning: "遇到周雨、晋升被抢",
    characterChange: "从不甘到沉默",
    goalDeviation: "作家目标停滞",
    chanceUsed: 2,
    foreshadowing: "周雨鼓励他继续写作",
  },
  {
    id: "s_30_34",
    stageRange: "30-34",
    summary: "他结婚、生子、放弃写作。他告诉自己，这就是成熟。",
    keyTurning: "放弃写作、结婚",
    characterChange: "从追梦到认命",
    goalDeviation: "作家目标失败，家庭目标达成",
    chanceUsed: 3,
    foreshadowing: "抽屉里的旧稿子",
  },
  {
    id: "s_35_39",
    stageRange: "35-39",
    summary: "孩子出生，他成了一个大人。写作的事，被彻底收起来。",
    keyTurning: "孩子出生",
    characterChange: "从个人到家庭",
    goalDeviation: "作家目标失败",
    chanceUsed: 1,
    foreshadowing: "他偶尔会梦见自己在写书",
  },
  {
    id: "s_40_44",
    stageRange: "40-44",
    summary: "四十岁那年，他翻出旧稿子，看了很久，然后合上。",
    keyTurning: "后悔但生活安稳",
    characterChange: "从后悔到接受",
    goalDeviation: "作家目标失败",
    chanceUsed: 1,
    foreshadowing: "抽屉里那本没写完的稿子",
  },
  {
    id: "s_60_64",
    stageRange: "60-64",
    summary: "退休那年，他把旧稿子整理成小册子，印了几十份，只给家人和朋友。",
    keyTurning: "整理旧稿",
    characterChange: "从遗憾到释怀",
    goalDeviation: "作家目标以另一种方式达成",
    chanceUsed: 0,
    foreshadowing: "小册子成了家里的传家宝",
  },
];

// ---------- 人物 ----------

export const mockPersons: Person[] = [
  {
    id: "p_001",
    name: "父亲",
    type: "亲人",
    relation: "亲人",
    age: 60,
    personality: "沉默、务实",
    goal: "希望儿子安稳",
    actionTendency: "不多说，但会支持",
    lifecycle: "活跃",
  },
  {
    id: "p_002",
    name: "母亲",
    type: "亲人",
    relation: "亲人",
    age: 58,
    personality: "温柔、操心",
    goal: "希望儿子成家立业",
    actionTendency: "常常打电话",
    lifecycle: "活跃",
  },
  {
    id: "p_003",
    name: "妹妹",
    type: "亲人",
    relation: "亲人",
    age: 25,
    personality: "活泼、直率",
    goal: "希望哥哥开心",
    actionTendency: "偶尔吐槽，但很护他",
    lifecycle: "活跃",
  },
  {
    id: "p_004",
    name: "周雨",
    type: "伴侣",
    relation: "伴侣",
    age: 28,
    personality: "温柔、独立、有主见",
    goal: "希望林远继续写作",
    actionTendency: "鼓励他，但也需要被关心",
    secret: "她其实也有一个没实现的梦想",
    lifecycle: "活跃",
  },
  {
    id: "p_005",
    name: "陈老师",
    type: "贵人",
    relation: "同事",
    age: 50,
    personality: "严厉、惜才",
    goal: "希望看到好作品",
    actionTendency: "会主动提携有才华的年轻人",
    lifecycle: "活跃",
  },
  {
    id: "p_006",
    name: "孩子",
    type: "亲人",
    relation: "亲人",
    age: 5,
    personality: "天真、活泼",
    goal: "无",
    actionTendency: "依赖父母",
    lifecycle: "出场",
  },
];

// ---------- 机缘 ----------

export const mockChances: ChanceEvent[] = [
  {
    id: "ci_001",
    chanceId: "EM-J01",
    name: "进入出版社",
    type: "事业",
    year: 22,
    intensity: "中等",
    source: "系统",
    consumesCount: true,
    statusEffect: "事业 +，金钱 +",
    relationshipEffect: "父母安心",
  },
  {
    id: "ci_002",
    chanceId: "EM-001",
    name: "遇到周雨",
    type: "情感",
    year: 26,
    intensity: "重大",
    source: "系统",
    consumesCount: true,
    statusEffect: "情感 +，心理 +",
    relationshipEffect: "陌生人 → 恋人",
  },
  {
    id: "ci_003",
    chanceId: "EM-J04",
    name: "晋升被抢",
    type: "事业",
    year: 28,
    intensity: "中等",
    source: "系统",
    consumesCount: true,
    statusEffect: "事业 -，心理 -",
    relationshipEffect: "同事 → 对手",
  },
  {
    id: "ci_004",
    chanceId: "EM-S05",
    name: "放弃全职写作",
    type: "自我",
    year: 30,
    intensity: "重大",
    source: "系统",
    consumesCount: true,
    statusEffect: "事业 -，心理 -",
    relationshipEffect: "家庭 +",
  },
  {
    id: "ci_005",
    chanceId: "EM-008",
    name: "与周雨结婚",
    type: "情感",
    year: 32,
    intensity: "重大",
    source: "系统",
    consumesCount: true,
    statusEffect: "情感 +，家庭 +",
    relationshipEffect: "恋人 → 伴侣",
  },
  {
    id: "ci_006",
    chanceId: "EM-010",
    name: "孩子出生",
    type: "情感",
    year: 35,
    intensity: "命运级",
    source: "系统",
    consumesCount: true,
    statusEffect: "家庭 +，自由 -",
    relationshipEffect: "伴侣 → 亲人",
  },
  {
    id: "ci_007",
    chanceId: "EM-S07",
    name: "后悔但生活安稳",
    type: "自我",
    year: 40,
    intensity: "中等",
    source: "系统",
    consumesCount: true,
    statusEffect: "心理 -",
    relationshipEffect: "无",
  },
];

// ---------- 时间线（原人生） ----------

export const mockTimeline: Timeline = {
  id: "tl_001",
  characterId: "char_001",
  branchId: "br_001",
  branchName: "原人生",
  chanceUsed: mockChances.length,
  chanceRemaining: TOTAL_CHANCE - mockChances.length,
  endAge: 80,
  years: buildYears(),
  stages: mockStages,
  persons: mockPersons,
  chances: mockChances,
};

// ---------- 分支 ----------

export const mockBranchA: Branch = {
  id: "br_001",
  name: "原人生",
  summary: {
    career: "稳定编辑，未出版",
    marriage: "32 岁结婚，维持",
    family: "有孩子，完整",
    psychology: "安稳但后悔",
    biggestRegret: "没写出东西",
    biggestAchievement: "家庭完整",
  },
};

export const mockBranchB: Branch = {
  id: "br_002",
  name: "编辑赏识",
  parentBranchId: "br_001",
  modifiedYear: 28,
  summary: {
    career: "小有名气，畅销作家",
    marriage: "33 岁离婚，45 岁再遇伴侣",
    family: "无孩子，孤独较多",
    psychology: "成就但痛苦",
    biggestRegret: "失去周雨",
    biggestAchievement: "成为作家",
  },
};

// ---------- 一生回望 ----------

export const mockLifeReviewA: LifeReview = {
  biography:
    "他这一生，都在小城里，离书桌很近，离文学很远。二十二岁进出版社，二十六岁遇见周雨，三十岁把写作收进抽屉，三十二岁结婚，三十五岁做了父亲。他不是没有挣扎过，只是每一次都选了更安稳的那条路。四十岁那年他翻出旧稿，看了很久，然后合上。六十岁退休，他把所有旧稿印成一本小册子，只给家人和朋友。没有出版，但他觉得完成了一件事。他这一生没有成为作家，却成了一个可靠的人。有些梦想没有实现，可日子照样值得。",
  mainLine: "写作与家庭",
  goalDeviation: "作家目标失败，家庭目标达成",
  keyPersons: ["周雨", "父母", "孩子"],
  biggestRegret: "没写出东西",
  biggestAchievement: "家庭完整",
  selfLoveMoment: "28 岁选择安稳",
  lifeMotto: "安稳也是一种勇气",
  closing:
    "他站在人生的傍晚，回望来路。那些错过的人、抓住的机会、放弃的梦想、意外的重逢，最终组成了他。故事没有结束，只是这一章写到了这里。",
};

export const mockLifeReviewB: LifeReview = {
  biography:
    "他这一生，换来了想要的名字，也换走了想留的人。二十八岁那年，一个编辑看中了他的稿子。他辞职、写作、成名，三十三岁那年离了婚。周雨没有拦他，只说了一句你要好好写。后来他出了很多书，在签售会上远远看见过她一次，没有上前。他成了别人口中的作家，却在很长的夜里觉得自己一无所有。他把这些都写进了书里，读者以为那是虚构。他这一生终于活成了自己想要的样子，只是身边没有人。有些代价，只有走过了才知道。",
  mainLine: "成就与孤独",
  goalDeviation: "作家目标达成，家庭目标部分失败",
  keyPersons: ["周雨", "陈老师", "新伴侣"],
  biggestRegret: "失去周雨",
  biggestAchievement: "成为作家",
  selfLoveMoment: "28 岁接受编辑赏识",
  lifeMotto: "有些代价，只有走过了才知道",
  closing:
    "他成为了作家，却失去了那个最想分享的人。他在签售会上远远看见她，没有上前。他知道，有些路，只能一个人走完。",
};

// ---------- 统一导出 ----------

export const mockData = {
  character: mockCharacter,
  timeline: mockTimeline,
  branchA: mockBranchA,
  branchB: mockBranchB,
  lifeReviewA: mockLifeReviewA,
  lifeReviewB: mockLifeReviewB,
};
