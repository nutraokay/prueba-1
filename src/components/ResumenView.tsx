import { useState } from "react";
import type { Entry } from "../types/entry";
import { addDays } from "../lib/dateUtils";
import { buildTrend, currentWeekKey, rankStrategies, summarizeWeek, topAchievements } from "../lib/stats";
import { WeekSummaryCard } from "./WeekSummaryCard";
import { TrendChart } from "./TrendChart";
import { StrategyRanking } from "./StrategyRanking";
import { AchievementsWall } from "./AchievementsWall";

interface ResumenViewProps {
  entries: Entry[];
}

export function ResumenView({ entries }: ResumenViewProps) {
  const [weekKey, setWeekKey] = useState(currentWeekKey());
  const isCurrentWeek = weekKey === currentWeekKey();

  const summary = summarizeWeek(entries, weekKey);
  const trend = buildTrend(entries, 8);
  const strategies = rankStrategies(entries);
  const achievements = topAchievements(entries, 6);

  return (
    <div className="space-y-5">
      <WeekSummaryCard
        summary={summary}
        isCurrentWeek={isCurrentWeek}
        onChangeWeek={(delta) => setWeekKey((k) => addDays(k, delta * 7))}
      />
      <TrendChart data={trend} />
      <StrategyRanking strategies={strategies} />
      <AchievementsWall entries={achievements} />
    </div>
  );
}
