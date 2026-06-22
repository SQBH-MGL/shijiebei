import { GROUPS } from "../domain/tournament";
import type { GroupId, Match, Team } from "../domain/types";

const groupTeams: Record<GroupId, Array<[string, string, string, string]>> = {
  A: [
    ["mexico", "墨西哥", "MEX", "CONCACAF"],
    ["south-africa", "南非", "RSA", "CAF"],
    ["south-korea", "韩国", "KOR", "AFC"],
    ["czechia", "捷克", "CZE", "UEFA"]
  ],
  B: [
    ["canada", "加拿大", "CAN", "CONCACAF"],
    ["qatar", "卡塔尔", "QAT", "AFC"],
    ["switzerland", "瑞士", "SUI", "UEFA"],
    ["morocco", "摩洛哥", "MAR", "CAF"]
  ],
  C: [
    ["brazil", "巴西", "BRA", "CONMEBOL"],
    ["serbia", "塞尔维亚", "SRB", "UEFA"],
    ["jamaica", "牙买加", "JAM", "CONCACAF"],
    ["australia", "澳大利亚", "AUS", "AFC"]
  ],
  D: [
    ["usa", "美国", "USA", "CONCACAF"],
    ["paraguay", "巴拉圭", "PAR", "CONMEBOL"],
    ["ghana", "加纳", "GHA", "CAF"],
    ["england", "英格兰", "ENG", "UEFA"]
  ],
  E: [
    ["germany", "德国", "GER", "UEFA"],
    ["curacao", "库拉索", "CUW", "CONCACAF"],
    ["egypt", "埃及", "EGY", "CAF"],
    ["iran", "伊朗", "IRN", "AFC"]
  ],
  F: [
    ["netherlands", "荷兰", "NED", "UEFA"],
    ["japan", "日本", "JPN", "AFC"],
    ["sweden", "瑞典", "SWE", "UEFA"],
    ["tunisia", "突尼斯", "TUN", "CAF"]
  ],
  G: [
    ["belgium", "比利时", "BEL", "UEFA"],
    ["new-zealand", "新西兰", "NZL", "OFC"],
    ["colombia", "哥伦比亚", "COL", "CONMEBOL"],
    ["saudi-arabia", "沙特阿拉伯", "KSA", "AFC"]
  ],
  H: [
    ["spain", "西班牙", "ESP", "UEFA"],
    ["ecuador", "厄瓜多尔", "ECU", "CONMEBOL"],
    ["algeria", "阿尔及利亚", "ALG", "CAF"],
    ["panama", "巴拿马", "PAN", "CONCACAF"]
  ],
  I: [
    ["france", "法国", "FRA", "UEFA"],
    ["senegal", "塞内加尔", "SEN", "CAF"],
    ["iraq", "伊拉克", "IRQ", "AFC"],
    ["norway", "挪威", "NOR", "UEFA"]
  ],
  J: [
    ["argentina", "阿根廷", "ARG", "CONMEBOL"],
    ["austria", "奥地利", "AUT", "UEFA"],
    ["uzbekistan", "乌兹别克斯坦", "UZB", "AFC"],
    ["cape-verde", "佛得角", "CPV", "CAF"]
  ],
  K: [
    ["portugal", "葡萄牙", "POR", "UEFA"],
    ["uruguay", "乌拉圭", "URU", "CONMEBOL"],
    ["jordan", "约旦", "JOR", "AFC"],
    ["scotland", "苏格兰", "SCO", "UEFA"]
  ],
  L: [
    ["italy", "意大利", "ITA", "UEFA"],
    ["croatia", "克罗地亚", "CRO", "UEFA"],
    ["cameroon", "喀麦隆", "CMR", "CAF"],
    ["chile", "智利", "CHI", "CONMEBOL"]
  ]
};

export const demoTeams: Team[] = GROUPS.flatMap((group) =>
  groupTeams[group].map(([id, name, shortName, confederation], index) => ({
    id,
    name,
    shortName,
    group,
    seed: index + 1,
    confederation
  }))
);

export const demoMatches: Match[] = GROUPS.flatMap((group, groupIndex) => {
  const teams = groupTeams[group].map(([id]) => id);
  const baseDay = 11 + Math.floor(groupIndex / 2);
  const scoreOffset = groupIndex % 3;
  const templates: Array<[number, number, number | null, number | null, Match["status"], number | undefined]> = [
    [0, 1, 2 + scoreOffset, 0, "finished", undefined],
    [2, 3, 1, 1 + (groupIndex % 2), "finished", undefined],
    [0, 2, groupIndex % 2, groupIndex % 2, "finished", undefined],
    [1, 3, 3, 2, "finished", undefined],
    [0, 3, groupIndex % 4 === 0 ? 1 : null, groupIndex % 4 === 0 ? 0 : null, groupIndex % 4 === 0 ? "live" : "scheduled", groupIndex % 4 === 0 ? 67 : undefined],
    [1, 2, null, null, "scheduled", undefined]
  ];

  return templates.map(([homeIndex, awayIndex, homeScore, awayScore, status, minute], matchIndex) => ({
    id: `${group}-${matchIndex + 1}`,
    group,
    stage: "group",
    homeTeamId: teams[homeIndex],
    awayTeamId: teams[awayIndex],
    homeScore,
    awayScore,
    status,
    minute,
    kickoff: `2026-06-${String(baseDay + matchIndex * 2).padStart(2, "0")}T${String(18 + (matchIndex % 3) * 2).padStart(2, "0")}:00:00Z`,
    venue: ["墨西哥城", "多伦多", "达拉斯", "纽约/新泽西", "洛杉矶", "迈阿密"][matchIndex]
  }));
});
