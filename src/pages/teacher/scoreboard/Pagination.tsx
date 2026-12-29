// Part of ScoreBoardPage.tsx (moved here; code unchanged).

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PaginationMeta } from "../../../types/exam";

export function Pagination({
  meta,
  onPageChange,
}: {
  meta: PaginationMeta;
  onPageChange: (page: number) => void;
}): React.JSX.Element {
  const { current_page, total_pages, total_records, per_page } = meta;
  const start = (current_page - 1) * per_page + 1;
  const end = Math.min(current_page * per_page, total_records);

  return (
    <div className="flex items-center justify-between px-6 py-4 border-t border-[#D7F2E0] bg-[#F4FBF6]">
      <p className="text-[#6B8479] text-sm">
        Showing{" "}
        <span className="text-[#0B1F14] font-bold">
          {start}–{end}
        </span>{" "}
        of{" "}
        <span className="text-[#0B1F14] font-bold">
          {total_records.toLocaleString()}
        </span>{" "}
        results
      </p>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(current_page - 1)}
          disabled={current_page <= 1}
          className="p-1.5 rounded-lg text-[#6B8479] hover:text-[#0B1F14] hover:bg-[#F4FBF6] transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          aria-label="Previous page"
        >
          <ChevronLeft size={17} />
        </button>

        {Array.from({ length: total_pages }, (_, i) => i + 1)
          .filter(
            (p) =>
              p === 1 || p === total_pages || Math.abs(p - current_page) <= 1,
          )
          .reduce<(number | "gap")[]>((acc, p, i, arr) => {
            if (i > 0 && p - (arr[i - 1] as number) > 1) acc.push("gap");
            acc.push(p);
            return acc;
          }, [])
          .map((item, i) =>
            item === "gap" ? (
              <span key={`gap-${i}`} className="px-2 text-[#6B8479] text-sm">
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => onPageChange(item as number)}
                className={[
                  "w-8 h-8 rounded-lg text-sm font-semibold transition-colors",
                  item === current_page
                    ? "bg-[#4AE17A] text-[#0B1F14]"
                    : "text-[#3D5347] hover:text-[#0B1F14] hover:bg-[#F4FBF6]",
                ].join(" ")}
              >
                {item}
              </button>
            ),
          )}

        <button
          type="button"
          onClick={() => onPageChange(current_page + 1)}
          disabled={current_page >= total_pages}
          className="p-1.5 rounded-lg text-[#6B8479] hover:text-[#0B1F14] hover:bg-[#F4FBF6] transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          aria-label="Next page"
        >
          <ChevronRight size={17} />
        </button>
      </div>
    </div>
  );
}
