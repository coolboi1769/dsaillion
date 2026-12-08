import { useState } from 'react';
import { formatCitationCount, getPaperCitations } from '../engine/citations';
import {
  MAX_TOTAL_METERS,
  TIER_CONFIG,
  buildShareSummary,
  getAbyssStratum,
} from '../engine/scoring';
import { formatMappedAnswer } from '../engine/terminology';
import type { AnswerEntry, PackDefinition, RoundResult } from '../types';

interface CatchBreakdownProps {
  pack: PackDefinition;
  results: RoundResult[];
  onBackHome: () => void;
  onReplay: () => void;
}

function pickCitationHighlights(answers: AnswerEntry[]) {
  const sorted = [...answers].sort((a, b) => getPaperCitations(b) - getPaperCitations(a));
  const mostCited = sorted[0];
  const trapPick = answers.find((a) => a.tier === 'trap');
  const krillionPick = sorted[sorted.length - 1];
  return { mostCited, trapPick, krillionPick };
}

export function CatchBreakdown({
  pack,
  results,
  onBackHome,
  onReplay,
}: CatchBreakdownProps) {
  const [copied, setCopied] = useState(false);

  const totalMeters = results.reduce((sum, r) => sum + r.meters, 0);
  const totalPoints = results.reduce((sum, r) => sum + r.points, 0);
  const stratum = getAbyssStratum(totalMeters);

  async function handleShare() {
    const text = buildShareSummary(pack.title, results);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <main className="catch-stage">
      <section className="catch-hero">
        <div>
          <h1 className="catch-depth">
            <span className="mono-num">{totalMeters.toLocaleString('en-US')} m</span> /{' '}
            <span className="mono-num">{MAX_TOTAL_METERS.toLocaleString('en-US')} m</span>
          </h1>
          <p className="catch-sub">
            {pack.title} · {stratum.name} ({stratum.zone}) ·{' '}
            <span className="mono-num">{totalPoints} pts</span>
          </p>
        </div>

        <div className="catch-actions">
          <button type="button" className="primary-btn" onClick={handleShare}>
            {copied ? 'Copied Summary' : 'Share Dive Summary'}
          </button>
          <button type="button" className="secondary-btn" onClick={onReplay}>
            Replay
          </button>
          <button type="button" className="ghost-btn" onClick={onBackHome}>
            Return to Surface
          </button>
        </div>
      </section>

      <h2 className="section-heading">The Catch — Paper Citation Breakdown</h2>
      <div className="catch-list">
        {results.map((res, idx) => {
          const prompt = pack.prompts[idx];
          const meta = TIER_CONFIG[res.tier];
          const highlights = prompt ? pickCitationHighlights(prompt.answers) : null;

          return (
            <article key={res.promptId} className="catch-item">
              <div className="catch-item-top">
                <span className="catch-prompt">
                  <span className="mono-num">{idx + 1}.</span> {res.promptText}
                </span>
                <span className={`tier-badge ${meta.badgeClass}`}>
                  {meta.label} · <span className="mono-num">{res.meters} m</span>
                </span>
              </div>

              <div className="catch-user-row">
                <span className="catch-user-answer">
                  {res.matchedEntry ? formatMappedAnswer(res.matchedEntry) : 'No Lock'}
                </span>
                {res.matchedEntry ? (
                  <span style={{ fontSize: '0.84rem', color: 'var(--telemetry-muted)' }}>
                    <span className="mono-num">
                      ~{formatCitationCount(res.paperCitations)}
                    </span>{' '}
                    papers ·{' '}
                    <span className="mono-num">-{res.penaltyMeters} m</span> penalty
                  </span>
                ) : null}
              </div>

              {highlights ? (
                <div className="crowd-strip">
                  {highlights.mostCited ? (
                    <span className="crowd-pill">
                      Most cited: {formatMappedAnswer(highlights.mostCited)} (
                      <span className="mono-num">
                        ~{formatCitationCount(getPaperCitations(highlights.mostCited))}
                      </span>
                      )
                    </span>
                  ) : null}
                  {highlights.trapPick ? (
                    <span className="crowd-pill">
                      Overfit trap: {formatMappedAnswer(highlights.trapPick)} (
                      <span className="mono-num">
                        ~{formatCitationCount(getPaperCitations(highlights.trapPick))}
                      </span>
                      )
                    </span>
                  ) : null}
                  {highlights.krillionPick ? (
                    <span className="crowd-pill is-gem">
                      Rarest gem: {formatMappedAnswer(highlights.krillionPick)} (
                      <span className="mono-num">
                        ~{formatCitationCount(getPaperCitations(highlights.krillionPick))}
                      </span>
                      )
                    </span>
                  ) : null}
                </div>
              ) : null}
            </article>
          );
        })}
      </div>
    </main>
  );
}
