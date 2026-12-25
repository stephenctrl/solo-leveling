import type { PlayerStats } from '../types/game';

interface StatRadarChartProps {
  stats: PlayerStats;
  theme: 'dark' | 'light';
}

const RADAR_AXES: {
  key: keyof PlayerStats;
  label: string;
  angle: number;
  labelOffsetX: number;
  labelOffsetY: number;
  anchor: 'middle' | 'start' | 'end';
}[] = [
  { key: 'str', label: 'STR', angle: -Math.PI / 2, labelOffsetX: 0, labelOffsetY: -14, anchor: 'middle' },
  { key: 'int', label: 'INT', angle: -Math.PI / 2 + (2 * Math.PI) / 5, labelOffsetX: 10, labelOffsetY: -2, anchor: 'start' },
  { key: 'vit', label: 'VIT', angle: -Math.PI / 2 + (4 * Math.PI) / 5, labelOffsetX: 8, labelOffsetY: 18, anchor: 'middle' },
  { key: 'agi', label: 'AGI', angle: -Math.PI / 2 + (6 * Math.PI) / 5, labelOffsetX: -8, labelOffsetY: 18, anchor: 'middle' },
  { key: 'spd', label: 'SPD', angle: -Math.PI / 2 + (8 * Math.PI) / 5, labelOffsetX: -10, labelOffsetY: -2, anchor: 'end' },
];

export function StatRadarChart({ stats, theme }: StatRadarChartProps) {
  const cx = 140;
  const cy = 125;
  const maxR = 82;
  const peak = Math.max(stats.str, stats.int, stats.vit, stats.agi, stats.spd);
  const maxVal = Math.max(20, Math.ceil(peak / 10) * 10 + 10);

  const ringPoints = (scale: number) =>
    RADAR_AXES.map((axis) => {
      const r = maxR * scale;
      return `${(cx + r * Math.cos(axis.angle)).toFixed(1)},${(cy + r * Math.sin(axis.angle)).toFixed(1)}`;
    }).join(' ');

  const activeCoords = RADAR_AXES.map((axis) => {
    const val = Math.min(maxVal, stats[axis.key]);
    const r = (val / maxVal) * maxR;
    return {
      ...axis,
      value: stats[axis.key],
      x: +(cx + r * Math.cos(axis.angle)).toFixed(1),
      y: +(cy + r * Math.sin(axis.angle)).toFixed(1),
      outerX: +(cx + maxR * Math.cos(axis.angle)).toFixed(1),
      outerY: +(cy + maxR * Math.sin(axis.angle)).toFixed(1),
    };
  });

  const gridStroke = theme === 'dark' ? '#3E4850' : '#BEC8D2';
  const nodeFill = theme === 'dark' ? '#89CEFF' : '#006591';
  const primaryText = theme === 'dark' ? '#89CEFF' : '#006591';
  const mutedText = theme === 'dark' ? '#BEC8D2' : '#3E4850';

  return (
    <div className="p-4 rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs text-light-primary dark:text-dark-primary uppercase">
          Stat Range Radar
        </span>
        <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
          Scale 0–{maxVal}
        </span>
      </div>
      <svg
        viewBox="0 0 280 245"
        className="w-full h-auto max-w-[300px] mx-auto"
        role="img"
        aria-label="Pentagon stat range diagram for STR, INT, VIT, AGI, and SPD"
      >
        <polygon points={ringPoints(1)} fill="none" stroke={gridStroke} strokeWidth="1" />
        <polygon
          points={ringPoints(0.67)}
          fill="none"
          stroke={gridStroke}
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        <polygon
          points={ringPoints(0.33)}
          fill="none"
          stroke={gridStroke}
          strokeWidth="1"
          strokeDasharray="2 3"
        />
        {activeCoords.map((pt) => (
          <line
            key={`axis-${pt.key}`}
            x1={cx}
            y1={cy}
            x2={pt.outerX}
            y2={pt.outerY}
            stroke={gridStroke}
            strokeWidth="1"
          />
        ))}
        <polygon
          points={activeCoords.map((pt) => `${pt.x},${pt.y}`).join(' ')}
          fill="rgba(14, 165, 233, 0.22)"
          stroke="#0EA5E9"
          strokeWidth="2"
        />
        {activeCoords.map((pt) => (
          <circle
            key={`dot-${pt.key}`}
            cx={pt.x}
            cy={pt.y}
            r="3.5"
            fill={nodeFill}
          />
        ))}
        {activeCoords.map((pt) => {
          const isHighlight = pt.key === 'str' || pt.key === 'int';
          return (
            <text
              key={`lbl-${pt.key}`}
              x={pt.outerX + pt.labelOffsetX}
              y={pt.outerY + pt.labelOffsetY}
              textAnchor={pt.anchor}
              fill={isHighlight ? primaryText : mutedText}
              fontFamily="Source Code Pro, monospace"
              fontSize="11"
              fontWeight="600"
            >
              {pt.label} {pt.value}
            </text>
          );
        })}
      </svg>
    </div>
  );
}
