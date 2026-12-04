import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  GitCompare,
  GraduationCap,
  ListOrdered,
  PhoneCall,
  PlayCircle,
  SlidersHorizontal,
  UserCheck,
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
  const [isNavHovered, setIsNavHovered] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const navWrapperRef = useRef<HTMLDivElement | null>(null);
  const navScrollRef = useRef<HTMLElement | null>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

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
      id: 'videos',
      label: 'Video Guides',
      icon: PlayCircle,
    },
    {
      id: 'counselling',
      label: 'One-to-One Counselling',
      icon: PhoneCall,
      isPremium: true,
    },
  ];

  const updateScrollArrows = useCallback(() => {
    const el = navScrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(maxScroll - el.scrollLeft > 4);
  }, []);

  useEffect(() => {
    updateScrollArrows();
    const el = navScrollRef.current;
    if (!el) return;

    const ro = new ResizeObserver(() => {
      updateScrollArrows();
    });
    ro.observe(el);
    if (el.parentElement) ro.observe(el.parentElement);

    window.addEventListener('resize', updateScrollArrows);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateScrollArrows);
    };
  }, [updateScrollArrows, manualCount]);

  useEffect(() => {
    const activeBtn = tabRefs.current[activeSection];
    if (activeBtn) {
      activeBtn.scrollIntoView({
        behavior: 'smooth',
        inline: 'nearest',
        block: 'nearest',
      });
    }
    const t = window.setTimeout(updateScrollArrows, 220);
    return () => window.clearTimeout(t);
  }, [activeSection, updateScrollArrows]);

  const handleNavClick = (id: AppSection) => {
    onNavigate(id);
  };

  const handleScrollBy = (delta: number) => {
    const el = navScrollRef.current;
    if (!el) return;
    el.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const handleNavWheel = (e: React.WheelEvent<HTMLElement>) => {
    const el = navScrollRef.current;
    if (!el) return;
    if (el.scrollWidth > el.clientWidth && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      el.scrollLeft += e.deltaY;
      updateScrollArrows();
    }
  };

  const handleWrapperMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = navWrapperRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--nav-glow-x', `${e.clientX - rect.left}px`);
    el.style.setProperty('--nav-glow-y', `${e.clientY - rect.top}px`);
  };

  const renderTabButtons = (compactMobile = false) =>
    navItems.map((item) => {
      const Icon = item.icon;
      const isActive = activeSection === item.id;

      if (item.isPremium) {
        return (
          <button
            key={item.id}
            ref={(el) => {
              if (!compactMobile) tabRefs.current[item.id] = el;
            }}
            type="button"
            onClick={() => handleNavClick(item.id)}
            className={`group relative z-10 inline-flex items-center gap-1.5 ${
              compactMobile
                ? 'px-3 py-1.5 text-[12.5px]'
                : 'px-2.5 py-1.5 text-[12px] min-[1320px]:text-[12.5px] min-[1420px]:px-3 min-[1420px]:text-[13.5px]'
            } rounded-xl font-display font-bold tracking-[-0.015em] whitespace-nowrap shrink-0 border transition-all duration-200 cursor-pointer overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              isActive
                ? 'bg-gradient-to-r from-[#0B2254] to-blue-700 text-white border-transparent shadow-[0_4px_14px_rgba(11,34,84,0.24)]'
                : 'bg-gradient-to-r from-blue-50 via-sky-50/90 to-indigo-50/85 text-[#0B2254] border-blue-300/80 hover:border-blue-400 hover:from-blue-100/90 hover:to-indigo-100/80 hover:shadow-[0_3px_14px_rgba(37,99,235,0.16)]'
            }`}
          >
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
              className={`${
                compactMobile
                  ? 'inline-block w-3.5 h-3.5'
                  : 'hidden min-[1400px]:inline-block w-3.5 h-3.5'
              } shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                isActive ? 'text-sky-200' : 'text-blue-700'
              }`}
            />
            <span className="relative whitespace-nowrap">{item.label}</span>
            {!compactMobile && isActive && (
              <motion.span
                layoutId="pw-nav-active-accent"
                transition={{
                  type: 'spring',
                  stiffness: 420,
                  damping: 34,
                }}
                className="absolute bottom-0.5 left-2.5 right-2.5 h-[2px] rounded-full bg-sky-300"
                aria-hidden="true"
              />
            )}
          </button>
        );
      }

      return (
        <button
          key={item.id}
          ref={(el) => {
            if (!compactMobile) tabRefs.current[item.id] = el;
          }}
          type="button"
          onClick={() => handleNavClick(item.id)}
          className={`group relative z-10 inline-flex items-center gap-1.5 ${
            compactMobile
              ? 'px-3 py-1.5 text-[12.5px]'
              : 'px-2.5 py-1.5 text-[12px] min-[1320px]:text-[12.5px] min-[1420px]:px-3 min-[1420px]:text-[13.5px]'
          } rounded-xl font-display tracking-[-0.015em] whitespace-nowrap shrink-0 border transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
            isActive
              ? 'bg-white text-blue-700 font-bold border-blue-200/90 shadow-[0_2px_10px_rgba(29,78,216,0.10)]'
              : 'bg-transparent text-[#1E293B] font-semibold border-transparent hover:bg-white/95 hover:text-[#0F172A] hover:border-blue-200/70 hover:shadow-[0_2px_10px_rgba(37,99,235,0.08)]'
          }`}
        >
          <Icon
            className={`${
              compactMobile
                ? 'inline-block w-3.5 h-3.5'
                : 'hidden min-[1400px]:inline-block w-3.5 h-3.5'
            } shrink-0 transition-colors duration-200 ${
              isActive
                ? 'text-blue-700'
                : 'text-slate-500 group-hover:text-blue-600'
            }`}
          />
          <span className="whitespace-nowrap">{item.label}</span>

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

          {!compactMobile && isActive && (
            <motion.span
              layoutId="pw-nav-active-accent"
              transition={{
                type: 'spring',
                stiffness: 420,
                damping: 34,
              }}
              className="absolute bottom-0.5 left-2.5 right-2.5 h-[2px] rounded-full bg-gradient-to-r from-blue-600 to-indigo-600"
              aria-hidden="true"
            />
          )}
        </button>
      );
    });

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

        {/* Main Row */}
        <div className="relative max-w-[1440px] mx-auto px-3 sm:px-4 xl:px-5 min-[1420px]:px-8 h-14 sm:h-[66px] flex items-center justify-between gap-2.5 xl:gap-3 min-[1420px]:gap-5">
          {/* Zone 1: Existing PW Brand Wordmark */}
          <button
            type="button"
            onClick={onGoHome}
            className="flex items-center gap-2 sm:gap-2.5 text-left whitespace-nowrap shrink-0 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg"
            title="Return to Landing Page"
          >
            <PwLogo variant="dark" size="sm" />
            <span className="font-display text-[14.5px] sm:text-[15.5px] min-[1420px]:text-[17px] font-bold tracking-[-0.02em] text-[#0F172A] group-hover:text-blue-700 transition-colors">
              PW JEE College Predictor
            </span>
          </button>

          {/* Zone 2 (Tablet & Desktop): Horizontally Scrollable Service Rail with Scroll Arrows */}
          <div
            ref={navWrapperRef}
            onMouseEnter={() => setIsNavHovered(true)}
            onMouseLeave={() => setIsNavHovered(false)}
            onMouseMove={handleWrapperMouseMove}
            className="hidden md:flex items-center relative flex-1 min-w-0 max-w-fit rounded-2xl bg-slate-50/90 border border-slate-200/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] overflow-hidden"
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

            {/* Left Scroll Arrow (only visible when horizontally scrolled) */}
            {canScrollLeft && (
              <button
                type="button"
                onClick={() => handleScrollBy(-220)}
                aria-label="Scroll navigation tabs left"
                className="relative z-20 shrink-0 h-full px-1.5 py-2 bg-gradient-to-r from-white via-white/95 to-transparent text-[#1E293B] hover:text-blue-700 cursor-pointer flex items-center justify-center"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}

            <nav
              ref={navScrollRef}
              onScroll={updateScrollArrows}
              onWheel={handleNavWheel}
              aria-label="Primary Services"
              className="flex items-center flex-nowrap gap-0.5 xl:gap-1 p-1 overflow-x-auto no-scrollbar scroll-smooth min-w-0"
            >
              {renderTabButtons(false)}
            </nav>

            {/* Right Scroll Arrow (only visible when tabs extend past viewport) */}
            {canScrollRight && (
              <button
                type="button"
                onClick={() => handleScrollBy(220)}
                aria-label="Scroll navigation tabs right"
                className="relative z-20 shrink-0 h-full px-1.5 py-2 bg-gradient-to-l from-white via-white/95 to-transparent text-[#1E293B] hover:text-blue-700 cursor-pointer flex items-center justify-center"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Zone 3: Student Profile Action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenProfile}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 font-display text-[12px] sm:text-[12.5px] min-[1420px]:text-[13px] font-semibold text-[#0F172A] bg-slate-50 hover:bg-blue-50/70 border border-slate-200 hover:border-blue-200 rounded-xl transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer tabular-nums shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
            >
              <UserCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-700 shrink-0" />
              <span>
                AIR {profile.jeeMainRank.toLocaleString('en-IN')}
                <span className="hidden sm:inline"> · Profile</span>
              </span>
            </button>
          </div>
        </div>

        {/* Mobile (< 768px) Horizontally Scrollable Tab Bar — zero clipping, zero wrapping */}
        <nav
          aria-label="Mobile Primary Services"
          className="md:hidden border-t border-slate-200/80 bg-slate-50/95 px-2.5 py-1.5 flex items-center flex-nowrap gap-1 overflow-x-auto no-scrollbar scroll-smooth"
        >
          {renderTabButtons(true)}
        </nav>
      </header>
    </MotionConfig>
  );
};
