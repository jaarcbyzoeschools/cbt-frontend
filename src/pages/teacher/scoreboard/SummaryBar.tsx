// Part of ScoreBoardPage.tsx (moved here; code unchanged).

import React from "react";
import { BarChart3, Trophy, TrendingUp, TrendingDown } from "lucide-react";
import { formatScorePercentage, SCORE_THRESHOLDS, toNumericScore } from "../../../utils/scoreColour";
import type { ScoreboardRowExtended } from './types';

export function SummaryBar({
  results,
}: {
  results: ScoreboardRowExtended[];
}): React.JSX.Element | null {
  if (results.length === 0) return null;

  const scores = results.map((r) => toNumericScore(r.score_percentage));
  const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
  const highest = Math.max(...scores);
  const lowest = Math.min(...scores);
  const passCount = scores.filter((s) => s >= SCORE_THRESHOLDS.pass).length;
  const passRate = (passCount / scores.length) * 100;

  const cards = [
    {
      label: "Average Score",
      value: formatScorePercentage(avg),
      icon: <BarChart3 size={20} />,
      iconBg:
        avg >= 50
          ? "bg-[#EFF6FF] border-[#BAE6FD]"
          : "bg-[#FFFBEB] border-[#FCD34D]",
      iconText: avg >= 50 ? "text-[#0369A1]" : "text-[#92400E]",
      valCls: avg >= 50 ? "text-[#0369A1]" : "text-[#92400E]",
    },
    {
      label: "Highest Score",
      value: formatScorePercentage(highest),
      icon: <TrendingUp size={20} />,
      iconBg: "bg-[#E7FBEE] border-[#86EFAC]",
      iconText: "text-[#15803D]",
      valCls: "text-[#15803D]",
    },
    {
      label: "Lowest Score",
      value: formatScorePercentage(lowest),
      icon: <TrendingDown size={20} />,
      iconBg:
        lowest >= 40
          ? "bg-[#FFFBEB] border-[#FCD34D]"
          : "bg-[#FEF2F2] border-[#FCA5A5]",
      iconText: lowest >= 40 ? "text-[#92400E]" : "text-[#991B1B]",
      valCls: lowest >= 40 ? "text-[#92400E]" : "text-[#991B1B]",
    },
    {
      label: "Pass Rate",
      value: formatScorePercentage(passRate),
      icon: <Trophy size={20} />,
      iconBg:
        passRate >= 60
          ? "bg-[#E7FBEE] border-[#86EFAC]"
          : "bg-[#FFFBEB] border-[#FCD34D]",
      iconText: passRate >= 60 ? "text-[#15803D]" : "text-[#92400E]",
      valCls: passRate >= 60 ? "text-[#15803D]" : "text-[#92400E]",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="bg-white border border-[#D7F2E0] rounded-2xl p-5"
        >
          <div
            className={`w-11 h-11 rounded-xl border flex items-center justify-center mb-4 ${card.iconBg} ${card.iconText}`}
          >
            {card.icon}
          </div>
          <p
            className={`text-3xl font-bold tabular-nums leading-none ${card.valCls}`}
          >
            {card.value}
          </p>
          <p className="text-[#3D5347] text-sm font-semibold mt-2">
            {card.label}
          </p>
        </div>
      ))}
    </div>
  );
}
