import type { HeartRateRecord } from '../types/heartRate';
import styles from './HeartRateChart.module.css';

/** Heart rate zones (BPM) */
const HEART_RATE_ZONES = [
  { min: 0, max: 60, label: 'Rest', color: 'rgba(107, 114, 128, 0.25)' },
  { min: 60, max: 80, label: 'Fat Burn', color: 'rgba(16, 185, 129, 0.2)' },
  { min: 80, max: 100, label: 'Aerobic', color: 'rgba(59, 130, 246, 0.2)' },
  { min: 100, max: 120, label: 'Endurance', color: 'rgba(245, 158, 11, 0.2)' },
  { min: 120, max: 200, label: 'Max', color: 'rgba(239, 68, 68, 0.2)' },
] as const;

const CHART_PADDING = { top: 8, right: 8, bottom: 24, left: 36 };
const MIN_POINTS = 2;

interface HeartRateChartProps {
  entries: HeartRateRecord[];
}

function buildPath(
  points: { x: number; y: number }[],
  width: number,
  height: number,
  yAxisMin: number,
  yAxisMax: number
): string {
  if (points.length < MIN_POINTS) return '';

  const xs = points.map((p) => p.x);
  const xMin = Math.min(...xs);
  const xMax = Math.max(...xs);
  const xRange = xMax - xMin || 1;
  const chartHeight = height - CHART_PADDING.top - CHART_PADDING.bottom;
  const yRange = yAxisMax - yAxisMin || 1;

  const scaleX = (v: number) => CHART_PADDING.left + ((v - xMin) / xRange) * (width - CHART_PADDING.left - CHART_PADDING.right);
  const scaleY = (v: number) =>
    height - CHART_PADDING.bottom - ((v - yAxisMin) / yRange) * chartHeight;

  return points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${scaleX(p.x)} ${scaleY(p.y)}`)
    .join(' ');
}

export function HeartRateChart({ entries }: HeartRateChartProps) {
  if (entries.length < MIN_POINTS) {
    return (
      <div className={styles.card}>
        <h4 className={styles.title}>Heart Rate Zone Chart</h4>
        <div className={styles.empty}>
          <span className={styles.emptyText}>Connect device and collect at least 2 data points to display chart</span>
        </div>
      </div>
    );
  }

  const points = entries.map((e) => ({ x: e.timestamp, y: e.hr }));
  const hrs = points.map((p) => p.y);
  const stats = {
    max: Math.max(...hrs),
    min: Math.min(...hrs),
    avg: Math.round(hrs.reduce((a, b) => a + b, 0) / hrs.length),
  };
  const hrMin = Math.max(0, Math.min(...hrs) - 10);
  const hrMax = Math.min(200, Math.max(...hrs) + 10);
  const yAxisMin = Math.floor(hrMin / 10) * 10;
  const yAxisMax = Math.ceil(hrMax / 10) * 10;

  const width = 688;
  const height = 220;

  const chartHeight = height - CHART_PADDING.top - CHART_PADDING.bottom;
  const scaleY = (hr: number) =>
    height - CHART_PADDING.bottom - ((hr - yAxisMin) / (yAxisMax - yAxisMin)) * chartHeight;

  const zoneBands = HEART_RATE_ZONES.filter((z) => z.max > yAxisMin && z.min < yAxisMax).map((zone) => {
    const top = Math.max(zone.min, yAxisMin);
    const bottom = Math.min(zone.max, yAxisMax);
    const y1 = scaleY(top);
    const y2 = scaleY(bottom);
    return {
      ...zone,
      y: Math.min(y1, y2),
      h: Math.abs(y2 - y1),
    };
  });

  const pathD = buildPath(points, width, height, yAxisMin, yAxisMax);

  const yTicks = [yAxisMin, Math.round((yAxisMin + yAxisMax) / 2), yAxisMax].filter((v, i, a) => a.indexOf(v) === i);

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <h4 className={styles.title}>Heart Rate Zone Chart</h4>
        <div className={styles.stats}>
          <span className={styles.statItem}><span className={styles.statLabel}>MAX</span> {stats.max}</span>
          <span className={styles.statItem}><span className={styles.statLabel}>MIN</span> {stats.min}</span>
          <span className={styles.statItem}><span className={styles.statLabel}>AVG</span> {stats.avg}</span>
        </div>
      </div>
      <div className={styles.legend}>
        {HEART_RATE_ZONES.map((z) => (
          <span key={z.label} className={styles.legendItem}>
            <span className={styles.legendDot} style={{ backgroundColor: z.color }} />
            {z.label}
          </span>
        ))}
      </div>
      <div className={styles.chartWrapper}>
        <svg
          className={styles.chart}
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="xMidYMid meet"
          aria-label="Heart rate over time chart"
        >
          {/* Zone bands */}
          <g>
            {zoneBands.map((z) => (
              <rect
                key={z.label}
                x={CHART_PADDING.left}
                y={z.y}
                width={width - CHART_PADDING.left - CHART_PADDING.right}
                height={z.h}
                fill={z.color}
                rx={0}
              />
            ))}
          </g>
          {/* Y-axis ticks */}
          <g className={styles.axis}>
            {yTicks.map((tick) => {
              const y = height - CHART_PADDING.bottom - ((tick - yAxisMin) / (yAxisMax - yAxisMin)) * (height - CHART_PADDING.top - CHART_PADDING.bottom);
              return (
                <g key={tick}>
                  <line
                    x1={CHART_PADDING.left}
                    y1={y}
                    x2={width - CHART_PADDING.right}
                    y2={y}
                    stroke="var(--border)"
                    strokeDasharray="4 4"
                    strokeWidth={0.5}
                  />
                  <text x={CHART_PADDING.left - 8} y={y + 4} textAnchor="end" className={styles.tickLabel}>
                    {tick}
                  </text>
                </g>
              );
            })}
          </g>
          {/* Heart rate line */}
          {pathD && (
            <path
              d={pathD}
              fill="none"
              stroke="var(--accent)"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </svg>
      </div>
      <div className={styles.axisLabel}>Time →</div>
    </div>
  );
}
