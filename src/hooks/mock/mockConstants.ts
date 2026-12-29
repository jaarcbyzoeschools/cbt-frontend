// Timings shared by the mock exam hooks (same values as the normal exam room).
export const AUTOSAVE_DEBOUNCE_MS = 2500;
export const AUTOSAVE_RETRY_MS    = 20000;
export const TIME_RESYNC_MS       = 60000;
export const SUBMIT_TIMEOUT_MS    = 45000;
export const SUBMIT_ATTEMPTS      = 3;

export const mockStorageKeys = {
  answers: (owner: string): string => `cbt_mock_answers_${owner}`,
  place  : (owner: string): string => `cbt_mock_place_${owner}`,
  practicePlace: (owner: string, attempt: number): string => `cbt_practice_place_${owner}_${attempt}`,
  practiceTourSeen: (owner: string): string => `cbt_practice_tour_seen_${owner}`,
} as const;
