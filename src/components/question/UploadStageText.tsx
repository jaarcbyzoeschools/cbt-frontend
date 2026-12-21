// "Preparing pictures 3 of 20…" / "Uploading 45%…"
import React from 'react';
import { Loader2 } from 'lucide-react';
import type { UploadStage } from '../../api/questionBankUpload';

export function UploadStageText({ stage }: { readonly stage: UploadStage | null }): React.JSX.Element | null {
  if (stage === null) return null;
  const text = stage.kind === 'pictures'
    ? `Preparing pictures ${stage.done + 1} of ${stage.total}…`
    : stage.percent >= 100 ? 'Saving questions…' : `Uploading ${stage.percent}%…`;
  return <p className="flex items-center gap-2 text-[#3D5347] text-sm"><Loader2 size={14} className="animate-spin" />{text}</p>;
}
