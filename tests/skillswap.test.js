import assert from 'node:assert/strict';
import test from 'node:test';
import { CATEGORIES, LEVELS, MAX_OFFER_TITLE_LENGTH } from '../src/config/constants.js';
import { createInitialState } from '../src/data/seedData.js';
import {
  addSlotToOffer, bookSession, cancelBooking, completeBooking, createOffer,
  getMemberBalance, rateBooking, verifyLedgerConsistency,
} from '../src/services/skillSwapService.js';
import { loadAppState, saveAppState } from '../src/services/storageService.js';
import { formatDateTime } from '../src/utils/formatters.js';

const now = Date.UTC(2026, 11, 17);
const hour = 3600_000;
const seed = () => createInitialState(now);
const offerInput = (mentorId, startTime) => ({
  mentorId, title: 'Audit session', category: CATEGORIES[0], level: LEVELS[0],
  description: 'A sample skill session.', credits: 2, slots: [{ startTime }],
});

test('mentor and learner schedules cannot overlap across either role; adjacent sessions are allowed', () => {
  const source = seed();
  const { startTime, endTime } = source.bookings.find(({ id }) => id === 'BK-0003');
  for (const [mentorId, memberId, error] of [
    ['m4', 'm3', /mentor has another/i],
    ['m1', 'm3', /mentor has another/i],
    ['m5', 'm4', /your existing booked session/i],
  ]) {
    const { state, offer } = createOffer(source, offerInput(mentorId, startTime), now);
    assert.match(bookSession(state, { memberId, offerId: offer.id, slotId: offer.slots[0].id }, now).error, error);
  }
  const { state, offer } = createOffer(source, offerInput('m4', endTime), now);
  assert.equal(bookSession(state, { memberId: 'm3', offerId: offer.id, slotId: offer.slots[0].id }, now).ok, true);
});

test('booking debits, both refund tiers, slot reopening and competing actions', () => {
  const source = seed();
  const shortNotice = cancelBooking(source, { memberId: 'm1', bookingId: 'BK-0002' }, now);
  assert.equal(shortNotice.refundAmount, 1);
  const cancelled = cancelBooking(shortNotice.state, { memberId: 'm1', bookingId: 'BK-0003' }, now + 24 * hour);
  assert.equal(cancelled.refundAmount, 4);
  assert.equal(getMemberBalance(cancelled.state, 'm1'), 6);
  assert.equal(cancelBooking(cancelled.state, { memberId: 'm1', bookingId: 'BK-0003' }, now).ok, false);
  const input = { memberId: 'm1', offerId: 'off-4', slotId: 's-4-1' };
  const booked = bookSession(cancelled.state, input, now + 24 * hour);
  assert.equal(booked.ok, true);
  assert.equal(bookSession(booked.state, { ...input, memberId: 'm3' }, now + 24 * hour).ok, false);
  assert.equal(getMemberBalance(booked.state, 'm1'), 2);
  assert.equal(verifyLedgerConsistency(booked.state).valid, true);
});

test('only the mentor can complete at or after start; learner can rate once', () => {
  const source = seed();
  const input = { mentorId: 'm1', bookingId: 'BK-0001' };
  assert.equal(completeBooking(source, { ...input, mentorId: 'm2' }, now).ok, false);
  assert.equal(completeBooking(source, input, now - 3 * hour).ok, false);
  const result = completeBooking(source, input, now - 2 * hour);
  assert.equal(getMemberBalance(result.state, 'm1'), 4);
  assert.equal(completeBooking(result.state, input, now).ok, false);
  const rating = { memberId: 'm2', bookingId: input.bookingId, rating: 4 };
  assert.equal(rateBooking(result.state, { ...rating, memberId: 'm3' }, now).ok, false);
  const rated = rateBooking(result.state, rating, now);
  assert.equal(rated.state.offers.find(({ id }) => id === 'off-1').ratingCount, 6);
  assert.equal(rateBooking(rated.state, rating, now).ok, false);
});

test('publishing and adding slots validates offer text, dates, owners and overlaps', () => {
  const input = offerInput('m5', now + 50 * hour);
  for (const invalid of [{ title: 'x'.repeat(MAX_OFFER_TITLE_LENGTH + 1) }, { slots: [null] },
    { slots: [{ startTime: now + 8 * 24 * hour }] }, { description: '   ' }]) {
    assert.equal(createOffer(seed(), { ...input, ...invalid }, now).ok, false);
  }
  const { state, offer } = createOffer(seed(), input, now);
  const slot = { mentorId: 'm5', offerId: offer.id, startTime: now + 51 * hour };
  assert.equal(addSlotToOffer(state, { ...slot, mentorId: 'm4' }, now).ok, false);
  assert.equal(addSlotToOffer(state, { ...slot, startTime: now + 50.5 * hour }, now).ok, false);
  assert.equal(addSlotToOffer(state, slot, now).ok, true);
  assert.equal(formatDateTime(1e20), 'Invalid date');
});

test('a later refund does not hide an earlier negative ledger balance', () => {
  const state = seed();
  const member = state.members[0];
  state.ledger = [
    { id: 'TX-1', memberId: member.id, seq: 1, amount: 10, balanceAfter: 10 },
    { id: 'TX-2', memberId: member.id, seq: 2, amount: -11, balanceAfter: -1 },
    { id: 'TX-3', memberId: member.id, seq: 3, amount: 2, balanceAfter: 1 },
  ];
  assert.equal(getMemberBalance(state, member.id), 1);
  assert.equal(verifyLedgerConsistency(state).valid, false);
});

test('storage round trips, rejects malformed nested records and detects stale writes', () => {
  const source = seed();
  let raw = null;
  globalThis.window = { localStorage: { getItem: () => raw, setItem: (_, value) => { raw = value; } } };
  try {
    assert.equal(saveAppState(source, null).raw, raw);
    assert.deepEqual(loadAppState().state, source);
    assert.equal(saveAppState(source, null).conflict, true);
    for (const mutate of [
      (s) => { s.offers[0].rating = '4.8'; },
      (s) => { s.offers[0].slots = [null]; },
      (s) => { s.bookings[0].startTime = 1e20; },
      (s) => { s.nextBookingSeq = 1; },
      (s) => { s.ledger[0].type = null; },
    ]) {
      const broken = seed();
      mutate(broken);
      raw = JSON.stringify(broken);
      assert.equal(loadAppState().recovered, true);
      assert.equal(raw, JSON.stringify(broken));
    }
    window.localStorage.setItem = () => { throw new Error('Quota'); };
    assert.equal(saveAppState(source, raw).unavailable, true);
  } finally {
    delete globalThis.window;
  }
});
