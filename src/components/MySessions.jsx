import { useState } from 'react';
import { BOOKING_STATUS, FULL_REFUND_WINDOW_MS } from '../config/constants';
import { formatTimeRange } from '../utils/formatters';

export default function MySessions({
  bookings,
  currentMember,
  now,
  onCancelBooking,
  onRateBooking,
}) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [draftRatings, setDraftRatings] = useState({});

  const sortedBookings = [...bookings].sort((a, b) => b.startTime - a.startTime);
  const filteredBookings =
    statusFilter === 'All'
      ? sortedBookings
      : sortedBookings.filter((b) => b.status === statusFilter);

  const counts = {
    All: bookings.length,
    Booked: bookings.filter((b) => b.status === BOOKING_STATUS.BOOKED).length,
    Completed: bookings.filter((b) => b.status === BOOKING_STATUS.COMPLETED).length,
    Cancelled: bookings.filter((b) => b.status === BOOKING_STATUS.CANCELLED).length,
  };

  const handleRatingSelect = (bookingId, score) => {
    setDraftRatings((prev) => ({ ...prev, [bookingId]: score }));
  };

  return (
    <section className="module-section" aria-labelledby="sessions-heading">
      <div className="section-header">
        <div>
          <h2 id="sessions-heading" className="section-title">
            My Sessions
          </h2>
          <p className="section-subtitle">
            Manage learner bookings for <strong>{currentMember.name}</strong>. Cancel ≥2h
            ahead for a 100% refund, or &lt;2h for a 50% rounded-down refund.
          </p>
        </div>
        <div className="status-filter-pills" role="group" aria-label="Filter sessions by status">
          {['All', BOOKING_STATUS.BOOKED, BOOKING_STATUS.COMPLETED, BOOKING_STATUS.CANCELLED].map(
            (st) => (
              <button
                key={st}
                type="button"
                aria-pressed={statusFilter === st}
                className={`filter-pill ${statusFilter === st ? 'active' : ''}`}
                onClick={() => setStatusFilter(st)}
              >
                {st} ({counts[st]})
              </button>
            )
          )}
        </div>
      </div>

      {filteredBookings.length === 0 ? (
        <div className="empty-state">
          <h3>No {statusFilter === 'All' ? '' : statusFilter.toLowerCase()} sessions</h3>
          <p>
            Book a session from the Skill Marketplace to see your upcoming and past learning
            sessions here.
          </p>
        </div>
      ) : (
        <div className="sessions-list">
          {filteredBookings.map((booking) => {
            const msUntilStart = booking.startTime - now;
            const isFullRefund = msUntilStart >= FULL_REFUND_WINDOW_MS;
            const previewRefund = isFullRefund
              ? booking.credits
              : Math.floor(booking.credits * 0.5);
            const canCancel =
              booking.status === BOOKING_STATUS.BOOKED && now < booking.startTime;
            const awaitingCompletion =
              booking.status === BOOKING_STATUS.BOOKED && now >= booking.startTime;
            const selectedScore = draftRatings[booking.id] || 5;

            return (
              <article key={booking.id} className="session-card">
                <div className="session-main">
                  <div className="session-top-row">
                    <span className="mono-pill">{booking.id}</span>
                    <span
                      className={`status-badge status-${booking.status.toLowerCase()}`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <h3 className="session-title">{booking.offerTitle}</h3>

                  <div className="session-details-row">
                    <span>
                      Mentor: <strong>{booking.mentorName}</strong>
                    </span>
                    <span>·</span>
                    <span>{formatTimeRange(booking.startTime, booking.endTime)}</span>
                    <span>·</span>
                    <span>
                      <strong>{booking.credits}</strong>{' '}
                      {booking.credits === 1 ? 'Credit' : 'Credits'}
                    </span>
                  </div>
                </div>

                <div className="session-actions">
                  {canCancel && (
                    <div className="cancel-box">
                      <span className="refund-hint">
                        {isFullRefund
                          ? `≥2h notice: 100% refund (${previewRefund} cr)`
                          : `<2h notice: 50% rounded down (${previewRefund} cr)`}
                      </span>
                      <button
                        type="button"
                        className="btn-danger-outline"
                        onClick={() => onCancelBooking(booking.id)}
                      >
                        Cancel Session
                      </button>
                    </div>
                  )}

                  {awaitingCompletion && (
                    <span className="info-tag">
                      Session time reached — awaiting mentor completion
                    </span>
                  )}

                  {booking.status === BOOKING_STATUS.CANCELLED && (
                    <span className="info-tag">
                      Cancelled · Refunded {booking.refundAmount} cr (slot released)
                    </span>
                  )}

                  {booking.status === BOOKING_STATUS.COMPLETED &&
                    (booking.rating !== null ? (
                      <div className="rated-badge">
                        Rated <strong>★ {booking.rating} / 5</strong>
                      </div>
                    ) : (
                      <div className="rating-box">
                        <span className="rating-label">Rate session:</span>
                        <div className="star-buttons" role="group" aria-label="Select rating 1 to 5">
                          {[1, 2, 3, 4, 5].map((score) => (
                            <button
                              key={score}
                              type="button"
                              className={`star-btn ${
                                selectedScore >= score ? 'active' : ''
                              }`}
                              onClick={() => handleRatingSelect(booking.id, score)}
                              aria-pressed={selectedScore === score}
                              aria-label={`${score} star${score > 1 ? 's' : ''}`}
                            >
                              ★
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          className="btn-primary btn-sm"
                          onClick={() => onRateBooking(booking.id, selectedScore)}
                        >
                          Submit ({selectedScore}/5)
                        </button>
                      </div>
                    ))}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
