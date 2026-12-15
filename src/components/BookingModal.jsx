import { useState } from 'react';
import { BOOKING_STATUS, MAX_ACTIVE_BOOKINGS } from '../config/constants';
import { getAvailableSlots } from '../services/skillSwapService';
import { formatTimeRange } from '../utils/formatters';

export default function BookingModal({
  offer,
  currentMember,
  balance,
  activeBookingsCount,
  memberBookings,
  onClose,
  onConfirmBook,
}) {
  const now = Date.now();
  const availableSlots = getAvailableSlots(offer, now);
  const [selectedSlotId, setSelectedSlotId] = useState(
    availableSlots[0]?.id || ''
  );
  const [errorMsg, setErrorMsg] = useState('');

  const hasInsufficientBalance = balance < offer.credits;
  const reachedBookingLimit = activeBookingsCount >= MAX_ACTIVE_BOOKINGS;

  const isSlotOverlapping = (slot) =>
    memberBookings.some(
      (b) =>
        b.status === BOOKING_STATUS.BOOKED &&
        slot.startTime < b.endTime &&
        slot.endTime > b.startTime
    );

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!selectedSlotId) {
      setErrorMsg('Please select an available time slot.');
      return;
    }
    const result = onConfirmBook(offer.id, selectedSlotId);
    if (!result.ok) {
      setErrorMsg(result.error);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <span className="badge badge-category">{offer.category}</span>
            <h3 id="booking-modal-title" className="modal-title">
              Book: {offer.title}
            </h3>
            <p className="modal-subtitle">
              Mentor: <strong>{offer.mentorName}</strong> · Duration: 60 mins · Cost:{' '}
              <strong>{offer.credits} Credits</strong>
            </p>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close booking dialog"
          >
            ✕
          </button>
        </div>

        <div className="booking-summary-strip">
          <div>
            <span className="meta-label">Learner</span>
            <strong>{currentMember.name}</strong>
          </div>
          <div>
            <span className="meta-label">Wallet Balance</span>
            <strong className={hasInsufficientBalance ? 'status-text-danger' : ''}>
              {balance} Credits
            </strong>
          </div>
          <div>
            <span className="meta-label">Active Bookings</span>
            <strong className={reachedBookingLimit ? 'status-text-danger' : ''}>
              {activeBookingsCount} / {MAX_ACTIVE_BOOKINGS}
            </strong>
          </div>
        </div>

        {hasInsufficientBalance && (
          <div className="alert alert-error" role="alert">
            Insufficient balance: you need {offer.credits} credits but currently have{' '}
            {balance}.
          </div>
        )}

        {reachedBookingLimit && (
          <div className="alert alert-error" role="alert">
            You already have {MAX_ACTIVE_BOOKINGS} active bookings. Complete or cancel an
            existing session before booking another.
          </div>
        )}

        {errorMsg && (
          <div className="alert alert-error" role="alert">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="slot-picker-label">
            Available Slots (Next 7 Days):
          </div>

          {availableSlots.length === 0 ? (
            <p className="empty-inline">No open future slots remain for this offer.</p>
          ) : (
            <div className="slot-list">
              {availableSlots.map((slot) => {
                const overlaps = isSlotOverlapping(slot);
                return (
                  <label
                    key={slot.id}
                    className={`slot-option ${
                      selectedSlotId === slot.id ? 'selected' : ''
                    } ${overlaps ? 'slot-overlap' : ''}`}
                  >
                    <input
                      type="radio"
                      name="slotId"
                      value={slot.id}
                      checked={selectedSlotId === slot.id}
                      onChange={() => {
                        setSelectedSlotId(slot.id);
                        setErrorMsg('');
                      }}
                    />
                    <span className="slot-time">
                      {formatTimeRange(slot.startTime, slot.endTime)}
                    </span>
                    {overlaps && (
                      <span className="overlap-tag">Overlaps existing booking</span>
                    )}
                  </label>
                );
              })}
            </div>
          )}

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={availableSlots.length === 0}
            >
              Confirm Booking (-{offer.credits} Credits)
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
