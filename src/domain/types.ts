export type GroupId =
  | "A"
  | "B"
  | "C"
  | "D"
  | "E"
  | "F"
  | "G"
  | "H"
  | "I"
  | "J"
  | "K"
  | "L";

export type MatchStatus = "scheduled" | "live" | "finished";

export type MatchStage = "group" | "round-of-32" | "round-of-16" | "quarterfinal" | "semifinal" | "third-place" | "final";

export interface Team {
  id: string;
  name: string;
  shortName: string;
  group: GroupId;
  seed: number;
  confederation: string;
  flag?: string;
}

export interface Match {
  id: string;
  group?: GroupId;
  stage: MatchStage;
  homeTeamId: string;
  awayTeamId: string;
  homeScore: number | null;
  awayScore: number | null;
  status: MatchStatus;
  kickoff: string;
  venue: string;
  minute?: number;
}

export type QualificationStatus = "qualified" | "third-contender" | "eliminated";

export interface GroupStanding {
  teamId: string;
  teamName: string;
  group: GroupId;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
  fairPlayPoints: number;
  seed: number;
  position: number;
  qualification: QualificationStatus;
}

export interface ThirdPlaceRank extends GroupStanding {
  rank: number;
  qualified: boolean;
}

export interface RoundOf32Qualifier {
  teamId: string;
  teamName: string;
  group: GroupId;
  groupPosition: number;
  source: "group-top-two" | "best-third";
  rankLabel: string;
}

export interface KnockoutSlot {
  id: string;
  round: MatchStage;
  label: string;
  home: string;
  away: string;
  date: string;
}

export interface TournamentSnapshot {
  generatedAt: string;
  mode: "demo" | "live-api";
  teams: Team[];
  matches: Match[];
  groupTables: Record<GroupId, GroupStanding[]>;
  thirdPlaceRanking: ThirdPlaceRank[];
  roundOf32Qualifiers: RoundOf32Qualifier[];
  knockoutSlots: KnockoutSlot[];
}
