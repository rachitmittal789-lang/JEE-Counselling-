import React, { useRef, useState } from 'react';
import {
  GitCompare,
  GraduationCap,
  ListOrdered,
  Menu,
  PhoneCall,
  SlidersHorizontal,
  UserCheck,
  X,
} from 'lucide-react';
import { MotionConfig, motion } from 'motion/react';
import { AppSection, StudentProfile } from '../types/college';
import { PwLogo } from './PwLogo';

interface TopNavProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  manualCount: number;
  profile: StudentProfile;
  onOpenProfile: () => void;
  onGoHome: () => void;
}

interface NavServiceItem {
  id: AppSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  isPremium?: boolean;
  badgeCount?: number;
}

export const TopNav: React.FC<TopNavProps> = ({
  activeSection,
  onNavigate,
  manualCount,
  profile,
  onOpenProfile,
  onGoHome,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isNavHovered, setIsNavHovered] = useState(false);
  const navRailRef = useRef<HTMLElement | null>(null);

  const navItems: NavServiceItem[] = [
    {
      id: 'predictor',
      label: 'College Predictor',
      icon: GraduationCap,
    },
    {
      id: 'preference',
      label: 'Preference Sheet',
      icon: ListOrdered,
    },
    {
      id: 'manual',
      label: 'Manual Preference Builder',
      icon: SlidersHorizontal,
      badgeCount: manualCount > 0 ? manualCount : undefined,
    },
    {
      id: 'compare',
      label: 'Compare Colleges',
      icon: GitCompare,
    },
    {
      id: 'counselling',
      label: 'One-to-One Counselling',
      icon: PhoneCall,
      isPremium: true,
    },
  ];

  const handleNavClick = (id: AppSection) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  const handleRailMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = navRailRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--nav-glow-x', `${e.clientX - rect.left}px`);
    el.style.setProperty('--nav-glow-y', `${e.clientY - rect.top}px`);
  };

  return (
    <MotionConfig reducedMotion="user">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-[0_1px_12px_rgba(15,23,42,0.04)] no-print">
        {/* Ambient Soft Blue & White Floating Light Layer */}
        <div
          className="absolute inset-0 overflow-hidden pointer-events-none"
          aria-hidden="true"
        >
          <div
            className="pw-nav-light-beam absolute -inset-y-4 left-0 w-72 sm:w-96"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(219,234,254,0.42) 35%, rgba(255,255,255,0.85) 50%, rgba(191,219,254,0.45) 65%, transparent 100%)',
            }}
          />
          <div className="pw-nav-border-gleam absolute bottom-0 left-0 w-1/3 h-[1.5px] bg-gradient-to-r from-transparent via-blue-500/50 to-transparent" />
        </div>

        <div className="relative max-w-[1440px] mx-auto px-4 sm:px-5 lg:px-6 xl:px-8 h-[70px] flex items-center justify-between gap-4 xl:gap-6">
          {/* Zone 1: Existing PW Brand Wordmark */}
          <button
            type="button"
            onClick={onGoHome}
            className="flex items-center gap-2.5 sm:gap-3 text-left whitespace-nowrap shrink-0 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg"
            title="Return to Landing Page"
          >
            <PwLogo variant="dark" size="sm" />
            <span className="font-display text-[15px] sm:text-[17px] font-bold tracking-[-0.02em] text-[#0F172A] group-hover:text-blue-700 transition-colors">
              PW JEE College Predictor
            </span>
          </button>

          {/* Zone 2: Premium Service Navigation Rail */}
          <nav
            ref={navRailRef}
            onMouseEnter={() => setIsNavHovered(true)}
            onMouseLeave={() => setIsNavHovered(false)}
            onMouseMove={handleRailMouseMove}
            aria-label="Primary Services"
            className="hidden min-[1180px]:flex items-center gap-1 xl:gap-1.5 relative p-1.5 rounded-2xl bg-slate-50/90 border border-slate-200/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] overflow-hidden"
          >
            {/* Interactive Cursor-Following Soft Blue Highlight */}
            <div
              className={`absolute inset-0 pointer-events-none transition-opacity duration-300 ${
                isNavHovered ? 'opacity-100' : 'opacity-0'
              }`}
              style={{
                background:
                  'radial-gradient(190px circle at var(--nav-glow-x, 50%) var(--nav-glow-y, 50%), rgba(37, 99, 235, 0.12), rgba(14, 165, 233, 0.04) 55%, transparent 80%)',
              }}
              aria-hidden="true"
            />

            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;

              if (item.isPremium) {
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`group relative z-10 inline-flex items-center gap-1.5 min-[1400px]:gap-2 px-2.5 xl:px-3 min-[1400px]:px-3.5 py-2 rounded-xl font-display text-[12.5px] xl:text-[13px] min-[1400px]:text-[13.5px] font-bold tracking-[-0.01em] whitespace-nowrap shrink-0 border transition-all duration-200 cursor-pointer overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      isActive
                        ? 'bg-gradient-to-r from-[#0B2254] to-blue-700 text-white border-transparent shadow-[0_4px_14px_rgba(11,34,84,0.24)]'
                        : 'bg-gradient-to-r from-blue-50 via-sky-50/90 to-indigo-50/85 text-[#0B2254] border-blue-300/80 hover:border-blue-400 hover:from-blue-100/90 hover:to-indigo-100/80 hover:shadow-[0_3px_14px_rgba(37,99,235,0.16)]'
                    }`}
                  >
                    {/* Soft passing sheen on One-to-One Counselling */}
                    <span
                      className="pw-counselling-sheen pointer-events-none absolute inset-y-0 left-0 w-16"
                      style={{
                        background: isActive
                          ? 'linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent)'
                          : 'linear-gradient(90deg, transparent, rgba(255,255,255,0.85), transparent)',
                      }}
                      aria-hidden="true"
                    />
                    <Icon
                      className={`hidden min-[1260px]:inline-block w-3.5 h-3.5 min-[1400px]:w-4 min-[1400px]:h-4 shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                        isActive ? 'text-sky-200' : 'text-blue-700'
                      }`}
                    />
                    <span className="relative">{item.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="pw-nav-active-accent"
                        transition={{
                          type: 'spring',
                          stiffness: 420,
                          damping: 34,
                        }}
                        className="absolute bottom-0.5 left-3 right-3 h-[2.5px] rounded-full bg-sky-300"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`group relative z-10 inline-flex items-center gap-1.5 min-[1400px]:gap-2 px-2.5 xl:px-3 min-[1400px]:px-3.5 py-2 rounded-xl font-display text-[12.5px] xl:text-[13px] min-[1400px]:text-[13.5px] tracking-[-0.01em] whitespace-nowrap shrink-0 border transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    isActive
                      ? 'bg-white text-blue-700 font-bold border-blue-200/90 shadow-[0_2px_10px_rgba(29,78,216,0.10)]'
                      : 'bg-transparent text-[#1E293B] font-semibold border-transparent hover:bg-white/95 hover:text-[#0F172A] hover:border-blue-200/70 hover:shadow-[0_2px_10px_rgba(37,99,235,0.08)]'
                  }`}
                >
                  <Icon
                    className={`hidden min-[1260px]:inline-block w-3.5 h-3.5 min-[1400px]:w-4 min-[1400px]:h-4 shrink-0 transition-colors duration-200 ${
                      isActive
                        ? 'text-blue-700'
                        : 'text-slate-500 group-hover:text-blue-600'
                    }`}
                  />
                  <span>{item.label}</span>

                  {item.badgeCount !== undefined && (
                    <span
                      className={`font-mono tabular-nums text-[11px] font-bold px-1.5 py-0.5 rounded-md transition-colors ${
                        isActive
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-slate-200/80 text-[#0F172A] group-hover:bg-blue-100 group-hover:text-blue-800'
                      }`}
                    >
                      {item.badgeCount}
                    </span>
                  )}

                  {isActive && (
                    <motion.span
                      layoutId="pw-nav-active-accent"
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 34,
                      }}
                      className="absolute bottom-0.5 left-3 right-3 h-[2.5px] rounded-full bg-gradient-to-r from-blue-600 to-indigo-600"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Student Profile Action + Responsive Menu Toggle */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenProfile}
              className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 font-display text-[13px] font-semibold text-[#0F172A] bg-slate-50 hover:bg-blue-50/70 border border-slate-200 hover:border-blue-200 rounded-xl transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer tabular-nums shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
            >
              <UserCheck className="w-4 h-4 text-blue-700 shrink-0" />
              <span>
                AIR {profile.jeeMainRank.toLocaleString('en-IN')} · Profile
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="min-[1180px]:hidden min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl text-[#0F172A] bg-slate-50 hover:bg-blue-50 border border-slate-200 cursor-pointer transition-colors"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile & Tablet Service Navigation Drawer */}
        {mobileOpen && (
          <div className="min-[1180px]:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2 shadow-lg">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;

              if (item.isPremium) {
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl font-display text-[15px] font-bold border transition-all cursor-pointer ${
                      isActive
                        ? 'bg-gradient-to-r from-[#0B2254] to-blue-700 text-white border-transparent shadow-sm'
                        : 'bg-gradient-to-r from-blue-50 via-sky-50 to-indigo-50 text-[#0B2254] border-blue-300/80 hover:border-blue-400'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-sky-200' : 'text-blue-700'
                        }`}
                      />
                      <span>{item.label}</span>
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                        isActive
                          ? 'bg-white/15 text-white'
                          : 'bg-blue-700 text-white'
                      }`}
                    >
                      1:1 Mentor
                    </span>
                  </button>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl font-display text-[15px] border transition-all cursor-pointer ${
                    isActive
                      ? 'bg-blue-50/90 text-blue-700 font-bold border-blue-200'
                      : 'bg-white text-[#1E293B] font-semibold border-slate-200/70 hover:bg-slate-50'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-blue-700' : 'text-slate-500'
                      }`}
                    />
                    <span>{item.label}</span>
                  </span>

                  {item.badgeCount !== undefined && (
                    <span className="font-mono tabular-nums text-xs font-bold px-2 py-0.5 rounded-md bg-blue-100 text-blue-800">
                      {item.badgeCount}
                    </span>
                  )}
                </button>
              );
            })}

            <div className="pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenProfile();
                }}
                className="w-full text-left px-4 py-3 rounded-xl font-display text-[15px] font-semibold text-[#0F172A] bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center gap-2.5 cursor-pointer"
              >
                <UserCheck className="w-4 h-4 text-blue-700 shrink-0" />
                <span>
                  Edit Student Profile (AIR{' '}
                  {profile.jeeMainRank.toLocaleString('en-IN')})
                </span>
              </button>
            </div>
          </div>
        )}
      </header>
    </MotionConfig>
  );
};
