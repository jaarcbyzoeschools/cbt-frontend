// Admins choose which class to work on (branch comes from their account
// or, for Super Admin, the sidebar's branch context).
import React, { useEffect, useState } from 'react';
import axiosInstance from '../../api/axiosInstance';
import type { ClassLevel } from '../../types/exam';

export function ClassPicker({ value, onChange }: { readonly value: string; readonly onChange: (id: string) => void }): React.JSX.Element {
  const [classes, setClasses] = useState<ClassLevel[]>([]);
  useEffect(() => {
    void axiosInstance.get<{ success: boolean; classes: ClassLevel[] }>('/api/admin/classes')
      .then((r) => setClasses(r.data.classes ?? [])).catch(() => setClasses([]));
  }, []);
  return (
    <label className="flex items-center gap-3">
      <span className="text-base font-semibold text-[#3D5347]">Class</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}
        className="rounded-xl border-2 border-[#D7F2E0] bg-white px-4 py-2 text-base text-[#0B1F14] focus:border-[#4AE17A] focus:outline-none">
        <option value="">Choose a class…</option>
        {classes.map((c) => <option key={c.id} value={String(c.id)}>{c.name}</option>)}
      </select>
    </label>
  );
}
