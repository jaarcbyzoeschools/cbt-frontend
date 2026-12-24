// The email account results are sent from.
import React from 'react';
import { Wand2 } from 'lucide-react';
import type { EmailAccount } from '../../../types/resultEmail';
import { Card, Field, inputCls } from '../reportSettings/ui';

interface Props { readonly value: EmailAccount; readonly onChange: (v: EmailAccount) => void; readonly header?: React.ReactNode }

export function AccountCard({ value, onChange, header }: Props): React.JSX.Element {
  const set = (p: Partial<EmailAccount>): void => onChange({ ...value, ...p });
  const gmail = (): void => set({ host: 'smtp.gmail.com', port: 465, secure: true, user: value.user || value.from_email });
  return (
    <Card n={1} title="Email accounts" hint="Results are sent from these. Each batch sends from the main account unless you choose another on the batch.">
      {header}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Account name (only staff see this)" hint='e.g. "Main account", "Training", "JAMB mock"'>
          <input className={inputCls} value={value.label} maxLength={60} onChange={(e) => set({ label: e.target.value })} />
        </Field>
        <label className="mt-8 flex items-center gap-2 text-base text-[#3D5347]">
          <input type="checkbox" className="h-5 w-5 accent-[#16A34A]" checked={value.is_default} onChange={(e) => set({ is_default: e.target.checked })} />
          Main account (used when a batch hasn't chosen one)
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#BAE6FD] bg-[#EFF6FF] px-4 py-3 text-sm text-[#0369A1]">
        <span className="flex-1">
          Using Gmail? Turn on 2-Step Verification for the account, then create an <b>app password</b> (Google Account → Security → App passwords)
          and paste it below. Your normal Gmail password will not work.
        </span>
        <button type="button" onClick={gmail} className="inline-flex items-center gap-1.5 rounded-lg border border-[#BAE6FD] bg-white px-3 py-1.5 font-semibold hover:bg-[#DBEAFE]">
          <Wand2 size={14} /> Fill in Gmail settings
        </button>
      </div>
      {value.password_unreadable && (
        <p className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-base text-[#991B1B]">
          The saved password can't be read on this computer (the key that unlocks it is missing or changed). Enter the app password again and save.
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Sender name" hint='e.g. "JAARC Exams"'>
          <input className={inputCls} value={value.from_name} maxLength={100} onChange={(e) => set({ from_name: e.target.value })} />
        </Field>
        <Field label="Sender email address">
          <input className={inputCls} type="email" value={value.from_email} maxLength={150} onChange={(e) => set({ from_email: e.target.value })} />
        </Field>
        <Field label="Email server" hint="For Gmail: smtp.gmail.com">
          <input className={inputCls} value={value.host} maxLength={200} onChange={(e) => set({ host: e.target.value })} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Port" hint="465 or 587">
            <input className={inputCls} type="number" min={1} max={65535} value={value.port} onChange={(e) => set({ port: Number(e.target.value) })} />
          </Field>
          <label className="mt-8 flex items-center gap-2 text-base text-[#3D5347]">
            <input type="checkbox" className="h-5 w-5 accent-[#16A34A]" checked={value.secure} onChange={(e) => set({ secure: e.target.checked })} />
            SSL (port 465)
          </label>
        </div>
        <Field label="Login" hint="Usually the sender email address">
          <input className={inputCls} value={value.user} maxLength={200} autoComplete="off" onChange={(e) => set({ user: e.target.value })} />
        </Field>
        <Field label="Password" hint={value.has_password ? 'Saved (encrypted). Leave empty to keep it.' : 'For Gmail: the app password. It is stored encrypted.'}>
          <input className={inputCls} type="password" value={value.password ?? ''} maxLength={300} autoComplete="new-password"
            placeholder={value.has_password ? '••••••••' : ''} onChange={(e) => set({ password: e.target.value })} />
        </Field>
        <Field label="Most emails a day" hint="Gmail allows about 500 a day. Over this, the rest wait and go out the next day. 0 = no limit.">
          <input className={inputCls} type="number" min={0} max={100000} value={value.daily_limit ?? 450}
            onChange={(e) => set({ daily_limit: Math.max(0, Math.floor(Number(e.target.value) || 0)) })} />
        </Field>
      </div>
    </Card>
  );
}
