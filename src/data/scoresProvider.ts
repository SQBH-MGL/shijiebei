import { demoMatches, demoTeams } from "./demoTournament";
import { buildTournamentSnapshot } from "../domain/tournament";
import type { TournamentSnapshot } from "../domain/types";

export interface ScoresProvider {
  getSnapshot(): Promise<TournamentSnapshot>;
}

export class DemoScoresProvider implements ScoresProvider {
  async getSnapshot(): Promise<TournamentSnapshot> {
    return buildTournamentSnapshot(demoTeams, demoMatches);
  }
}

export const scoresProvider: ScoresProvider = new DemoScoresProvider();
