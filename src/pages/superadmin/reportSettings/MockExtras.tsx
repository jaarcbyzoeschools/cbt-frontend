// JAMB mock statement only: the "How scores are worked out" box.
import React from 'react';
import type { MockReportSettings } from '../../../types/reportSettings';
import { Card, inputCls } from './ui';

export function MockExtras({ value, onChange, n }: { readonly value: MockReportSettings; readonly onChange: (v: MockReportSettings) => void; readonly n?: number }): React.JSX.Element {
  return (
    <Card n={n} title="How scores are worked out" hint="The note printed beside the result summary.">
      <textarea className={`${inputCls} resize-y`} rows={3} maxLength={400} value={value.score_note}
        onChange={(e) => onChange({ ...value, score_note: e.target.value })} />
    </Card>
  );
}
