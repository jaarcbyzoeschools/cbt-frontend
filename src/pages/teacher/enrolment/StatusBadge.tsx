// Part of StudentEnrolmentPage.tsx (moved here; code unchanged).

import React from 'react';

// ================================================================
//  STATUS BADGE
// ================================================================

export function StatusBadge({ active }: { active: boolean }): React.JSX.Element {
  return (
    <span className={[
      'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold border',
      active
        ? 'bg-[#E7FBEE] text-[#15803D] border-[#86EFAC]'
        : 'bg-[#FEF2F2] text-[#991B1B] border-[#FCA5A5]',
    ].join(' ')}>
      <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-[#22B85C]' : 'bg-[#DC2626]'}`} />
      {active ? 'Active' : 'Suspended'}
    </span>
  );
}
