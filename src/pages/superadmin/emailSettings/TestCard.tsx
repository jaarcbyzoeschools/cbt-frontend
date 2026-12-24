// Send a test email with the details on screen.
import React, { useState } from 'react';
import { AlertCircle, CheckCircle, Loader2, Send } from 'lucide-react';
import { Card, inputCls } from '../reportSettings/ui';

export function TestCard({ onTest, label }: { readonly onTest: (to: string) => Promise<{ ok: boolean; text: string }>; readonly label: string }): React.JSX.Element {
  const [to, setTo] = useState<string>('');
  const [busy, setBusy] = useState<boolean>(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <Card n={2} title="Send a test email" hint={`Sends from ${label.trim() || 'the account above'} with the details on screen, even before you save. Send one to yourself.`}>
      <div className="flex flex-wrap gap-3">
        <input className={`${inputCls} max-w-sm`} type="email" placeholder="you@example.com" value={to} onChange={(e) => setTo(e.target.value)} />
        <button type="button" disabled={busy || !to.includes('@')}
          onClick={async () => { setBusy(true); setNote(await onTest(to)); setBusy(false); }}
          className="inline-flex items-center gap-2 rounded-xl border border-[#D7F2E0] bg-white px-4 py-2.5 text-base font-semibold text-[#15803D] hover:border-[#4AE17A] disabled:opacity-50">
          {busy ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />} Send test
        </button>
      </div>
      {note && (
        <p className={`flex items-center gap-2 text-base ${note.ok ? 'text-[#15803D]' : 'text-[#991B1B]'}`}>
          {note.ok ? <CheckCircle size={16} /> : <AlertCircle size={16} />}{note.text}
        </p>
      )}
    </Card>
  );
}
