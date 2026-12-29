// ================================================================
//  The branch a super admin is looking at (chosen in the sidebar).
//  File : components/layout/branchContext.ts
//  A small module-level store: getActiveBranchContext() for plain
//  code, useBranchContext() for components (redraws on change).
// ================================================================

import { useEffect, useState } from 'react';
import type { Branch } from '../../src/types/exam';

type BranchListener = (branch: Branch | null) => void;

let   _activeBranch : Branch | null       = null;
const _listeners    : Set<BranchListener> = new Set();

export function getActiveBranchContext(): Branch | null {
  return _activeBranch;
}

export function setActiveBranchContext(branch: Branch | null): void {
  _activeBranch = branch;
  _listeners.forEach((fn) => fn(branch));
}

export function useBranchContext(): Branch | null {
  const [branch, setBranch] = useState<Branch | null>(_activeBranch);

  useEffect((): (() => void) => {
    _listeners.add(setBranch);
    return (): void => { _listeners.delete(setBranch); };
  }, []);

  return branch;
}
