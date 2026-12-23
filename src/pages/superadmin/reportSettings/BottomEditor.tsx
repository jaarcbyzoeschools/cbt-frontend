// Last section: the bottom of the page — footer note, plus the line
// and address (shared school details, or this report's own header).
import React from 'react';
import type { BaseReportSettings } from '../../../types/reportSettings';
import { Card, Field, inputCls } from './ui';
import type { SharedSchool } from './HeaderEditor';

interface Props<T extends BaseReportSettings> {
  readonly n       : number;
  readonly value   : T;
  readonly onChange: (v: T) => void;
  readonly school  : SharedSchool;
}

export function BottomEditor<T extends BaseReportSettings>({ n, value, onChange, school }: Props<T>): React.JSX.Element {
  const own = value.header.custom;
  const line = own ? value.header.line : school.value.board_affiliation;
  const address = own ? value.header.address : school.value.school_address;
  const setLine = (t: string): void => (own ? onChange({ ...value, header: { ...value.header, line: t } }) : school.onChange({ ...school.value, board_affiliation: t }));
  const setAddress = (t: string): void => (own ? onChange({ ...value, header: { ...value.header, address: t } }) : school.onChange({ ...school.value, school_address: t }));
  return (
    <Card n={n} title="Bottom of the page"
      hint={own ? "This report's own line and address." : "The line and address are the school's details: changing them changes every report."}>
      <Field label="Footer note (optional)" hint='Just above the bottom line, e.g. "Any alteration makes this result invalid."'>
        <input className={inputCls} value={value.footer_note} maxLength={200} onChange={(e) => onChange({ ...value, footer_note: e.target.value })} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Line at the bottom (optional)" hint="e.g. an affiliation or programme name">
          <input className={inputCls} value={line} maxLength={300} onChange={(e) => setLine(e.target.value)} />
        </Field>
        <Field label="Address (optional)">
          <input className={inputCls} value={address} maxLength={500} onChange={(e) => setAddress(e.target.value)} />
        </Field>
      </div>
    </Card>
  );
}
