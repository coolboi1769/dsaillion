import { useEffect } from 'react';
import { TIER_CONFIG } from '../engine/scoring';
import type { PlayerStats, RarityTier } from '../types';

interface ModalProps {
  onClose: () => void;
}

export function StatsModal({ stats, onClose }: ModalProps & { stats: PlayerStats }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Diver Telemetry">
      <div className="modal-card">
        <div className="modal-head">
          <h2 className="modal-title">Diver Telemetry</h2>
          <button type="button" className="ghost-btn" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="stats-grid">
          <div className="stat-box">
            <span className="stat-value">{stats.totalDives}</span>
            <span className="stat-label">Completed Dives</span>
          </div>
          <div className="stat-box">
            <span className="stat-value">{stats.bestDepthMeters.toLocaleString('en-US')} m</span>
            <span className="stat-label">Deepest Plunge</span>
          </div>
          <div className="stat-box">
            <span className="stat-value">{stats.currentStreak}</span>
            <span className="stat-label">Daily Streak</span>
          </div>
          <div className="stat-box">
            <span className="stat-value">{stats.krillionHits}</span>
            <span className="stat-label">One in a DSAillion Hits</span>
          </div>
        </div>
      </div>
    </div>
  );
}

const ORDERED_TIERS: RarityTier[] = [
  'surface',
  'trap',
  'mid',
  'rare',
  'deep',
  'krillion',
  'miss',
];

export function RulesModal({ onClose }: ModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="How to Play">
      <div className="modal-card">
        <div className="modal-head">
          <h2 className="modal-title">How to Dive</h2>
          <button type="button" className="ghost-btn" onClick={onClose}>
            Close
          </button>
        </div>

        <p style={{ color: 'var(--telemetry-muted)', marginTop: 0, lineHeight: 1.5 }}>
          Each dive has 7 prompts with a 25-second timer per prompt. Short forms map automatically
          to their long forms (e.g. PCA ↔ Principal Component Analysis). Rarity is scored by
          scholarly paper citations: more common terminology incurs a steeper penalty from the
          1,000 m maximum.
        </p>

        <table className="tier-table">
          <thead>
            <tr>
              <th>Rarity Tier</th>
              <th>Citations</th>
              <th>Penalty</th>
              <th>Depth</th>
            </tr>
          </thead>
          <tbody>
            {ORDERED_TIERS.map((t) => {
              const meta = TIER_CONFIG[t];
              return (
                <tr key={t}>
                  <td>
                    <span className={`tier-badge ${meta.badgeClass}`}>{meta.label}</span>
                  </td>
                  <td className="mono-num" style={{ color: 'var(--telemetry-muted)' }}>
                    {meta.citationBand}
                  </td>
                  <td className="mono-num" style={{ color: 'var(--overfit-coral)' }}>
                    -{meta.penaltyMeters} m
                  </td>
                  <td className="mono-num">{meta.meters} m</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
