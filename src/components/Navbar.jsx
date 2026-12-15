import { COLLEGE_NAME, ROLL_NUMBER } from '../config/constants';

export default function Navbar({
  activeTab,
  onSelectTab,
  members,
  currentMemberId,
  onSwitchMember,
  balance,
  activeBookingsCount,
  onResetDemo,
}) {
  const tabs = [
    { id: 'marketplace', label: 'Skill Marketplace' },
    { id: 'wallet', label: 'Credit Wallet' },
    { id: 'sessions', label: 'My Sessions', badge: activeBookingsCount },
    { id: 'mentor', label: 'Mentor Desk' },
  ];

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="navbar-brand-group">
          <div className="brand-logo" aria-hidden="true">
            SS
          </div>
          <div>
            <div className="brand-title-row">
              <span className="brand-title">SkillSwap</span>
              <span className="roll-pill" title="Student Roll Number">
                Roll No: <strong>{ROLL_NUMBER}</strong>
              </span>
            </div>
            <p className="brand-subtitle">{COLLEGE_NAME} · Peer Time-Credit Platform</p>
          </div>
        </div>

        <nav className="nav-tabs" aria-label="Primary navigation">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => onSelectTab(tab.id)}
            >
              <span>{tab.label}</span>
              {tab.badge > 0 && <span className="nav-badge">{tab.badge}</span>}
            </button>
          ))}
        </nav>

        <div className="navbar-controls">
          <div className="member-switcher">
            <label htmlFor="member-select" className="sr-only">
              Switch Demo Member
            </label>
            <select
              id="member-select"
              value={currentMemberId}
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

          <div className="wallet-pill" title="Current Credit Balance">
            <span className="wallet-dot" aria-hidden="true" />
            <span>{balance} Credits</span>
          </div>

          <button
            type="button"
            className="btn-reset"
            onClick={onResetDemo}
            title="Reset all demo data to initial state"
          >
            Reset Demo
          </button>
        </div>
      </div>
    </header>
  );
}
