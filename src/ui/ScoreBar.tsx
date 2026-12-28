import { SIGNALS, type Parts, type Weights } from "../core/engine";
import { SIGNAL_COLOR, signalName } from "../names";
/** The score as one bar: each signal takes the room it earned. */
export function ScoreBar({ x, w, score, list }: { x: Parts; w: Weights; score: number; list?: boolean }) {
  const all = SIGNALS.reduce((n, k) => n + w[k], 0) || 1, used = SIGNALS.filter((k) => w[k] > 0);
  return <div className="score"><div className="bar" aria-hidden="true">{used.map((k) => <i key={k} style={{ width: `${(x[k] * w[k] * 100) / all}%`, background: SIGNAL_COLOR[k] }} />)}</div><b>{Math.round(score)}</b>
    {list && <dl>{used.map((k) => <div key={k}><dt><i style={{ background: SIGNAL_COLOR[k] }} />{signalName(k)}</dt><dd>{Math.round((x[k] * w[k] * 100) / all)}</dd></div>)}</dl>}</div>;
}
