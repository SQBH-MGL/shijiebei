import { useMemo, useState } from "react";
import {
  Activity,
  CalendarClock,
  Goal,
  Medal,
  Radio,
  RefreshCw,
  ShieldCheck,
  Table2,
  Trophy
} from "lucide-react";
import { GROUPS } from "./domain/tournament";
import type { GroupId, Match, Team } from "./domain/types";
import { useTournamentFeed } from "./hooks/useTournamentFeed";

const formatKickoff = (kickoff: string) =>
  new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Shanghai"
  }).format(new Date(kickoff));

const scoreText = (match: Match) =>
  match.homeScore === null || match.awayScore === null ? "VS" : `${match.homeScore} - ${match.awayScore}`;

const statusText = (match: Match) => {
  if (match.status === "live") return `${match.minute ?? 0}' 进行中`;
  if (match.status === "finished") return "已完赛";
  return "未开赛";
};

function App() {
  const { snapshot, error, isRefreshing } = useTournamentFeed();
  const [selectedGroup, setSelectedGroup] = useState<GroupId | "all">("all");

  const teamsById = useMemo(() => {
    const map = new Map<string, Team>();
    snapshot?.teams.forEach((team) => map.set(team.id, team));
    return map;
  }, [snapshot]);

  const focusMatches = useMemo(() => {
    if (!snapshot) return [];
    return [...snapshot.matches]
      .sort((a, b) => {
        const statusWeight = { live: 0, scheduled: 1, finished: 2 };
        return statusWeight[a.status] - statusWeight[b.status] || a.kickoff.localeCompare(b.kickoff);
      })
      .slice(0, 8);
  }, [snapshot]);

  if (error) {
    return (
      <main className="app-shell">
        <section className="empty-state">
          <h1>比分数据加载失败</h1>
          <p>{error}</p>
        </section>
      </main>
    );
  }

  if (!snapshot) {
    return (
      <main className="app-shell">
        <section className="empty-state">
          <RefreshCw className="spin" aria-hidden="true" />
          <h1>正在加载 2026 世界杯看板</h1>
        </section>
      </main>
    );
  }

  const visibleGroups = selectedGroup === "all" ? GROUPS : [selectedGroup];
  const liveMatches = snapshot.matches.filter((match) => match.status === "live").length;
  const finishedMatches = snapshot.matches.filter((match) => match.status === "finished").length;
  const qualifiedCount = snapshot.roundOf32Qualifiers.length;

  return (
    <main className="app-shell">
      <section className="hero-panel" aria-labelledby="page-title">
        <div className="hero-copy">
          <div className="eyebrow">
            <Radio aria-hidden="true" />
            <span>2026 FIFA World Cup Demo Feed</span>
          </div>
          <h1 id="page-title">2026 世界杯实时比分看板</h1>
          <p>48队、12组、每组前二与8个最佳第三名晋级32强。当前版本使用演示数据驱动完整排名与晋级计算。</p>
          <div className="status-row" aria-label="数据状态">
            <span className="pill live-dot">演示数据</span>
            <span className="pill">最近刷新 {formatKickoff(snapshot.generatedAt)}</span>
            <span className="pill">{isRefreshing ? "刷新中" : "30秒自动刷新"}</span>
          </div>
        </div>
        <div className="metric-strip" aria-label="赛事指标">
          <Metric icon={<Activity />} label="进行中" value={String(liveMatches)} />
          <Metric icon={<ShieldCheck />} label="已完赛" value={String(finishedMatches)} />
          <Metric icon={<Trophy />} label="32强席位" value={`${qualifiedCount}/32`} />
        </div>
      </section>

      <section className="section-block" aria-labelledby="focus-title">
        <SectionHeader icon={<CalendarClock />} title="今日焦点" detail="直播、即将开赛与近期赛果" />
        <div className="match-grid">
          {focusMatches.map((match) => (
            <article className={`match-card ${match.status}`} key={match.id}>
              <div className="match-meta">
                <span>{match.group ? `${match.group}组` : "淘汰赛"}</span>
                <span>{statusText(match)}</span>
              </div>
              <div className="score-line">
                <TeamBadge team={teamsById.get(match.homeTeamId)} />
                <strong>{scoreText(match)}</strong>
                <TeamBadge team={teamsById.get(match.awayTeamId)} align="right" />
              </div>
              <div className="match-footer">
                <span>{formatKickoff(match.kickoff)}</span>
                <span>{match.venue}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section-block" aria-labelledby="standings-title">
        <SectionHeader icon={<Table2 />} title="小组积分" detail="积分、净胜球、进球数与种子顺序自动排序" />
        <div className="group-tabs" aria-label="小组筛选">
          <button className={selectedGroup === "all" ? "active" : ""} onClick={() => setSelectedGroup("all")} type="button">
            全部小组
          </button>
          {GROUPS.map((group) => (
            <button
              className={selectedGroup === group ? "active" : ""}
              key={group}
              onClick={() => setSelectedGroup(group)}
              type="button"
            >
              {group}组
            </button>
          ))}
        </div>
        <div className="tables-grid">
          {visibleGroups.map((group) => (
            <article className="standing-panel" key={group}>
              <h3>{group}组</h3>
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>排名</th>
                      <th>球队</th>
                      <th>赛</th>
                      <th>胜</th>
                      <th>平</th>
                      <th>负</th>
                      <th>净胜</th>
                      <th>分</th>
                    </tr>
                  </thead>
                  <tbody>
                    {snapshot.groupTables[group].map((row) => (
                      <tr key={row.teamId}>
                        <td>{row.position}</td>
                        <td>
                          <span className="team-cell">{row.teamName}</span>
                          <span className={`qualify-chip ${row.qualification}`}>{qualificationText(row.qualification)}</span>
                        </td>
                        <td>{row.played}</td>
                        <td>{row.won}</td>
                        <td>{row.drawn}</td>
                        <td>{row.lost}</td>
                        <td>{row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}</td>
                        <td className="points">{row.points}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="two-column">
        <article className="section-block compact" aria-labelledby="third-title">
          <SectionHeader icon={<Medal />} title="最佳第三名" detail="12组选8席进入32强" />
          <div className="third-list">
            {snapshot.thirdPlaceRanking.map((row) => (
              <div className={`third-row ${row.qualified ? "qualified" : ""}`} key={row.teamId}>
                <span>{row.rank}</span>
                <strong>{row.teamName}</strong>
                <span>{row.group}组</span>
                <span>{row.points}分</span>
                <span>{row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}</span>
                <span>{row.qualified ? "晋级" : "待命"}</span>
              </div>
            ))}
          </div>
        </article>

        <article className="section-block compact" aria-labelledby="qualifier-title">
          <SectionHeader icon={<Trophy />} title="32强晋级名单" detail="24个小组前二 + 8个最佳第三" />
          <div className="qualifier-grid" data-testid="qualifier-grid">
            {snapshot.roundOf32Qualifiers.map((team) => (
              <div className="qualifier-card" key={`${team.teamId}-${team.source}`}>
                <strong>{team.teamName}</strong>
                <span>{team.rankLabel}</span>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="section-block" aria-labelledby="knockout-title">
        <SectionHeader icon={<Goal />} title="淘汰赛路径" detail="根据当前晋级名单生成32强对阵占位" />
        <div className="knockout-grid">
          {snapshot.knockoutSlots.map((slot) => (
            <article className="knockout-card" key={slot.id}>
              <div className="match-meta">
                <span>{slot.label}</span>
                <span>{slot.date}</span>
              </div>
              <div className="knockout-team">{slot.home}</div>
              <div className="versus">vs</div>
              <div className="knockout-team">{slot.away}</div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

const Metric = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) => (
  <div className="metric-card">
    <span className="metric-icon">{icon}</span>
    <span>{label}</span>
    <strong>{value}</strong>
  </div>
);

const SectionHeader = ({ icon, title, detail }: { icon: React.ReactNode; title: string; detail: string }) => (
  <header className="section-header">
    <div>
      <span className="section-icon">{icon}</span>
      <h2>{title}</h2>
    </div>
    <p>{detail}</p>
  </header>
);

const TeamBadge = ({ team, align }: { team?: Team; align?: "right" }) => (
  <span className={`team-badge ${align === "right" ? "right" : ""}`}>
    <span className="team-code">{team?.shortName ?? "TBD"}</span>
    <span>{team?.name ?? "待定"}</span>
  </span>
);

const qualificationText = (qualification: string) => {
  if (qualification === "qualified") return "直通";
  if (qualification === "third-contender") return "第三";
  return "出局";
};

export default App;
