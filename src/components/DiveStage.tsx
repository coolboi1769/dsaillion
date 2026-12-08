import { useEffect, useRef, useState } from 'react';
import { sonarAudio } from '../audio/sonarAudio';
import { evaluateEntryRarity, formatCitationCount } from '../engine/citations';
import { matchAnswer } from '../engine/matcher';
import { PILLAR_LABELS, TIER_CONFIG, getAbyssStratum } from '../engine/scoring';
import { formatMappedAnswer } from '../engine/terminology';
import type { PackDefinition, RoundResult } from '../types';
import { formatCountdown } from '../utils/dailySeed';

interface DiveStageProps {
  pack: PackDefinition;
  autoStart?: boolean;
  isDailyToday?: boolean;
  msUntilReset?: number;
  bestMeters?: number;
  canReviewCompleted?: boolean;
  onBegin?: () => void;
  onComplete: (results: RoundResult[]) => void;
  onReviewCompleted?: () => void;
  onProgressChange?: (results: RoundResult[], roundIdx: number, started: boolean) => void;
  children?: React.ReactNode;
}

export function DiveStage({
  pack,
  autoStart = false,
  isDailyToday = false,
  msUntilReset,
  bestMeters,
  canReviewCompleted = false,
  onBegin,
  onComplete,
  onReviewCompleted,
  onProgressChange,
  children,
}: DiveStageProps) {
  const [started, setStarted] = useState(autoStart);
  const [roundIdx, setRoundIdx] = useState(0);
  const [results, setResults] = useState<RoundResult[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [invalidFeedback, setInvalidFeedback] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [timeLeftMs, setTimeLeftMs] = useState(pack.roundDurationSec * 1000);
  const [resolvedRound, setResolvedRound] = useState<RoundResult | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const lastWholeSecRef = useRef<number>(pack.roundDurationSec);
  const prompt = pack.prompts[roundIdx];
  const durationMs = pack.roundDurationSec * 1000;
  const cumulativeMeters = results.reduce((acc, r) => acc + r.meters, 0);
  const stratum = getAbyssStratum(cumulativeMeters);

  useEffect(() => {
    onProgressChange?.(results, roundIdx, started);
  }, [results, roundIdx, started, onProgressChange]);

  // Focus input on new active round
  useEffect(() => {
    if (started && !resolvedRound) {
      inputRef.current?.focus();
    }
  }, [started, roundIdx, resolvedRound]);

  // 25-second countdown timer (only runs after Begin is pressed)
  useEffect(() => {
    if (!started || resolvedRound || !prompt) return;

    const startedAt = performance.now();
    lastWholeSecRef.current = pack.roundDurationSec;

    const intervalId = window.setInterval(() => {
      const elapsed = performance.now() - startedAt;
      const remaining = Math.max(0, durationMs - elapsed);
      setTimeLeftMs(remaining);

      const wholeSec = Math.ceil(remaining / 1000);
      if (wholeSec !== lastWholeSecRef.current && wholeSec > 0 && wholeSec <= 5) {
        sonarAudio.playUrgentTick();
      }
      lastWholeSecRef.current = wholeSec;

      if (remaining <= 0) {
        window.clearInterval(intervalId);
        const timeoutResult: RoundResult = {
          promptId: prompt.id,
          promptText: prompt.promptText,
          pillar: prompt.pillar,
          submittedRaw: '',
          matchedEntry: null,
          paperCitations: 0,
          penaltyMeters: 1000,
          tier: 'miss',
          points: 0,
          meters: 0,
          elapsedSec: pack.roundDurationSec,
          fuzzyMatched: false,
        };
        sonarAudio.playTierLock('miss');
        setResolvedRound(timeoutResult);
        setResults((prev) => [...prev, timeoutResult]);
      }
    }, 50);

    return () => window.clearInterval(intervalId);
  }, [started, durationMs, pack.roundDurationSec, prompt, resolvedRound]);

  // Allow Enter key to advance from the reveal screen
  useEffect(() => {
    if (!started || !resolvedRound) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleAdvance();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  function handleBegin() {
    sonarAudio.playDiveStart();
    setStarted(true);
    setTimeLeftMs(durationMs);
    onBegin?.();
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!started || resolvedRound || !prompt) return;

    const trimmed = inputValue.trim();
    if (!trimmed) {
      setInvalidFeedback('Type an answer before locking.');
      setShakeKey((k) => k + 1);
      sonarAudio.playInvalid();
      return;
    }

    const match = matchAnswer(trimmed, prompt.answers);
    if (!match.matched || !match.entry) {
      setInvalidFeedback('Not recognized in this bank — try another concept or spelling.');
      setShakeKey((k) => k + 1);
      sonarAudio.playInvalid();
      return;
    }

    const rarity = evaluateEntryRarity(match.entry);
    const elapsedSec = Number(((durationMs - timeLeftMs) / 1000).toFixed(1));
    const roundOutcome: RoundResult = {
      promptId: prompt.id,
      promptText: prompt.promptText,
      pillar: prompt.pillar,
      submittedRaw: trimmed,
      matchedEntry: match.entry,
      paperCitations: rarity.paperCitations,
      penaltyMeters: rarity.penaltyMeters,
      tier: rarity.tier,
      points: rarity.points,
      meters: rarity.meters,
      elapsedSec,
      fuzzyMatched: match.fuzzy,
    };

    sonarAudio.playTierLock(rarity.tier);
    setInvalidFeedback(null);
    setResolvedRound(roundOutcome);
    setResults((prev) => [...prev, roundOutcome]);
  }

  function handleAdvance() {
    if (!resolvedRound) return;
    if (roundIdx + 1 >= pack.prompts.length) {
      onComplete(results);
      return;
    }
    setRoundIdx((i) => i + 1);
    setResolvedRound(null);
    setInputValue('');
    setInvalidFeedback(null);
    setTimeLeftMs(durationMs);
  }

  const secondsStr = (timeLeftMs / 1000).toFixed(1);
  const timerPct = (timeLeftMs / durationMs) * 100;
  const isUrgent = started && timeLeftMs <= 7000 && !resolvedRound;
  const resolvedMeta = resolvedRound ? TIER_CONFIG[resolvedRound.tier] : null;
  const isFinalRound = roundIdx + 1 >= pack.prompts.length;

  return (
    <main className="dive-layout">
      <div className="dive-column">
        <section className="dive-stage" aria-live="polite">
          <div className="stage-header">
            <div className="stage-round">
              <span className="mono-num">
                Round {roundIdx + 1}/{pack.prompts.length}
              </span>
              {started ? (
                <span className="pillar-badge">{PILLAR_LABELS[prompt.pillar]}</span>
              ) : (
                <span className="pillar-badge">{pack.title}</span>
              )}
              <span className="depth-pill">
                <span className="mono-num">{cumulativeMeters.toLocaleString('en-US')} m</span> ·{' '}
                {stratum.name}
              </span>
            </div>
            <span className={`timer-readout ${isUrgent ? 'is-urgent' : ''}`}>
              {!started
                ? `${pack.roundDurationSec.toFixed(1)}s`
                : resolvedRound
                  ? `${resolvedRound.elapsedSec.toFixed(1)}s`
                  : `${secondsStr}s`}
            </span>
          </div>

          <div className="timer-bar-track" aria-hidden="true">
            <div
              className={`timer-bar-fill ${isUrgent ? 'is-urgent' : ''}`}
              style={{ width: `${!started || resolvedRound ? 100 : timerPct}%` }}
            />
          </div>

          {!started ? (
            <div className="entry-panel">
              <h1 className="prompt-heading">Descend into the Neural Abyss.</h1>
              <p className="entry-lead">
                Seven open-ended DS, AI, and STEM prompts, 25 seconds each. Obvious answers stay
                near the surface—rarer valid concepts plunge one node deeper toward 7,000 meters.
              </p>

              <p className="entry-meta">
                {pack.title} · {pack.subtitle}
                {isDailyToday && msUntilReset !== undefined ? (
                  <>
                    {' · Resets in '}
                    <span className="mono-num">{formatCountdown(msUntilReset)}</span> IST
                  </>
                ) : null}
                {bestMeters !== undefined ? (
                  <>
                    {' · Best: '}
                    <span className="mono-num" style={{ color: 'var(--sonar-cyan)' }}>
                      {bestMeters.toLocaleString('en-US')} m
                    </span>
                  </>
                ) : null}
              </p>

              <div className="entry-actions">
                <button type="button" className="primary-btn" onClick={handleBegin}>
                  Begin
                </button>
                {canReviewCompleted && onReviewCompleted ? (
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={onReviewCompleted}
                  >
                    View The Catch
                  </button>
                ) : null}
              </div>
            </div>
          ) : (
            <>
              <h1 className="prompt-heading">{prompt.promptText}</h1>
              {prompt.boundaryNote ? (
                <p className="prompt-boundary">{prompt.boundaryNote}</p>
              ) : (
                <div style={{ height: 12 }} />
              )}

              {!resolvedRound ? (
                <form className="answer-form" onSubmit={handleSubmit}>
                  <input
                    key={shakeKey}
                    ref={inputRef}
                    type="text"
                    className={`answer-input ${invalidFeedback ? 'is-invalid' : ''}`}
                    value={inputValue}
                    onChange={(e) => {
                      setInputValue(e.target.value);
                      if (invalidFeedback) setInvalidFeedback(null);
                    }}
                    placeholder="Type a concept or acronym..."
                    aria-label="Your answer"
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck={false}
                  />
                  <button type="submit" className="primary-btn">
                    Lock
                  </button>
                </form>
              ) : (
                <div className="reveal-panel">
                  <div className="reveal-top">
                    <p className="reveal-answer">
                      {resolvedRound.matchedEntry
                        ? formatMappedAnswer(resolvedRound.matchedEntry)
                        : 'No Lock'}
                    </p>
                    {resolvedMeta ? (
                      <span className={`tier-badge ${resolvedMeta.badgeClass}`}>
                        {resolvedMeta.label} ·{' '}
                        <span className="mono-num">+{resolvedRound.meters} m</span>
                      </span>
                    ) : null}
                  </div>

                  {resolvedRound.fuzzyMatched && resolvedRound.matchedEntry ? (
                    <p className="reveal-fuzzy">
                      Typo-forgiven match from “{resolvedRound.submittedRaw}”.
                    </p>
                  ) : null}

                  {resolvedRound.matchedEntry ? (
                    <p className="reveal-stats">
                      <span className="mono-num">
                        ~{formatCitationCount(resolvedRound.paperCitations)}
                      </span>{' '}
                      papers cited ·{' '}
                      <span className="mono-num">-{resolvedRound.penaltyMeters} m</span>{' '}
                      citation penalty — {resolvedMeta?.description}
                    </p>
                  ) : (
                    <p className="reveal-stats">
                      {resolvedMeta?.description} Top abyssal pick:{' '}
                      <strong>
                        {(() => {
                          const gem =
                            prompt.answers.find((a) => a.tier === 'krillion') ??
                            prompt.answers[prompt.answers.length - 1];
                          return gem ? formatMappedAnswer(gem) : '';
                        })()}
                      </strong>
                      .
                    </p>
                  )}

                  {resolvedRound.matchedEntry?.fact ? (
                    <p className="reveal-fact">{resolvedRound.matchedEntry.fact}</p>
                  ) : null}

                  <div style={{ marginTop: 16 }}>
                    <button type="button" className="primary-btn" onClick={handleAdvance}>
                      {isFinalRound ? 'View The Catch' : 'Next Prompt'}
                    </button>
                  </div>
                </div>
              )}

              <p className="feedback-line" role="status">
                {invalidFeedback ?? ''}
              </p>

              <div className="stage-footer">
                <div className="round-chips" aria-label="Round scores">
                  {pack.prompts.map((p, idx) => {
                    const done = results[idx];
                    return (
                      <span
                        key={p.id}
                        className={`round-chip ${idx === roundIdx && !resolvedRound ? 'is-current' : ''}`}
                      >
                        {done ? `${done.meters}m` : `R${idx + 1}`}
                      </span>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </section>

        {!started ? children : null}
      </div>
    </main>
  );
}
