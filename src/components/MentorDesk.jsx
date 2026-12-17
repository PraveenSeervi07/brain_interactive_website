import { useState } from 'react';
import {
  BOOKING_STATUS,
  BOOKING_WINDOW_DAYS,
  CATEGORIES,
  LEVELS,
  MAX_OFFER_CREDITS,
  MAX_OFFER_DESCRIPTION_LENGTH,
  MAX_OFFER_TITLE_LENGTH,
  MIN_OFFER_CREDITS,
} from '../config/constants';
import { getAvailableSlots, getMentorAverageRating } from '../services/skillSwapService';
import { formatDateTime, formatTimeRange, toDatetimeLocalValue } from '../utils/formatters';

export default function MentorDesk({
  currentMember,
  offers,
  bookings,
  now,
  onCreateOffer,
  onAddSlotToOffer,
  onCompleteBooking,
}) {
  const defaultSlotTs = now + 24 * 60 * 60 * 1000;
  const [newOfferSlots, setNewOfferSlots] = useState({});

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [level, setLevel] = useState(LEVELS[0]);
  const [credits, setCredits] = useState(2);
  const [description, setDescription] = useState('');
  const [slotInput, setSlotInput] = useState(() => toDatetimeLocalValue(defaultSlotTs));
  const [draftSlots, setDraftSlots] = useState([]);
  const [formError, setFormError] = useState('');

  const mentorOffers = offers.filter((o) => o.mentorId === currentMember.id);
  const mentorBookings = [...bookings]
    .filter((b) => b.mentorId === currentMember.id)
    .sort((a, b) => a.startTime - b.startTime);

  const mentorAvg = getMentorAverageRating(offers, currentMember.id);

  const handleAddSlot = () => {
    setFormError('');
    if (!slotInput) {
      setFormError('Please choose a date and time for the slot.');
      return;
    }
    const ts = new Date(slotInput).getTime();
    const currentNow = Date.now();
    const maxTs = currentNow + BOOKING_WINDOW_DAYS * 24 * 60 * 60 * 1000;

    if (!Number.isFinite(ts) || ts <= currentNow) {
      setFormError('Slot time must be in the future.');
      return;
    }
    if (ts > maxTs) {
      setFormError(`Slot must be within the next ${BOOKING_WINDOW_DAYS} days.`);
      return;
    }
    const overlaps = draftSlots.some((s) => Math.abs(s.startTime - ts) < 60 * 60 * 1000);
    if (overlaps) {
      setFormError('This slot overlaps with an already added 60-minute slot.');
      return;
    }
    setDraftSlots((prev) =>
      [...prev, { startTime: ts }].sort((a, b) => a.startTime - b.startTime)
    );
  };

  const handleRemoveSlot = (startTime) => {
    setDraftSlots((prev) => prev.filter((s) => s.startTime !== startTime));
  };

  const handleSubmitOffer = (e) => {
    e.preventDefault();
    setFormError('');
    const result = onCreateOffer({
      title,
      category,
      level,
      description,
      credits: Number(credits),
      slots: draftSlots,
    });
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    setTitle('');
    setDescription('');
    setCredits(2);
    setDraftSlots([]);
  };

  return (
    <section className="module-section" aria-labelledby="mentor-heading">
      <div className="section-header">
        <div>
          <h2 id="mentor-heading" className="section-title">
            Mentor Desk
          </h2>
          <p className="section-subtitle">
            Publish skill offers, manage slots, and complete sessions for{' '}
            <strong>{currentMember.name}</strong>. Credits transfer only upon completion.
          </p>
        </div>
        <div className="section-meta-pill">
          Mentor Rating:{' '}
          <strong>
            {mentorAvg.count > 0
              ? `★ ${mentorAvg.average} (${mentorAvg.count})`
              : 'No ratings yet'}
          </strong>
        </div>
      </div>

      <div className="mentor-grid">
        <div className="card-panel">
          <div className="panel-header">
            <h3>Create Skill Offer</h3>
            <span className="muted-inline">1–5 Credits · 60 min slots</span>
          </div>

          {formError && (
            <div className="alert alert-error" role="alert">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmitOffer} className="mentor-form">
            <div className="form-group">
              <label htmlFor="offer-title">Skill Title</label>
              <input
                id="offer-title"
                type="text"
                maxLength={MAX_OFFER_TITLE_LENGTH}
                placeholder="e.g., TypeScript Generics & Type Narrowing"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="input-control"
                required
              />
            </div>

            <div className="form-row-3">
              <div className="form-group">
                <label htmlFor="offer-category">Category</label>
                <select
                  id="offer-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="select-control"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="offer-level">Level</label>
                <select
                  id="offer-level"
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="select-control"
                >
                  {LEVELS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="offer-credits">
                  Credits ({MIN_OFFER_CREDITS}–{MAX_OFFER_CREDITS})
                </label>
                <input
                  id="offer-credits"
                  type="number"
                  min={MIN_OFFER_CREDITS}
                  max={MAX_OFFER_CREDITS}
                  step={1}
                  value={credits}
                  onChange={(e) => setCredits(e.target.value)}
                  className="input-control"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="offer-desc">Description</label>
              <textarea
                id="offer-desc"
                rows={3}
                maxLength={MAX_OFFER_DESCRIPTION_LENGTH}
                placeholder="What will learners build or practice in this 60-minute session?"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="input-control"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="offer-slot-input">
                Add Time Slots (Next {BOOKING_WINDOW_DAYS} Days)
              </label>
              <div className="slot-builder-row">
                <input
                  id="offer-slot-input"
                  type="datetime-local"
                  value={slotInput}
                  onChange={(e) => setSlotInput(e.target.value)}
                  className="input-control"
                />
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={handleAddSlot}
                >
                  + Add Slot
                </button>
              </div>

              {draftSlots.length > 0 ? (
                <ul className="draft-slots-list">
                  {draftSlots.map((s) => (
                    <li key={s.startTime} className="draft-slot-chip">
                      <span>{formatDateTime(s.startTime)}</span>
                      <button
                        type="button"
                        className="chip-remove"
                        onClick={() => handleRemoveSlot(s.startTime)}
                        aria-label="Remove slot"
                      >
                        ✕
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="field-hint">
                  At least 1 future slot is required to publish an offer.
                </p>
              )}
            </div>

            <button type="submit" className="btn-primary full-width">
              Publish Skill Offer
            </button>
          </form>
        </div>

        <div className="mentor-right-col">
          <div className="card-panel">
            <div className="panel-header">
              <h3>Bookings on Your Offers</h3>
              <span className="muted-inline">Sorted by start time</span>
            </div>

            {mentorBookings.length === 0 ? (
              <div className="empty-state compact-empty">
                <h3>No bookings yet</h3>
                <p>When learners book your skill offers, they will appear here.</p>
              </div>
            ) : (
              <div className="mentor-bookings-list">
                {mentorBookings.map((b) => {
                  const canComplete =
                    b.status === BOOKING_STATUS.BOOKED && now >= b.startTime;
                  const isBeforeStart =
                    b.status === BOOKING_STATUS.BOOKED && now < b.startTime;

                  return (
                    <div key={b.id} className="mentor-booking-item">
                      <div className="mentor-booking-info">
                        <div className="session-top-row">
                          <span className="mono-pill">{b.id}</span>
                          <span
                            className={`status-badge status-${b.status.toLowerCase()}`}
                          >
                            {b.status}
                          </span>
                        </div>
                        <h4 className="mentor-booking-title">{b.offerTitle}</h4>
                        <p className="mentor-booking-meta">
                          Learner: <strong>{b.learnerName}</strong> ·{' '}
                          {formatTimeRange(b.startTime, b.endTime)} ·{' '}
                          <strong>{b.credits} cr</strong>
                        </p>
                      </div>

                      <div className="mentor-booking-action">
                        {b.status === BOOKING_STATUS.BOOKED && (
                          <button
                            type="button"
                            className={canComplete ? 'btn-primary btn-sm' : 'btn-disabled btn-sm'}
                            disabled={!canComplete}
                            onClick={() => onCompleteBooking(b.id)}
                            title={
                              isBeforeStart
                                ? 'Completion allowed only after scheduled start time'
                                : 'Mark session completed and receive credits'
                            }
                          >
                            {canComplete
                              ? `Complete (+${b.credits} cr)`
                              : 'Starts Later'}
                          </button>
                        )}
                        {b.status === BOOKING_STATUS.COMPLETED && (
                          <span className="status-text-success">
                            Completed (+{b.credits} cr)
                          </span>
                        )}
                        {b.status === BOOKING_STATUS.CANCELLED && (
                          <span className="muted-inline">
                            Cancelled (Cannot complete)
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="card-panel">
            <div className="panel-header">
              <h3>Your Published Offers</h3>
              <span className="muted-inline">{mentorOffers.length} offers</span>
            </div>

            {mentorOffers.length === 0 ? (
              <p className="empty-inline">You have not published any offers yet.</p>
            ) : (
              <ul className="mentor-offers-summary">
                {mentorOffers.map((o) => {
                  const openCount = getAvailableSlots(o, now).length;
                  return (
                    <li key={o.id} className="mentor-offer-row mentor-offer-manage">
                      <div className="mentor-offer-head">
                        <div>
                          <strong>{o.title}</strong>
                          <div className="muted-inline">
                            {o.category} · {o.level} · {o.credits} cr
                          </div>
                        </div>
                        <span
                          className={
                            openCount === 0 ? 'status-text-danger' : 'status-text-success'
                          }
                        >
                          {openCount === 0 ? 'No open slots' : `${openCount} open slots`}
                        </span>
                      </div>
                      {onAddSlotToOffer && (
                        <div className="add-existing-slot-row">
                          <input
                            type="datetime-local"
                            aria-label={`Add slot to ${o.title}`}
                            value={
                              newOfferSlots[o.id] ??
                              toDatetimeLocalValue(now + 48 * 60 * 60 * 1000)
                            }
                            onChange={(e) =>
                              setNewOfferSlots((prev) => ({
                                ...prev,
                                [o.id]: e.target.value,
                              }))
                            }
                            className="input-control input-sm"
                          />
                          <button
                            type="button"
                            className="btn-secondary btn-sm"
                            onClick={() => {
                              const rawVal =
                                newOfferSlots[o.id] ??
                                toDatetimeLocalValue(now + 48 * 60 * 60 * 1000);
                              const ts = new Date(rawVal).getTime();
                              if (onAddSlotToOffer(o.id, ts).ok) {
                                setNewOfferSlots((prev) => ({ ...prev, [o.id]: '' }));
                              }
                            }}
                          >
                            + Add Slot
                          </button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
