import React, { useState } from 'react';

interface PwLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
}

const PW_LOGO_PATH = '/assets/aistudio/image_4191df5d.png';

export const PwLogo: React.FC<PwLogoProps> = ({
  variant = 'dark',
  size = 'md',
}) => {
  const [imgError, setImgError] = useState(false);

  const sizeClass =
    size === 'lg'
      ? 'w-12 h-12 rounded-xl'
      : size === 'sm'
      ? 'w-9 h-9 rounded-lg'
      : 'w-10 h-10 rounded-xl';

  const containerStyle =
    variant === 'light'
      ? 'bg-white shadow-sm ring-1 ring-white/25'
      : 'bg-white ring-1 ring-slate-200/80';

  return (
    <div
      className={`${sizeClass} ${containerStyle} overflow-hidden flex items-center justify-center shrink-0`}
    >
      {!imgError ? (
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
      )}
    </div>
  );
};
