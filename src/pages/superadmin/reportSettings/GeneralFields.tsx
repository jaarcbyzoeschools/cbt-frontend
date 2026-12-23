// 2. Title and watermark: every report has these.
import React from 'react';
import type { BaseReportSettings } from '../../../types/reportSettings';
import { Card, Field, inputCls } from './ui';

interface Props<T extends BaseReportSettings> {
  readonly value   : T;
  readonly onChange: (v: T) => void;
  readonly provisionalNote?: boolean;   // training / mock print PROVISIONAL before release
}

export function GeneralFields<T extends BaseReportSettings>({ value, onChange, provisionalNote = false }: Props<T>): React.JSX.Element {
  return (
    <Card n={2} title="Title and watermark">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Report title" hint="Printed in the header, under the name and motto.">
          <input className={inputCls} value={value.title} maxLength={80} onChange={(e) => onChange({ ...value, title: e.target.value })} />
        </Field>
        <Field label="Watermark" hint={provisionalNote ? 'Leave empty for none. Before results are released, PROVISIONAL is printed instead.' : 'Leave empty for none.'}>
          <input className={inputCls} value={value.watermark} maxLength={20} onChange={(e) => onChange({ ...value, watermark: e.target.value })} />
        </Field>
      </div>
    </Card>
  );
}
