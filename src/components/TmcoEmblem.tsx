import React from 'react';

interface TmcoEmblemProps {
  size?: number;
  className?: string;
}

export const TmcoEmblem: React.FC<TmcoEmblemProps> = ({ size = 36, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="44"
        height="44"
        rx="10"
        className="fill-slate-900 dark:fill-[#0F172A] stroke-amber-500/70"
        strokeWidth="1.5"
      />
      {/* Fakher Holding precision chevron */}
      <path
        d="M12 31L24 14L36 31"
        stroke="#F59E0B"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Corridor telemetry lane */}
      <path
        d="M17 31L24 21L31 31"
        stroke="#22D3EE"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Logistics Hub Base Bar */}
      <line
        x1="14"
        y1="35.5"
        x2="34"
        y2="35.5"
        stroke="#10B981"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
};
