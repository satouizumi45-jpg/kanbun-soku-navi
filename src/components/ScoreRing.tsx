import React from 'react';

interface ScoreRingProps {
  score: number;
  maxScore?: number;
  targetScore?: number;
}

export const ScoreRing: React.FC<ScoreRingProps> = ({
  score,
  maxScore = 45,
  targetScore = 41,
}) => {
  const size = 156;
  const strokeWidth = 11;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = Math.min(1, Math.max(0, score / maxScore));
  const offset = circumference * (1 - ratio);
  const reachedTarget = score >= targetScore;

  // Target marker angle on circle (91.1% = 41/45)
  const targetRatio = targetScore / maxScore;
  const targetAngleRad = targetRatio * 2 * Math.PI - Math.PI / 2;
  const targetX = size / 2 + radius * Math.cos(targetAngleRad);
  const targetY = size / 2 + radius * Math.sin(targetAngleRad);

  const strokeColor = reachedTarget
    ? '#2E7D5B'
    : score >= 32
      ? '#C53D2F'
      : '#1C2536';

  return (
    <div className="relative inline-flex items-center justify-center shrink-0">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="overflow-visible"
        aria-label={`推定スコア ${score}点 / ${maxScore}点`}
      >
        {/* Background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#EDE7DB"
          strokeWidth={strokeWidth}
        />
        {/* Active progress arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          className="transition-all duration-700 ease-out"
        />
        {/* 41-point target dot */}
        <circle
          cx={targetX}
          cy={targetY}
          r={4.5}
          fill="#FAF8F4"
          stroke="#C53D2F"
          strokeWidth={2.5}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-[11px] font-semibold tracking-wider text-[#526075]">
          推定スコア
        </span>
        <div className="flex items-baseline gap-0.5 leading-none mt-0.5">
          <span
            className="text-4xl font-extrabold tracking-tight"
            style={{ color: strokeColor }}
          >
            {score}
          </span>
          <span className="text-sm font-semibold text-[#526075]">/{maxScore}</span>
        </div>
        <span
          className={`mt-1.5 inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-bold ${
            reachedTarget
              ? 'bg-[#2E7D5B]/12 text-[#2E7D5B]'
              : 'bg-[#C53D2F]/10 text-[#C53D2F]'
          }`}
        >
          {reachedTarget ? '9割圏内！' : `目標まであと${targetScore - score}点`}
        </span>
      </div>
    </div>
  );
};
