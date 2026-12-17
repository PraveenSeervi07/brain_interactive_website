import {
  BOOKING_STATUS, CATEGORIES, LEVELS, MAX_OFFER_CREDITS, MIN_OFFER_CREDITS,
  SCHEMA_VERSION, SLOT_DURATION_MS, STORAGE_KEY, TX_TYPES,
} from '../config/constants.js';
import { createInitialState } from '../data/seedData.js';
import { verifyLedgerConsistency } from './skillSwapService.js';

const text = (value) => typeof value === 'string';
const integer = Number.isSafeInteger;
const timestamp = (value) => integer(value) && Math.abs(value) <= 8.64e15;
const credits = (value) => integer(value) && value >= MIN_OFFER_CREDITS && value <= MAX_OFFER_CREDITS;
const interval = (record) => timestamp(record.startTime) && timestamp(record.endTime) &&
  record.endTime - record.startTime === SLOT_DURATION_MS;
const validList = (value, validate) => Array.isArray(value) &&
  value.every((record) => record && text(record.id) && record.id && validate(record)) &&
  new Set(value.map(({ id }) => id)).size === value.length;

function isValidState(state) {
  if (!state || state.schemaVersion !== SCHEMA_VERSION) return false;
  if (!validList(state.members, (m) => text(m.name) && text(m.department))) return false;
  const memberIds = new Set(state.members.map(({ id }) => id));
  if (!memberIds.has(state.currentMemberId)) return false;

  if (!validList(state.offers, (o) => text(o.title) && text(o.description) &&
    memberIds.has(o.mentorId) && text(o.mentorName) &&
    CATEGORIES.includes(o.category) && LEVELS.includes(o.level) && credits(o.credits) &&
    Number.isFinite(o.rating) && o.rating >= 0 && o.rating <= 5 &&
    Number.isFinite(o.ratingSum) && integer(o.ratingCount) && o.ratingCount >= 0 &&
    validList(o.slots, (s) => interval(s) && typeof s.isBooked === 'boolean' &&
      (s.isBooked ? text(s.bookingId) : s.bookingId === null)))) return false;
  const offers = new Map(state.offers.map((o) => [o.id, o]));

  if (!validList(state.bookings, (b) => {
    const offer = offers.get(b.offerId);
    const slot = offer?.slots.find((s) => s.id === b.slotId);
    return slot && b.mentorId === offer.mentorId && memberIds.has(b.learnerId) &&
      text(b.offerTitle) && text(b.mentorName) && text(b.learnerName) &&
      interval(b) && b.startTime === slot.startTime && credits(b.credits) &&
      Object.values(BOOKING_STATUS).includes(b.status) && integer(b.refundAmount) &&
      (b.rating === null || (integer(b.rating) && b.rating >= 1 && b.rating <= 5)) &&
      (b.status === BOOKING_STATUS.CANCELLED || slot.bookingId === b.id);
  })) return false;
  const bookings = new Map(state.bookings.map((b) => [b.id, b]));
  if (state.offers.some((o) => o.slots.some((s) => {
    if (!s.isBooked) return false;
    const b = bookings.get(s.bookingId);
    return !b || b.slotId !== s.id || b.offerId !== o.id || b.status === BOOKING_STATUS.CANCELLED;
  }))) return false;

  if (!validList(state.ledger, (tx) => memberIds.has(tx.memberId) &&
    integer(tx.seq) && tx.seq > 0 && integer(tx.amount) && integer(tx.balanceAfter) &&
    timestamp(tx.createdAt) && text(tx.description) && Object.values(TX_TYPES).includes(tx.type) &&
    (tx.bookingId === null || bookings.has(tx.bookingId)))) return false;

  return ['nextOfferSeq', 'nextBookingSeq', 'nextTxSeq'].every((key) =>
    integer(state[key]) && state[key] > 0 && state[key] < Number.MAX_SAFE_INTEGER) &&
    !offers.has(`off-${state.nextOfferSeq}`) &&
    !bookings.has(`BK-${String(state.nextBookingSeq).padStart(4, '0')}`) &&
    new Set(state.ledger.map((tx) => tx.seq)).size === state.ledger.length &&
    state.ledger.every((tx) => tx.seq < state.nextTxSeq) &&
    verifyLedgerConsistency(state).valid;
}

export function loadAppState() {
  let raw = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return { state: createInitialState(), raw, unavailable: true };
  }
  if (raw === null) return { state: createInitialState(), raw };
  try {
    const state = JSON.parse(raw);
    if (isValidState(state)) return { state, raw };
  } catch {
    // Fall back to seed data for unreadable saves.
  }
  return { state: createInitialState(), raw, recovered: true };
}

export function saveAppState(state, expectedRaw) {
  try {
    if (window.localStorage.getItem(STORAGE_KEY) !== expectedRaw) return { conflict: true };
    const raw = JSON.stringify(state);
    window.localStorage.setItem(STORAGE_KEY, raw);
    return { raw };
  } catch {
    return { raw: expectedRaw, unavailable: true };
  }
}
