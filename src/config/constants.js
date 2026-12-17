export const COLLEGE_NAME = 'PW Institute of Innovation';
export const ROLL_NUMBER = '2601030150';

export const ROUTES = {
  HOME: '/',
  MARKETPLACE: '/marketplace',
  WALLET: '/wallet',
  SESSIONS: '/sessions',
  MENTOR_DESK: '/mentor-desk',
  PROFILE: '/profile',
};

export const STORAGE_KEY = 'skillswap_app_state_v1';
export const SCHEMA_VERSION = 1;

export const INITIAL_CREDITS = 10;
export const MIN_OFFER_CREDITS = 1;
export const MAX_OFFER_CREDITS = 5;
export const MAX_OFFER_TITLE_LENGTH = 120;
export const MAX_OFFER_DESCRIPTION_LENGTH = 1000;
export const MAX_ACTIVE_BOOKINGS = 3;
export const FULL_REFUND_WINDOW_MS = 2 * 60 * 60 * 1000; // 2 hours
export const SLOT_DURATION_MS = 60 * 60 * 1000; // 60 minutes
export const BOOKING_WINDOW_DAYS = 7;

export const CATEGORIES = [
  'Programming',
  'Design',
  'Data & AI',
  'Math & Science',
  'Languages',
  'Career & Prep',
];

export const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

export const BOOKING_STATUS = {
  BOOKED: 'Booked',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

export const TX_TYPES = {
  INITIAL_GRANT: 'Initial Grant',
  BOOKING_DEBIT: 'Session Booking',
  CANCELLATION_REFUND: 'Cancellation Refund',
  MENTOR_EARNING: 'Mentor Earning',
};
