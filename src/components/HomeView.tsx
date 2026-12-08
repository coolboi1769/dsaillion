import type { PackDefinition, PlayerStats } from '../types';

interface PackShelfProps {
  selectedPackId: string;
  dailyPack: PackDefinition;
  dailyDiveNumber: number;
  dailyDateKey: string;
  themedPacks: PackDefinition[];
  stats: PlayerStats;
  onSelectPack: (pack: PackDefinition, isDailyToday: boolean) => void;
}

export function HomeView({
  selectedPackId,
  dailyPack,
  dailyDiveNumber,
  dailyDateKey,
  themedPacks,
  stats,
  onSelectPack,
}: PackShelfProps) {
  const dailyDone =
    stats.todayDaily && stats.todayDaily.packId === dailyPack.packId
      ? stats.todayDaily
      : undefined;
  const playedToday = stats.lastDailyDate === dailyDateKey && Boolean(dailyDone);

  return (
    <section className="pack-shelf" aria-label="Switch dive mode">
      <div className="shelf-group">
        <h2 className="section-heading">Daily & Themed Packs</h2>
        <div className="pack-pills">
          <button
            type="button"
            className={`pack-pill ${selectedPackId === dailyPack.packId ? 'is-selected' : ''}`}
            onClick={() => onSelectPack(dailyPack, true)}
          >
            <span className="pack-pill-title">
              Daily #{String(dailyDiveNumber).padStart(3, '0')}
            </span>
            <span className="pack-pill-sub">Cross-STEM · Today</span>
            {playedToday && dailyDone ? (
              <span className="pack-pill-score">
                {dailyDone.totalMeters.toLocaleString('en-US')} m
              </span>
            ) : null}
          </button>

          {themedPacks.map((pack) => {
            const bestMeters = stats.bestMetersByPack[pack.packId];
            return (
              <button
                key={pack.packId}
                type="button"
                className={`pack-pill ${selectedPackId === pack.packId ? 'is-selected' : ''}`}
                onClick={() => onSelectPack(pack, false)}
              >
                <span className="pack-pill-title">{pack.title}</span>
                <span className="pack-pill-sub">{pack.subtitle}</span>
                {bestMeters !== undefined ? (
                  <span className="pack-pill-score">
                    Best: {bestMeters.toLocaleString('en-US')} m
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
