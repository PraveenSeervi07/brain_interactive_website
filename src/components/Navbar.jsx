import { useState } from 'react';
import { COLLEGE_NAME, ROLL_NUMBER, ROUTES } from '../config/constants';
import { Link } from '../utils/router.jsx';
import { useRouter } from '../utils/useRouter.js';

export default function Navbar({
  members,
  currentMember,
  onSwitchMember,
  balance,
  activeBookingsCount,
  onResetDemo,
}) {
  const { path } = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { to: ROUTES.HOME, label: 'Home' },
    { to: ROUTES.MARKETPLACE, label: 'Marketplace' },
    { to: ROUTES.WALLET, label: 'Wallet' },
    { to: ROUTES.SESSIONS, label: 'My Sessions', badge: activeBookingsCount },
    { to: ROUTES.MENTOR_DESK, label: 'Mentor Desk' },
    { to: ROUTES.PROFILE, label: 'Profile' },
  ];

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={ROUTES.HOME} className="navbar-brand-group" onClick={() => setMobileMenuOpen(false)}>
          <div className="brand-logo" aria-hidden="true">
            SS
          </div>
          <div>
            <div className="brand-title-row">
              <span className="brand-title">SkillSwap</span>
              <span className="roll-pill" title="Student Roll Number">
                {ROLL_NUMBER}
              </span>
            </div>
            <p className="brand-subtitle">{COLLEGE_NAME}</p>
          </div>
        </Link>

        <button
          type="button"
          className="mobile-menu-toggle"
          aria-expanded={mobileMenuOpen}
          aria-label="Toggle navigation menu"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
        >
          {mobileMenuOpen ? '✕' : '☰'}
        </button>

        <nav
          className={`nav-tabs ${mobileMenuOpen ? 'nav-tabs-open' : ''}`}
          aria-label="Primary navigation"
        >
          {navItems.map((item) => {
            const isActive = path === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`nav-tab ${isActive ? 'active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setMobileMenuOpen(false)}
              >
                <span>{item.label}</span>
                {item.badge > 0 && <span className="nav-badge">{item.badge}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="navbar-controls">
          <div className="member-switcher">
            <label htmlFor="member-select" className="sr-only">
              Switch Demo Member
            </label>
            <select
              id="member-select"
              value={currentMember.id}
              onChange={(e) => onSwitchMember(e.target.value)}
              className="member-select"
            >
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <Link to={ROUTES.WALLET} className="wallet-pill" title="Current Credit Balance">
            <span className="wallet-dot" aria-hidden="true" />
            <span>{balance} Cr</span>
          </Link>

          <Link to={ROUTES.PROFILE} className="avatar-pill" title="SkillSwap Profile" aria-label="SkillSwap Profile">
            P
          </Link>

          <button
            type="button"
            className="btn-reset"
            onClick={onResetDemo}
            title="Reset all demo data to initial state"
          >
            Reset
          </button>
        </div>
      </div>
    </header>
  );
}
