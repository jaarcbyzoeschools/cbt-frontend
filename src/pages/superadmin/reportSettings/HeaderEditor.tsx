// 1. Top of the page: logo, name and motto. Either the school's
// details (shared by every report) or this report's own header.
import React from 'react';
import axiosInstance from '../../../api/axiosInstance';
import type { ReportHeader, SchoolDetails } from '../../../types/reportSettings';
import { Card, Field, inputCls } from './ui';
import { PictureButton } from './PictureButton';

export interface SharedSchool {
  readonly value     : SchoolDetails;
  readonly onChange  : (v: SchoolDetails) => void;
  readonly logoPath  : string | null;
  readonly uploadLogo: (f: File) => Promise<string | null>;
}

interface Props {
  readonly header  : ReportHeader;
  readonly onHeader: (h: ReportHeader) => void;
  readonly school  : SharedSchool;
  readonly reportName: string;          // "school report card"
}

/** Copy the school's details in when switching to an own header. */
const fromSchool = (h: ReportHeader, s: SchoolDetails): ReportHeader => ({
  ...h, custom: true,
  name: h.name || s.school_name, motto: h.motto || s.school_motto,
  line: h.name ? h.line : s.board_affiliation, address: h.name ? h.address : s.school_address,
});

async function uploadOwnLogo(f: File, h: ReportHeader, onHeader: (h: ReportHeader) => void): Promise<string | null> {
  try {
    const fd = new FormData();
    fd.append('picture', f);
    const r = await axiosInstance.post<{ image_path: string }>('/api/superadmin/report-settings/picture', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    onHeader({ ...h, logo_path: r.data.image_path });
    return null;
  } catch (e: unknown) {
    return (e as { response?: { data?: { message?: string } } }).response?.data?.message ?? 'Could not upload the logo.';
  }
}

export function HeaderEditor({ header, onHeader, school, reportName }: Props): React.JSX.Element {
  const own = header.custom;
  const choice = (custom: boolean, title: string, text: string): React.JSX.Element => (
    <label className={`flex flex-1 cursor-pointer items-start gap-3 rounded-xl border-2 px-4 py-3 ${own === custom ? 'border-[#4AE17A] bg-[#F4FBF6]' : 'border-[#D7F2E0] bg-white'}`}>
      <input type="radio" className="mt-1 h-4 w-4 accent-[#16A34A]" checked={own === custom}
        onChange={() => onHeader(custom ? fromSchool(header, school.value) : { ...header, custom: false })} />
      <span><span className="block text-base font-semibold text-[#0B1F14]">{title}</span><span className="block text-sm text-[#6B8479]">{text}</span></span>
    </label>
  );

  return (
    <Card n={1} title="Header" hint="The top of the page.">
      <div className="flex flex-col gap-3 sm:flex-row">
        {choice(false, "The school's details", 'Shared by every report. Changing them here changes all reports.')}
        {choice(true, 'Its own header', `Only for the ${reportName}.`)}
      </div>

      {!own ? (
        <div className="space-y-4">
          <Field label="Logo" hint="Used on every report. A new logo is saved straight away.">
            <PictureButton path={school.logoPath} addLabel="Add logo" upload={school.uploadLogo} round />
          </Field>
          <Field label="School name">
            <input className={inputCls} value={school.value.school_name} maxLength={200}
              onChange={(e) => school.onChange({ ...school.value, school_name: e.target.value })} />
          </Field>
          <Field label="Motto (optional)" hint="Printed under the name.">
            <input className={inputCls} value={school.value.school_motto} maxLength={300}
              onChange={(e) => school.onChange({ ...school.value, school_motto: e.target.value })} />
          </Field>
        </div>
      ) : (
        <div className="space-y-4">
          <Field label="Logo" hint="Empty: the school's logo.">
            <PictureButton path={header.logo_path} addLabel="Add a logo for this report" round
              upload={(f) => uploadOwnLogo(f, header, onHeader)} onRemove={() => onHeader({ ...header, logo_path: null })} />
          </Field>
          <Field label="Name">
            <input className={inputCls} value={header.name} maxLength={200} onChange={(e) => onHeader({ ...header, name: e.target.value })} />
          </Field>
          <Field label="Motto (optional)" hint="Printed under the name.">
            <input className={inputCls} value={header.motto} maxLength={300} onChange={(e) => onHeader({ ...header, motto: e.target.value })} />
          </Field>
        </div>
      )}
    </Card>
  );
}
