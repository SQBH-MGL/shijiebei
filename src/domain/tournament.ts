import type {
  GroupId,
  GroupStanding,
  KnockoutSlot,
  Match,
  RoundOf32Qualifier,
  Team,
  ThirdPlaceRank,
  TournamentSnapshot
} from "./types";

export const GROUPS: GroupId[] = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"];

export const compareStandings = (a: GroupStanding, b: GroupStanding): number =>
  b.points - a.points ||
  b.goalDifference - a.goalDifference ||
  b.goalsFor - a.goalsFor ||
  a.fairPlayPoints - b.fairPlayPoints ||
  a.seed - b.seed;

export const buildGroupStandings = (teams: Team[], matches: Match[]): GroupStanding[] => {
  const rows = new Map<string, GroupStanding>();

  for (const team of teams) {
    rows.set(team.id, {
      teamId: team.id,
      teamName: team.name,
      group: team.group,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      goalDifference: 0,
      points: 0,
      fairPlayPoints: 0,
      seed: team.seed,
      position: 0,
      qualification: "eliminated"
    });
  }

  for (const match of matches) {
    if (match.stage !== "group" || match.status !== "finished") {
      continue;
    }

    const home = rows.get(match.homeTeamId);
    const away = rows.get(match.awayTeamId);
    if (!home || !away || match.homeScore === null || match.awayScore === null) {
      continue;
    }

    applyResult(home, match.homeScore, match.awayScore);
    applyResult(away, match.awayScore, match.homeScore);
  }

  return Array.from(rows.values())
    .sort(compareStandings)
    .map((row, index) => ({
      ...row,
      position: index + 1,
      qualification: index < 2 ? "qualified" : index === 2 ? "third-contender" : "eliminated"
    }));
};

export const buildAllGroupStandings = (teams: Team[], matches: Match[]): Record<GroupId, GroupStanding[]> =>
  GROUPS.reduce(
    (tables, group) => {
      tables[group] = buildGroupStandings(
        teams.filter((team) => team.group === group),
        matches.filter((match) => match.group === group)
      );
      return tables;
    },
    {} as Record<GroupId, GroupStanding[]>
  );

export const getBestThirdPlacedTeams = (thirdPlaced: GroupStanding[]): ThirdPlaceRank[] =>
  [...thirdPlaced]
    .sort(compareStandings)
    .map((row, index) => ({
      ...row,
      rank: index + 1,
      qualified: index < 8,
      qualification: index < 8 ? "qualified" : "third-contender"
    }));

export const getRoundOf32Qualifiers = (tables: GroupStanding[][]): RoundOf32Qualifier[] => {
  const groupTopTwo = tables.flatMap((table) =>
    table.slice(0, 2).map((row) => ({
      teamId: row.teamId,
      teamName: row.teamName,
      group: row.group,
      groupPosition: row.position,
      source: "group-top-two" as const,
      rankLabel: `${row.group}组第${row.position}`
    }))
  );
  const bestThird = getBestThirdPlacedTeams(tables.map((table) => table[2])).slice(0, 8);

  return [
    ...groupTopTwo,
    ...bestThird.map((row) => ({
      teamId: row.teamId,
      teamName: row.teamName,
      group: row.group,
      groupPosition: row.position,
      source: "best-third" as const,
      rankLabel: `最佳第三第${row.rank}`
    }))
  ];
};

export const buildKnockoutSlots = (qualifiers: RoundOf32Qualifier[]): KnockoutSlot[] => {
  const seeded = [...qualifiers].sort((a, b) => {
    if (a.source !== b.source) return a.source === "group-top-two" ? -1 : 1;
    return a.group.localeCompare(b.group) || a.groupPosition - b.groupPosition;
  });

  return Array.from({ length: 16 }, (_, index) => {
    const home = seeded[index];
    const away = seeded[seeded.length - 1 - index];
    return {
      id: `r32-${index + 1}`,
      round: "round-of-32",
      label: `32强赛 ${index + 1}`,
      home: home ? `${home.teamName} (${home.rankLabel})` : "待定",
      away: away ? `${away.teamName} (${away.rankLabel})` : "待定",
      date: `2026-06-${String(28 + Math.floor(index / 4)).padStart(2, "0")}`
    };
  });
};

export const buildTournamentSnapshot = (teams: Team[], matches: Match[]): TournamentSnapshot => {
  const groupTables = buildAllGroupStandings(teams, matches);
  const tableList = GROUPS.map((group) => groupTables[group]);
  const thirdPlaceRanking = getBestThirdPlacedTeams(tableList.map((table) => table[2]));
  const roundOf32Qualifiers = getRoundOf32Qualifiers(tableList);

  return {
    generatedAt: new Date().toISOString(),
    mode: "demo",
    teams,
    matches,
    groupTables,
    thirdPlaceRanking,
    roundOf32Qualifiers,
    knockoutSlots: buildKnockoutSlots(roundOf32Qualifiers)
  };
};

const applyResult = (row: GroupStanding, goalsFor: number, goalsAgainst: number): void => {
  row.played += 1;
  row.goalsFor += goalsFor;
  row.goalsAgainst += goalsAgainst;
  row.goalDifference = row.goalsFor - row.goalsAgainst;

  if (goalsFor > goalsAgainst) {
    row.won += 1;
    row.points += 3;
  } else if (goalsFor === goalsAgainst) {
    row.drawn += 1;
    row.points += 1;
  } else {
    row.lost += 1;
  }
};
