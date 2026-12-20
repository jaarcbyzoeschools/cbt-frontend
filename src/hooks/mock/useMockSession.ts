// ================================================================
//  File : src/hooks/mock/useMockSession.ts
//  Puts the small mock hooks together for the exam room page.
// ================================================================

import { useMemo } from 'react';
import { useMockClock } from './useMockClock';
import { useMockAnswers } from './useMockAnswers';
import { useMockLoader } from './useMockLoader';
import { useMockAutosave } from './useMockAutosave';
import { useMockSubmit } from './useMockSubmit';
import { useMockTabSwitch } from './useMockTabSwitch';
import { useMockNav } from './useMockNav';

export function useMockSession() {
  const store  = useMockAnswers();
  const loaded = useMockLoader({
    onSeconds      : (s) => clock.applySeconds(s),
    onServerAnswers: (saved) => { store.mergeServer(saved); },
  });
  const clock = useMockClock(!loaded.isLoading && loaded.loadError === null && loaded.alreadyDone === null);

  const examIds = useMemo(
    (): string[] => loaded.subjects.map((s) => String(s.exam_id)),
    [loaded.subjects]
  );

  const submit = useMockSubmit({ store, examIds });
  const ready  = loaded.subjects.length > 0 && !submit.isSubmitted;

  useMockAutosave({ enabled: ready, store, onSeconds: clock.applySeconds, busyRef: submit.busyRef });
  const tabSwitches = useMockTabSwitch(ready, loaded.tabSwitches);
  const nav = useMockNav(loaded.subjects);

  return { loaded, store, clock, submit, nav, tabSwitches, ready };
}

export type MockSession = ReturnType<typeof useMockSession>;
