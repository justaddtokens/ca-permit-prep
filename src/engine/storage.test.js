import { describe, it, expect } from 'vitest';
import {
  STORAGE_KEY,
  GUEST_STORAGE_KEY,
  getUserStorageKey,
  loadState,
  saveState,
  createEmptyState,
} from './storage.js';

function createMemoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

describe('per-user localStorage persistence', () => {
  it('isolates progress across different user IDs and guest mode', () => {
    const storage = createMemoryStorage();
    const keyA = getUserStorageKey({ id: 'user-a' });
    const keyB = getUserStorageKey({ id: 'user-b' });
    const keyGuest = getUserStorageKey(null);

    expect(keyGuest).toBe(GUEST_STORAGE_KEY);
    expect(keyA).not.toBe(keyB);

    const stateA = { ...createEmptyState(), testHistory: [{ id: 't1', percent: 91 }] };
    const stateB = { ...createEmptyState(), testHistory: [{ id: 't2', percent: 74 }] };

    saveState(stateA, keyA, { storage });
    saveState(stateB, keyB, { storage });

    expect(loadState(keyA, { storage }).testHistory).toHaveLength(1);
    expect(loadState(keyA, { storage }).testHistory[0].percent).toBe(91);
    expect(loadState(keyB, { storage }).testHistory[0].percent).toBe(74);
    expect(loadState(keyGuest, { storage }).testHistory).toHaveLength(0);
  });

  it('migrates legacy ca_permit_prep_v1 progress once into the first signed-in account', () => {
    const legacy = {
      ...createEmptyState(),
      questionStats: { q1: { attempts: 2, correct: 2, wrong: 0, streak: 2, flagged: false } },
      testHistory: [{ id: 'legacy-1', percent: 89 }],
    };
    const storage = createMemoryStorage({
      [STORAGE_KEY]: JSON.stringify(legacy),
    });

    const user1Key = getUserStorageKey({ id: 'son-1' });
    const user2Key = getUserStorageKey({ id: 'friend-2' });

    const loaded1 = loadState(user1Key, { migrateLegacy: true, storage });
    expect(loaded1.testHistory).toHaveLength(1);
    expect(loaded1.testHistory[0].id).toBe('legacy-1');

    // Second user does not receive the first user's legacy data.
    const loaded2 = loadState(user2Key, { migrateLegacy: true, storage });
    expect(loaded2.testHistory).toHaveLength(0);
  });
});
