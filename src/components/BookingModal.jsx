import { useEffect, useRef, useState } from 'react';
import { MAX_ACTIVE_BOOKINGS } from '../config/constants';
import { findOverlappingBooking, getAvailableSlots } from '../services/skillSwapService';
import { formatTimeRange } from '../utils/formatters';

export default function BookingModal({
  offer,
  trigger,
  currentMember,
  balance,
  activeBookingsCount,
  memberSchedule,
  mentorSchedule,
  now,
  onClose,
  onConfirmBook,
}) {
  const dialog = useRef(null);
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => {
      element.close();
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    };
  }, [trigger]);

  const slotConflict = (slot) => {
    if (findOverlappingBooking(memberSchedule, slot)) return 'Overlaps your existing booking';
    if (findOverlappingBooking(mentorSchedule, slot)) return 'Mentor has another booking';
    return '';
  };
  const availableSlots = getAvailableSlots(offer, now);
  const [selectedSlotId, setSelectedSlotId] = useState(
    () => availableSlots.find((slot) => !slotConflict(slot))?.id ?? ''
  );
  const [errorMsg, setErrorMsg] = useState('');
  const selectedSlot = availableSlots.find((slot) => slot.id === selectedSlotId);
  const hasInsufficientBalance = balance < offer.credits;
  const reachedBookingLimit = activeBookingsCount >= MAX_ACTIVE_BOOKINGS;
  const canConfirm = selectedSlot && !slotConflict(selectedSlot) &&
    !hasInsufficientBalance && !reachedBookingLimit;

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!canConfirm) {
      setErrorMsg('Please select an available time slot.');
      return;
    }
    const result = onConfirmBook(offer.id, selectedSlotId);
    if (!result.ok) {
      setErrorMsg(result.error);
    }
  };

  return (
    <dialog
      ref={dialog}
      className="modal-card"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      aria-labelledby="booking-modal-title"
    >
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
              const conflict = slotConflict(slot);
              return (
                <label
                  key={slot.id}
                  className={`slot-option ${
                    selectedSlotId === slot.id ? 'selected' : ''
                  } ${conflict ? 'slot-overlap' : ''}`}
                >
                  <input
                    type="radio"
                    name="slotId"
                    value={slot.id}
                    checked={selectedSlotId === slot.id && !conflict}
                    disabled={Boolean(conflict)}
                    onChange={() => {
                      setSelectedSlotId(slot.id);
                      setErrorMsg('');
                    }}
                  />
                  <span className="slot-time">
                    {formatTimeRange(slot.startTime, slot.endTime)}
                  </span>
                  {conflict && (
                    <span className="overlap-tag">{conflict}</span>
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
            disabled={!canConfirm}
          >
            Confirm Booking (-{offer.credits} Credits)
          </button>
        </div>
      </form>
    </dialog>
  );
}
