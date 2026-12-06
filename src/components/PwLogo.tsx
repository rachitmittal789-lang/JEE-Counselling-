import React, { useState } from 'react';

interface PwLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  dazzling?: boolean;
}

const PW_LOGO_PATH = '/assets/aistudio/image_4191df5d.png';

export const PwLogo: React.FC<PwLogoProps> = ({
  variant = 'dark',
  size = 'md',
  dazzling = false,
}) => {
  const [imgError, setImgError] = useState(false);

  const sizeClass =
    size === 'xl'
      ? 'w-16 h-16 sm:w-[68px] sm:h-[68px] rounded-2xl'
      : size === 'lg'
      ? 'w-12 h-12 rounded-xl'
      : size === 'sm'
      ? 'w-9 h-9 rounded-lg'
      : 'w-10 h-10 rounded-xl';

  const containerStyle =
    variant === 'light'
      ? 'bg-white shadow-sm ring-1 ring-white/25'
      : 'bg-white ring-1 ring-slate-200/80';

  const logoContent = !imgError ? (
    <img
      src={PW_LOGO_PATH}
      alt="Physics Wallah Logo"
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className="w-full h-full object-contain block"
    />
  ) : (
    <span className="font-display font-extrabold text-sm tracking-tight text-[#0F172A]">
      PW
    </span>
  );

  if (dazzling) {
    return (
      <div className={`relative shrink-0 ${sizeClass}`}>
        {/* Soft multi-color rotating ambient glow behind the emblem */}
        <div
          className="pw-dazzling-aura absolute -inset-3 rounded-[26px] blur-lg opacity-85 pointer-events-none"
          style={{
            background:
              'conic-gradient(from 0deg, rgba(56,189,248,0.75), rgba(255,255,255,0.65), rgba(129,140,248,0.7), rgba(37,99,235,0.2), rgba(56,189,248,0.8), rgba(253,224,71,0.45), rgba(56,189,248,0.75))',
          }}
          aria-hidden="true"
        />

        {/* Crisp luminous outer bloom */}
        <div
          className="absolute -inset-[3px] rounded-[19px] overflow-hidden blur-[2px] opacity-90 pointer-events-none"
          aria-hidden="true"
        >
          <div
            className="pw-dazzling-flare absolute -inset-[55%]"
            style={{
              background:
                'conic-gradient(from 45deg, transparent 0deg, rgba(56,189,248,0.9) 40deg, rgba(255,255,255,1) 70deg, rgba(96,165,250,0.85) 105deg, transparent 155deg, rgba(167,139,250,0.85) 220deg, rgba(255,255,255,1) 250deg, rgba(56,189,248,0.9) 285deg, transparent 340deg)',
            }}
          />
        </div>

        {/* High-definition rotating light bezel */}
        <div className="relative w-full h-full p-[2.5px] rounded-[18px] overflow-hidden shadow-[0_8px_28px_rgba(56,189,248,0.42)]">
          <div
            className="pw-dazzling-ring absolute -inset-[55%] pointer-events-none"
            style={{
              background:
                'conic-gradient(from 0deg, rgba(30,64,175,0.35) 0deg, #38bdf8 38deg, #ffffff 68deg, #fde68a 82deg, #60a5fa 112deg, rgba(30,58,138,0.35) 165deg, #818cf8 215deg, #ffffff 248deg, #38bdf8 282deg, rgba(30,64,175,0.35) 360deg)',
            }}
            aria-hidden="true"
          />

          <div className="relative z-10 w-full h-full rounded-[15px] bg-white overflow-hidden flex items-center justify-center shadow-[inset_0_1px_2px_rgba(15,23,42,0.08)]">
            {logoContent}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`${sizeClass} ${containerStyle} overflow-hidden flex items-center justify-center shrink-0`}
    >
      {logoContent}
    </div>
  );
};
