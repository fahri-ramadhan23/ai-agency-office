import { DivisionStat, WeeklyPoint } from '../data/officeData';

interface AnalyticsChartsProps {
  weeklyData: WeeklyPoint[];
  divisionStats: DivisionStat[];
}

export function AnalyticsCharts({ weeklyData, divisionStats }: AnalyticsChartsProps) {
  // Weekly line/area chart geometry
  const w = 340;
  const h = 115;
  const pad = { top: 18, right: 16, bottom: 24, left: 28 };
  const innerW = w - pad.left - pad.right;
  const innerH = h - pad.top - pad.bottom;
  const maxWeekly = Math.max(25, ...weeklyData.map((d) => d.value + 4));

  const points = weeklyData.map((d, idx) => {
    const x = pad.left + (idx / Math.max(1, weeklyData.length - 1)) * innerW;
    const y = pad.top + innerH - (d.value / maxWeekly) * innerH;
    return { ...d, x, y };
  });

  const lineD = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaD = `${lineD} L ${points[points.length - 1].x.toFixed(1)} ${(pad.top + innerH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(pad.top + innerH).toFixed(1)} Z`;

  // Division bar chart geometry
  const maxDiv = Math.max(65, ...divisionStats.map((d) => d.count + 8));

  return (
    <div className="charts-stack">
      <div className="chart-card">
        <h4>Tren Output Mingguan</h4>
        <svg className="chart-svg" viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Tren Output Mingguan">
          <defs>
            <linearGradient id="lightAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e3a5f" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#1e3a5f" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {[0, 0.5, 1].map((ratio) => {
            const y = pad.top + innerH * (1 - ratio);
            return (
              <g key={ratio}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={w - pad.right}
                  y2={y}
                  stroke="rgba(15,23,42,0.08)"
                  strokeDasharray="3 3"
                />
                <text x={pad.left - 6} y={y + 3} textAnchor="end" fill="#64748b" fontSize="9">
                  {Math.round(maxWeekly * ratio)}
                </text>
              </g>
            );
          })}
          <path d={areaD} fill="url(#lightAreaGrad)" />
          <path d={lineD} fill="none" stroke="#1e3a5f" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          {points.map((p) => (
            <g key={p.day}>
              <circle cx={p.x} cy={p.y} r="3.5" fill="#ffffff" stroke="#b45309" strokeWidth="2" />
              <text x={p.x} y={p.y - 7} textAnchor="middle" fill="#0f172a" fontSize="9" fontWeight="700">
                {p.value}
              </text>
              <text x={p.x} y={h - 6} textAnchor="middle" fill="#64748b" fontSize="9.5">
                {p.day}
              </text>
            </g>
          ))}
        </svg>
      </div>

      <div className="chart-card">
        <h4>Produktivitas per Divisi</h4>
        <svg className="chart-svg" viewBox="0 0 340 120" role="img" aria-label="Produktivitas per Divisi">
          {divisionStats.map((d, idx) => {
            const y = 10 + idx * 27;
            const barMaxW = 195;
            const barW = Math.max(10, (d.count / maxDiv) * barMaxW);
            return (
              <g key={d.key}>
                <text x="84" y={y + 13} textAnchor="end" fill="#334155" fontSize="10" fontWeight="600">
                  {d.label}
                </text>
                <rect x="92" y={y + 2} width={barMaxW} height="14" rx="5" fill="#e2e8f0" />
                <rect x="92" y={y + 2} width={barW} height="14" rx="5" fill={d.color} />
                <text x={98 + barW} y={y + 13} fill="#0f172a" fontSize="10" fontWeight="700">
                  {d.count}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
