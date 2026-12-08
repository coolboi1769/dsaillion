import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import { sonarAudio } from './audio/sonarAudio';
import { AbyssGraphBackdrop } from './components/AbyssGraphBackdrop';
import { CatchBreakdown } from './components/CatchBreakdown';
import { DiveStage } from './components/DiveStage';
import { HomeView } from './components/HomeView';
import { RulesModal, StatsModal } from './components/StatsModal';
import { ALL_PACKS, THEMED_PACKS } from './data/packs';
import { MAX_TOTAL_METERS } from './engine/scoring';
import type { CompletedDiveRecord, PackDefinition, PlayerStats, RoundResult } from './types';
import { getMsUntilNextIstReset, getTodaysDailyPack } from './utils/dailySeed';
import { loadStats, recordCompletedDive, saveStats } from './utils/storage';

type Screen =
  | { kind: 'stage'; pack: PackDefinition; isDailyToday: boolean; autoStart: boolean; runNonce: number }
  | { kind: 'catch'; pack: PackDefinition; results: RoundResult[] };

export function App() {
  const [stats, setStats] = useState<PlayerStats>(() => loadStats());
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [liveResults, setLiveResults] = useState<RoundResult[]>([]);
  const [activeRoundIndex, setActiveRoundIndex] = useState(0);
  const [isDiveActive, setIsDiveActive] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showRules, setShowRules] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const nowDate = new Date(nowMs);
  const { pack: dailyPack, dateKey: dailyDateKey, diveNumber: dailyDiveNumber } =
    getTodaysDailyPack(ALL_PACKS, nowDate);
  const msUntilReset = getMsUntilNextIstReset(nowDate);

  const [screen, setScreen] = useState<Screen>(() => ({
    kind: 'stage',
    pack: dailyPack,
    isDailyToday: true,
    autoStart: false,
    runNonce: 0,
  }));

  // Automatically refresh the idle stage if IST midnight crosses while viewing today's Daily Dive
  useEffect(() => {
    if (
      screen.kind === 'stage' &&
      screen.isDailyToday &&
      !isDiveActive &&
      screen.pack.packId !== dailyPack.packId
    ) {
      setScreen({
        kind: 'stage',
        pack: dailyPack,
        isDailyToday: true,
        autoStart: false,
        runNonce: Date.now(),
      });
    }
  }, [dailyPack, isDiveActive, screen]);

  useEffect(() => {
    sonarAudio.setMuted(stats.muted);
  }, [stats.muted]);

  const handleProgressChange = useCallback(
    (results: RoundResult[], roundIdx: number, started: boolean) => {
      setLiveResults(results);
      setActiveRoundIndex(roundIdx);
      setIsDiveActive(started);
    },
    [],
  );

  function toggleMute() {
    setStats((prev) => {
      const next = { ...prev, muted: !prev.muted };
      saveStats(next);
      return next;
    });
  }

  function selectStagePack(pack: PackDefinition, isDailyToday: boolean, autoStart = false) {
    if (autoStart) sonarAudio.playDiveStart();
    setLiveResults([]);
    setActiveRoundIndex(0);
    setIsDiveActive(autoStart);
    setScreen({
      kind: 'stage',
      pack,
      isDailyToday,
      autoStart,
      runNonce: Date.now(),
    });
  }

  function reviewTodayDaily() {
    if (!stats.todayDaily || stats.todayDaily.packId !== dailyPack.packId) return;
    setScreen({ kind: 'catch', pack: dailyPack, results: stats.todayDaily.results });
  }

  function handleDiveComplete(
    pack: PackDefinition,
    results: RoundResult[],
    isDailyToday: boolean,
  ) {
    const totalMeters = results.reduce((sum, r) => sum + r.meters, 0);
    const totalPoints = results.reduce((sum, r) => sum + r.points, 0);

    const record: CompletedDiveRecord = {
      packId: pack.packId,
      completedAt: new Date().toISOString(),
      totalMeters,
      totalPoints,
      results,
    };

    setStats((prev) =>
      recordCompletedDive(prev, record, isDailyToday ? dailyDateKey : undefined),
    );
    setIsDiveActive(false);
    setScreen({ kind: 'catch', pack, results });
  }

  const liveMeters = liveResults.reduce((s, r) => s + r.meters, 0);
  const backdropResults = screen.kind === 'catch' ? screen.results : liveResults;
  const backdropScreenKind =
    screen.kind === 'catch' ? 'catch' : isDiveActive ? 'dive' : 'home';
  const backdropTotalRounds = screen.pack.prompts.length;

  const depthRatio =
    screen.kind === 'catch'
      ? Math.min(
          1,
          Math.max(
            0.55,
            screen.results.reduce((s, r) => s + r.meters, 0) / MAX_TOTAL_METERS,
          ),
        )
      : isDiveActive
        ? Math.min(
            1,
            (liveMeters / MAX_TOTAL_METERS) * 0.65 +
              (activeRoundIndex / Math.max(1, backdropTotalRounds - 1)) * 0.35,
          )
        : 0;

  return (
    <div
      className="abyss-shell"
      style={{ '--depth-ratio': depthRatio } as CSSProperties}
    >
      <AbyssGraphBackdrop
        results={backdropResults}
        activeRoundIndex={activeRoundIndex}
        screenKind={backdropScreenKind}
        totalRounds={backdropTotalRounds}
      />
      <div className="abyss-container">
        <header className="topbar">
          <button
            type="button"
            className="brand-btn"
            onClick={() => selectStagePack(dailyPack, true, false)}
          >
            <span className="brand-mark" aria-hidden="true" />
            DSAillion
          </button>

          <div className="topbar-actions">
            <button type="button" className="ghost-btn" onClick={toggleMute}>
              {stats.muted ? 'Audio: Off' : 'Audio: On'}
            </button>
            <button type="button" className="ghost-btn" onClick={() => setShowRules(true)}>
              Rules
            </button>
            <button type="button" className="ghost-btn" onClick={() => setShowStats(true)}>
              Stats
            </button>
          </div>
        </header>

        {screen.kind === 'stage' ? (
          <DiveStage
            key={`${screen.pack.packId}-${screen.runNonce}`}
            pack={screen.pack}
            autoStart={screen.autoStart}
            isDailyToday={screen.isDailyToday}
            msUntilReset={msUntilReset}
            bestMeters={
              screen.isDailyToday
                ? stats.todayDaily?.packId === dailyPack.packId
                  ? stats.todayDaily.totalMeters
                  : undefined
                : stats.bestMetersByPack[screen.pack.packId]
            }
            canReviewCompleted={
              screen.isDailyToday && stats.todayDaily?.packId === dailyPack.packId
            }
            onReviewCompleted={reviewTodayDaily}
            onComplete={(results) =>
              handleDiveComplete(screen.pack, results, screen.isDailyToday)
            }
            onProgressChange={handleProgressChange}
          >
            <HomeView
              selectedPackId={screen.pack.packId}
              dailyPack={dailyPack}
              dailyDiveNumber={dailyDiveNumber}
              dailyDateKey={dailyDateKey}
              themedPacks={THEMED_PACKS}
              stats={stats}
              onSelectPack={(pack, isDaily) => selectStagePack(pack, isDaily, false)}
            />
          </DiveStage>
        ) : null}

        {screen.kind === 'catch' ? (
          <CatchBreakdown
            pack={screen.pack}
            results={screen.results}
            onBackHome={() => selectStagePack(dailyPack, true, false)}
            onReplay={() => selectStagePack(screen.pack, false, true)}
          />
        ) : null}
      </div>

      {showStats ? <StatsModal stats={stats} onClose={() => setShowStats(false)} /> : null}
      {showRules ? <RulesModal onClose={() => setShowRules(false)} /> : null}
    </div>
  );
}
export default App;
