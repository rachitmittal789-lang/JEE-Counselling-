import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Info,
} from 'lucide-react';
import { INDIAN_STATES_AND_UTS } from '../data/indianStates';
import { Category, Gender, StudentProfile } from '../types/college';
import { getCategoryRankNote } from '../utils/predictionEngine';
import { CollegeEmblem } from './CollegeEmblem';
import { PwLogo } from './PwLogo';

interface LandingPageProps {
  initialProfile: StudentProfile | null;
  onSubmitProfile: (profile: StudentProfile) => void;
}

const CATEGORIES: Category[] = [
  'General',
  'GEN-EWS',
  'OBC-NCL',
  'SC',
  'ST',
  'PwD',
];

interface MarqueeRowConfig {
  id: string;
  direction: 'left' | 'right';
  duration: string;
  institutes: string[];
}

const AMBIENT_COLLEGE_ROWS: MarqueeRowConfig[] = [
  {
    id: 'row-1',
    direction: 'left',
    duration: '38s',
    institutes: ['IIT Bombay', 'NIT Tiruchirappalli', 'IIIT Hyderabad', 'DTU Delhi'],
  },
  {
    id: 'row-2',
    direction: 'right',
    duration: '44s',
    institutes: ['IIT Delhi', 'NIT Karnataka Surathkal', 'IIT Roorkee', 'IIIT Allahabad'],
  },
  {
    id: 'row-3',
    direction: 'left',
    duration: '48s',
    institutes: ['IIT Madras', 'NIT Warangal', 'IIT Guwahati', 'NSUT Delhi'],
  },
  {
    id: 'row-4',
    direction: 'right',
    duration: '40s',
    institutes: ['IIT Kanpur', 'NIT Rourkela', 'MNNIT Allahabad', 'IIIT Bangalore'],
  },
  {
    id: 'row-5',
    direction: 'left',
    duration: '46s',
    institutes: ['IIT Kharagpur', 'IIT Hyderabad', 'NIT Calicut', 'MNIT Jaipur'],
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  initialProfile,
  onSubmitProfile,
}) => {
  const [fullName, setFullName] = useState(initialProfile?.fullName ?? '');
  const [email, setEmail] = useState(initialProfile?.email ?? '');
  const [jeeMainRank, setJeeMainRank] = useState(
    initialProfile?.jeeMainRank ? String(initialProfile.jeeMainRank) : ''
  );
  const [category, setCategory] = useState<Category>(
    initialProfile?.category ?? 'General'
  );
  const [domicileState, setDomicileState] = useState(
    initialProfile?.domicileState ?? 'Uttar Pradesh'
  );
  const [gender, setGender] = useState<Gender>(initialProfile?.gender ?? 'Male');
  const [jeeAdvancedRank, setJeeAdvancedRank] = useState(
    initialProfile?.jeeAdvancedRank ? String(initialProfile.jeeAdvancedRank) : ''
  );
  const [error, setError] = useState<string | null>(null);
  const [demoApplied, setDemoApplied] = useState(false);

  const applySamplePreset = () => {
    setFullName('Aarav Sharma');
    setEmail('student.demo@example.com');
    setJeeMainRank('12500');
    setJeeAdvancedRank('');
    setCategory('General');
    setDomicileState('Uttar Pradesh');
    setGender('Male');
    setError(null);
    setDemoApplied(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    const mainRankNum = Number(jeeMainRank);
    if (!Number.isFinite(mainRankNum) || mainRankNum < 1 || mainRankNum > 1500000) {
      setError('Please enter a valid JEE Main rank between 1 and 15,00,000.');
      return;
    }

    let advRankNum: number | undefined;
    if (jeeAdvancedRank.trim()) {
      const parsedAdv = Number(jeeAdvancedRank);
      if (!Number.isFinite(parsedAdv) || parsedAdv < 1 || parsedAdv > 250000) {
        setError('Please enter a valid JEE Advanced rank or leave it blank.');
        return;
      }
      advRankNum = Math.round(parsedAdv);
    }

    onSubmitProfile({
      fullName: fullName.trim(),
      email: email.trim(),
      jeeMainRank: Math.round(mainRankNum),
      category,
      domicileState,
      gender,
      jeeAdvancedRank: advRankNum,
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#07163B] text-white">
      {/* Executive Hero Surface with Radial Blue Glow */}
      <div className="relative flex-1 flex items-center overflow-hidden">
        {/* Layered Deep Navy + Radial Blue Illumination */}
        <div
          className="absolute inset-0 z-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 18% 24%, rgba(37, 99, 235, 0.36) 0%, rgba(29, 78, 216, 0.14) 38%, transparent 68%), radial-gradient(circle at 78% 72%, rgba(14, 165, 233, 0.18) 0%, rgba(30, 64, 175, 0.10) 42%, transparent 72%), linear-gradient(155deg, #0B2254 0%, #091B45 55%, #06122E 100%)',
          }}
          aria-hidden="true"
        />

        {/* Subtle Architectural Grid Overlay */}
        <div
          className="absolute inset-0 z-0 opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '48px 48px',
            maskImage:
              'radial-gradient(ellipse 85% 80% at 35% 45%, #000 35%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 85% 80% at 35% 45%, #000 35%, transparent 100%)',
          }}
          aria-hidden="true"
        />

        {/* Ambient Floating / Marquee College Names Background */}
        <div
          className="absolute inset-0 z-0 pointer-events-none flex flex-col justify-between py-6 sm:py-10 overflow-hidden select-none"
          style={{
            maskImage:
              'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.75) 8%, #000 18%, #000 82%, rgba(0,0,0,0.75) 92%, transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.75) 8%, #000 18%, #000 82%, rgba(0,0,0,0.75) 92%, transparent 100%)',
          }}
          aria-hidden="true"
        >
          {AMBIENT_COLLEGE_ROWS.map((row) => {
            const halfItems = [...row.institutes, ...row.institutes];
            const trackClass =
              row.direction === 'left' ? 'pw-marquee-left' : 'pw-marquee-right';

            return (
              <div key={row.id} className="w-full overflow-hidden">
                <div
                  className={`${trackClass} flex w-max`}
                  style={
                    {
                      '--marquee-duration': row.duration,
                    } as React.CSSProperties
                  }
                >
                  {[0, 1].map((copyIdx) => (
                    <div
                      key={copyIdx}
                      className="flex shrink-0 items-center gap-10 sm:gap-14 pr-10 sm:pr-14"
                    >
                      {halfItems.map((collegeName, idx) => (
                        <span
                          key={`${row.id}-${copyIdx}-${idx}`}
                          className="font-display font-extrabold tracking-tight whitespace-nowrap text-[28px] sm:text-[34px] lg:text-[40px] leading-none"
                          style={{ color: 'rgba(255, 255, 255, 0.06)' }}
                        >
                          {collegeName}
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="relative z-10 w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 py-8 lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Side: Brand, Headline Hierarchy, Stat Cards, Visual Preview & Demo Pill */}
            <div className="lg:col-span-6 space-y-6">
              {/* Brand Lockup */}
              <div className="relative inline-flex rounded-[22px] p-[1.5px] overflow-hidden shadow-[0_14px_36px_rgba(3,10,30,0.48),0_0_26px_rgba(56,189,248,0.2)]">
                {/* Rotating perimeter light beam around the lockup */}
                <div
                  className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] aspect-square"
                  aria-hidden="true"
                >
                  <div
                    className="pw-dazzling-ring w-full h-full"
                    style={{
                      background:
                        'conic-gradient(from 120deg, rgba(148,163,184,0.18) 0deg, rgba(56,189,248,0.85) 36deg, rgba(255,255,255,0.95) 56deg, rgba(96,165,250,0.7) 82deg, rgba(148,163,184,0.16) 135deg, rgba(129,140,248,0.7) 210deg, rgba(255,255,255,0.9) 232deg, rgba(56,189,248,0.8) 260deg, rgba(148,163,184,0.16) 315deg, rgba(148,163,184,0.18) 360deg)',
                    }}
                  />
                </div>

                <div className="relative z-10 flex items-center gap-4 sm:gap-5 px-4 py-3 sm:px-5 sm:py-3.5 rounded-[20.5px] bg-[#0B1F4E]/90 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]">
                  <PwLogo variant="light" size="xl" dazzling />
                  <div>
                    <p className="font-display font-extrabold text-xl sm:text-[23px] tracking-tight leading-tight bg-gradient-to-r from-white via-sky-100 to-blue-200 bg-clip-text text-transparent drop-shadow-[0_2px_12px_rgba(56,189,248,0.28)]">
                      Physics Wallah
                    </p>
                    <p className="text-[13px] sm:text-sm text-sky-200/95 font-medium tracking-wide mt-0.5">
                      Engineering Admissions Guidance
                    </p>
                  </div>
                </div>
              </div>

              {/* Top Pill Badge & Crisp Headline Hierarchy */}
              <div className="space-y-3.5">
                <div className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-blue-400/15 border border-blue-300/30 text-blue-100 text-xs font-semibold tracking-wide backdrop-blur-sm shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
                  <span>✨ JoSAA &amp; CSAB Counselling Edition</span>
                </div>

                <h1
                  className="font-display font-extrabold tracking-tight text-white leading-[1.08]"
                  style={{
                    fontSize: 'clamp(2.25rem, 3.8vw, 3.35rem)',
                    textWrap: 'balance',
                  }}
                >
                  PW JEE College Predictor
                </h1>

                <p className="text-base sm:text-lg font-medium text-blue-100/90 leading-snug max-w-xl">
                  Predict top IITs, NITs, IIITs &amp; GFTIs and build rank-smart counselling choices.
                </p>
              </div>

              {/* 3-Column Glassmorphic Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="rounded-xl bg-white/[0.07] backdrop-blur-md border border-white/15 px-4 py-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
                  <p className="font-display font-extrabold text-xl sm:text-2xl text-white tabular-nums tracking-tight">
                    100+
                  </p>
                  <p className="text-xs font-semibold text-blue-50 mt-1 leading-snug">
                    Premier Institutes
                  </p>
                  <p className="text-[11px] text-blue-200/80 mt-0.5">
                    (IITs, NITs, IIITs)
                  </p>
                </div>

                <div className="rounded-xl bg-white/[0.07] backdrop-blur-md border border-white/15 px-4 py-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
                  <p className="font-display font-extrabold text-xl sm:text-2xl text-white tabular-nums tracking-tight">
                    6 Years
                  </p>
                  <p className="text-xs font-semibold text-blue-50 mt-1 leading-snug">
                    JoSAA Round-wise Cutoffs
                  </p>
                  <p className="text-[11px] text-blue-200/80 mt-0.5">
                    Category &amp; Quota Synced
                  </p>
                </div>

                <div className="rounded-xl bg-white/[0.07] backdrop-blur-md border border-white/15 px-4 py-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
                  <p className="font-display font-extrabold text-xl sm:text-2xl text-white tabular-nums tracking-tight">
                    3 Modes
                  </p>
                  <p className="text-xs font-semibold text-blue-50 mt-1 leading-snug">
                    Smart Preference Lists
                  </p>
                  <p className="text-[11px] text-blue-200/80 mt-0.5">
                    Branch · College · Balanced
                  </p>
                </div>
              </div>

              {/* Floating Mini Prediction Preview Card */}
              <div className="rounded-2xl bg-white/[0.08] backdrop-blur-md border border-white/15 p-4 sm:p-5 shadow-[0_18px_40px_rgba(3,10,30,0.34),inset_0_1px_0_rgba(255,255,255,0.12)] transition-transform duration-200 hover:-translate-y-0.5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <CollegeEmblem
                      crestCode="NITT"
                      collegeType="NIT"
                      collegeName="NIT Tiruchirappalli"
                      className="bg-white/95 border-white/40 shadow-sm"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-sky-200/90">
                        Sample Prediction Output
                      </p>
                      <p className="font-display font-bold text-sm sm:text-[15px] text-white leading-snug mt-0.5">
                        NIT Tiruchirappalli • Electronics &amp; Comm.
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[11px] font-bold tracking-wide whitespace-nowrap shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                    HIGH PROBABILITY
                  </span>
                </div>

                <div className="mt-3.5 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-x-5 gap-y-2 text-xs">
                  <span className="font-semibold text-white tabular-nums">
                    Avg Package: <span className="text-sky-200">₹18.5 LPA</span>
                  </span>
                  <span className="text-blue-100/85 tabular-nums">
                    JoSAA Round 6 Cutoff · NIRF #9
                  </span>
                </div>
              </div>

              {/* Clean Clickable Quick Demo Pill Button */}
              <div className="pt-1 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={applySamplePreset}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-[13px] font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${
                    demoApplied
                      ? 'bg-emerald-500/25 border border-emerald-300/50 text-emerald-100 shadow-[0_4px_16px_rgba(16,185,129,0.2)]'
                      : 'bg-white/10 hover:bg-white/18 border border-white/25 hover:border-blue-200/60 text-white shadow-[0_4px_16px_rgba(7,22,59,0.3)]'
                  }`}
                >
                  <span>⚡ Auto-Fill Sample Profile (AIR 12,500)</span>
                </button>
                {demoApplied && (
                  <span className="text-xs font-medium text-emerald-200">
                    Demo profile filled — click Predict My College →
                  </span>
                )}
              </div>
            </div>


            {/* Right Side: Clean White Form Card */}
            <div className="lg:col-span-6">
              <div className="bg-white text-slate-900 rounded-2xl shadow-2xl border border-slate-200 p-6 sm:p-8 max-w-xl mx-auto lg:ml-auto">
                <div className="mb-6">
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A]">
                    Enter Your Details to Predict Colleges
                  </h2>
                  <p className="text-sm text-[#334155] mt-1">
                    Your profile carries forward to predictions, comparison, and preference sheets.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  {error && (
                    <div className="flex items-start gap-2.5 p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">
                      <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-red-600" />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="landing-name"
                        className="block text-sm font-semibold text-[#1E293B] mb-1.5"
                      >
                        Full Name <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="landing-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Aarav Sharma"
                        className="w-full px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-500 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="landing-email"
                        className="block text-sm font-semibold text-[#1E293B] mb-1.5"
                      >
                        Email Address <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="landing-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="student@example.com"
                        className="w-full px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-500 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="landing-main-rank"
                        className="block text-sm font-semibold text-[#1E293B] mb-1.5"
                      >
                        JEE Main Rank (AIR / Category){' '}
                        <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="landing-main-rank"
                        type="number"
                        min={1}
                        max={1500000}
                        value={jeeMainRank}
                        onChange={(e) => setJeeMainRank(e.target.value)}
                        placeholder="e.g. 12500"
                        className="w-full px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-500 bg-white border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="landing-category"
                        className="block text-sm font-semibold text-[#1E293B] mb-1.5"
                      >
                        Category <span className="text-red-600">*</span>
                      </label>
                      <select
                        id="landing-category"
                        value={category}
                        onChange={(e) => setCategory(e.target.value as Category)}
                        className="w-full px-3.5 py-2.5 text-sm text-[#0F172A] bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                      >
                        {CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Reserved-category helper note */}
                  {category !== 'General' && (
                    <div className="flex items-start gap-2.5 p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-900 text-xs leading-relaxed">
                      <Info className="w-4 h-4 text-blue-700 mt-0.5 shrink-0" />
                      <span>{getCategoryRankNote(category)}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="landing-state"
                        className="block text-sm font-semibold text-[#1E293B] mb-1.5"
                      >
                        Class 12 Domicile State <span className="text-red-600">*</span>
                      </label>
                      <select
                        id="landing-state"
                        value={domicileState}
                        onChange={(e) => setDomicileState(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm text-[#0F172A] bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                      >
                        {INDIAN_STATES_AND_UTS.map((state) => (
                          <option key={state} value={state}>
                            {state}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <span className="block text-sm font-semibold text-[#1E293B] mb-1.5">
                        Gender <span className="text-red-600">*</span>
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        {(['Male', 'Female'] as Gender[]).map((g) => (
                          <button
                            key={g}
                            type="button"
                            onClick={() => setGender(g)}
                            className={`py-2.5 px-3 text-sm font-medium rounded-lg border transition-colors cursor-pointer ${
                              gender === g
                                ? 'bg-blue-700 text-white border-blue-700'
                                : 'bg-white text-[#1E293B] border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            {g}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="landing-adv-rank"
                      className="block text-sm font-semibold text-[#1E293B] mb-1.5"
                    >
                      JEE Advanced Rank{' '}
                      <span className="text-slate-600 font-medium">(Optional — for IITs)</span>
                    </label>
                    <input
                      id="landing-adv-rank"
                      type="number"
                      min={1}
                      max={250000}
                      value={jeeAdvancedRank}
                      onChange={(e) => setJeeAdvancedRank(e.target.value)}
                      placeholder="Leave blank if not qualified / predicting NITs & IIITs"
                      className="w-full px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-500 bg-white border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full mt-2 py-3 px-6 bg-blue-700 hover:bg-blue-800 text-white font-semibold text-base rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Predict My College</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>

                <p className="text-xs text-[#334155] mt-4 leading-relaxed text-center">
                  Illustrative prototype: Sample predictions and statistics shown are
                  for demonstration only and not official live counselling results.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quiet Footer Disclaimer */}
      <footer className="border-t border-white/10 bg-[#081A42] py-4 px-4 sm:px-6 lg:px-10">
        <div className="max-w-[1320px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-blue-200/80">
          <span>Physics Wallah · PW JEE College Predictor Prototype</span>
          <span>
            Disclaimer: All college cutoffs, fees, and placement figures are illustrative
            sample data, not official live JoSAA/CSAB admission outcomes.
          </span>
        </div>
      </footer>
    </div>
  );
};
