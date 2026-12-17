import { useState } from 'react';
import { CATEGORIES, COLLEGE_NAME, INITIAL_CREDITS, ROLL_NUMBER, ROUTES } from '../config/constants';
import { getAvailableSlots } from '../services/skillSwapService';
import { Link } from '../utils/router.jsx';
import HeroExchangeVisual from './HeroExchangeVisual';

const SLOGAN_REASONS = [
  {
    id: 'isolation',
    label: 'Studying Alone',
    note: 'Passive tutorials stall when nobody is there to unblock a single bug or concept.',
  },
  {
    id: 'cost',
    label: 'Expensive Coaching',
    note: 'Students have skills worth sharing — you should not need cash to get 1-on-1 help.',
  },
  {
    id: 'accountability',
    label: 'Zero Structure',
    note: 'Scheduled 60-minute peer slots create real momentum across your next 7 days.',
  },
];

export default function LandingPage({
  offers,
  members,
  bookings,
  currentMember,
  balance,
  now,
  onSelectOffer,
}) {
  const [activeReason, setActiveReason] = useState(SLOGAN_REASONS[0]);

  const featuredOffers = [...offers]
    .filter((o) => getAvailableSlots(o, now).length > 0)
    .sort((a, b) => (b.rating || 0) - (a.rating || 0))
    .slice(0, 3);

  const completedCount = bookings.filter((b) => b.status === 'Completed').length;

  return (
    <div className="landing-page">
      {/* 1. Hero Section */}
      <section className="hero-section">
        <div className="hero-inner">
          <div className="hero-copy">
            <div className="heritage-meta-row">
              <span className="heritage-pill">{COLLEGE_NAME}</span>
              <span className="heritage-roll">
                Roll No: <strong>{ROLL_NUMBER}</strong>
              </span>
            </div>

            <div className="slogan-block">
              <span className="slogan-kicker">The question every student asks at 11 PM</span>
              <h1 className="hero-slogan" aria-label="padhai kyo nhi ho rhi">
                <span className="slogan-word">padhai</span>{' '}
                <span className="slogan-word slogan-highlight">kyo nhi</span>{' '}
                <span className="slogan-word">ho rhi</span>
                <span className="slogan-mark" aria-hidden="true">?</span>
              </h1>
              <div className="slogan-reason-tabs" role="group" aria-label="Why studying stalls">
                {SLOGAN_REASONS.map((reason) => (
                  <button
                    key={reason.id}
                    type="button"
                    aria-pressed={activeReason.id === reason.id}
                    className={`reason-chip ${
                      activeReason.id === reason.id ? 'active' : ''
                    }`}
                    onClick={() => setActiveReason(reason)}
                  >
                    {reason.label}
                  </button>
                ))}
              </div>
              <p className="slogan-context-note">{activeReason.note}</p>
            </div>

            <p className="hero-tagline">
              Learn what you know. Discover what you don&apos;t. Exchange skills with students who
              can help you grow.
            </p>

            <div className="hero-cta-row">
              <Link to={ROUTES.MARKETPLACE} className="btn-gold">
                Explore {offers.length} Skill Offers
              </Link>
              <Link to={ROUTES.MENTOR_DESK} className="btn-outline-ivory">
                Open Mentor Desk
              </Link>
            </div>

            <div className="hero-member-strip">
              <span>
                Signed in as <strong>{currentMember.name}</strong>
              </span>
              <span>·</span>
              <span>
                Wallet: <strong className="text-gold">{balance} Credits</strong>
              </span>
            </div>
          </div>

          <div className="hero-visual-wrap">
            <HeroExchangeVisual />
          </div>
        </div>
      </section>

      {/* 2. The Problem Students Face */}
      <section className="section-cream" aria-labelledby="problem-heading">
        <div className="section-container">
          <div className="editorial-header centered">
            <span className="section-eyebrow dark">Why Learning Stalls</span>
            <h2 id="problem-heading" className="editorial-title dark">
              Great students get stuck for predictable reasons
            </h2>
          </div>

          <div className="problem-grid">
            <article className="problem-card">
              <span className="problem-num">I</span>
              <h3>Endless Passive Tutorials</h3>
              <p>
                Watching 10-hour playlists without feedback leaves you stuck on small conceptual
                gaps that a peer could clarify in 15 minutes.
              </p>
            </article>
            <article className="problem-card">
              <span className="problem-num">II</span>
              <h3>Paywalled Mentorship</h3>
              <p>
                Private 1-on-1 coaching is priced out of reach for most students, even when a
                classmate two rows over already mastered the topic.
              </p>
            </article>
            <article className="problem-card">
              <span className="problem-num">III</span>
              <h3>Untapped Student Expertise</h3>
              <p>
                Every campus holds deep talent across code, design, math, and languages — yet
                there is no structured way to trade time fairly.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* 3. How SkillSwap Works */}
      <section className="section-ivory" aria-labelledby="how-heading">
        <div className="section-container">
          <div className="editorial-header">
            <span className="section-eyebrow dark">The Exchange Protocol</span>
            <h2 id="how-heading" className="editorial-title dark">
              How SkillSwap turns campus knowledge into shared momentum
            </h2>
          </div>

          <div className="steps-timeline">
            <div className="timeline-step">
              <div className="step-index">01</div>
              <h3>Discover &amp; Filter</h3>
              <p>
                Search curated 60-minute peer sessions by title, mentor, category, difficulty
                level, rating, and credit cost.
              </p>
            </div>
            <div className="timeline-step">
              <div className="step-index">02</div>
              <h3>Book a 7-Day Slot</h3>
              <p>
                Reserve one open slot over the next 7 days. Overlap checks, 3-booking caps, and
                instant credit deduction keep scheduling fair.
              </p>
            </div>
            <div className="timeline-step">
              <div className="step-index">03</div>
              <h3>Complete, Earn &amp; Rate</h3>
              <p>
                Mentors receive credits only after session completion. Learners leave a verified
                1–5 rating that updates mentor averages.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. How the Credit Exchange System Works */}
      <section className="section-sage" aria-labelledby="credit-system-heading">
        <div className="section-container">
          <div className="editorial-header centered">
            <span className="section-eyebrow dark">Time-Credit Economy</span>
            <h2 id="credit-system-heading" className="editorial-title dark">
              Transparent rules backed by an auditable ledger
            </h2>
          </div>

          <div className="economy-grid">
            <div className="economy-card">
              <span className="economy-metric">{INITIAL_CREDITS} Cr</span>
              <h3>Starting Grant</h3>
              <p>Every student begins with 10 time credits recorded in their personal ledger.</p>
            </div>
            <div className="economy-card">
              <span className="economy-metric">1 – 5 Cr</span>
              <h3>Session Pricing</h3>
              <p>Mentors price 60-minute sessions between 1 and 5 credits for balanced access.</p>
            </div>
            <div className="economy-card">
              <span className="economy-metric">100% / 50%</span>
              <h3>Fair Cancellation</h3>
              <p>
                Full refund ≥2 hours before start; 50% rounded-down refund under 2 hours, with
                instant slot release.
              </p>
            </div>
            <div className="economy-card">
              <span className="economy-metric">100%</span>
              <h3>Ledger Verified</h3>
              <p>
                Balance is always computed from immutable grant, booking, refund, and earning
                entries.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Featured Skill Offers */}
      <section className="section-offwhite" aria-labelledby="featured-heading">
        <div className="section-container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow dark">Curated Highlights</span>
              <h2 id="featured-heading" className="editorial-title dark">
                Featured Skill Offers
              </h2>
            </div>
            <Link to={ROUTES.MARKETPLACE} className="btn-teal">
              View All {offers.length} Offers
            </Link>
          </div>

          <div className="offers-grid">
            {featuredOffers.map((offer) => {
              const openSlots = getAvailableSlots(offer, now).length;
              const isOwn = offer.mentorId === currentMember.id;
              return (
                <article key={offer.id} className="offer-card heritage-card">
                  <div className="offer-card-top">
                    <div className="badge-row">
                      <span className="badge badge-category">{offer.category}</span>
                      <span className={`badge badge-level level-${offer.level.toLowerCase()}`}>
                        {offer.level}
                      </span>
                    </div>
                    <span className="credit-badge">{offer.credits} Cr</span>
                  </div>
                  <h3 className="offer-title">{offer.title}</h3>
                  <p className="offer-description">{offer.description}</p>
                  <div className="offer-meta-grid">
                    <div className="meta-item">
                      <span className="meta-label">Mentor</span>
                      <span className="meta-value">{offer.mentorName}</span>
                    </div>
                    <div className="meta-item">
                      <span className="meta-label">Rating &amp; Slots</span>
                      <span className="meta-value">
                        ★ {offer.rating.toFixed(1)} · {openSlots} open
                      </span>
                    </div>
                  </div>
                  <div className="offer-card-footer">
                    {isOwn ? (
                      <Link to={ROUTES.MENTOR_DESK} className="btn-secondary full-width">
                        Manage in Mentor Desk
                      </Link>
                    ) : (
                      <button
                        type="button"
                        className="btn-primary full-width"
                        disabled={openSlots === 0}
                        onClick={(event) => onSelectOffer(offer, event.currentTarget)}
                      >
                        {openSlots === 0 ? 'No Open Slots' : 'Book This Session'}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Benefits of Peer-to-Peer Learning & 7. Community Ecosystem */}
      <section className="section-lavender-soft" aria-labelledby="benefits-heading">
        <div className="section-container benefits-split">
          <div>
            <span className="section-eyebrow dark">Why Peer Learning Wins</span>
            <h2 id="benefits-heading" className="editorial-title dark">
              Teaching is the fastest way to master a subject
            </h2>
            <p className="benefits-lead">
              When students alternate between learner and mentor, knowledge compounds across the
              entire batch.
            </p>
            <ul className="benefits-list">
              <li>
                <strong>Learn in context:</strong> Ask the exact question blocking your project
                instead of scrubbing through hours of video.
              </li>
              <li>
                <strong>Reinforce by mentoring:</strong> Hosting a 60-minute session sharpens your
                own fundamentals while earning credits.
              </li>
              <li>
                <strong>Built-in accountability:</strong> Confirmed 1-on-1 time slots turn vague
                study goals into completed milestones.
              </li>
            </ul>
          </div>

          <div className="ecosystem-panel">
            <span className="section-eyebrow dark">Live Campus Ecosystem</span>
            <div className="ecosystem-stats-grid">
              <div className="eco-stat">
                <strong>{members.length}</strong>
                <span>Active Demo Members</span>
              </div>
              <div className="eco-stat">
                <strong>{offers.length}</strong>
                <span>Curated Skill Offers</span>
              </div>
              <div className="eco-stat">
                <strong>{CATEGORIES.length}</strong>
                <span>Learning Disciplines</span>
              </div>
              <div className="eco-stat">
                <strong>{bookings.length + completedCount}</strong>
                <span>Tracked Exchange Events</span>
              </div>
            </div>
            <div className="ecosystem-note">
              All state is live, ledger-audited, and persisted in your browser&apos;s{' '}
              <code>localStorage</code>.
            </div>
          </div>
        </div>
      </section>

      {/* 8. Final CTA */}
      <section className="section-offwhite">
        <div className="section-container">
          <div className="final-cta-box">
            <div>
              <span className="section-eyebrow dark">Ready to break the study slump?</span>
              <h2 className="editorial-title dark">
                Turn your next 60 minutes into real progress.
              </h2>
            </div>
            <div className="hero-cta-row">
              <Link to={ROUTES.MARKETPLACE} className="btn-teal">
                Explore {offers.length} Skill Offers
              </Link>
              <Link to={ROUTES.WALLET} className="btn-secondary">
                View Credit Wallet
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
