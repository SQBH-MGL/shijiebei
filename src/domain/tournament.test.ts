import { describe, expect, it } from "vitest";
import {
  buildGroupStandings,
  getBestThirdPlacedTeams,
  getRoundOf32Qualifiers
} from "./tournament";
import type { GroupId, Match, Team } from "./types";

const makeTeam = (id: string, group: GroupId, seed: number): Team => ({
  id,
  name: id.toUpperCase(),
  shortName: id.slice(0, 3).toUpperCase(),
  group,
  seed,
  confederation: "TEST"
});

describe("2026 World Cup tournament calculations", () => {
  it("orders group standings by points, goal difference, goals scored, fair play, then seed", () => {
    const teams: Team[] = [
      makeTeam("alpha", "A", 1),
      makeTeam("bravo", "A", 2),
      makeTeam("charlie", "A", 3),
      makeTeam("delta", "A", 4)
    ];
    const matches: Match[] = [
      {
        id: "a-1",
        group: "A",
        stage: "group",
        homeTeamId: "alpha",
        awayTeamId: "bravo",
        homeScore: 2,
        awayScore: 0,
        status: "finished",
        kickoff: "2026-06-11T20:00:00Z",
        venue: "Test Stadium"
      },
      {
        id: "a-2",
        group: "A",
        stage: "group",
        homeTeamId: "charlie",
        awayTeamId: "delta",
        homeScore: 1,
        awayScore: 1,
        status: "finished",
        kickoff: "2026-06-12T20:00:00Z",
        venue: "Test Stadium"
      },
      {
        id: "a-3",
        group: "A",
        stage: "group",
        homeTeamId: "alpha",
        awayTeamId: "charlie",
        homeScore: 1,
        awayScore: 1,
        status: "finished",
        kickoff: "2026-06-15T20:00:00Z",
        venue: "Test Stadium"
      },
      {
        id: "a-4",
        group: "A",
        stage: "group",
        homeTeamId: "bravo",
        awayTeamId: "delta",
        homeScore: 3,
        awayScore: 2,
        status: "finished",
        kickoff: "2026-06-16T20:00:00Z",
        venue: "Test Stadium"
      }
    ];

    const table = buildGroupStandings(teams, matches);

    expect(table.map((row) => row.teamId)).toEqual(["alpha", "bravo", "charlie", "delta"]);
    expect(table[0]).toMatchObject({ played: 2, won: 1, drawn: 1, points: 4, goalDifference: 2 });
    expect(table[1]).toMatchObject({ played: 2, won: 1, lost: 1, points: 3, goalsFor: 3 });
  });

  it("selects eight best third-placed teams from twelve groups", () => {
    const thirdPlaced = Array.from({ length: 12 }, (_, index) => ({
      teamId: `third-${index + 1}`,
      teamName: `Third ${index + 1}`,
      group: String.fromCharCode(65 + index) as GroupId,
      played: 3,
      won: index < 8 ? 1 : 0,
      drawn: index < 8 ? 1 : 2,
      lost: index < 8 ? 1 : 1,
      goalsFor: 4 - Math.floor(index / 4),
      goalsAgainst: 3,
      goalDifference: 1 - Math.floor(index / 4),
      points: index < 8 ? 4 : 2,
      fairPlayPoints: 0,
      seed: index + 1,
      position: 3,
      qualification: "third-contender" as const
    }));

    const ranked = getBestThirdPlacedTeams(thirdPlaced);

    expect(ranked).toHaveLength(12);
    expect(ranked.filter((row) => row.qualified)).toHaveLength(8);
    expect(ranked.slice(0, 8).every((row) => row.qualified)).toBe(true);
    expect(ranked.slice(8).every((row) => !row.qualified)).toBe(true);
  });

  it("creates a 32-team qualifier list from group top two and eight best third places", () => {
    const standings = Array.from({ length: 12 }, (_, groupIndex) => {
      const group = String.fromCharCode(65 + groupIndex) as GroupId;
      return [1, 2, 3, 4].map((position) => ({
        teamId: `${group}-${position}`,
        teamName: `Team ${group}${position}`,
        group,
        played: 3,
        won: position === 1 ? 3 : position === 2 ? 2 : 1,
        drawn: 0,
        lost: position === 4 ? 3 : position - 1,
        goalsFor: 8 - position,
        goalsAgainst: position,
        goalDifference: 8 - position * 2,
        points: position === 1 ? 9 : position === 2 ? 6 : position === 3 && groupIndex < 8 ? 4 : 1,
        fairPlayPoints: 0,
        seed: position,
        position,
        qualification: position <= 2 ? ("qualified" as const) : ("third-contender" as const)
      }));
    });

    const qualifiers = getRoundOf32Qualifiers(standings);

    expect(qualifiers).toHaveLength(32);
    expect(qualifiers.filter((row) => row.source === "group-top-two")).toHaveLength(24);
    expect(qualifiers.filter((row) => row.source === "best-third")).toHaveLength(8);
  });
});
