import { SCHEMA_VERSION, STORAGE_KEY } from '../config/constants.js';
import { createInitialState } from '../data/seedData.js';
import { verifyLedgerConsistency } from './skillSwapService.js';

function isValidState(parsed) {
  if (!parsed || typeof parsed !== 'object') return false;
  if (parsed.schemaVersion !== SCHEMA_VERSION) return false;
  if (!Array.isArray(parsed.members) || parsed.members.length === 0) return false;
  if (!Array.isArray(parsed.offers)) return false;
  if (!Array.isArray(parsed.bookings)) return false;
  if (!Array.isArray(parsed.ledger)) return false;
  if (
    typeof parsed.currentMemberId !== 'string' ||
    !parsed.members.some((m) => m.id === parsed.currentMemberId)
  ) {
    return false;
  }
  const consistency = verifyLedgerConsistency(parsed);
  return consistency.valid;
}

export function loadAppState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = createInitialState();
      saveAppState(fresh);
      return { state: fresh, recovered: false };
    }
    const parsed = JSON.parse(raw);
    if (!isValidState(parsed)) {
      const fresh = createInitialState();
      saveAppState(fresh);
      return { state: fresh, recovered: true };
    }
    return { state: parsed, recovered: false };
  } catch {
    const fresh = createInitialState();
    saveAppState(fresh);
    return { state: fresh, recovered: true };
  }
}

export function saveAppState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function resetAppState() {
  const fresh = createInitialState();
  saveAppState(fresh);
  return fresh;
}
