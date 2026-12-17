import {
  BOOKING_STATUS,
  BOOKING_WINDOW_DAYS,
  CATEGORIES,
  FULL_REFUND_WINDOW_MS,
  LEVELS,
  MAX_ACTIVE_BOOKINGS,
  MAX_OFFER_CREDITS,
  MAX_OFFER_TITLE_LENGTH,
  MAX_OFFER_DESCRIPTION_LENGTH,
  MIN_OFFER_CREDITS,
  SLOT_DURATION_MS,
  TX_TYPES,
} from '../config/constants.js';

export function getMemberBalance(state, memberId) {
  return state.ledger.reduce(
    (sum, tx) => (tx.memberId === memberId ? sum + tx.amount : sum),
    0
  );
}

export function getMemberLedger(state, memberId) {
  return state.ledger
    .filter((tx) => tx.memberId === memberId)
    .sort((a, b) => b.createdAt - a.createdAt || b.seq - a.seq);
}

export function getActiveLearnerBookingsCount(state, memberId) {
  return state.bookings.filter(
    (b) => b.learnerId === memberId && b.status === BOOKING_STATUS.BOOKED
  ).length;
}

export function getMemberSchedule(bookings, memberId) {
  return bookings.filter((b) => b.status === BOOKING_STATUS.BOOKED &&
    (b.learnerId === memberId || b.mentorId === memberId));
}

export function findOverlappingBooking(schedule, slot) {
  return schedule.find((b) => slot.startTime < b.endTime && slot.endTime > b.startTime);
}

export function getAvailableSlots(offer, now = Date.now()) {
  if (!offer || !Array.isArray(offer.slots)) return [];
  return offer.slots
    .filter((slot) => !slot.isBooked && slot.startTime > now)
    .sort((a, b) => a.startTime - b.startTime);
}

export function getMentorAverageRating(offers, mentorId) {
  const mentorOffers = offers.filter(
    (o) => o.mentorId === mentorId && (o.ratingCount ?? 0) > 0
  );
  if (mentorOffers.length === 0) return { average: 0, count: 0 };
  const totalSum = mentorOffers.reduce(
    (sum, o) => sum + (o.ratingSum ?? o.rating * o.ratingCount),
    0
  );
  const totalCount = mentorOffers.reduce((sum, o) => sum + o.ratingCount, 0);
  if (totalCount === 0) return { average: 0, count: 0 };
  return {
    average: Number((totalSum / totalCount).toFixed(2)),
    count: totalCount,
  };
}

export function verifyLedgerConsistency(state) {
  const issues = [];
  for (const member of state.members) {
    const txs = state.ledger
      .filter((tx) => tx.memberId === member.id)
      .sort((a, b) => a.seq - b.seq);
    let running = 0;
    for (const tx of txs) {
      running += tx.amount;
      if (running < 0) {
        issues.push(`Negative balance for ${member.id} on ${tx.id}: ${running}`);
      }
      if (tx.balanceAfter !== running) {
        issues.push(
          `Ledger mismatch on ${tx.id} for ${member.id}: expected ${running}, got ${tx.balanceAfter}`
        );
      }
    }
  }
  return { valid: issues.length === 0, issues };
}

function appendLedgerTx(state, { memberId, type, amount, bookingId = null, description, createdAt }) {
  const currentBalance = getMemberBalance(state, memberId);
  const nextBalance = currentBalance + amount;
  const seq = state.nextTxSeq;
  const tx = {
    id: `TX-${String(seq).padStart(4, '0')}`,
    seq,
    memberId,
    type,
    amount,
    balanceAfter: nextBalance,
    bookingId,
    description,
    createdAt,
  };
  return {
    tx,
    nextLedger: [...state.ledger, tx],
    nextTxSeq: seq + 1,
  };
}

export function bookSession(state, { memberId, offerId, slotId }, now = Date.now()) {
  const member = state.members.find((m) => m.id === memberId);
  if (!member) {
    return { ok: false, error: 'Selected member not found.' };
  }

  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) {
    return { ok: false, error: 'Skill offer not found.' };
  }

  if (offer.mentorId === memberId) {
    return { ok: false, error: 'You cannot book your own skill offer.' };
  }

  const slot = offer.slots.find((s) => s.id === slotId);
  if (!slot) {
    return { ok: false, error: 'Selected time slot not found.' };
  }

  if (slot.isBooked) {
    return { ok: false, error: 'This time slot has already been booked.' };
  }

  if (slot.startTime <= now) {
    return { ok: false, error: 'Cannot book a slot in the past.' };
  }

  const activeCount = getActiveLearnerBookingsCount(state, memberId);
  if (activeCount >= MAX_ACTIVE_BOOKINGS) {
    return {
      ok: false,
      error: `Maximum ${MAX_ACTIVE_BOOKINGS} active learner bookings allowed. Cancel or complete an existing session first.`,
    };
  }

  const overlappingBooking = findOverlappingBooking(getMemberSchedule(state.bookings, memberId), slot);
  if (overlappingBooking) {
    return {
      ok: false,
      error: `This slot overlaps with your existing booked session (${overlappingBooking.id}: ${overlappingBooking.offerTitle}).`,
    };
  }
  if (findOverlappingBooking(getMemberSchedule(state.bookings, offer.mentorId), slot)) {
    return { ok: false, error: 'The mentor has another booking at this time.' };
  }

  const balance = getMemberBalance(state, memberId);
  if (balance < offer.credits) {
    return {
      ok: false,
      error: `Insufficient credits. You have ${balance} credits, but this session costs ${offer.credits} credits.`,
    };
  }

  const bookingSeq = state.nextBookingSeq;
  const bookingId = `BK-${String(bookingSeq).padStart(4, '0')}`;

  const booking = {
    id: bookingId,
    offerId: offer.id,
    offerTitle: offer.title,
    mentorId: offer.mentorId,
    mentorName: offer.mentorName,
    learnerId: member.id,
    learnerName: member.name,
    slotId: slot.id,
    startTime: slot.startTime,
    endTime: slot.endTime,
    credits: offer.credits,
    status: BOOKING_STATUS.BOOKED,
    rating: null,
    ratedAt: null,
    createdAt: now,
    cancelledAt: null,
    completedAt: null,
    refundAmount: 0,
  };

  const { nextLedger, nextTxSeq } = appendLedgerTx(state, {
    memberId,
    type: TX_TYPES.BOOKING_DEBIT,
    amount: -offer.credits,
    bookingId,
    description: `Booked "${offer.title}" with ${offer.mentorName}`,
    createdAt: now,
  });

  const nextOffers = state.offers.map((o) =>
    o.id !== offer.id
      ? o
      : {
          ...o,
          slots: o.slots.map((s) =>
            s.id !== slot.id ? s : { ...s, isBooked: true, bookingId }
          ),
        }
  );

  const nextState = {
    ...state,
    offers: nextOffers,
    bookings: [...state.bookings, booking],
    ledger: nextLedger,
    nextBookingSeq: bookingSeq + 1,
    nextTxSeq,
  };

  return { ok: true, state: nextState, booking };
}

export function cancelBooking(state, { memberId, bookingId }, now = Date.now()) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.' };
  }

  if (booking.learnerId !== memberId) {
    return { ok: false, error: 'Only the learner who booked this session can cancel it.' };
  }

  if (booking.status !== BOOKING_STATUS.BOOKED) {
    return { ok: false, error: `Cannot cancel a session with status "${booking.status}".` };
  }

  if (now >= booking.startTime) {
    return {
      ok: false,
      error: 'Cannot cancel a session after its scheduled start time.',
    };
  }

  const msUntilStart = booking.startTime - now;
  const isFullRefund = msUntilStart >= FULL_REFUND_WINDOW_MS;
  const refundAmount = isFullRefund
    ? booking.credits
    : Math.floor(booking.credits * 0.5);

  const { nextLedger, nextTxSeq } = appendLedgerTx(state, {
    memberId,
    type: TX_TYPES.CANCELLATION_REFUND,
    amount: refundAmount,
    bookingId: booking.id,
    description: isFullRefund
      ? `Full refund (≥2h notice) for "${booking.offerTitle}"`
      : `50% refund (<2h notice, rounded down) for "${booking.offerTitle}"`,
    createdAt: now,
  });

  const nextBookings = state.bookings.map((b) =>
    b.id !== bookingId
      ? b
      : {
          ...b,
          status: BOOKING_STATUS.CANCELLED,
          cancelledAt: now,
          refundAmount,
        }
  );

  const nextOffers = state.offers.map((o) =>
    o.id !== booking.offerId
      ? o
      : {
          ...o,
          slots: o.slots.map((s) =>
            s.id !== booking.slotId && s.bookingId !== booking.id
              ? s
              : { ...s, isBooked: false, bookingId: null }
          ),
        }
  );

  const nextState = {
    ...state,
    offers: nextOffers,
    bookings: nextBookings,
    ledger: nextLedger,
    nextTxSeq,
  };

  return { ok: true, state: nextState, refundAmount, isFullRefund };
}

export function completeBooking(state, { mentorId, bookingId }, now = Date.now()) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.' };
  }

  if (booking.mentorId !== mentorId) {
    return { ok: false, error: 'Only the mentor of this offer can mark it completed.' };
  }

  if (booking.status === BOOKING_STATUS.CANCELLED) {
    return { ok: false, error: 'Cancelled sessions cannot be completed.' };
  }

  if (booking.status === BOOKING_STATUS.COMPLETED) {
    return { ok: false, error: 'This session is already marked as completed.' };
  }

  if (now < booking.startTime) {
    return {
      ok: false,
      error: 'A booked session can only be completed after its scheduled start time.',
    };
  }

  const { nextLedger, nextTxSeq } = appendLedgerTx(state, {
    memberId: mentorId,
    type: TX_TYPES.MENTOR_EARNING,
    amount: booking.credits,
    bookingId: booking.id,
    description: `Earned from mentoring "${booking.offerTitle}" for ${booking.learnerName}`,
    createdAt: now,
  });

  const nextBookings = state.bookings.map((b) =>
    b.id !== bookingId
      ? b
      : {
          ...b,
          status: BOOKING_STATUS.COMPLETED,
          completedAt: now,
        }
  );

  const nextState = {
    ...state,
    bookings: nextBookings,
    ledger: nextLedger,
    nextTxSeq,
  };

  return { ok: true, state: nextState, earnedCredits: booking.credits };
}

export function rateBooking(state, { memberId, bookingId, rating }, now = Date.now()) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.' };
  }

  if (booking.learnerId !== memberId) {
    return { ok: false, error: 'Only the learner who attended can rate this session.' };
  }

  if (booking.status !== BOOKING_STATUS.COMPLETED) {
    return { ok: false, error: 'You can only rate a completed session.' };
  }

  if (booking.rating !== null && booking.rating !== undefined) {
    return { ok: false, error: 'This session has already been rated.' };
  }

  const numericRating = Number(rating);
  if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
    return { ok: false, error: 'Rating must be a whole number between 1 and 5.' };
  }

  const nextBookings = state.bookings.map((b) =>
    b.id !== bookingId
      ? b
      : {
          ...b,
          rating: numericRating,
          ratedAt: now,
        }
  );

  const nextOffers = state.offers.map((o) => {
    if (o.id !== booking.offerId) return o;
    const nextSum = (o.ratingSum ?? o.rating * o.ratingCount) + numericRating;
    const nextCount = (o.ratingCount ?? 0) + 1;
    return {
      ...o,
      ratingSum: nextSum,
      ratingCount: nextCount,
      rating: Number((nextSum / nextCount).toFixed(2)),
    };
  });

  const nextState = {
    ...state,
    offers: nextOffers,
    bookings: nextBookings,
  };

  return { ok: true, state: nextState };
}

export function createOffer(
  state,
  { mentorId, title, category, level, description, credits, slots },
  now = Date.now()
) {
  const mentor = state.members.find((m) => m.id === mentorId);
  if (!mentor) {
    return { ok: false, error: 'Selected mentor not found.' };
  }

  const cleanTitle = typeof title === 'string' ? title.trim() : '';
  const cleanDescription = typeof description === 'string' ? description.trim() : '';

  if (cleanTitle.length < 3 || cleanTitle.length > MAX_OFFER_TITLE_LENGTH) {
    return { ok: false, error: `Offer title must be 3–${MAX_OFFER_TITLE_LENGTH} characters.` };
  }

  if (cleanDescription.length < 10 || cleanDescription.length > MAX_OFFER_DESCRIPTION_LENGTH) {
    return { ok: false, error: `Description must be 10–${MAX_OFFER_DESCRIPTION_LENGTH} characters.` };
  }

  if (!CATEGORIES.includes(category)) {
    return { ok: false, error: 'Please select a valid category.' };
  }

  if (!LEVELS.includes(level)) {
    return { ok: false, error: 'Please select a valid skill level.' };
  }

  const numericCredits = Number(credits);
  if (
    !Number.isInteger(numericCredits) ||
    numericCredits < MIN_OFFER_CREDITS ||
    numericCredits > MAX_OFFER_CREDITS
  ) {
    return {
      ok: false,
      error: `Credits must be a whole number between ${MIN_OFFER_CREDITS} and ${MAX_OFFER_CREDITS}.`,
    };
  }

  if (!Array.isArray(slots) || slots.length === 0) {
    return { ok: false, error: 'Please add at least one time slot.' };
  }

  const maxWindowEnd = now + BOOKING_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  const parsedSlots = [];

  for (let i = 0; i < slots.length; i += 1) {
    const startTime = slots[i]?.startTime;
    if (!Number.isFinite(startTime)) {
      return { ok: false, error: `Slot ${i + 1} has an invalid date/time.` };
    }
    if (startTime <= now) {
      return { ok: false, error: `Slot ${i + 1} must be in the future.` };
    }
    if (startTime > maxWindowEnd) {
      return {
        ok: false,
        error: `Slot ${i + 1} must be within the next ${BOOKING_WINDOW_DAYS} days.`,
      };
    }
    const endTime = startTime + SLOT_DURATION_MS;
    const overlapsInternal = parsedSlots.some(
      (s) => startTime < s.endTime && endTime > s.startTime
    );
    if (overlapsInternal) {
      return { ok: false, error: `Slot ${i + 1} overlaps with another slot in this offer.` };
    }
    parsedSlots.push({
      id: `slot-${state.nextOfferSeq}-${i + 1}`,
      startTime,
      endTime,
      isBooked: false,
      bookingId: null,
    });
  }

  parsedSlots.sort((a, b) => a.startTime - b.startTime);

  const offerId = `off-${state.nextOfferSeq}`;
  const offer = {
    id: offerId,
    title: cleanTitle,
    category,
    level,
    description: cleanDescription,
    credits: numericCredits,
    mentorId: mentor.id,
    mentorName: mentor.name,
    rating: 0,
    ratingSum: 0,
    ratingCount: 0,
    slots: parsedSlots,
    createdAt: now,
  };

  const nextState = {
    ...state,
    offers: [offer, ...state.offers],
    nextOfferSeq: state.nextOfferSeq + 1,
  };

  return { ok: true, state: nextState, offer };
}

export function addSlotToOffer(state, { mentorId, offerId, startTime }, now = Date.now()) {
  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) {
    return { ok: false, error: 'Offer not found.' };
  }
  if (offer.mentorId !== mentorId) {
    return { ok: false, error: 'Only the offer mentor can add slots.' };
  }

  const ts = Number(startTime);
  const maxWindowEnd = now + BOOKING_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  if (!Number.isFinite(ts) || ts <= now) {
    return { ok: false, error: 'Slot must be in the future.' };
  }
  if (ts > maxWindowEnd) {
    return {
      ok: false,
      error: `Slot must be within the next ${BOOKING_WINDOW_DAYS} days.`,
    };
  }

  const endTime = ts + SLOT_DURATION_MS;
  const overlapsExisting = offer.slots.some(
    (s) => ts < s.endTime && endTime > s.startTime
  );
  if (overlapsExisting) {
    return {
      ok: false,
      error: 'This slot overlaps with an existing slot on this offer.',
    };
  }

  const newSlot = {
    id: `slot-${offer.id}-${now}-${offer.slots.length + 1}`,
    startTime: ts,
    endTime,
    isBooked: false,
    bookingId: null,
  };

  const nextOffers = state.offers.map((o) =>
    o.id !== offerId
      ? o
      : {
          ...o,
          slots: [...o.slots, newSlot].sort((a, b) => a.startTime - b.startTime),
        }
  );

  return { ok: true, state: { ...state, offers: nextOffers }, slot: newSlot };
}
