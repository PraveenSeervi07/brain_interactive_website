import { INITIAL_CREDITS, TX_TYPES } from '../config/constants';
import { formatDateTime } from '../utils/formatters';

export default function CreditWallet({
  currentMember,
  balance,
  ledger,
  ledgerAudit,
}) {
  const totalEarned = ledger
    .filter((tx) => tx.type === TX_TYPES.MENTOR_EARNING)
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalSpent = ledger
    .filter((tx) => tx.type === TX_TYPES.BOOKING_DEBIT)
    .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);

  const totalRefunded = ledger
    .filter((tx) => tx.type === TX_TYPES.CANCELLATION_REFUND)
    .reduce((sum, tx) => sum + tx.amount, 0);

  return (
    <section className="module-section" aria-labelledby="wallet-heading">
      <div className="section-header">
        <div>
          <h2 id="wallet-heading" className="section-title">
            Credit Wallet
          </h2>
          <p className="section-subtitle">
            Auditable time-credit balance and complete transaction ledger for{' '}
            <strong>{currentMember.name}</strong>.
          </p>
        </div>
        <div
          className={`audit-pill ${
            ledgerAudit.valid ? 'audit-valid' : 'audit-invalid'
          }`}
        >
          {ledgerAudit.valid
            ? 'Ledger Consistency: Verified'
            : 'Ledger Discrepancy Detected'}
        </div>
      </div>

      <div className="wallet-stats-grid">
        <div className="wallet-stat-card wallet-stat-primary">
          <span className="stat-label">Current Balance</span>
          <strong className="wallet-balance-big">{balance} Credits</strong>
          <span className="stat-meta">
            Initial {INITIAL_CREDITS} + Ledger Net ({balance - INITIAL_CREDITS >= 0 ? '+' : ''}
            {balance - INITIAL_CREDITS})
          </span>
        </div>
        <div className="wallet-stat-card">
          <span className="stat-label">Mentor Earnings</span>
          <strong className="stat-value status-text-success">+{totalEarned} Credits</strong>
          <span className="stat-meta">Credited on session completion</span>
        </div>
        <div className="wallet-stat-card">
          <span className="stat-label">Session Bookings</span>
          <strong className="stat-value">-{totalSpent} Credits</strong>
          <span className="stat-meta">Deducted immediately on booking</span>
        </div>
        <div className="wallet-stat-card">
          <span className="stat-label">Cancellation Refunds</span>
          <strong className="stat-value">+{totalRefunded} Credits</strong>
          <span className="stat-meta">100% (≥2h) or 50% (&lt;2h)</span>
        </div>
      </div>

      <div className="card-panel">
        <div className="panel-header">
          <h3>Transaction Ledger</h3>
          <span className="muted-inline">{ledger.length} entries</span>
        </div>

        {ledger.length === 0 ? (
          <div className="empty-state">
            <h3>No transactions yet</h3>
            <p>Your credit grants, bookings, refunds, and mentor earnings will appear here.</p>
          </div>
        ) : (
          <div className="table-responsive" role="region" aria-label="Transaction ledger" tabIndex={0}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tx ID</th>
                  <th>Date &amp; Time</th>
                  <th>Type</th>
                  <th>Description</th>
                  <th>Booking</th>
                  <th className="align-right">Amount</th>
                  <th className="align-right">Balance</th>
                </tr>
              </thead>
              <tbody>
                {ledger.map((tx) => {
                  const isPositive = tx.amount > 0;
                  const isZero = tx.amount === 0;
                  return (
                    <tr key={tx.id}>
                      <td className="mono-cell">{tx.id}</td>
                      <td>{formatDateTime(tx.createdAt)}</td>
                      <td>
                        <span
                          className={`tx-badge tx-${tx.type
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, '-')}`}
                        >
                          {tx.type}
                        </span>
                      </td>
                      <td>{tx.description}</td>
                      <td className="mono-cell">{tx.bookingId || '—'}</td>
                      <td
                        className={`align-right mono-cell ${
                          isZero
                            ? ''
                            : isPositive
                            ? 'status-text-success'
                            : 'status-text-danger'
                        }`}
                      >
                        {isPositive ? `+${tx.amount}` : tx.amount}
                      </td>
                      <td className="align-right mono-cell">
                        <strong>{tx.balanceAfter}</strong>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
