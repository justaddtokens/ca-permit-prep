export const STORAGE_KEY = 'ca_permit_prep_v1';
export const GUEST_STORAGE_KEY = 'ca_permit_prep_guest';
export const LEGACY_MIGRATED_KEY = 'ca_permit_prep_legacy_migrated_v1';

export function getUserStorageKey(user) {
  if (user && user.id) {
    return `ca_permit_prep_u_${user.id}`;
  }
  return GUEST_STORAGE_KEY;
}

export function createEmptyState() {
  return {
    version: 1,
    questionStats: {},
    testHistory: [],
    preferences: {
      defaultCount: 46,
      defaultMode: 'practice',
      earlyStop: true,
    },
  };
}

function normalizeParsedState(parsed) {
  if (!parsed || typeof parsed !== 'object') return createEmptyState();
  return {
    ...createEmptyState(),
    ...parsed,
    questionStats:
      parsed.questionStats && typeof parsed.questionStats === 'object'
        ? parsed.questionStats
        : {},
    testHistory: Array.isArray(parsed.testHistory) ? parsed.testHistory : [],
    preferences: {
      ...createEmptyState().preferences,
      ...(parsed.preferences || {}),
    },
  };
}

function hasProgressData(state) {
  if (!state || typeof state !== 'object') return false;
  const hasStats = state.questionStats && Object.keys(state.questionStats).length > 0;
  const hasHistory = Array.isArray(state.testHistory) && state.testHistory.length > 0;
  return Boolean(hasStats || hasHistory);
}

export function loadState(storageKey = STORAGE_KEY, options = {}) {
  const { migrateLegacy = false, storage = globalThis.localStorage } = options;
  if (!storage) return createEmptyState();

  try {
    const raw = storage.getItem(storageKey);
    if (raw) {
      return normalizeParsedState(JSON.parse(raw));
    }

    // One-time safe migration from legacy single-user key so existing study history is preserved.
    if (migrateLegacy && storageKey !== STORAGE_KEY) {
      const alreadyClaimedBy = storage.getItem(LEGACY_MIGRATED_KEY);
      const canClaim = !alreadyClaimedBy || alreadyClaimedBy === storageKey;
      const legacyRaw = storage.getItem(STORAGE_KEY);
      if (canClaim && legacyRaw) {
        const legacyState = normalizeParsedState(JSON.parse(legacyRaw));
        if (hasProgressData(legacyState)) {
          storage.setItem(storageKey, JSON.stringify(legacyState));
          if (storageKey !== GUEST_STORAGE_KEY) {
            storage.setItem(LEGACY_MIGRATED_KEY, storageKey);
          }
          return legacyState;
        }
      }
    }

    return createEmptyState();
  } catch {
    return createEmptyState();
  }
}

export function saveState(state, storageKey = STORAGE_KEY, options = {}) {
  const { storage = globalThis.localStorage } = options;
  if (!storage) return;

  try {
    storage.setItem(storageKey, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function exportStateJson(state) {
  const payload = {
    app: 'California Permit Prep',
    exportedAt: new Date().toISOString(),
    data: state,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseImportedState(jsonText) {
  const parsed = JSON.parse(jsonText);
  const candidate = parsed?.data && typeof parsed.data === 'object' ? parsed.data : parsed;
  if (!candidate || typeof candidate !== 'object') {
    throw new Error('Invalid backup file format.');
  }
  if (
    typeof candidate.questionStats !== 'object' &&
    !Array.isArray(candidate.testHistory)
  ) {
    throw new Error('Backup file does not contain California Permit Prep progress data.');
  }
  return normalizeParsedState(candidate);
}
