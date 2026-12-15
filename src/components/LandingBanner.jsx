import { COLLEGE_NAME, ROLL_NUMBER } from '../config/constants';

export default function LandingBanner({
  currentMember,
  balance,
  totalOffers,
  onNavigate,
}) {
  return (
    <section className="landing-banner" aria-label="Platform overview">
      <div className="landing-content">
        <div className="landing-eyebrow">
          <span className="college-badge">{COLLEGE_NAME}</span>
          <span className="landing-roll-badge">
            Roll No: <strong>{ROLL_NUMBER}</strong>
          </span>
        </div>
        <h1 className="landing-title">
          Learn Any Skill. Teach What You Know on <span className="accent-text">SkillSwap</span>.
        </h1>
        <p className="landing-description">
          Every student starts with 10 time credits. Spend 1–5 credits to book 1-on-1 peer
          mentoring sessions over the next 7 days, and earn credits back by teaching your own
          skills from the Mentor Desk.
        </p>
        <div className="landing-actions">
          <button
            type="button"
            className="btn-primary"
            onClick={() => onNavigate('marketplace')}
          >
            Explore {totalOffers} Skill Offers
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => onNavigate('mentor')}
          >
            Offer a Skill
          </button>
        </div>
      </div>

      <div className="landing-stats">
        <div className="stat-card">
          <span className="stat-label">Active Member</span>
          <strong className="stat-value">{currentMember.name}</strong>
          <span className="stat-meta">{currentMember.department}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Available Balance</span>
          <strong className="stat-value">{balance} Credits</strong>
          <span className="stat-meta">100% Ledger Verified</span>
        </div>
      </div>
    </section>
  );
}
