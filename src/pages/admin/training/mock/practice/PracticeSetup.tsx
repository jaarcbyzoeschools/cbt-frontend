// No practice round yet: say what it is and set it up.
import React, { useState } from 'react';
import { Dumbbell, Plus } from 'lucide-react';
import { Field, inputCls, primaryBtn } from '../../trainingUi';
import type { PracticeAdmin } from './usePracticeAdmin';

export function PracticeSetup({ p }: { readonly p: PracticeAdmin }): React.JSX.Element {
  const [title, setTitle] = useState<string>('English Language');
  const [count, setCount] = useState<string>('10');
  return (
    <div className="bg-white border border-[#D7F2E0] rounded-2xl p-6 space-y-4 max-w-2xl">
      <div className="flex items-center gap-2">
        <Dumbbell size={20} className="text-[#1D4ED8]" />
        <h3 className="text-[#0B1F14] text-lg font-bold">Practice round</h3>
      </div>
      <p className="text-[#3D5347] text-base">
        A short practice on the same exam screen, so candidates learn how the CBT works before the real mock.
        It never counts. It opens 30 minutes before the exam time, candidates see their score and the right answers,
        and they can try as often as they like. You will see who did well.
      </p>
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Subject"><input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
        <Field label="Questions per try" hint="Picked at random from the questions you upload.">
          <input className={inputCls} type="number" min={1} max={100} value={count} onChange={(e) => setCount(e.target.value)} />
        </Field>
      </div>
      <button type="button" className={primaryBtn} disabled={p.busy}
        onClick={() => { void p.send('post', { title, total_questions_to_show: Number(count) }, 'Practice round set up. Now upload its questions.'); }}>
        <Plus size={16} /> Set up practice round
      </button>
    </div>
  );
}
