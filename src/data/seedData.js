import {
  BOOKING_STATUS,
  INITIAL_CREDITS,
  SCHEMA_VERSION,
  SLOT_DURATION_MS,
  TX_TYPES,
} from '../config/constants.js';

const MIN = 60 * 1000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

function makeSlot(id, startTime, isBooked = false, bookingId = null) {
  return {
    id,
    startTime,
    endTime: startTime + SLOT_DURATION_MS,
    isBooked,
    bookingId,
  };
}

export function createInitialState(now = Date.now()) {
  const members = [
    { id: 'm1', name: 'Aarav Sharma', department: 'Computer Science · Year 3' },
    { id: 'm2', name: 'Priya Nair', department: 'Interaction Design · Year 3' },
    { id: 'm3', name: 'Rohan Verma', department: 'Data Science · Year 4' },
    { id: 'm4', name: 'Ananya Iyer', department: 'Applied Mathematics · Year 2' },
    { id: 'm5', name: 'Kabir Patel', department: 'Software Engineering · Year 4' },
  ];

  const offers = [
    {
      id: 'off-1',
      title: 'React Hooks & State Architecture',
      category: 'Programming',
      level: 'Intermediate',
      description:
        'Master custom hooks, reducer patterns, and avoiding unnecessary re-renders in modern React apps.',
      credits: 3,
      mentorId: 'm1',
      mentorName: 'Aarav Sharma',
      rating: 4.8,
      ratingSum: 24,
      ratingCount: 5,
      createdAt: now - 5 * DAY,
      slots: [
        makeSlot('s-1-past', now - 2 * HOUR, true, 'BK-0001'),
        makeSlot('s-1-1', now + 18 * HOUR),
        makeSlot('s-1-2', now + 2 * DAY + 4 * HOUR),
        makeSlot('s-1-3', now + 4 * DAY + 2 * HOUR),
      ],
    },
    {
      id: 'off-2',
      title: 'Figma Component Systems & Auto-Layout',
      category: 'Design',
      level: 'Beginner',
      description:
        'Build scalable UI kits with variants, tokens, and responsive auto-layout frames from scratch.',
      credits: 3,
      mentorId: 'm2',
      mentorName: 'Priya Nair',
      rating: 4.9,
      ratingSum: 49,
      ratingCount: 10,
      createdAt: now - 4 * DAY,
      slots: [
        makeSlot('s-2-1', now + 45 * MIN, true, 'BK-0002'),
        makeSlot('s-2-2', now + 1 * DAY + 5 * HOUR),
        makeSlot('s-2-3', now + 3 * DAY + 3 * HOUR),
      ],
    },
    {
      id: 'off-3',
      title: 'Python Pandas & Exploratory Data Analysis',
      category: 'Data & AI',
      level: 'Beginner',
      description:
        'Clean messy CSV datasets, handle missing values, and generate insightful charts with Pandas & Seaborn.',
      credits: 2,
      mentorId: 'm3',
      mentorName: 'Rohan Verma',
      rating: 4.6,
      ratingSum: 23,
      ratingCount: 5,
      createdAt: now - 6 * DAY,
      slots: [
        makeSlot('s-3-past', now - 26 * HOUR, true, 'BK-0004'),
        makeSlot('s-3-1', now + 1 * DAY + 2 * HOUR),
        makeSlot('s-3-2', now + 3 * DAY + 6 * HOUR),
      ],
    },
    {
      id: 'off-4',
      title: 'Linear Algebra for Machine Learning',
      category: 'Math & Science',
      level: 'Intermediate',
      description:
        'Intuitive walkthrough of eigenvalues, SVD, and matrix decompositions used in ML models.',
      credits: 4,
      mentorId: 'm4',
      mentorName: 'Ananya Iyer',
      rating: 4.95,
      ratingSum: 39.6,
      ratingCount: 8,
      createdAt: now - 3 * DAY,
      slots: [
        makeSlot('s-4-1', now + 26 * HOUR, true, 'BK-0003'),
        makeSlot('s-4-2', now + 2 * DAY + 6 * HOUR),
        makeSlot('s-4-3', now + 5 * DAY + 1 * HOUR),
      ],
    },
    {
      id: 'off-5',
      title: 'Node.js REST APIs & Auth Patterns',
      category: 'Programming',
      level: 'Intermediate',
      description:
        'Design clean Express/REST endpoints, validation middleware, and structured error handling.',
      credits: 3,
      mentorId: 'm5',
      mentorName: 'Kabir Patel',
      rating: 4.7,
      ratingSum: 23.5,
      ratingCount: 5,
      createdAt: now - 5 * DAY,
      slots: [
        makeSlot('s-5-1', now + 20 * HOUR),
        makeSlot('s-5-2', now + 4 * DAY + 4 * HOUR),
        makeSlot('s-5-3', now + 6 * DAY + 2 * HOUR),
      ],
    },
    {
      id: 'off-6',
      title: 'SQL Query Optimization & Indexing',
      category: 'Data & AI',
      level: 'Advanced',
      description:
        'Read EXPLAIN plans, design composite indexes, and eliminate N+1 bottlenecks in PostgreSQL.',
      credits: 5,
      mentorId: 'm3',
      mentorName: 'Rohan Verma',
      rating: 4.85,
      ratingSum: 19.4,
      ratingCount: 4,
      createdAt: now - 2 * DAY,
      slots: [
        makeSlot('s-6-1', now + 2 * DAY + 1 * HOUR),
        makeSlot('s-6-2', now + 5 * DAY + 5 * HOUR),
      ],
    },
    {
      id: 'off-7',
      title: 'Technical Resume & Portfolio Teardown',
      category: 'Career & Prep',
      level: 'Beginner',
      description:
        '1-on-1 review of your engineering or design resume with actionable bullet-point rewrites.',
      credits: 1,
      mentorId: 'm2',
      mentorName: 'Priya Nair',
      rating: 4.75,
      ratingSum: 19,
      ratingCount: 4,
      createdAt: now - 4 * DAY,
      slots: [
        makeSlot('s-7-1', now + 15 * HOUR),
        makeSlot('s-7-2', now + 3 * DAY + 1 * HOUR),
        makeSlot('s-7-3', now + 6 * DAY + 3 * HOUR),
      ],
    },
    {
      id: 'off-8',
      title: 'Data Structures & Dynamic Programming',
      category: 'Programming',
      level: 'Advanced',
      description:
        'Break down DP state transitions, memoization, and graph traversal patterns for coding rounds.',
      credits: 4,
      mentorId: 'm1',
      mentorName: 'Aarav Sharma',
      rating: 4.9,
      ratingSum: 29.4,
      ratingCount: 6,
      createdAt: now - 6 * DAY,
      slots: [
        makeSlot('s-8-1', now + 1 * DAY + 7 * HOUR),
        makeSlot('s-8-2', now + 4 * DAY + 6 * HOUR),
      ],
    },
    {
      id: 'off-9',
      title: 'Conversational Spanish for Beginners',
      category: 'Languages',
      level: 'Beginner',
      description:
        'Practice everyday phrases, pronunciation, and natural conversation in a relaxed 60-minute session.',
      credits: 2,
      mentorId: 'm4',
      mentorName: 'Ananya Iyer',
      rating: 4.5,
      ratingSum: 13.5,
      ratingCount: 3,
      createdAt: now - 3 * DAY,
      slots: [
        makeSlot('s-9-1', now + 22 * HOUR),
        makeSlot('s-9-2', now + 5 * DAY + 3 * HOUR),
      ],
    },
    {
      id: 'off-10',
      title: 'UX Research & Usability Testing Lab',
      category: 'Design',
      level: 'Intermediate',
      description:
        'Write unbiased user interview scripts and synthesize usability test findings into product fixes.',
      credits: 3,
      mentorId: 'm2',
      mentorName: 'Priya Nair',
      rating: 4.65,
      ratingSum: 18.6,
      ratingCount: 4,
      createdAt: now - 2 * DAY,
      slots: [
        makeSlot('s-10-1', now + 2 * DAY + 3 * HOUR),
        makeSlot('s-10-2', now + 5 * DAY + 2 * HOUR),
      ],
    },
    {
      id: 'off-11',
      title: 'Probability & Bayes Theorem Crash Course',
      category: 'Math & Science',
      level: 'Beginner',
      description:
        'Solve conditional probability, Bayes rule, and discrete distribution problems step by step.',
      credits: 2,
      mentorId: 'm4',
      mentorName: 'Ananya Iyer',
      rating: 4.7,
      ratingSum: 14.1,
      ratingCount: 3,
      createdAt: now - 5 * DAY,
      slots: [
        makeSlot('s-11-1', now + 30 * HOUR),
        makeSlot('s-11-2', now + 4 * DAY + 5 * HOUR),
      ],
    },
    {
      id: 'off-12',
      title: 'Japanese Hiragana & Basic Grammar',
      category: 'Languages',
      level: 'Beginner',
      description:
        'Learn reading strategies for Hiragana and construct your first 20 everyday Japanese sentences.',
      credits: 2,
      mentorId: 'm3',
      mentorName: 'Rohan Verma',
      rating: 4.4,
      ratingSum: 13.2,
      ratingCount: 3,
      createdAt: now - 1 * DAY,
      slots: [
        makeSlot('s-12-1', now + 2 * DAY + 8 * HOUR),
        makeSlot('s-12-2', now + 6 * DAY + 1 * HOUR),
      ],
    },
    {
      id: 'off-13',
      title: 'Git Workflows, Rebasing & Clean PRs',
      category: 'Career & Prep',
      level: 'Intermediate',
      description:
        'Stop fearing merge conflicts: learn interactive rebase, cherry-pick, and team PR etiquette.',
      credits: 1,
      mentorId: 'm5',
      mentorName: 'Kabir Patel',
      rating: 4.8,
      ratingSum: 14.4,
      ratingCount: 3,
      createdAt: now - 3 * DAY,
      slots: [
        makeSlot('s-13-1', now + 16 * HOUR),
        makeSlot('s-13-2', now + 3 * DAY + 5 * HOUR),
      ],
    },
    {
      id: 'off-14',
      title: 'System Design Mock Interviews',
      category: 'Career & Prep',
      level: 'Advanced',
      description:
        '45-minute live architecture drill covering caching, sharding, and rate limiters plus 15-min feedback.',
      credits: 5,
      mentorId: 'm5',
      mentorName: 'Kabir Patel',
      rating: 5.0,
      ratingSum: 20,
      ratingCount: 4,
      createdAt: now - 4 * DAY,
      slots: [
        makeSlot('s-14-1', now + 2 * DAY + 2 * HOUR, true, 'BK-0006'),
        makeSlot('s-14-2', now + 4 * DAY + 7 * HOUR, true, 'BK-0007'),
      ],
    },
    {
      id: 'off-15',
      title: 'TypeScript Type Systems & Generics',
      category: 'Programming',
      level: 'Intermediate',
      description:
        'Write type-safe utilities with discriminated unions, conditional types, and generic constraints.',
      credits: 3,
      mentorId: 'm1',
      mentorName: 'Aarav Sharma',
      rating: 4.85,
      ratingSum: 19.4,
      ratingCount: 4,
      createdAt: now - 2 * DAY,
      slots: [
        makeSlot('s-15-1', now + 1 * DAY + 4 * HOUR),
        makeSlot('s-15-2', now + 3 * DAY + 2 * HOUR),
        makeSlot('s-15-3', now + 6 * DAY + 4 * HOUR),
      ],
    },
  ];

  // Build bookings and ledger transactions cleanly so every balance matches its ledger
  const bookings = [
    {
      id: 'BK-0001',
      offerId: 'off-1',
      offerTitle: 'React Hooks & State Architecture',
      mentorId: 'm1',
      mentorName: 'Aarav Sharma',
      learnerId: 'm2',
      learnerName: 'Priya Nair',
      slotId: 's-1-past',
      startTime: now - 2 * HOUR,
      endTime: now - 1 * HOUR,
      credits: 3,
      status: BOOKING_STATUS.BOOKED, // Ready for m1 to mark Completed in Mentor Desk!
      rating: null,
      ratedAt: null,
      createdAt: now - 1 * DAY,
      cancelledAt: null,
      completedAt: null,
      refundAmount: 0,
    },
    {
      id: 'BK-0002',
      offerId: 'off-2',
      offerTitle: 'Figma Component Systems & Auto-Layout',
      mentorId: 'm2',
      mentorName: 'Priya Nair',
      learnerId: 'm1',
      learnerName: 'Aarav Sharma',
      slotId: 's-2-1',
      startTime: now + 45 * MIN, // < 2 hours: tests 50% refund (3 -> 1)
      endTime: now + 105 * MIN,
      credits: 3,
      status: BOOKING_STATUS.BOOKED,
      rating: null,
      ratedAt: null,
      createdAt: now - 12 * HOUR,
      cancelledAt: null,
      completedAt: null,
      refundAmount: 0,
    },
    {
      id: 'BK-0003',
      offerId: 'off-4',
      offerTitle: 'Linear Algebra for Machine Learning',
      mentorId: 'm4',
      mentorName: 'Ananya Iyer',
      learnerId: 'm1',
      learnerName: 'Aarav Sharma',
      slotId: 's-4-1',
      startTime: now + 26 * HOUR, // >= 2 hours: tests 100% refund (4 -> 4)
      endTime: now + 27 * HOUR,
      credits: 4,
      status: BOOKING_STATUS.BOOKED,
      rating: null,
      ratedAt: null,
      createdAt: now - 8 * HOUR,
      cancelledAt: null,
      completedAt: null,
      refundAmount: 0,
    },
    {
      id: 'BK-0004',
      offerId: 'off-3',
      offerTitle: 'Python Pandas & Exploratory Data Analysis',
      mentorId: 'm3',
      mentorName: 'Rohan Verma',
      learnerId: 'm1',
      learnerName: 'Aarav Sharma',
      slotId: 's-3-past',
      startTime: now - 26 * HOUR,
      endTime: now - 25 * HOUR,
      credits: 2,
      status: BOOKING_STATUS.COMPLETED, // Unrated completed session for m1 to rate!
      rating: null,
      ratedAt: null,
      createdAt: now - 3 * DAY,
      cancelledAt: null,
      completedAt: now - 25 * HOUR,
      refundAmount: 0,
    },
    {
      id: 'BK-0005',
      offerId: 'off-11',
      offerTitle: 'Probability & Bayes Theorem Crash Course',
      mentorId: 'm4',
      mentorName: 'Ananya Iyer',
      learnerId: 'm2',
      learnerName: 'Priya Nair',
      slotId: 's-11-1',
      startTime: now + 30 * HOUR,
      endTime: now + 31 * HOUR,
      credits: 2,
      status: BOOKING_STATUS.CANCELLED, // Cancelled session (slot released)
      rating: null,
      ratedAt: null,
      createdAt: now - 2 * DAY,
      cancelledAt: now - 1 * DAY,
      completedAt: null,
      refundAmount: 2,
    },
    {
      id: 'BK-0006',
      offerId: 'off-14',
      offerTitle: 'System Design Mock Interviews',
      mentorId: 'm5',
      mentorName: 'Kabir Patel',
      learnerId: 'm3',
      learnerName: 'Rohan Verma',
      slotId: 's-14-1',
      startTime: now + 2 * DAY + 2 * HOUR,
      endTime: now + 2 * DAY + 3 * HOUR,
      credits: 5,
      status: BOOKING_STATUS.BOOKED,
      rating: null,
      ratedAt: null,
      createdAt: now - 10 * HOUR,
      cancelledAt: null,
      completedAt: null,
      refundAmount: 0,
    },
    {
      id: 'BK-0007',
      offerId: 'off-14',
      offerTitle: 'System Design Mock Interviews',
      mentorId: 'm5',
      mentorName: 'Kabir Patel',
      learnerId: 'm4',
      learnerName: 'Ananya Iyer',
      slotId: 's-14-2',
      startTime: now + 4 * DAY + 7 * HOUR,
      endTime: now + 4 * DAY + 8 * HOUR,
      credits: 5,
      status: BOOKING_STATUS.BOOKED,
      rating: null,
      ratedAt: null,
      createdAt: now - 6 * HOUR,
      cancelledAt: null,
      completedAt: null,
      refundAmount: 0,
    },
  ];

  // Replay ledger chronologically per member so balanceAfter is exact
  const rawEvents = [];

  members.forEach((m, idx) => {
    rawEvents.push({
      memberId: m.id,
      type: TX_TYPES.INITIAL_GRANT,
      amount: INITIAL_CREDITS,
      bookingId: null,
      description: 'Welcome demo credit grant',
      createdAt: now - 7 * DAY + idx * 1000,
    });
  });

  // Booking debits
  for (const b of bookings) {
    rawEvents.push({
      memberId: b.learnerId,
      type: TX_TYPES.BOOKING_DEBIT,
      amount: -b.credits,
      bookingId: b.id,
      description: `Booked "${b.offerTitle}" with ${b.mentorName}`,
      createdAt: b.createdAt,
    });
    if (b.status === BOOKING_STATUS.COMPLETED) {
      rawEvents.push({
        memberId: b.mentorId,
        type: TX_TYPES.MENTOR_EARNING,
        amount: b.credits,
        bookingId: b.id,
        description: `Earned from mentoring "${b.offerTitle}" for ${b.learnerName}`,
        createdAt: b.completedAt,
      });
    }
    if (b.status === BOOKING_STATUS.CANCELLED) {
      rawEvents.push({
        memberId: b.learnerId,
        type: TX_TYPES.CANCELLATION_REFUND,
        amount: b.refundAmount,
        bookingId: b.id,
        description: `Full refund (≥2h notice) for "${b.offerTitle}"`,
        createdAt: b.cancelledAt,
      });
    }
  }

  rawEvents.sort((a, b) => a.createdAt - b.createdAt);

  const runningBalances = {};
  const ledger = rawEvents.map((ev, idx) => {
    const prev = runningBalances[ev.memberId] || 0;
    const balanceAfter = prev + ev.amount;
    runningBalances[ev.memberId] = balanceAfter;
    const seq = idx + 1;
    return {
      id: `TX-${String(seq).padStart(4, '0')}`,
      seq,
      ...ev,
      balanceAfter,
    };
  });

  return {
    schemaVersion: SCHEMA_VERSION,
    currentMemberId: 'm1',
    members,
    offers,
    bookings,
    ledger,
    nextBookingSeq: bookings.length + 1,
    nextOfferSeq: offers.length + 1,
    nextTxSeq: ledger.length + 1,
  };
}
