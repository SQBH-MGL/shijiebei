import { useEffect, useState } from "react";
import { scoresProvider } from "../data/scoresProvider";
import type { TournamentSnapshot } from "../domain/types";

export const useTournamentFeed = (refreshMs = 30_000) => {
  const [snapshot, setSnapshot] = useState<TournamentSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setIsRefreshing(true);
      try {
        const next = await scoresProvider.getSnapshot();
        if (!cancelled) {
          setSnapshot(next);
          setError(null);
        }
      } catch (cause) {
        if (!cancelled) {
          setError(cause instanceof Error ? cause.message : "比分数据加载失败");
        }
      } finally {
        if (!cancelled) {
          setIsRefreshing(false);
        }
      }
    };

    void load();
    const timer = window.setInterval(load, refreshMs);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [refreshMs]);

  return { snapshot, error, isRefreshing };
};
