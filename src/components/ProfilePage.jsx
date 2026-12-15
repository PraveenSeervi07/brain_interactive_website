import { BOOKING_STATUS, COLLEGE_NAME, ROLL_NUMBER, ROUTES } from '../config/constants';
import { getAvailableSlots, getMentorAverageRating } from '../services/skillSwapService';
import { formatDateTime } from '../utils/formatters';
import { Link } from '../utils/router.jsx';

export default function ProfilePage({
  currentMember,
  balance,
  offers,
  bookings,
  ledger,
  now,
}) {
  const myOffers = offers.filter((o) => o.mentorId === currentMember.id);
  const myLearnerBookings = bookings.filter((b) => b.learnerId === currentMember.id);
  const myMentorBookings = bookings.filter((b) => b.mentorId === currentMember.id);

  const activeBookedCount = myLearnerBookings.filter(
    (b) => b.status === BOOKING_STATUS.BOOKED
  ).length;
  const completedLearnerCount = myLearnerBookings.filter(
    (b) => b.status === BOOKING_STATUS.COMPLETED
  ).length;
  const completedMentorCount = myMentorBookings.filter(
    (b) => b.status === BOOKING_STATUS.COMPLETED
  ).length;
  const totalCompleted = completedLearnerCount + completedMentorCount;

  const mentorRating = getMentorAverageRating(offers, currentMember.id);
  const recentActivity = ledger.slice(0, 5);

  return (
    <section className="module-section" aria-labelledby="profile-heading">
      <div className="profile-hero-card">
        <div className="profile-identity">
          <div className="profile-avatar" aria-hidden="true">
            P
          </div>
          <div>
            <div className="heritage-meta-row">
              <span className="profile-college-pill">{COLLEGE_NAME}</span>
              <span className="profile-roll-pill">
                Roll No: <strong>{ROLL_NUMBER}</strong>
              </span>
            </div>
            <h1 id="profile-heading" className="profile-name">
              Praveen
            </h1>
            <p className="profile-role">
              Student &amp; Skill Learner · Active Demo Wallet:{' '}
              <strong>{currentMember.name}</strong> ({currentMember.department})
            </p>
          </div>
        </div>

        <div className="profile-quick-actions">
          <Link to={ROUTES.MARKETPLACE} className="btn-teal">
            Browse Marketplace
          </Link>
          <Link to={ROUTES.MENTOR_DESK} className="btn-secondary">
            Mentor Desk
          </Link>
        </div>
      </div>

      <div className="wallet-stats-grid">
        <div className="wallet-stat-card wallet-stat-primary">
          <span className="stat-label">Current Credit Balance</span>
          <strong className="wallet-balance-big">{balance} Credits</strong>
          <span className="stat-meta">Synced with ledger</span>
        </div>
        <div className="wallet-stat-card">
          <span className="stat-label">Skills Offered</span>
          <strong className="stat-value">{myOffers.length}</strong>
          <span className="stat-meta">Published as {currentMember.name}</span>
        </div>
        <div className="wallet-stat-card">
          <span className="stat-label">Sessions Booked</span>
          <strong className="stat-value">{myLearnerBookings.length}</strong>
          <span className="stat-meta">{activeBookedCount} currently active</span>
        </div>
        <div className="wallet-stat-card">
          <span className="stat-label">Sessions Completed</span>
          <strong className="stat-value">{totalCompleted}</strong>
          <span className="stat-meta">
            {completedLearnerCount} learned · {completedMentorCount} mentored
          </span>
        </div>
      </div>

      <div className="mentor-grid">
        <div className="card-panel">
          <div className="panel-header">
            <h3>Ratings &amp; Teaching Standing</h3>
            <span className="muted-inline">From verified completions</span>
          </div>

          <div className="profile-rating-summary">
            <div className="rating-big-box">
              <span className="rating-big-num">
                {mentorRating.count > 0 ? `★ ${mentorRating.average}` : '—'}
              </span>
              <span className="muted-inline">
                {mentorRating.count > 0
                  ? `Across ${mentorRating.count} student ratings`
                  : 'No ratings received yet'}
              </span>
            </div>

            {myOffers.length > 0 && (
              <ul className="mentor-offers-summary">
                {myOffers.map((offer) => {
                  const openSlots = getAvailableSlots(offer, now).length;
                  return (
                    <li key={offer.id} className="mentor-offer-row">
                      <div>
                        <strong>{offer.title}</strong>
                        <div className="muted-inline">
                          {offer.category} · {offer.credits} Cr ·{' '}
                          {offer.ratingCount > 0
                            ? `★ ${offer.rating.toFixed(1)} (${offer.ratingCount})`
                            : 'New'}
                        </div>
                      </div>
                      <span className="muted-inline">{openSlots} open</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        <div className="card-panel">
          <div className="panel-header">
            <h3>Recent Learning Activity</h3>
            <Link to={ROUTES.WALLET} className="muted-inline">
              Full ledger →
            </Link>
          </div>

          {recentActivity.length === 0 ? (
            <p className="empty-inline">No recent credit or session activity.</p>
          ) : (
            <ul className="activity-feed">
              {recentActivity.map((tx) => (
                <li key={tx.id} className="activity-item">
                  <div>
                    <strong>{tx.type}</strong>
                    <p className="muted-inline">{tx.description}</p>
                    <span className="activity-time">{formatDateTime(tx.createdAt)}</span>
                  </div>
                  <span
                    className={`mono-cell ${
                      tx.amount > 0
                        ? 'status-text-success'
                        : tx.amount < 0
                        ? 'status-text-danger'
                        : ''
                    }`}
                  >
                    {tx.amount > 0 ? `+${tx.amount}` : tx.amount} Cr
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
