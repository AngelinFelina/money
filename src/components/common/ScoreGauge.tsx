import React from 'react';
import { MLEngine } from '../../services/mlEngine';

interface ScoreGaugeProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

export const ScoreGauge: React.FC<ScoreGaugeProps> = ({ score, size = 'md', showLabel = true }) => {
  const { label, color } = MLEngine.getScoreBand(score);

  // Dimensions per size
  const cfg = {
    sm: { svgSize: 120, r: 46, sw: 8,  fontSize: '1.4rem', subSize: '9px'  },
    md: { svgSize: 180, r: 70, sw: 12, fontSize: '2.4rem', subSize: '10px' },
    lg: { svgSize: 240, r: 94, sw: 16, fontSize: '3rem',   subSize: '11px' },
  }[size];

  const { svgSize, r, sw, fontSize, subSize } = cfg;
  const cx = svgSize / 2;
  const cy = svgSize / 2;

  // We draw a semicircle: starts at left (180°) ends at right (0°)
  // circumference of a full circle
  const fullCirc = 2 * Math.PI * r;
  // We only show the top half = half the circumference
  const halfCirc = fullCirc / 2;

  // How much of the arc to fill (0–100 mapped to 0–halfCirc)
  const clampedScore = Math.max(0, Math.min(100, score));
  const fillLength = (clampedScore / 100) * halfCirc;

  // dasharray: the filled portion + gap to complete the full circle
  // We rotate so the semicircle sits at the top (starts at 180deg)
  const trackDash   = `${halfCirc} ${fullCirc - halfCirc}`;
  const fillDash    = `${fillLength} ${fullCirc - fillLength}`;

  // Rotation: circle starts at 3 o'clock (0°). We need it to start at 9 o'clock (180°).
  const rotation = -180;

  // SVG height: we only show the top half + a little padding
  const svgHeight = cy + sw + 4;

  return (
    <div className="flex flex-col items-center justify-center select-none">
      {/* SVG gauge */}
      <div className="relative" style={{ width: svgSize, height: svgHeight }}>
        <svg
          width={svgSize}
          height={svgHeight}
          viewBox={`0 0 ${svgSize} ${svgHeight}`}
          overflow="visible"
        >
          {/* Background track — top semicircle */}
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="#2E3654"
            strokeWidth={sw}
            strokeLinecap="round"
            strokeDasharray={trackDash}
            strokeDashoffset={0}
            transform={`rotate(${rotation} ${cx} ${cy})`}
          />

          {/* Coloured progress arc */}
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeDasharray={fillDash}
            strokeDashoffset={0}
            transform={`rotate(${rotation} ${cx} ${cy})`}
            className="transition-all duration-1000 ease-out"
          />
        </svg>

        {/* Score text centred inside the arc */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-end pb-2"
          style={{ top: 0 }}
        >
          <span
            className="font-mono-data font-bold tracking-tight text-[#EDEAE0]"
            style={{ fontSize, lineHeight: 1 }}
          >
            {score}
          </span>
          <span
            className="font-mono-data uppercase tracking-widest text-[#9EA3C4]"
            style={{ fontSize: subSize, marginTop: 2 }}
          >
            OUT OF 100
          </span>
        </div>
      </div>

      {/* Score band label */}
      {showLabel && (
        <div
          className="mt-3 inline-flex items-center px-3 py-1 rounded text-xs font-mono-data font-semibold uppercase tracking-wider"
          style={{
            backgroundColor: `${color}1A`,
            color,
            border: `1px solid ${color}40`,
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full mr-2" style={{ backgroundColor: color }} />
          {label}
        </div>
      )}
    </div>
  );
};
