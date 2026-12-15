import { useEffect, useState } from 'react';
import BookingModal from './components/BookingModal';
import CreditWallet from './components/CreditWallet';
import LandingPage from './components/LandingPage';
import Marketplace from './components/Marketplace';
import MentorDesk from './components/MentorDesk';
import MySessions from './components/MySessions';
import Navbar from './components/Navbar';
import ProfilePage from './components/ProfilePage';
import { COLLEGE_NAME, ROLL_NUMBER, ROUTES } from './config/constants';
import {
  addSlotToOffer,
  bookSession,
  cancelBooking,
  completeBooking,
  createOffer,
  getActiveLearnerBookingsCount,
  getMemberBalance,
  getMemberLedger,
  rateBooking,
  verifyLedgerConsistency,
} from './services/skillSwapService';
import { loadAppState, resetAppState, saveAppState } from './services/storageService';
import { Link } from './utils/router.jsx';
import { useRouter } from './utils/useRouter.js';

export default function App() {
  const { path } = useRouter();
  const [appState, setAppState] = useState(() => loadAppState().state);
  const [bookingOffer, setBookingOffer] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    saveAppState(appState);
  }, [appState]);

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = setTimeout(() => setFeedback(null), 5000);
    return () => clearTimeout(timer);
  }, [feedback]);

  const currentMember =
    appState.members.find((m) => m.id === appState.currentMemberId) ||
    appState.members[0];

  const balance = getMemberBalance(appState, currentMember.id);
  const ledger = getMemberLedger(appState, currentMember.id);
  const activeBookingsCount = getActiveLearnerBookingsCount(
    appState,
    currentMember.id
  );
  const memberBookings = appState.bookings.filter(
    (b) => b.learnerId === currentMember.id
  );
  const ledgerAudit = verifyLedgerConsistency(appState);

  const showSuccess = (message) => setFeedback({ type: 'success', message });
  const showError = (message) => setFeedback({ type: 'error', message });

  const handleSwitchMember = (memberId) => {
    setBookingOffer(null);
    setAppState((prev) => ({ ...prev, currentMemberId: memberId }));
    const target = appState.members.find((m) => m.id === memberId);
    if (target) {
      showSuccess(`Switched active member to ${target.name}.`);
    }
  };

  const handleResetDemo = () => {
    const fresh = resetAppState();
    setAppState(fresh);
    setBookingOffer(null);
    showSuccess('Demo data reset to initial state (10 credits per member).');
  };

  const handleConfirmBook = (offerId, slotId) => {
    const result = bookSession(appState, {
      memberId: currentMember.id,
      offerId,
      slotId,
    });
    if (!result.ok) {
      showError(result.error);
      return result;
    }
    setAppState(result.state);
    setBookingOffer(null);
    showSuccess(
      `Booking ${result.booking.id} confirmed! ${result.booking.credits} credits deducted.`
    );
    return result;
  };

  const handleCancelBooking = (bookingId) => {
    const result = cancelBooking(appState, {
      memberId: currentMember.id,
      bookingId,
    });
    if (!result.ok) {
      showError(result.error);
      return;
    }
    setAppState(result.state);
    showSuccess(
      `Session ${bookingId} cancelled. ${result.refundAmount} credit(s) refunded (${
        result.isFullRefund ? '100% full refund' : '50% rounded-down refund'
      }) and slot released.`
    );
  };

  const handleRateBooking = (bookingId, rating) => {
    const result = rateBooking(appState, {
      memberId: currentMember.id,
      bookingId,
      rating,
    });
    if (!result.ok) {
      showError(result.error);
      return;
    }
    setAppState(result.state);
    showSuccess(`Thank you! Rated session ${bookingId} with ${rating}/5 stars.`);
  };

  const handleCreateOffer = (offerPayload) => {
    const result = createOffer(appState, {
      mentorId: currentMember.id,
      ...offerPayload,
    });
    if (!result.ok) {
      return result;
    }
    setAppState(result.state);
    showSuccess(`Skill offer "${result.offer.title}" published to Marketplace!`);
    return result;
  };

  const handleAddSlotToOffer = (offerId, startTime) => {
    const result = addSlotToOffer(appState, {
      mentorId: currentMember.id,
      offerId,
      startTime,
    });
    if (!result.ok) {
      showError(result.error);
      return result;
    }
    setAppState(result.state);
    showSuccess('New time slot added to your offer.');
    return result;
  };

  const handleCompleteBooking = (bookingId) => {
    const result = completeBooking(appState, {
      mentorId: currentMember.id,
      bookingId,
    });
    if (!result.ok) {
      showError(result.error);
      return;
    }
    setAppState(result.state);
    showSuccess(
      `Session ${bookingId} marked Completed! +${result.earnedCredits} credits added to your wallet.`
    );
  };

  const isHome = path === ROUTES.HOME;

  return (
    <div className="app-shell">
      <Navbar
        members={appState.members}
        currentMemberId={currentMember.id}
        onSwitchMember={handleSwitchMember}
        balance={balance}
        activeBookingsCount={activeBookingsCount}
        onResetDemo={handleResetDemo}
      />

      {feedback && (
        <div className="toast-wrapper">
          <div
            className={`toast-banner ${
              feedback.type === 'error' ? 'toast-error' : 'toast-success'
            }`}
            role="status"
            aria-live="polite"
          >
            <span>{feedback.message}</span>
            <button
              type="button"
              className="toast-close"
              onClick={() => setFeedback(null)}
              aria-label="Dismiss notification"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {isHome ? (
        <main className="page-transition" key={path}>
          <LandingPage
            offers={appState.offers}
            members={appState.members}
            bookings={appState.bookings}
            currentMember={currentMember}
            balance={balance}
            now={now}
            onSelectOffer={setBookingOffer}
          />
        </main>
      ) : (
        <main className="main-container page-transition" key={path}>
          {path === ROUTES.MARKETPLACE && (
            <Marketplace
              offers={appState.offers}
              currentMemberId={currentMember.id}
              now={now}
              onSelectOffer={setBookingOffer}
            />
          )}

          {path === ROUTES.WALLET && (
            <CreditWallet
              currentMember={currentMember}
              balance={balance}
              ledger={ledger}
              ledgerAudit={ledgerAudit}
            />
          )}

          {path === ROUTES.SESSIONS && (
            <MySessions
              bookings={memberBookings}
              currentMember={currentMember}
              now={now}
              onCancelBooking={handleCancelBooking}
              onRateBooking={handleRateBooking}
            />
          )}

          {path === ROUTES.MENTOR_DESK && (
            <MentorDesk
              currentMember={currentMember}
              offers={appState.offers}
              bookings={appState.bookings}
              now={now}
              onCreateOffer={handleCreateOffer}
              onAddSlotToOffer={handleAddSlotToOffer}
              onCompleteBooking={handleCompleteBooking}
            />
          )}

          {path === ROUTES.PROFILE && (
            <ProfilePage
              currentMember={currentMember}
              balance={balance}
              offers={appState.offers}
              bookings={appState.bookings}
              ledger={ledger}
              now={now}
            />
          )}
        </main>
      )}

      <footer className="app-footer">
        <div className="footer-inner">
          <div>
            <strong className="footer-brand">SkillSwap</strong> · {COLLEGE_NAME} · Roll No:{' '}
            <strong>{ROLL_NUMBER}</strong>
          </div>
          <div className="footer-links">
            <Link to={ROUTES.HOME}>Home</Link>
            <Link to={ROUTES.MARKETPLACE}>Marketplace</Link>
            <Link to={ROUTES.WALLET}>Wallet</Link>
            <Link to={ROUTES.SESSIONS}>My Sessions</Link>
            <Link to={ROUTES.MENTOR_DESK}>Mentor Desk</Link>
            <Link to={ROUTES.PROFILE}>Profile</Link>
          </div>
        </div>
      </footer>

      {bookingOffer && (
        <BookingModal
          offer={bookingOffer}
          currentMember={currentMember}
          balance={balance}
          activeBookingsCount={activeBookingsCount}
          memberBookings={memberBookings}
          now={now}
          onClose={() => setBookingOffer(null)}
          onConfirmBook={handleConfirmBook}
        />
      )}
    </div>
  );
}
