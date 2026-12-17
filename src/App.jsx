import { useEffect, useMemo, useRef, useState } from 'react';
import BookingModal from './components/BookingModal';
import CreditWallet from './components/CreditWallet';
import LandingPage from './components/LandingPage';
import Marketplace from './components/Marketplace';
import MentorDesk from './components/MentorDesk';
import MySessions from './components/MySessions';
import Navbar from './components/Navbar';
import ProfilePage from './components/ProfilePage';
import { COLLEGE_NAME, ROLL_NUMBER, ROUTES, STORAGE_KEY } from './config/constants';
import {
  addSlotToOffer,
  bookSession,
  cancelBooking,
  completeBooking,
  createOffer,
  getActiveLearnerBookingsCount,
  getMemberBalance,
  getMemberLedger,
  getMemberSchedule,
  rateBooking,
  verifyLedgerConsistency,
} from './services/skillSwapService';
import { createInitialState } from './data/seedData.js';
import { loadAppState, saveAppState } from './services/storageService';
import { Link } from './utils/router.jsx';
import { useRouter } from './utils/useRouter.js';

export default function App() {
  const { path } = useRouter();
  const [snapshot, setSnapshot] = useState(loadAppState);
  const latest = useRef(snapshot);
  const appState = snapshot.state;
  const [bookingSelection, setBookingOffer] = useState(null);
  if (bookingSelection && bookingSelection.path !== path) setBookingOffer(null);
  const bookingOffer = bookingSelection?.path === path
    ? appState.offers.find((o) => o.id === bookingSelection.id)
    : null;
  const selectOffer = (offer, trigger) => {
    setNow(Date.now());
    setBookingOffer({ id: offer.id, path, trigger });
  };
  const [feedback, setFeedback] = useState(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const sync = (event) => {
      if (event.key !== STORAGE_KEY && event.key !== null) return;
      const next = loadAppState();
      if (next.raw === latest.current.raw) return;
      if (next.state.currentMemberId !== latest.current.state.currentMemberId) setBookingOffer(null);
      latest.current = next;
      setSnapshot(next);
      setNow(Date.now());
      setFeedback({ type: 'success', message: 'Demo data updated from another tab.' });
    };
    window.addEventListener('storage', sync);
    if (latest.current.raw === null && !latest.current.unavailable) {
      const current = latest.current;
      const saved = saveAppState(current.state, current.raw);
      latest.current = saved.conflict ? loadAppState() : { ...current, ...saved };
      setSnapshot(latest.current);
    }
    return () => window.removeEventListener('storage', sync);
  }, []);

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = setTimeout(() => setFeedback(null), 5000);
    return () => clearTimeout(timer);
  }, [feedback]);

  const currentMember =
    appState.members.find((m) => m.id === appState.currentMemberId) ||
    appState.members[0];

  const balance = getMemberBalance(appState, currentMember.id);
  const ledger = useMemo(() => getMemberLedger(appState, currentMember.id), [appState, currentMember.id]);
  const activeBookingsCount = getActiveLearnerBookingsCount(
    appState,
    currentMember.id
  );
  const memberBookings = appState.bookings.filter(
    (b) => b.learnerId === currentMember.id
  );
  const memberSchedule = getMemberSchedule(appState.bookings, currentMember.id);
  const ledgerAudit = useMemo(
    () => path === ROUTES.WALLET ? verifyLedgerConsistency(appState) : null,
    [appState, path]
  );

  const showSuccess = (message) => setFeedback({ type: 'success', message });
  const showError = (message) => setFeedback({ type: 'error', message });

  const commit = (state) => {
    const saved = saveAppState(state, snapshot.raw);
    if (saved.conflict) {
      latest.current = loadAppState();
      setSnapshot(latest.current);
      setBookingOffer(null);
      const error = 'Demo data changed in another tab. Review the updated data and try again.';
      showError(error);
      return { ok: false, error };
    }
    latest.current = { state, ...saved };
    setSnapshot(latest.current);
    setNow(Date.now());
    return { ok: true };
  };

  const handleSwitchMember = (memberId) => {
    setBookingOffer(null);
    const target = appState.members.find((m) => m.id === memberId);
    if (target && commit({ ...appState, currentMemberId: memberId }).ok) {
      showSuccess(`Switched active member to ${target.name}.`);
    }
  };

  const handleResetDemo = () => {
    if (!window.confirm('Reset all demo changes in this browser?')) return;
    if (!commit(createInitialState()).ok) return;
    setBookingOffer(null);
    showSuccess('Demo data restored to the starting offers, sessions and balances.');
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
    const saved = commit(result.state);
    if (!saved.ok) return saved;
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
    const saved = commit(result.state);
    if (!saved.ok) return saved;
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
    const saved = commit(result.state);
    if (!saved.ok) return saved;
    showSuccess(`Thank you! Rated session ${bookingId} with ${rating}/5 stars.`);
  };

  const handleCreateOffer = (offerPayload) => {
    const result = createOffer(appState, {
      ...offerPayload,
      mentorId: currentMember.id,
    });
    if (!result.ok) {
      return result;
    }
    const saved = commit(result.state);
    if (!saved.ok) return saved;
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
    const saved = commit(result.state);
    if (!saved.ok) return saved;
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
    const saved = commit(result.state);
    if (!saved.ok) return saved;
    showSuccess(
      `Session ${bookingId} marked Completed! +${result.earnedCredits} credits added to your wallet.`
    );
  };

  const isHome = path === ROUTES.HOME;

  return (
    <div className="app-shell">
      <Navbar
        members={appState.members}
        currentMember={currentMember}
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

      {(snapshot.recovered || snapshot.unavailable) && (
        <div className="storage-notice alert alert-error" role="status">
          {snapshot.recovered
            ? 'Saved demo data could not be read. Starting with the sample data.'
            : 'Changes could not be saved in this browser and may be lost when you leave this page.'}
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
            onSelectOffer={selectOffer}
          />
        </main>
      ) : (
        <main className="main-container page-transition" key={path}>
          {path === ROUTES.MARKETPLACE && (
            <Marketplace
              offers={appState.offers}
              currentMemberId={currentMember.id}
              now={now}
              onSelectOffer={selectOffer}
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
              key={currentMember.id}
              bookings={memberBookings}
              currentMember={currentMember}
              now={now}
              onCancelBooking={handleCancelBooking}
              onRateBooking={handleRateBooking}
            />
          )}

          {path === ROUTES.MENTOR_DESK && (
            <MentorDesk
              key={currentMember.id}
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
          trigger={bookingSelection.trigger}
          currentMember={currentMember}
          balance={balance}
          activeBookingsCount={activeBookingsCount}
          memberSchedule={memberSchedule}
          mentorSchedule={getMemberSchedule(appState.bookings, bookingOffer.mentorId)}
          now={now}
          onClose={() => setBookingOffer(null)}
          onConfirmBook={handleConfirmBook}
        />
      )}
    </div>
  );
}
