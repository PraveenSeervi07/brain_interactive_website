import { useMemo, useState } from 'react';
import { CATEGORIES, LEVELS } from '../config/constants';
import { getAvailableSlots, getMentorAverageRating } from '../services/skillSwapService';
import { formatShortDate } from '../utils/formatters';

export default function Marketplace({ offers, currentMemberId, now, onSelectOffer }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLevel, setSelectedLevel] = useState('All');
  const [sortBy, setSortBy] = useState('rating-desc');

  const mentorRatings = useMemo(() => new Map(
    [...new Set(offers.map((offer) => offer.mentorId))].map((id) => [id, getMentorAverageRating(offers, id)])
  ), [offers]);

  const filteredOffers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const matched = offers.filter((offer) => {
      const matchesSearch =
        !query ||
        offer.title.toLowerCase().includes(query) ||
        offer.mentorName.toLowerCase().includes(query);
      const matchesCategory =
        selectedCategory === 'All' || offer.category === selectedCategory;
      const matchesLevel =
        selectedLevel === 'All' || offer.level === selectedLevel;
      return matchesSearch && matchesCategory && matchesLevel;
    });

    return [...matched].sort((a, b) => {
      if (sortBy === 'credits-asc') return a.credits - b.credits || b.rating - a.rating;
      if (sortBy === 'credits-desc') return b.credits - a.credits || b.rating - a.rating;
      return (b.rating || 0) - (a.rating || 0) || a.credits - b.credits;
    });
  }, [offers, searchQuery, selectedCategory, selectedLevel, sortBy]);

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedLevel('All');
    setSortBy('rating-desc');
  };

  return (
    <section className="module-section" aria-labelledby="marketplace-heading">
      <div className="section-header">
        <div>
          <h2 id="marketplace-heading" className="section-title">
            Skill Marketplace
          </h2>
          <p className="section-subtitle">
            Browse {offers.length} peer-led sessions. Filter by category, level, or search by
            skill title and mentor.
          </p>
        </div>
        <div className="section-meta-pill">
          Showing <strong>{filteredOffers.length}</strong> of {offers.length} offers
        </div>
      </div>

      <div className="filter-bar">
        <div className="filter-search">
          <label htmlFor="market-search" className="sr-only">
            Search by skill title or mentor
          </label>
          <input
            id="market-search"
            type="search"
            placeholder="Search by skill title or mentor..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-control"
          />
        </div>

        <div className="filter-selects">
          <select
            aria-label="Filter by category"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="select-control"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by level"
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
            className="select-control"
          >
            <option value="All">All Levels</option>
            {LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort offers"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="select-control"
          >
            <option value="rating-desc">Sort: Highest Rated</option>
            <option value="credits-asc">Sort: Credits (Low to High)</option>
            <option value="credits-desc">Sort: Credits (High to Low)</option>
          </select>

          {(searchQuery || selectedCategory !== 'All' || selectedLevel !== 'All' || sortBy !== 'rating-desc') && (
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={clearFilters}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {filteredOffers.length === 0 ? (
        <div className="empty-state">
          <h3>No skill offers match your filters</h3>
          <p>Try clearing your search query or adjusting the category and level filters.</p>
          <button type="button" className="btn-secondary" onClick={clearFilters}>
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="offers-grid">
          {filteredOffers.map((offer) => {
            const availableSlots = getAvailableSlots(offer, now);
            const isOwnOffer = offer.mentorId === currentMemberId;
            const isFullyBooked = availableSlots.length === 0;
            const mentorAvg = mentorRatings.get(offer.mentorId);

            return (
              <article
                key={offer.id}
                className={`offer-card ${isFullyBooked ? 'offer-card-muted' : ''}`}
              >
                <div className="offer-card-top">
                  <div className="badge-row">
                    <span className="badge badge-category">{offer.category}</span>
                    <span className={`badge badge-level level-${offer.level.toLowerCase()}`}>
                      {offer.level}
                    </span>
                  </div>
                  <span className="credit-badge">
                    {offer.credits} {offer.credits === 1 ? 'Credit' : 'Credits'}
                  </span>
                </div>

                <h3 className="offer-title">{offer.title}</h3>
                <p className="offer-description">{offer.description}</p>

                <div className="offer-meta-grid">
                  <div className="meta-item">
                    <span className="meta-label">Mentor</span>
                    <span className="meta-value">
                      {offer.mentorName}
                      {mentorAvg.count > 0 && (
                        <span className="mentor-avg-inline" title="Mentor average rating">
                          {' '}
                          · ★ {mentorAvg.average}
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Duration</span>
                    <span className="meta-value">60 mins</span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Offer Rating</span>
                    <span className="meta-value">
                      {offer.ratingCount > 0 ? (
                        <>
                          ★ {offer.rating.toFixed(1)}{' '}
                          <span className="muted-inline">({offer.ratingCount})</span>
                        </>
                      ) : (
                        <span className="muted-inline">New offer</span>
                      )}
                    </span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Availability</span>
                    <span className="meta-value">
                      {isFullyBooked ? (
                        <span className="status-text-danger">No Open Slots</span>
                      ) : (
                        <span className="status-text-success">
                          {availableSlots.length}{' '}
                          {availableSlots.length === 1 ? 'slot' : 'slots'} open
                        </span>
                      )}
                    </span>
                  </div>
                </div>

                {!isFullyBooked && (
                  <p className="next-slot-hint">
                    Next slot: {formatShortDate(availableSlots[0].startTime)}
                  </p>
                )}

                <div className="offer-card-footer">
                  {isOwnOffer ? (
                    <button type="button" className="btn-disabled full-width" disabled>
                      Your Offer (Self-Booking Disabled)
                    </button>
                  ) : isFullyBooked ? (
                    <button type="button" className="btn-disabled full-width" disabled>
                      No Open Slots
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn-primary full-width"
                      onClick={(event) => onSelectOffer(offer, event.currentTarget)}
                    >
                      Book Session
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
