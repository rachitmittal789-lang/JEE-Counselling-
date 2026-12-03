import React from 'react';

interface PwLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
}

export const PwLogo: React.FC<PwLogoProps> = ({
  variant = 'dark',
  size = 'md',
}) => {
  const dimension = size === 'lg' ? 44 : size === 'sm' ? 30 : 36;
  const circleFill = variant === 'light' ? '#FFFFFF' : '#0F172A';
  const textFill = variant === 'light' ? '#0B245B' : '#FFFFFF';
  const accentFill = '#E11D48';

  return (
    <svg
      width={dimension}
      height={dimension}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Physics Wallah Logo"
      className="shrink-0"
    >
      <circle cx="24" cy="24" r="22" fill={circleFill} />
      <circle
        cx="24"
        cy="24"
        r="20.5"
        stroke={variant === 'light' ? 'rgba(11,36,91,0.12)' : 'rgba(255,255,255,0.18)'}
        strokeWidth="1.5"
      />
      <text
        x="24"
        y="29.5"
        textAnchor="middle"
        fill={textFill}
        fontFamily="Plus Jakarta Sans, sans-serif"
        fontWeight="800"
        fontSize="16"
        letterSpacing="-0.8"
      >
        PW
      </text>
      <circle cx="37.5" cy="11.5" r="3.5" fill={accentFill} />
    </svg>
  );
};
