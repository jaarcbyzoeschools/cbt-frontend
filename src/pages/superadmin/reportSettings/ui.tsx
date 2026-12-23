// Small building blocks shared by the Report Settings sections.
import React from 'react';

export const inputCls =
  'w-full px-4 py-2.5 bg-white border-2 border-[#D7F2E0] rounded-xl text-base text-[#0B1F14] placeholder:text-[#6B8479] focus:outline-none focus:border-[#4AE17A]';

export function Card({ title, hint, children }: { readonly title: string; readonly hint?: string; readonly children: React.ReactNode }): React.JSX.Element {
  return (
    <section className="bg-white border border-[#D7F2E0] rounded-2xl px-6 py-5 space-y-4">
      <div>
        <h2 className="text-[#0B1F14] text-lg font-bold">{title}</h2>
        {hint && <p className="text-[#6B8479] text-sm mt-0.5">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

export function Field({ label, hint, children }: { readonly label: string; readonly hint?: string; readonly children: React.ReactNode }): React.JSX.Element {
  return (
    <label className="block">
      <span className="block text-[#3D5347] text-base font-semibold mb-1.5">{label}</span>
      {children}
      {hint && <span className="block text-[#6B8479] text-sm mt-1">{hint}</span>}
    </label>
  );
}

export function Problem({ text }: { readonly text: string | null }): React.JSX.Element | null {
  return text === null ? null : <p className="text-[#991B1B] text-sm font-semibold">{text}</p>;
}
