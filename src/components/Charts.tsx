import React, { useState } from 'react';

export interface BarDatum {
  label: string;
  primary: number;
  secondary?: number;
}

interface BarChartProps {
  data: BarDatum[];
  primaryLabel?: string;
  secondaryLabel?: string;
  primaryColor?: string;
  secondaryColor?: string;
  height?: number;
  unit?: string;
}

export const InteractiveBarChart: React.FC<BarChartProps> = ({
  data,
  primaryLabel = 'HD',
  secondaryLabel = 'PD',
  primaryColor = '#3b82f6',
  secondaryColor = '#a855f7',
  height = 155,
  unit = '',
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const maxVal = Math.max(
    1,
    ...data.map((d) => d.primary + (d.secondary ?? 0))
  );

  return (
    <div className="w-full">
      <div className="flex items-center justify-end gap-4 mb-3 text-xs text-slate-500">
        <span className="flex items-center gap-1.5">
          <span
            className="w-2.5 h-2.5 rounded-xs inline-block"
            style={{ backgroundColor: primaryColor }}
          />
          {primaryLabel}
        </span>
        {data.some((d) => d.secondary !== undefined) && (
          <span className="flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-xs inline-block"
              style={{ backgroundColor: secondaryColor }}
            />
            {secondaryLabel}
          </span>
        )}
      </div>

      <div
        className="relative flex items-end justify-between gap-2 pt-4 pb-6 px-2 border-b border-slate-100"
        style={{ height }}
      >
        {/* Horizontal guide lines */}
        {[0.25, 0.5, 0.75, 1].map((frac) => (
          <div
            key={frac}
            className="absolute left-0 right-0 border-t border-dashed border-slate-100 pointer-events-none"
            style={{ bottom: `${24 + frac * (height - 44)}px` }}
          />
        ))}

        {data.map((d, idx) => {
          const total = d.primary + (d.secondary ?? 0);
          const barHeight = Math.max(4, (total / maxVal) * (height - 52));
          const primaryH = total > 0 ? (d.primary / total) * barHeight : 0;
          const secondaryH = total > 0 ? ((d.secondary ?? 0) / total) * barHeight : 0;
          const isHovered = hoveredIdx === idx;

          return (
            <div
              key={d.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="relative flex-1 flex flex-col items-center justify-end h-full group cursor-pointer"
            >
              {/* Tooltip */}
              {isHovered && (
                <div className="absolute -top-2 z-20 bg-slate-900 text-white text-[11px] px-2.5 py-1.5 rounded-lg shadow-lg whitespace-nowrap pointer-events-none">
                  <div className="font-semibold">{d.label}</div>
                  <div>
                    {primaryLabel}: {d.primary}
                    {unit}
                    {d.secondary !== undefined && ` · ${secondaryLabel}: ${d.secondary}${unit}`}
                  </div>
                </div>
              )}

              <div
                className={`w-full max-w-[34px] rounded-t-lg overflow-hidden flex flex-col-reverse transition-all duration-200 ${
                  isHovered ? 'opacity-95 scale-x-105' : 'opacity-90'
                }`}
                style={{ height: `${barHeight}px` }}
              >
                <div
                  style={{
                    height: `${primaryH}px`,
                    backgroundColor: primaryColor,
                  }}
                  className="w-full transition-all duration-300"
                />
                {secondaryH > 0 && (
                  <div
                    style={{
                      height: `${secondaryH}px`,
                      backgroundColor: secondaryColor,
                    }}
                    className="w-full transition-all duration-300"
                  />
                )}
              </div>

              <span className="absolute -bottom-5 text-[11px] font-medium text-slate-500 whitespace-nowrap">
                {d.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export interface LinePoint {
  label: string;
  v1: number;
  v2?: number;
}

interface DualLineChartProps {
  data: LinePoint[];
  label1: string;
  label2?: string;
  color1?: string;
  color2?: string;
  unit?: string;
  height?: number;
}

export const InteractiveLineChart: React.FC<DualLineChartProps> = ({
  data,
  label1,
  label2,
  color1 = '#2563eb',
  color2 = '#10b981',
  unit = '',
  height = 155,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div className="h-40 flex items-center justify-center text-sm text-slate-400">
        No trend data available
      </div>
    );
  }

  const width = 880;
  const padL = 42;
  const padR = 22;
  const padT = 16;
  const padB = 26;
  const chartW = width - padL - padR;
  const chartH = height - padT - padB;

  const allVals = data.flatMap((d) => (d.v2 !== undefined ? [d.v1, d.v2] : [d.v1]));
  const minVal = Math.floor(Math.min(...allVals) * 0.9);
  const maxVal = Math.ceil(Math.max(...allVals) * 1.08) || 10;
  const range = Math.max(1, maxVal - minVal);

  const getX = (i: number) =>
    data.length === 1 ? padL + chartW / 2 : padL + (i / (data.length - 1)) * chartW;
  const getY = (val: number) => padT + chartH - ((val - minVal) / range) * chartH;

  const path1 = data
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(d.v1).toFixed(1)}`)
    .join(' ');

  const hasV2 = data.some((d) => d.v2 !== undefined);
  const path2 = hasV2
    ? data
        .map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(d.v2 ?? d.v1).toFixed(1)}`)
        .join(' ')
    : '';

  return (
    <div className="w-full">
      <div className="flex items-center justify-end gap-4 mb-2 text-xs text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: color1 }} />
          {label1}
        </span>
        {hasV2 && label2 && (
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: color2 }} />
            {label2}
          </span>
        )}
      </div>

      <div className="relative w-full">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto max-h-[190px] overflow-visible"
        >
          {/* Y-axis grid */}
          {[0, 0.5, 1].map((t) => {
            const y = padT + t * chartH;
            const val = (maxVal - t * range).toFixed(unit === 'L' || unit === '' ? 1 : 0);
            return (
              <g key={t}>
                <line
                  x1={padL}
                  y1={y}
                  x2={width - padR}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeDasharray="3 3"
                />
                <text x={padL - 6} y={y + 4} textAnchor="end" fontSize="10" fill="#94a3b8">
                  {val}
                </text>
              </g>
            );
          })}

          {/* Lines */}
          <path d={path1} fill="none" stroke={color1} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          {hasV2 && (
            <path d={path2} fill="none" stroke={color2} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          )}

          {/* Points & X Labels */}
          {data.map((d, i) => {
            const x = getX(i);
            const y1 = getY(d.v1);
            const y2 = d.v2 !== undefined ? getY(d.v2) : null;
            const active = hoveredIdx === i;

            return (
              <g
                key={d.label + i}
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer"
              >
                <rect
                  x={x - 18}
                  y={padT}
                  width={36}
                  height={chartH + 10}
                  fill="transparent"
                />
                {active && (
                  <line
                    x1={x}
                    y1={padT}
                    x2={x}
                    y2={padT + chartH}
                    stroke="#cbd5e1"
                    strokeDasharray="2 2"
                  />
                )}
                <circle
                  cx={x}
                  cy={y1}
                  r={active ? 5.5 : 4}
                  fill="#ffffff"
                  stroke={color1}
                  strokeWidth="2.5"
                />
                {y2 !== null && (
                  <circle
                    cx={x}
                    cy={y2}
                    r={active ? 5.5 : 4}
                    fill="#ffffff"
                    stroke={color2}
                    strokeWidth="2.5"
                  />
                )}
                <text
                  x={x}
                  y={height - 6}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#64748b"
                >
                  {d.label}
                </text>
              </g>
            );
          })}
        </svg>

        {hoveredIdx !== null && data[hoveredIdx] && (
          <div className="mt-1 text-xs bg-slate-900 text-white rounded-lg px-3 py-1.5 inline-flex items-center gap-3 shadow-md">
            <span className="font-semibold">{data[hoveredIdx].label}:</span>
            <span>
              {label1}: <strong>{data[hoveredIdx].v1}{unit}</strong>
            </span>
            {data[hoveredIdx].v2 !== undefined && label2 && (
              <span>
                {label2}: <strong>{data[hoveredIdx].v2}{unit}</strong>
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export interface DonutSegment {
  label: string;
  value: number;
  color: string;
}

export const InteractiveDonutChart: React.FC<{
  segments: DonutSegment[];
  centerLabel: string;
  centerValue: string | number;
}> = ({ segments, centerLabel, centerValue }) => {
  const [hovered, setHovered] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);
  const total = Math.max(1, segments.reduce((acc, s) => acc + s.value, 0));
  const radius = 52;
  const circumference = 2 * Math.PI * radius;

  const activeLabel = hovered ?? pinned;
  const activeSegment = activeLabel ? segments.find((s) => s.label === activeLabel) : undefined;
  const activePct = activeSegment ? Math.round((activeSegment.value / total) * 100) : null;

  let cumulative = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-5 w-full">
      <div className="relative w-32 h-32 shrink-0">
        <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
          {segments.map((seg) => {
            const pct = seg.value / total;
            const dash = pct * circumference;
            const offset = -cumulative * circumference;
            cumulative += pct;
            const isActive = activeLabel === seg.label;
            return (
              <circle
                key={seg.label}
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={isActive ? 20 : 16}
                strokeDasharray={`${dash} ${circumference}`}
                strokeDashoffset={offset}
                onMouseEnter={() => setHovered(seg.label)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => setPinned((prev) => (prev === seg.label ? null : seg.label))}
                className="transition-all duration-200 cursor-pointer"
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none px-2 text-center">
          <span
            className="text-xl font-bold leading-none"
            style={{ color: activeSegment ? activeSegment.color : '#0f172a' }}
          >
            {activeSegment ? `${activePct}%` : centerValue}
          </span>
          <span className="text-[10px] text-slate-500 font-medium mt-1 leading-tight truncate max-w-[82px]">
            {activeSegment ? `${activeSegment.value} ${activeSegment.label.split(' ')[0]}` : centerLabel}
          </span>
        </div>
      </div>

      <div className="flex-1 space-y-2 w-full min-w-0">
        {segments.map((seg) => {
          const pct = Math.round((seg.value / total) * 100);
          const isActive = activeLabel === seg.label;
          return (
            <div
              key={seg.label}
              onMouseEnter={() => setHovered(seg.label)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => setPinned((prev) => (prev === seg.label ? null : seg.label))}
              className={`flex items-center justify-between gap-3 text-xs px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                isActive ? 'bg-slate-100 ring-1 ring-slate-200' : 'hover:bg-slate-50'
              }`}
            >
              <span className="flex items-center gap-2 font-medium text-slate-700 truncate">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: seg.color }}
                />
                {seg.label}
              </span>
              <span className="font-semibold text-slate-900 whitespace-nowrap shrink-0">
                {seg.value} <span className="text-slate-400 font-normal">({pct}%)</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
