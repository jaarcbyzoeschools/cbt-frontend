// Part of ScoreBoardPage.tsx (moved here; code unchanged).

import React from "react";
import { Tag } from "lucide-react";
import { TERM_OPTIONS } from './options';

export function EvalTypeBadge({
  type,
}: {
  type: "midterm" | "terminal" | null | undefined;
}): React.JSX.Element {
  if (type === null || type === undefined) {
    return <span className="text-[#6B8479] text-sm">—</span>;
  }
  return (
    <span
      className={[
        "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-sm font-semibold border",
        type === "midterm"
          ? "bg-[#EFF6FF] text-[#0369A1] border-[#BAE6FD]"
          : "bg-[#F5F3FF] text-[#7C3AED] border-[#DDD6FE]",
      ].join(" ")}
    >
      <Tag size={11} />
      {type === "midterm" ? "CA / Midterm" : "Terminal"}
    </span>
  );
}

export function WeightedScoreCell({
  scorePercentage,
  maxRawMark,
  scoreWeight,
  rawScore,
  weightedScore,
}: {
  scorePercentage: number;
  maxRawMark: number | null;
  scoreWeight: number | null;
  rawScore: number | null;
  weightedScore: number | null;
}): React.JSX.Element {
  const effectiveMax = Number(maxRawMark ?? 100);
  const effectiveWeight = Number(scoreWeight ?? 1.0);
  const displayRaw =
    rawScore !== null
      ? Number(rawScore)
      : parseFloat(((scorePercentage / 100) * effectiveMax).toFixed(2));
  const displayWeighted =
    weightedScore !== null
      ? Number(weightedScore)
      : parseFloat((displayRaw * effectiveWeight).toFixed(3));

  return (
    <div className="space-y-0.5">
      <p className="text-[#3D5347] text-sm font-semibold tabular-nums">
        {displayRaw.toFixed(1)}/{effectiveMax}
      </p>
      <p className="text-[#6B8479] text-sm tabular-nums">
        ×{effectiveWeight.toFixed(3)} ={" "}
        <span className="text-[#6B8479]">{displayWeighted.toFixed(2)} pts</span>
      </p>
    </div>
  );
}

export function SessionTermLabel({
  session,
  term,
}: {
  session: string | null | undefined;
  term: number | null | undefined;
}): React.JSX.Element {
  if (!session) {
    return <span className="text-[#6B8479] text-sm">—</span>;
  }
  const termStr =
    term !== null && term !== undefined
      ? (TERM_OPTIONS.find((t) => t.value === String(term))?.label ??
        `Term ${term}`)
      : null;

  return (
    <div className="space-y-0.5">
      <p className="text-[#3D5347] text-sm font-semibold">{session}</p>
      {termStr !== null && <p className="text-[#6B8479] text-sm">{termStr}</p>}
    </div>
  );
}
