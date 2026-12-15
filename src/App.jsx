import { useEffect, useState } from 'react';
import BookingModal from './components/BookingModal';
import CreditWallet from './components/CreditWallet';
import LandingBanner from './components/LandingBanner';
import Marketplace from './components/Marketplace';
import MentorDesk from './components/MentorDesk';
import MySessions from './components/MySessions';
import Navbar from './components/Navbar';
import { COLLEGE_NAME, ROLL_NUMBER } from './config/constants';
import {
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

export default function App() {
  const [appState, setAppState] = useState(() => loadAppState().state);
  const [activeTab, setActiveTab] = useState('marketplace');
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

  return (
    <div className="app-shell">
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        members={appState.members}
        currentMemberId={currentMember.id}
        onSwitchMember={handleSwitchMember}
        balance={balance}
        activeBookingsCount={activeBookingsCount}
        onResetDemo={handleResetDemo}
      />

      <main className="main-container">
        <LandingBanner
          currentMember={currentMember}
          balance={balance}
          totalOffers={appState.offers.length}
          onNavigate={setActiveTab}
        />

        {feedback && (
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
        )}

        {activeTab === 'marketplace' && (
          <Marketplace
            offers={appState.offers}
            currentMemberId={currentMember.id}
            now={now}
            onSelectOffer={setBookingOffer}
          />
        )}

        {activeTab === 'wallet' && (
          <CreditWallet
            currentMember={currentMember}
            balance={balance}
            ledger={ledger}
            ledgerAudit={ledgerAudit}
          />
        )}

        {activeTab === 'sessions' && (
          <MySessions
            bookings={memberBookings}
            currentMember={currentMember}
            now={now}
            onCancelBooking={handleCancelBooking}
            onRateBooking={handleRateBooking}
          />
        )}

        {activeTab === 'mentor' && (
          <MentorDesk
            currentMember={currentMember}
            offers={appState.offers}
            bookings={appState.bookings}
            now={now}
            onCreateOffer={handleCreateOffer}
            onCompleteBooking={handleCompleteBooking}
          />
        )}
      </main>

      <footer className="app-footer">
        <span>
          SkillSwap · {COLLEGE_NAME} · Roll No: <strong>{ROLL_NUMBER}</strong>
        </span>
        <span>LocalStorage Persisted · Time-Credit Economy</span>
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
