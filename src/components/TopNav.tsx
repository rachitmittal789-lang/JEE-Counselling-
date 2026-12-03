import React, { useState } from 'react';
import { Menu, UserCheck, X } from 'lucide-react';
import { AppSection, StudentProfile } from '../types/college';
import { PwLogo } from './PwLogo';

interface TopNavProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  manualCount: number;
  compareCount: number;
  profile: StudentProfile;
  onOpenProfile: () => void;
  onGoHome: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  activeSection,
  onNavigate,
  manualCount,
  compareCount,
  profile,
  onOpenProfile,
  onGoHome,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { id: AppSection; label: string }[] = [
    { id: 'predictor', label: 'College Predictor' },
    { id: 'preference', label: 'Preference Sheet' },
    {
      id: 'manual',
      label:
        manualCount > 0
          ? `Manual Preference Builder (${manualCount})`
          : 'Manual Preference Builder',
    },
    {
      id: 'compare',
      label: compareCount > 0 ? `Compare Colleges (${compareCount})` : 'Compare Colleges',
    },
    { id: 'counselling', label: 'One-to-One Counselling' },
  ];

  const handleNavClick = (id: AppSection) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 no-print">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-3 text-left whitespace-nowrap shrink-0 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg"
          title="Return to Landing Page"
        >
          <PwLogo variant="dark" size="sm" />
          <span className="font-display text-base sm:text-lg font-bold tracking-tight text-[#0F172A] group-hover:text-blue-700 transition-colors">
            PW JEE College Predictor
          </span>
        </button>

        {/* Zone 2: Primary Navigation Links */}
        <nav className="hidden lg:flex items-center gap-5 xl:gap-7">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative py-5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  isActive
                    ? 'text-blue-700 font-bold'
                    : 'text-[#334155] hover:text-[#0F172A]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-700"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action (Profile) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenProfile}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
          >
            <UserCheck className="w-4 h-4 text-blue-700 shrink-0" />
            <span>
              AIR {profile.jeeMainRank.toLocaleString('en-IN')} · Profile
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenProfile();
            }}
            className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
          >
            <UserCheck className="w-4 h-4 text-blue-700" />
            <span>Edit Student Profile (AIR {profile.jeeMainRank.toLocaleString('en-IN')})</span>
          </button>
        </div>
      )}
    </header>
  );
};
