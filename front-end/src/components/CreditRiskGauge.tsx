import React from 'react';
import { CreditRiskEvaluation } from '../types';

interface CreditRiskGaugeProps {
  evaluation: CreditRiskEvaluation;
  size?: number;
}

const CreditRiskGauge: React.FC<CreditRiskGaugeProps> = ({ evaluation, size = 400 }) => {
  const radius = size * 0.35;
  const centerX = size * 0.5;
  const centerY = size * 0.6;

  // Define arc boundaries (degrees on a 180–360 semicircle)
  const low = { start: 180, end: 240 };
  const med = { start: 240, end: 300 };
  const high = { start: 300, end: 360 };

  // Midpoint helper
  const mid = (a: number, b: number) => a + (b - a) / 2;

  // Map riskLevel to the midpoint of each arc
  const pointerAngle =
    evaluation.riskLevel === 'Low'
      ? mid(low.start, low.end)      // 210
      : evaluation.riskLevel === 'Medium'
      ? mid(med.start, med.end)      // 270
      : mid(high.start, high.end);   // 330

  const toXY = (angle: number) => ({
    x: centerX + radius * Math.cos((angle * Math.PI) / 180),
    y: centerY + radius * Math.sin((angle * Math.PI) / 180),
  });

  const drawArc = (startAngle: number, endAngle: number, color: string) => {
    const s = toXY(startAngle);
    const e = toXY(endAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? 0 : 1;
    return (
      <path
        d={`M ${s.x} ${s.y} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${e.x} ${e.y}`}
        fill="none"
        stroke={color}
        strokeWidth="24"
        strokeLinecap="round"
      />
    );
  };

  // Needle length slightly shorter than arc radius for aesthetics
  const needleLen = radius * 0.95;
  const needleTip = {
    x: centerX + needleLen * Math.cos((pointerAngle * Math.PI) / 180),
    y: centerY + needleLen * Math.sin((pointerAngle * Math.PI) / 180),
  };

  return (
    <div className="flex flex-col items-center space-y-6 bg-white">
      <div className="relative" style={{ width: size, height: size * 0.6 }}>
        <svg width={size} height={size * 0.6} viewBox={`0 0 ${size} ${size * 0.6}`}>
          {/* Color arcs */}
          {drawArc(low.start, low.end, '#22c55e')}
          {drawArc(med.start, med.end, '#facc15')}
          {drawArc(high.start, high.end, '#ef4444')}

          {/* Labels aligned to segment midpoints */}
          <text x={toXY(mid(low.start, low.end)).x} y={toXY(mid(low.start, low.end)).y - 10} textAnchor="middle" fontSize="14" fontWeight="bold" fill="#000">LOW</text>
          <text x={centerX} y={centerY - radius - 20} textAnchor="middle" fontSize="14" fontWeight="bold" fill="#000">MEDIUM</text>
          <text x={toXY(mid(high.start, high.end)).x} y={toXY(mid(high.start, high.end)).y - 10} textAnchor="middle" fontSize="14" fontWeight="bold" fill="#000">HIGH</text>

          {/* Needle drawn directly to the computed tip (no transform drift) */}
          <line x1={centerX} y1={centerY} x2={needleTip.x} y2={needleTip.y} stroke="#111827" strokeWidth="3" strokeLinecap="round" />
          <circle cx={centerX} cy={centerY} r="6" fill="#111827" />
        </svg>
      </div>

      <div className="text-center">
        <div className="text-xl font-semibold text-black">Credit Risk: {evaluation.riskLevel}</div>
      </div>
    </div>
  );
};

export default CreditRiskGauge;
