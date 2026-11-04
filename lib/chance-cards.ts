// ============================================
// 平行人生档案馆 - 机缘卡库 v0.2
// 2026-10-20 补全至 75 张（情感/事业/财富/健康/变数/自我 各 10 张，人际 15 张）
// ============================================

import { ChanceType, ChanceIntensity } from "./types";

export interface ChanceCard {
  id: string;
  name: string;
  type: ChanceType;
  ageRange: [number, number];
  defaultIntensity: ChanceIntensity;
  description: string;
}

export const CHANCE_CARDS: ChanceCard[] = [
  // 情感
  { id: "EM-001", name: "初遇心动", type: "情感", ageRange: [16, 35], defaultIntensity: "中等", description: "遇见一个可能改变你人生的人" },
  { id: "EM-003", name: "鼓起勇气告白", type: "情感", ageRange: [16, 40], defaultIntensity: "中等", description: "把心里的话说出口" },
  { id: "EM-004", name: "旧爱重逢", type: "情感", ageRange: [25, 55], defaultIntensity: "重大", description: "多年后，旧人再次出现" },
  { id: "EM-005", name: "第三者出现", type: "情感", ageRange: [25, 55], defaultIntensity: "重大", description: "有人闯进了你的婚姻" },
  { id: "EM-009", name: "相亲", type: "情感", ageRange: [22, 45], defaultIntensity: "轻微", description: "一次被安排的见面" },
  // 事业
  { id: "EM-J01", name: "贵人赏识", type: "事业", ageRange: [20, 55], defaultIntensity: "重大", description: "有人看见了你的才华" },
  { id: "EM-J02", name: "跳槽机会", type: "事业", ageRange: [22, 50], defaultIntensity: "中等", description: "一封猎头邮件" },
  { id: "EM-J03", name: "创业风口", type: "事业", ageRange: [22, 45], defaultIntensity: "命运级", description: "一个可能暴富也可能破产的机会" },
  { id: "EM-J04", name: "升职竞争", type: "事业", ageRange: [25, 50], defaultIntensity: "中等", description: "名额只有一个" },
  { id: "EM-J05", name: "被裁员", type: "事业", ageRange: [25, 55], defaultIntensity: "重大", description: "公司突然重组" },
  // 人际
  { id: "EM-R01", name: "挚友相遇", type: "人际", ageRange: [10, 40], defaultIntensity: "中等", description: "一个可能陪你走一生的人" },
  { id: "EM-R02", name: "朋友背叛", type: "人际", ageRange: [18, 60], defaultIntensity: "重大", description: "最信任的人捅了你一刀" },
  { id: "EM-R03", name: "死党相助", type: "人际", ageRange: [18, 65], defaultIntensity: "中等", description: "有人愿意为你挡一次" },
  { id: "EM-R07", name: "仇人出现", type: "人际", ageRange: [15, 70], defaultIntensity: "重大", description: "旧怨重新找上门" },
  { id: "EM-R09", name: "亲人重病", type: "人际", ageRange: [15, 75], defaultIntensity: "重大", description: "医院打来电话" },
  // 财富
  { id: "EM-F01", name: "意外中奖", type: "财富", ageRange: [18, 70], defaultIntensity: "重大", description: "一笔来路不明的钱" },
  { id: "EM-F02", name: "投资机会", type: "财富", ageRange: [22, 65], defaultIntensity: "重大", description: "一个看起来稳赚不赔的机会" },
  { id: "EM-F05", name: "债务危机", type: "财富", ageRange: [22, 70], defaultIntensity: "重大", description: "欠的钱到期了" },
  { id: "EM-F07", name: "房产机遇", type: "财富", ageRange: [22, 60], defaultIntensity: "重大", description: "一套很便宜的房子" },
  { id: "EM-F10", name: "财务自由", type: "财富", ageRange: [30, 70], defaultIntensity: "命运级", description: "从此不用再为钱工作" },
  // 健康
  { id: "EM-H01", name: "突发重病", type: "健康", ageRange: [10, 75], defaultIntensity: "重大", description: "身体突然拉响警报" },
  { id: "EM-H02", name: "意外事故", type: "健康", ageRange: [5, 75], defaultIntensity: "重大", description: "一个改变一生的瞬间" },
  { id: "EM-H04", name: "心理危机", type: "健康", ageRange: [12, 70], defaultIntensity: "重大", description: "心里那根弦断了" },
  { id: "EM-H05", name: "成瘾", type: "健康", ageRange: [15, 70], defaultIntensity: "重大", description: "有一样东西你戒不掉" },
  { id: "EM-H09", name: "健康觉醒", type: "健康", ageRange: [18, 65], defaultIntensity: "轻微", description: "决定开始改变生活方式" },
  // 变数
  { id: "EM-V01", name: "移民", type: "变数", ageRange: [18, 60], defaultIntensity: "重大", description: "去一个完全陌生的地方" },
  { id: "EM-V02", name: "法律纠纷", type: "变数", ageRange: [18, 75], defaultIntensity: "重大", description: "有人把你告了" },
  { id: "EM-V04", name: "时代变革", type: "变数", ageRange: [0, 80], defaultIntensity: "重大", description: "一个时代结束了" },
  { id: "EM-V05", name: "政策变动", type: "变数", ageRange: [0, 80], defaultIntensity: "中等", description: "规则变了" },
  { id: "EM-V08", name: "技术变革", type: "变数", ageRange: [15, 75], defaultIntensity: "重大", description: "一项新技术颠覆了行业" },
  // 自我
  { id: "EM-S01", name: "顿悟", type: "自我", ageRange: [15, 80], defaultIntensity: "中等", description: "突然想通了一件事" },
  { id: "EM-S02", name: "觉醒", type: "自我", ageRange: [15, 70], defaultIntensity: "重大", description: "决定不再按别人的期待活" },
  { id: "EM-S04", name: "自我突破", type: "自我", ageRange: [15, 70], defaultIntensity: "重大", description: "克服了一直害怕的东西" },
  { id: "EM-S05", name: "放弃", type: "自我", ageRange: [15, 80], defaultIntensity: "中等", description: "决定放下一个执念" },
  { id: "EM-S07", name: "与自己和解", type: "自我", ageRange: [25, 80], defaultIntensity: "中等", description: "终于接受了过去的自己" },
  // 情感补充
  { id: "EM-002", name: "暗恋未说", type: "情感", ageRange: [15, 30], defaultIntensity: "轻微", description: "心里装满了一个人，却不敢开口" },
  { id: "EM-006", name: "婚姻危机", type: "情感", ageRange: [28, 60], defaultIntensity: "重大", description: "长期冷战、育儿分歧或经济压力" },
  { id: "EM-007", name: "离婚", type: "情感", ageRange: [25, 65], defaultIntensity: "命运级", description: "分割财产、争夺抚养权，关系破裂" },
  { id: "EM-008", name: "再婚", type: "情感", ageRange: [30, 70], defaultIntensity: "重大", description: "再次步入婚姻，可能面临重组家庭" },
  { id: "EM-010", name: "意外怀孕", type: "情感", ageRange: [18, 45], defaultIntensity: "重大", description: "一个新生命打乱了所有计划" },
  // 事业补充
  { id: "EM-J06", name: "破产危机", type: "事业", ageRange: [25, 60], defaultIntensity: "命运级", description: "投资失败或创业破产，背负巨债" },
  { id: "EM-J07", name: "行业风口", type: "事业", ageRange: [20, 50], defaultIntensity: "重大", description: "资本涌入，抓住机会就能阶层跃迁" },
  { id: "EM-J08", name: "职场小人", type: "事业", ageRange: [22, 55], defaultIntensity: "中等", description: "抢功、造谣、甩锅，防不胜防" },
  { id: "EM-J09", name: "公职机会", type: "事业", ageRange: [22, 40], defaultIntensity: "中等", description: "稳定体面的体制内工作，但失去野心" },
  { id: "EM-J10", name: "自由职业", type: "事业", ageRange: [20, 50], defaultIntensity: "中等", description: "辞职单干，收入不稳但获得自由" },
  // 人际补充
  { id: "EM-R04", name: "上司赏识", type: "人际", ageRange: [22, 55], defaultIntensity: "重大", description: "被领导看中，提拔或作为心腹培养" },
  { id: "EM-R05", name: "上司打压", type: "人际", ageRange: [22, 55], defaultIntensity: "重大", description: "被穿小鞋、边缘化，职场如履薄冰" },
  { id: "EM-R06", name: "同事竞争", type: "人际", ageRange: [22, 50], defaultIntensity: "中等", description: "晋升名额只有一个，两人明争暗斗" },
  { id: "EM-R08", name: "嫉妒者造谣", type: "人际", ageRange: [18, 60], defaultIntensity: "中等", description: "遭到匿名举报或流言蜚语攻击" },
  { id: "EM-R10", name: "亲人离世", type: "人际", ageRange: [10, 80], defaultIntensity: "命运级", description: "经历长辈或同辈的葬礼，不可逆" },
  { id: "EM-R11", name: "亲人支持", type: "人际", ageRange: [10, 70], defaultIntensity: "中等", description: "父母出资、兄弟挡灾，获得强力后盾" },
  { id: "EM-R12", name: "亲人反对", type: "人际", ageRange: [15, 60], defaultIntensity: "重大", description: "家人极力反对你的婚姻或事业选择" },
  { id: "EM-R13", name: "兄弟矛盾", type: "人际", ageRange: [10, 70], defaultIntensity: "中等", description: "因照顾父母或分家产产生剧烈摩擦" },
  { id: "EM-R14", name: "子女叛逆", type: "人际", ageRange: [30, 60], defaultIntensity: "重大", description: "孩子早恋、辍学或离家出走" },
  { id: "EM-R15", name: "子女成就", type: "人际", ageRange: [40, 70], defaultIntensity: "重大", description: "孩子考上名校或事业有成，你感到骄傲" },
  // 财富补充
  { id: "EM-F03", name: "被骗", type: "财富", ageRange: [18, 75], defaultIntensity: "重大", description: "电信诈骗、合伙骗局，损失惨重" },
  { id: "EM-F04", name: "遗产继承", type: "财富", ageRange: [20, 75], defaultIntensity: "重大", description: "继承老宅和金钱，也可能引发争产" },
  { id: "EM-F06", name: "副业收入", type: "财富", ageRange: [18, 55], defaultIntensity: "轻微", description: "接单、做自媒体，增加一份收入" },
  { id: "EM-F08", name: "创业融资", type: "财富", ageRange: [22, 50], defaultIntensity: "重大", description: "拿到投资，但要签对赌协议" },
  { id: "EM-F09", name: "慈善捐赠", type: "财富", ageRange: [25, 80], defaultIntensity: "轻微", description: "捐款助学，获得声望和内心满足" },
  // 健康补充
  { id: "EM-H03", name: "康复奇迹", type: "健康", ageRange: [10, 80], defaultIntensity: "中等", description: "大病初愈，重新规划人生" },
  { id: "EM-H06", name: "慢性病", type: "健康", ageRange: [15, 75], defaultIntensity: "重大", description: "需长期服药，生活质量下降" },
  { id: "EM-H07", name: "体检异常", type: "健康", ageRange: [25, 70], defaultIntensity: "中等", description: "体检报告亮红灯，需复查或手术" },
  { id: "EM-H08", name: "手术", type: "健康", ageRange: [5, 80], defaultIntensity: "重大", description: "面临高风险手术，在门外等待命运宣判" },
  { id: "EM-H10", name: "衰老", type: "健康", ageRange: [45, 80], defaultIntensity: "中等", description: "体力下降，白发渐生，不可逆" },
  // 变数补充
  { id: "EM-V03", name: "自然灾害", type: "变数", ageRange: [0, 80], defaultIntensity: "命运级", description: "地震、洪水或疫情，无法抗拒的降维打击" },
  { id: "EM-V06", name: "战争冲突", type: "变数", ageRange: [0, 80], defaultIntensity: "命运级", description: "时代动荡，流离失所或参军" },
  { id: "EM-V07", name: "经济危机", type: "变数", ageRange: [18, 80], defaultIntensity: "重大", description: "裁员潮、股灾，财富大幅缩水" },
  { id: "EM-V09", name: "交通偶遇", type: "变数", ageRange: [5, 80], defaultIntensity: "中等", description: "末班车上的搭讪，改变一生的行程" },
  { id: "EM-V10", name: "时代红利", type: "变数", ageRange: [18, 60], defaultIntensity: "命运级", description: "房地产或互联网浪潮，站在风口飞起" },
  // 自我补充
  { id: "EM-S03", name: "信仰", type: "自我", ageRange: [15, 80], defaultIntensity: "重大", description: "找到精神寄托，内心安定，但可能被控制" },
  { id: "EM-S06", name: "叛逆", type: "自我", ageRange: [12, 30], defaultIntensity: "中等", description: "反抗权威、纹身或离家出走" },
  { id: "EM-S08", name: "创伤成长", type: "自我", ageRange: [15, 80], defaultIntensity: "重大", description: "经历大悲大痛后，变得更温柔或更封闭" },
  { id: "EM-S09", name: "价值观转变", type: "自我", ageRange: [15, 75], defaultIntensity: "重大", description: "从金钱至上变成家庭第一，推翻旧我" },
  { id: "EM-S10", name: "人生导师", type: "自我", ageRange: [15, 60], defaultIntensity: "重大", description: "遇到指引方向的贵人，或者控制狂" },
];

export const CHANCE_CARDS_BY_TYPE = CHANCE_CARDS.reduce(
  (acc, card) => {
    if (!acc[card.type]) acc[card.type] = [];
    acc[card.type].push(card);
    return acc;
  },
  {} as Record<ChanceType, ChanceCard[]>
);
