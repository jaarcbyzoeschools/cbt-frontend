// Part of ScoreBoardPage.tsx (moved here; code unchanged).

import React from "react";
import { ChevronDown } from "lucide-react";
import { selCls } from './options';

export function FilterSelect({
  value,
  onChange,
  children,
}: {
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={selCls}
      >
        {children}
      </select>
      <ChevronDown
        size={13}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B8479] pointer-events-none"
      />
    </div>
  );
}

export function FilterField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <div className="flex-1 min-w-[150px]">
      <label className="block text-[#6B8479] text-sm font-semibold uppercase tracking-wide mb-1.5">
        {label}
      </label>
      {children}
    </div>
  );
}
