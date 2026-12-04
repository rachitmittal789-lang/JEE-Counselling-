import React from 'react';
import { CollegeType } from '../types/college';

interface CollegeEmblemProps {
  crestCode: string;
  collegeType: CollegeType;
  collegeName?: string;
  className?: string;
}

interface EmblemPalette {
  primary: string;
  secondary: string;
  accent: string;
  surface: string;
}

const PALETTES: Record<string, EmblemPalette> = {
  // NITs (Gear & Torch motifs)
  NITT: { primary: '#1B365D', secondary: '#0F2342', accent: '#D4A017', surface: '#F8FAFC' },
  NITK: { primary: '#0F4C5C', secondary: '#093440', accent: '#D97706', surface: '#F0F9FF' },
  NITW: { primary: '#7F1D1D', secondary: '#5C1313', accent: '#D97706', surface: '#FFFBEB' },
  MNNIT: { primary: '#2B3A67', secondary: '#1D284A', accent: '#D97706', surface: '#F8FAFC' },
  NITR: { primary: '#065F46', secondary: '#064E3B', accent: '#CA8A04', surface: '#ECFDF5' },
  MNIT: { primary: '#9A3412', secondary: '#7C2D12', accent: '#EAB308', surface: '#FFFBEB' },
  NITC: { primary: '#14532D', secondary: '#0D3B20', accent: '#D97706', surface: '#F0FDF4' },
  NITKKR: { primary: '#312E81', secondary: '#1E1B4B', accent: '#D97706', surface: '#F8FAFC' },
  NITD: { primary: '#1E3A5F', secondary: '#122640', accent: '#C28E2B', surface: '#F8FAFC' },
  NITDGP: { primary: '#334155', secondary: '#1E293B', accent: '#D97706', surface: '#F8FAFC' },
  SVNIT: { primary: '#0E4D64', secondary: '#083344', accent: '#D97706', surface: '#F0F9FF' },

  // IIITs (Circuit / Hexagonal Tech motifs)
  IIITA: { primary: '#1E293B', secondary: '#0F172A', accent: '#0EA5E9', surface: '#F0F9FF' },
  IIITL: { primary: '#1E40AF', secondary: '#1E3A8A', accent: '#38BDF8', surface: '#EFF6FF' },
  IIITG: { primary: '#134E4A', secondary: '#0F3D3A', accent: '#D97706', surface: '#F0FDFA' },
  IIITDM: { primary: '#3B2F63', secondary: '#271E45', accent: '#38BDF8', surface: '#F8FAFC' },

  // GFTIs & Other Government Colleges (Classic Shield / Pillar motifs)
  PEC: { primary: '#7C2D12', secondary: '#5C1E0B', accent: '#D97706', surface: '#FFFBEB' },
  BITM: { primary: '#881337', secondary: '#5F0D26', accent: '#CA8A04', surface: '#FFF1F2' },
  IIEST: { primary: '#365314', secondary: '#263C0E', accent: '#CA8A04', surface: '#F7FEE7' },
  JNU: { primary: '#1E3A8A', secondary: '#172554', accent: '#D97706', surface: '#EFF6FF' },

  // IITs (Classic Shield / Pillar / Chakra-Flame motifs)
  IITB: { primary: '#0F2A5C', secondary: '#091A3B', accent: '#D97706', surface: '#F8FAFC' },
  IITD: { primary: '#7F1D1D', secondary: '#541212', accent: '#D97706', surface: '#FFFBEB' },
  IITR: { primary: '#1E3A8A', secondary: '#152A66', accent: '#B45309', surface: '#F8FAFC' },
  IITBHU: { primary: '#92400E', secondary: '#6B2F08', accent: '#F59E0B', surface: '#FFFBEB' },
  IITK: { primary: '#0F172A', secondary: '#020617', accent: '#3B82F6', surface: '#F8FAFC' },
};

const DEFAULT_PALETTES: Record<CollegeType, EmblemPalette> = {
  IIT: PALETTES.IITB,
  NIT: PALETTES.NITT,
  IIIT: PALETTES.IIITA,
  GFTI: PALETTES.PEC,
  'Other Government Colleges': PALETTES.IIEST,
};

function renderGearPath(cx: number, cy: number, rOuter: number, rInner: number, teeth = 8) {
  const points: string[] = [];
  const step = (Math.PI * 2) / (teeth * 2);
  for (let i = 0; i < teeth * 2; i++) {
    const r = i % 2 === 0 ? rOuter : rInner;
    const angle = i * step - Math.PI / 2;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return points.join(' ');
}

export const CollegeEmblem: React.FC<CollegeEmblemProps> = ({
  crestCode,
  collegeType,
  collegeName,
  className = 'bg-slate-50/90 border-slate-200/90',
}) => {
  const code = crestCode.toUpperCase();
  const palette = PALETTES[code] ?? DEFAULT_PALETTES[collegeType];

  const renderCrestGraphic = () => {
    // 1. IIITs: Hexagonal Tech & Circuit Crests
    if (collegeType === 'IIIT' || code.startsWith('IIIT')) {
      return (
        <g>
          {/* Outer Hexagon Shield */}
          <polygon
            points="20,2.5 35.5,11.2 35.5,28.8 20,37.5 4.5,28.8 4.5,11.2"
            fill={palette.primary}
            stroke={palette.secondary}
            strokeWidth="1.2"
          />
          {/* Inner Technical Hex Rim */}
          <polygon
            points="20,5.5 32.8,12.8 32.8,27.2 20,34.5 7.2,27.2 7.2,12.8"
            fill="none"
            stroke={palette.accent}
            strokeOpacity="0.65"
            strokeWidth="1"
          />

          {code === 'IIITA' && (
            <g>
              {/* Dual-Node Circuit Lattice */}
              <path
                d="M11 15 H16 L18.5 17.5 M29 15 H24 L21.5 17.5 M11 25 H16 L18.5 22.5 M29 25 H24 L21.5 22.5"
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <rect x="16.5" y="16.5" width="7" height="7" rx="1.2" fill={palette.accent} />
              <circle cx="11" cy="15" r="1.5" fill={palette.accent} />
              <circle cx="29" cy="15" r="1.5" fill={palette.accent} />
              <circle cx="11" cy="25" r="1.5" fill={palette.accent} />
              <circle cx="29" cy="25" r="1.5" fill={palette.accent} />
            </g>
          )}

          {code === 'IIITL' && (
            <g>
              {/* Neural Diamond Grid */}
              <polygon
                points="20,11 28,20 20,29 12,20"
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="1.4"
              />
              <line x1="20" y1="11" x2="20" y2="29" stroke={palette.accent} strokeWidth="1.2" />
              <line x1="12" y1="20" x2="28" y2="20" stroke={palette.accent} strokeWidth="1.2" />
              <circle cx="20" cy="20" r="2.6" fill="#FFFFFF" />
              <circle cx="20" cy="11" r="1.6" fill={palette.accent} />
              <circle cx="20" cy="29" r="1.6" fill={palette.accent} />
              <circle cx="12" cy="20" r="1.6" fill={palette.accent} />
              <circle cx="28" cy="20" r="1.6" fill={palette.accent} />
            </g>
          )}

          {code === 'IIITG' && (
            <g>
              {/* Microchip Core + Brahmaputra Wave Trace */}
              <rect
                x="14.5"
                y="12.5"
                width="11"
                height="11"
                rx="1.8"
                fill={palette.surface}
                stroke={palette.accent}
                strokeWidth="1.3"
              />
              <rect x="17.5" y="15.5" width="5" height="5" rx="0.8" fill={palette.primary} />
              <path
                d="M11 27.5 Q15.5 25 20 27.5 T29 27.5"
                fill="none"
                stroke={palette.accent}
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <path
                d="M17 10 V12.5 M23 10 V12.5 M12 16 H14.5 M25.5 16 H28"
                stroke="#E2E8F0"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
            </g>
          )}

          {(code === 'IIITDM' ||
            (code !== 'IIITA' && code !== 'IIITL' && code !== 'IIITG')) && (
            <g>
              {/* Design & Manufacturing Hex Compass */}
              <circle
                cx="20"
                cy="20"
                r="7.5"
                fill="none"
                stroke={palette.accent}
                strokeWidth="1.3"
                strokeDasharray="3 2"
              />
              <path
                d="M20 11.5 L14.5 26 M20 11.5 L25.5 26 M15.5 22.5 H24.5"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <circle cx="20" cy="11.5" r="1.8" fill={palette.accent} />
            </g>
          )}
        </g>
      );
    }

    // 2. NITs: Gear & Torch Academic Seals
    if (collegeType === 'NIT') {
      const gearPoints = renderGearPath(20, 20, 12.6, 10.4, 10);

      // Shield-framed NITs vs Circular-seal NITs for rich visual diversity
      const useShieldFrame = ['NITK', 'NITW', 'NITR', 'NITC', 'NITDGP'].includes(code);

      return (
        <g>
          {useShieldFrame ? (
            <>
              <path
                d="M6 5 H34 V20 C34 29.5 20 37 20 37 C20 37 6 29.5 6 20 Z"
                fill={palette.primary}
                stroke={palette.secondary}
                strokeWidth="1.2"
              />
              <path
                d="M8.5 7.5 H31.5 V19.5 C31.5 27.5 20 34 20 34 C20 34 8.5 27.5 8.5 19.5 Z"
                fill="none"
                stroke={palette.accent}
                strokeOpacity="0.6"
                strokeWidth="0.9"
              />
            </>
          ) : (
            <>
              {code === 'MNIT' ? (
                <polygon
                  points="13,3 27,3 37,13 37,27 27,37 13,37 3,27 3,13"
                  fill={palette.primary}
                  stroke={palette.secondary}
                  strokeWidth="1.2"
                />
              ) : (
                <circle
                  cx="20"
                  cy="20"
                  r="17.2"
                  fill={palette.primary}
                  stroke={palette.secondary}
                  strokeWidth="1.2"
                />
              )}
              <circle
                cx="20"
                cy="20"
                r="14.8"
                fill="none"
                stroke={palette.accent}
                strokeOpacity="0.6"
                strokeWidth="0.9"
              />
            </>
          )}

          {/* Engineering Gear Ring */}
          <polygon
            points={gearPoints}
            fill="none"
            stroke="#E2E8F0"
            strokeOpacity="0.88"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <circle
            cx="20"
            cy="20"
            r="8.3"
            fill={palette.secondary}
            stroke={palette.accent}
            strokeWidth="0.9"
          />

          {/* Central Torch & Flame (common NIT engineering emblem) */}
          <path
            d="M20 12.2 C22 14.5 22.3 16.5 20 17.8 C17.7 16.5 18 14.5 20 12.2 Z"
            fill={palette.accent}
          />
          <path
            d="M17.8 18.2 H22.2 L21.2 21 H18.8 Z"
            fill="#FFFFFF"
          />
          <rect x="19.1" y="21" width="1.8" height="6.2" rx="0.7" fill="#FFFFFF" />

          {/* Subtle Institute-Specific Accent */}
          {code === 'NITK' && (
            <path
              d="M13 28.5 Q16.5 26.8 20 28.5 T27 28.5"
              fill="none"
              stroke={palette.accent}
              strokeWidth="1.3"
              strokeLinecap="round"
            />
          )}
          {code === 'NITW' && (
            <path
              d="M12.5 26 V15 H27.5 V26"
              fill="none"
              stroke={palette.accent}
              strokeOpacity="0.55"
              strokeWidth="1"
            />
          )}
          {code === 'MNNIT' && (
            <path
              d="M13.5 26.5 Q20 29.5 26.5 26.5"
              fill="none"
              stroke={palette.accent}
              strokeWidth="1.3"
              strokeLinecap="round"
            />
          )}
          {code === 'SVNIT' && (
            <polygon
              points="20,25.5 22.2,27.5 20,29.5 17.8,27.5"
              fill={palette.accent}
            />
          )}
        </g>
      );
    }

    // 3. IITs & GFTIs / Other Govt Colleges: Classic Academic Shield & Pillar Crests
    return (
      <g>
        {/* Classic Pointed Collegiate Shield */}
        <path
          d="M5.5 4.5 H34.5 V19.8 C34.5 29.8 20 37.2 20 37.2 C20 37.2 5.5 29.8 5.5 19.8 Z"
          fill={palette.primary}
          stroke={palette.secondary}
          strokeWidth="1.2"
        />
        <path
          d="M8 7 H32 V19.5 C32 27.6 20 34.1 20 34.1 C20 34.1 8 27.6 8 19.5 Z"
          fill="none"
          stroke={palette.accent}
          strokeOpacity="0.7"
          strokeWidth="1"
        />

        {/* IIT Bombay: Dharma/Engineering Wheel + Book */}
        {code === 'IITB' && (
          <g>
            <circle cx="20" cy="17.5" r="6.8" fill="none" stroke="#FFFFFF" strokeWidth="1.4" />
            <circle cx="20" cy="17.5" r="2" fill={palette.accent} />
            <path
              d="M20 10.7 V24.3 M13.2 17.5 H26.8 M15.2 12.7 L24.8 22.3 M24.8 12.7 L15.2 22.3"
              stroke="#FFFFFF"
              strokeWidth="1"
            />
            <path
              d="M12.5 26.5 Q16.2 25 20 26.8 Q23.8 25 27.5 26.5"
              fill="none"
              stroke={palette.accent}
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* IIT Delhi: Classical Dome Arch & Twin Pillars */}
        {code === 'IITD' && (
          <g>
            <path
              d="M12.5 16.5 C12.5 11.8 27.5 11.8 27.5 16.5"
              fill="none"
              stroke={palette.accent}
              strokeWidth="1.6"
            />
            <rect x="13" y="17" width="2.4" height="10.5" fill="#FFFFFF" />
            <rect x="24.6" y="17" width="2.4" height="10.5" fill="#FFFFFF" />
            <circle cx="20" cy="19.5" r="2.8" fill="none" stroke="#FFFFFF" strokeWidth="1.3" />
            <path d="M11.5 28.2 H28.5" stroke={palette.accent} strokeWidth="1.4" strokeLinecap="round" />
          </g>
        )}

        {/* IIT Roorkee: Romanesque Arch & Survey Compass */}
        {code === 'IITR' && (
          <g>
            <path
              d="M12 26.5 V15.5 C12 11 28 11 28 15.5 V26.5"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
            <path
              d="M20 13.5 L16 25.5 M20 13.5 L24 25.5 M17 22 H23"
              fill="none"
              stroke={palette.accent}
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <circle cx="20" cy="13.5" r="1.6" fill="#FFFFFF" />
          </g>
        )}

        {/* IIT BHU: Temple Shikhara Arch & Radiant Rising Sun */}
        {code === 'IITBHU' && (
          <g>
            <path
              d="M20 10 L27 25.5 H13 Z"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <circle cx="20" cy="21" r="3" fill={palette.accent} />
            <path
              d="M11.5 27.5 H28.5"
              stroke={palette.accent}
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* IIT Kanpur: Three Classical Pillars & Orbital Ring */}
        {code === 'IITK' && (
          <g>
            <rect x="13" y="16" width="2.2" height="11" fill="#FFFFFF" />
            <rect x="18.9" y="16" width="2.2" height="11" fill="#FFFFFF" />
            <rect x="24.8" y="16" width="2.2" height="11" fill="#FFFFFF" />
            <path d="M11.5 15 H28.5 M11.5 27.5 H28.5" stroke={palette.accent} strokeWidth="1.4" strokeLinecap="round" />
            <circle cx="20" cy="12" r="2" fill={palette.accent} />
          </g>
        )}

        {/* PEC: Twin Pillars & Drafting Compass */}
        {code === 'PEC' && (
          <g>
            <rect x="12.5" y="14" width="2.2" height="13" fill="#FFFFFF" />
            <rect x="25.3" y="14" width="2.2" height="13" fill="#FFFFFF" />
            <path
              d="M20 11 L16.5 25 M20 11 L23.5 25 M17.5 20.5 H22.5"
              fill="none"
              stroke={palette.accent}
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path d="M11 27.5 H29" stroke="#FFFFFF" strokeWidth="1.3" strokeLinecap="round" />
          </g>
        )}

        {/* BIT Mesra: Open Book & Rising Flame */}
        {code === 'BITM' && (
          <g>
            <path
              d="M20 10.5 C22.5 13.5 22.8 16 20 17.5 C17.2 16 17.5 13.5 20 10.5 Z"
              fill={palette.accent}
            />
            <path
              d="M11.5 20.5 Q15.8 18.5 20 21 Q24.2 18.5 28.5 20.5 V26.5 Q24.2 24.5 20 27 Q15.8 24.5 11.5 26.5 Z"
              fill="#FFFFFF"
            />
          </g>
        )}

        {/* IIEST Shibpur: Three Ionic Pillars & Laurel */}
        {code === 'IIEST' && (
          <g>
            <rect x="13" y="13.5" width="2.2" height="11" fill="#FFFFFF" />
            <rect x="18.9" y="13.5" width="2.2" height="11" fill="#FFFFFF" />
            <rect x="24.8" y="13.5" width="2.2" height="11" fill="#FFFFFF" />
            <path d="M11.5 12.5 H28.5" stroke={palette.accent} strokeWidth="1.5" strokeLinecap="round" />
            <path
              d="M12.5 26.5 Q20 30.5 27.5 26.5"
              fill="none"
              stroke={palette.accent}
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* JNU & Default Shield Fallback: Eternal Flame over Open Tome */}
        {(code === 'JNU' ||
          !['IITB', 'IITD', 'IITR', 'IITBHU', 'IITK', 'PEC', 'BITM', 'IIEST'].includes(code)) && (
          <g>
            <path
              d="M20 10.2 C22.8 13.5 23 16.5 20 18.2 C17 16.5 17.2 13.5 20 10.2 Z"
              fill={palette.accent}
            />
            <rect x="18.5" y="18.6" width="3" height="4.5" rx="0.6" fill="#FFFFFF" />
            <path
              d="M12 25.5 Q16 23.8 20 25.8 Q24 23.8 28 25.5"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </g>
        )}
      </g>
    );
  };

  return (
    <div
      className={`w-11 h-11 rounded-lg border p-1 flex items-center justify-center shrink-0 ${className}`}
      title={collegeName ?? code}
    >
      <svg
        viewBox="0 0 40 40"
        className="w-full h-full block"
        role="img"
        aria-label={`${collegeName ?? code} emblem`}
      >
        {renderCrestGraphic()}
      </svg>
    </div>
  );
};
