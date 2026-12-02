import { type Store, SCORE_LIMIT } from '../lib/model'
import { moodTone, moodWord } from '../lib/mood'
import { trendSeries } from '../lib/stats'
import { Typed } from './Typed'

const W = 900
const H = 420
const PAD = { l: 96, r: 24, t: 20, b: 44 }
const PLOT_W = W - PAD.l - PAD.r
const PLOT_H = H - PAD.t - PAD.b

const yOf = (s: number): number => PAD.t + ((SCORE_LIMIT - s) / (2 * SCORE_LIMIT)) * PLOT_H
const TICKS = [-20, -15, -10, -5, 0, 5, 10, 15, 20]

const parse = (key: string): Date => {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function TrendView({ store, now }: { store: Store; now: number }): React.JSX.Element {
  const series = trendSeries(store, now)
  const xOf = (i: number): number => PAD.l + (i / (series.length - 1)) * PLOT_W
  const points = series.flatMap((p, i) => (p.score === null ? [] : [{ ...p, score: p.score, i }]))

  // one path segment per run of consecutive recorded days, so missing days leave a gap
  const runs: (typeof points)[] = []
  for (const p of points) {
    const last = runs[runs.length - 1]
    if (last && last[last.length - 1].i === p.i - 1) last.push(p)
    else runs.push([p])
  }

  return (
    <section className="section trend">
      <h2 className="section-title">
        <Typed text="EMOTIONAL STATUS // LAST 14 DAYS" />
      </h2>
      {points.length === 0 ? (
        <p className="empty big">No data yet.</p>
      ) : (
        <svg className="trend-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Emotional status over the last 14 days">
          {TICKS.map((t) => (
            <g key={t}>
              <line className={`trend-grid ${t === 0 ? 'zero' : ''}`} x1={PAD.l} x2={W - PAD.r} y1={yOf(t)} y2={yOf(t)} />
              <text className="trend-ylabel" x={PAD.l - 12} y={yOf(t)} textAnchor="end" dominantBaseline="middle">
                {moodWord(t).toUpperCase()}
              </text>
            </g>
          ))}
          {series.map((p, i) => (
            <text key={p.key} className="trend-xlabel" x={xOf(i)} y={H - PAD.b + 22} textAnchor="middle">
              {parse(p.key).toLocaleDateString([], { month: 'short', day: 'numeric' }).toUpperCase()}
            </text>
          ))}
          {runs.map((run) => (
            <polyline
              key={run[0].key}
              className="trend-line"
              points={run.map((p) => `${xOf(p.i)},${yOf(p.score)}`).join(' ')}
            />
          ))}
          {points.map((p) => (
            <circle key={p.key} className={`trend-dot tone-${moodTone(p.score)}`} cx={xOf(p.i)} cy={yOf(p.score)} r={5}>
              <title>{`${parse(p.key).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })} — ${moodWord(p.score)}`}</title>
            </circle>
          ))}
        </svg>
      )}
    </section>
  )
}
