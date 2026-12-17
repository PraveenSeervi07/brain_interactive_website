import { useState } from 'react';

const EXCHANGE_NODES = [
  {
    id: 'react',
    skill: 'React Hooks',
    mentor: 'Aarav',
    credits: 3,
    x: 92,
    y: 78,
    pair: 'Teaches React (+3 cr) → Books Figma Systems (-3 cr)',
  },
  {
    id: 'figma',
    skill: 'Figma Systems',
    mentor: 'Priya',
    credits: 3,
    x: 348,
    y: 78,
    pair: 'Teaches Figma (+3 cr) → Books React Hooks (-3 cr)',
  },
  {
    id: 'linalg',
    skill: 'Linear Algebra',
    mentor: 'Ananya',
    credits: 4,
    x: 92,
    y: 252,
    pair: 'Teaches Math (+4 cr) → Books System Design (-5 cr)',
  },
  {
    id: 'pandas',
    skill: 'Pandas & EDA',
    mentor: 'Rohan',
    credits: 2,
    x: 348,
    y: 252,
    pair: 'Teaches Data (+2 cr) → Books Resume Review (-2 cr)',
  },
];

export default function HeroExchangeVisual() {
  const [activeId, setActiveId] = useState('react');
  const activeNode =
    EXCHANGE_NODES.find((n) => n.id === activeId) || EXCHANGE_NODES[0];

  return (
    <div className="hero-visual-card" aria-label="Interactive peer skill exchange network">
      <div className="hero-visual-header">
        <span className="hero-visual-eyebrow">Live Exchange Topology</span>
        <span className="hero-visual-credits">10 Cr Start · 1–5 Cr / Session</span>
      </div>

      <svg
        viewBox="0 0 440 330"
        className="hero-network-svg"
        role="group"
        aria-label="Peer skill exchange graph connecting students through a time-credit core"
      >
        <defs>
          <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#B58A4A" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#171923" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="220" cy="165" r="115" fill="url(#coreGlow)" />
        <circle
          cx="220"
          cy="165"
          r="92"
          fill="none"
          stroke="rgba(181, 138, 74, 0.22)"
          strokeDasharray="4 6"
        />

        {EXCHANGE_NODES.map((node) => {
          const isActive = node.id === activeId;
          return (
            <line
              key={node.id}
              x1={node.x}
              y1={node.y}
              x2="220"
              y2="165"
              stroke={isActive ? '#B58A4A' : 'rgba(167, 173, 184, 0.28)'}
              strokeWidth={isActive ? 2.4 : 1.2}
              strokeDasharray={isActive ? 'none' : '4 4'}
            />
          );
        })}

        {/* Central Time-Credit Core */}
        <g>
          <circle
            cx="220"
            cy="165"
            r="44"
            fill="#29213B"
            stroke="#B58A4A"
            strokeWidth="1.6"
          />
          <text
            x="220"
            y="160"
            textAnchor="middle"
            fill="#F0E8D8"
            fontSize="11"
            fontWeight="700"
            letterSpacing="0.06em"
          >
            TIME
          </text>
          <text
            x="220"
            y="176"
            textAnchor="middle"
            fill="#B58A4A"
            fontSize="11"
            fontWeight="700"
            letterSpacing="0.06em"
          >
            CREDITS
          </text>
        </g>

        {EXCHANGE_NODES.map((node) => {
          const isActive = node.id === activeId;
          return (
            <g
              key={node.id}
              className="network-node-group"
              role="button"
              tabIndex={0}
              aria-label={`${node.skill}, ${node.mentor}, ${node.credits} credits`}
              aria-pressed={isActive}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  setActiveId(node.id);
                }
              }}
              onMouseEnter={() => setActiveId(node.id)}
              onClick={() => setActiveId(node.id)}
              style={{ cursor: 'pointer' }}
            >
              <rect
                x={node.x - 68}
                y={node.y - 28}
                width="136"
                height="56"
                rx="12"
                fill={isActive ? '#174C47' : '#1F2333'}
                stroke={isActive ? '#B58A4A' : 'rgba(167, 173, 184, 0.35)'}
                strokeWidth={isActive ? 1.8 : 1}
              />
              <text
                x={node.x}
                y={node.y - 4}
                textAnchor="middle"
                fill="#F0E8D8"
                fontSize="12"
                fontWeight="700"
              >
                {node.skill}
              </text>
              <text
                x={node.x}
                y={node.y + 14}
                textAnchor="middle"
                fill={isActive ? '#D7E5D9' : '#A7ADB8'}
                fontSize="10.5"
              >
                {node.mentor} · {node.credits} Cr
              </text>
            </g>
          );
        })}
      </svg>

      <div className="hero-visual-footer" aria-live="polite">
        <span className="hero-visual-dot" aria-hidden="true" />
        <span>{activeNode.pair}</span>
      </div>
    </div>
  );
}
