import { TrendingUp, CheckCircle2, TrendingDown } from 'lucide-react';

// Illustrative collections trend (thousands of USD), Jan–Dec.
const series = [62, 64, 61, 70, 74, 79, 83, 88, 91, 97, 102, 108];
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function chart() {
  const W = 440, H = 150, pad = 6;
  const min = 55, max = 112;
  const x = (i: number) => pad + (i * (W - pad * 2)) / (series.length - 1);
  const y = (v: number) => H - pad - ((v - min) / (max - min)) * (H - pad * 2);
  const pts = series.map((v, i) => [x(i), y(v)] as const);
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const cx = (x0 + x1) / 2;
    d += ` C${cx},${y0} ${cx},${y1} ${x1},${y1}`;
  }
  return { d, area: `${d} L${pts[pts.length - 1][0]},${H} L${pts[0][0]},${H} Z`, end: pts[pts.length - 1], W, H };
}

export default function Dashboard() {
  const c = chart();
  return (
    <div className="dash-wrap">
      <div className="dash" role="img" aria-label="Illustration of a practice revenue dashboard showing collections rising over 12 months">
        <div className="dash-head">
          <div>
            <h4>Revenue overview</h4>
            <span>Practice dashboard · Last 12 months</span>
          </div>
          <span className="live">Live</span>
        </div>
        <div className="dash-kpis">
          <div className="kpi"><small>Collections</small><strong>$1.24M</strong><span className="delta">▲ 28.4%</span></div>
          <div className="kpi"><small>Clean claims</small><strong>98.6%</strong><span className="delta">▲ 6.1 pts</span></div>
          <div className="kpi"><small>Days in A/R</small><strong>21</strong><span className="delta">▼ 19 days</span></div>
        </div>
        <div className="area-chart">
          <svg viewBox={`0 0 ${c.W} ${c.H}`} preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="dashFill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="var(--teal-400)" stopOpacity="0.35" />
                <stop offset="100%" stopColor="var(--teal-400)" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[0.25, 0.5, 0.75].map((g) => <line key={g} x1="0" x2={c.W} y1={c.H * g} y2={c.H * g} stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3 4" />)}
            <path d={c.area} fill="url(#dashFill)" />
            <path d={c.d} fill="none" stroke="var(--teal-500)" strokeWidth="2.5" strokeLinecap="round" className="line-draw" />
            <circle cx={c.end[0]} cy={c.end[1]} r="5" fill="#fff" stroke="var(--teal-500)" strokeWidth="2.5" />
          </svg>
          <div className="chart-labels">{months.filter((_, i) => i % 2 === 0).map((m) => <span key={m}>{m}</span>)}</div>
        </div>
        <div className="claims">
          <div className="claim"><span><b>CLM-20941</b> · BCBS · 99214</span><span className="tag paid">Paid</span></div>
          <div className="claim"><span><b>CLM-20942</b> · Medicare · 93000</span><span className="tag sub">Submitted</span></div>
          <div className="claim"><span><b>CLM-20937</b> · Aetna · 20610</span><span className="tag appeal">Appeal won</span></div>
        </div>
      </div>
      <div className="float-card fc-1">
        <div className="ic"><TrendingUp size={20} /></div>
        <div><small>Recovered this month</small><strong>+$84,320</strong></div>
      </div>
      <div className="float-card fc-2">
        <div className="ic ok"><CheckCircle2 size={20} /></div>
        <div><small>Claim approved</small><strong>$1,240 · Cigna</strong></div>
      </div>
      <div className="float-card fc-3">
        <div className="ic down"><TrendingDown size={20} /></div>
        <div><small>Denial rate</small><strong>4.1%</strong></div>
      </div>
    </div>
  );
}
