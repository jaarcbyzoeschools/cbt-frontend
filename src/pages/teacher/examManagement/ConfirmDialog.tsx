// Part of ExamManagementPage.tsx (moved here; code unchanged).

import React from 'react';
import { Loader2 } from 'lucide-react';

export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  isLoading,
  onConfirm,
  onCancel,
}: {
  title        : string;
  message      : string;
  confirmLabel : string;
  isLoading    : boolean;
  onConfirm    : () => void;
  onCancel     : () => void;
}): React.JSX.Element {
  return (
    <>
      <div
        className  = "fixed inset-0 z-40 bg-[#0B1F14]/50"
        onClick    = {onCancel}
        aria-hidden= "true"
      />
      <div
        className = "fixed inset-0 z-50 flex items-center justify-center p-4"
        role      = "dialog"
        aria-modal= "true"
      >
        <div className="w-full max-w-sm bg-white border border-[#D7F2E0] rounded-2xl p-6 space-y-4 shadow-2xl">
          <h3 className="text-[#0B1F14] text-lg font-bold">{title}</h3>
          <p className="text-[#3D5347] text-base leading-relaxed">{message}</p>
          <div className="flex justify-end gap-3 pt-1">
            <button
              type      = "button"
              onClick   = {onCancel}
              disabled  = {isLoading}
              className = "px-5 py-2.5 rounded-xl text-base font-semibold text-[#3D5347] bg-[#F4FBF6] border border-[#D7F2E0] hover:bg-[#E7FBEE] transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type      = "button"
              onClick   = {onConfirm}
              disabled  = {isLoading}
              className = "flex items-center gap-2 px-5 py-2.5 rounded-xl text-base font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] transition-colors disabled:opacity-50"
            >
              {isLoading && <Loader2 size={15} className="animate-spin" />}
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
