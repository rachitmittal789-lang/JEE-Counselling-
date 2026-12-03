import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  GitCompare,
  Info,
  ListChecks,
} from 'lucide-react';
import { INDIAN_STATES_AND_UTS } from '../data/indianStates';
import { Category, Gender, StudentProfile } from '../types/college';
import { getCategoryRankNote } from '../utils/predictionEngine';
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

  const applySamplePreset = (preset: {
    name: string;
    rank: number;
    advRank?: number;
    cat: Category;
    state: string;
    gen: Gender;
  }) => {
    setFullName(preset.name);
    setEmail('student.demo@example.com');
    setJeeMainRank(String(preset.rank));
    setJeeAdvancedRank(preset.advRank ? String(preset.advRank) : '');
    setCategory(preset.cat);
    setDomicileState(preset.state);
    setGender(preset.gen);
    setError(null);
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
    <div className="min-h-screen flex flex-col bg-[#0B2254] text-white">
      {/* Clean Hero Header */}
      <div className="relative flex-1 flex items-center">
        {/* Subtle architectural grid lines */}
        <div
          className="absolute inset-0 opacity-[0.07] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
          aria-hidden="true"
        />

        <div className="relative w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Side: Brand, Headline, Value Statements */}
            <div className="lg:col-span-6 space-y-8">
              <div className="flex items-center gap-3.5">
                <PwLogo variant="light" size="lg" />
                <div>
                  <p className="font-display font-bold text-lg tracking-tight text-white">
                    Physics Wallah
                  </p>
                  <p className="text-xs text-blue-200 font-medium">
                    Engineering Admissions Guidance
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <h1
                  className="font-display font-extrabold tracking-tight text-white leading-[1.12]"
                  style={{
                    fontSize: 'clamp(2.25rem, 4vw, 3.5rem)',
                    textWrap: 'balance',
                  }}
                >
                  PW JEE College Predictor
                </h1>
                <p className="text-lg sm:text-xl font-medium text-blue-100">
                  Find Your College. Compare Your Options. Make the Right Choice.
                </p>
                <p className="text-base text-blue-200/90 leading-relaxed max-w-xl">
                  Find the right engineering college based on your JEE Main rank,
                  category, preferences and admission requirements.
                </p>
              </div>

              {/* Three Trust / Value Statements */}
              <div className="space-y-4 pt-2 max-w-lg">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5 text-blue-200" />
                  </div>
                  <div>
                    <p className="text-base font-semibold text-white">
                      Explore IITs, NITs, IIITs and GFTIs.
                    </p>
                    <p className="text-sm text-blue-200/80">
                      Filter across Home State, Other State, and All-India seat pools.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                    <GitCompare className="w-5 h-5 text-blue-200" />
                  </div>
                  <div>
                    <p className="text-base font-semibold text-white">
                      Compare colleges, branches, placements and fees.
                    </p>
                    <p className="text-sm text-blue-200/80">
                      Evaluate 2–5 shortlisted programmes side by side before locking choices.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                    <ListChecks className="w-5 h-5 text-blue-200" />
                  </div>
                  <div>
                    <p className="text-base font-semibold text-white">
                      Generate personalized college preference lists.
                    </p>
                    <p className="text-sm text-blue-200/80">
                      Build Branch-First, College-First, or Balanced JoSAA preference sheets.
                    </p>
                  </div>
                </div>
              </div>

              {/* Quick Demo Presets for Executive Walkthrough */}
              <div className="pt-2 border-t border-white/15 max-w-lg">
                <p className="text-xs font-medium text-blue-200 mb-2.5">
                  Quick Demo Fill (For Prototype Walkthrough):
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      applySamplePreset({
                        name: 'Aarav Sharma',
                        rank: 4200,
                        advRank: 3100,
                        cat: 'General',
                        state: 'Uttar Pradesh',
                        gen: 'Male',
                      })
                    }
                    className="px-3 py-1.5 text-xs font-medium rounded-md bg-white/10 hover:bg-white/20 border border-white/20 text-white transition-colors cursor-pointer"
                  >
                    Sample Student 1 (AIR 4,200 · Gen)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      applySamplePreset({
                        name: 'Ananya Verma',
                        rank: 14500,
                        cat: 'General',
                        state: 'Tamil Nadu',
                        gen: 'Female',
                      })
                    }
                    className="px-3 py-1.5 text-xs font-medium rounded-md bg-white/10 hover:bg-white/20 border border-white/20 text-white transition-colors cursor-pointer"
                  >
                    Sample Student 2 (AIR 14,500 · Female)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      applySamplePreset({
                        name: 'Rohan Patel',
                        rank: 3400,
                        cat: 'OBC-NCL',
                        state: 'Gujarat',
                        gen: 'Male',
                      })
                    }
                    className="px-3 py-1.5 text-xs font-medium rounded-md bg-white/10 hover:bg-white/20 border border-white/20 text-white transition-colors cursor-pointer"
                  >
                    Sample Student 3 (OBC-NCL 3,400)
                  </button>
                </div>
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
                        className="block text-sm font-medium text-[#1E293B] mb-1.5"
                      >
                        Full Name <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="landing-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Aarav Sharma"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="landing-email"
                        className="block text-sm font-medium text-[#1E293B] mb-1.5"
                      >
                        Email Address <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="landing-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="student@example.com"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="landing-main-rank"
                        className="block text-sm font-medium text-[#1E293B] mb-1.5"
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
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="landing-category"
                        className="block text-sm font-medium text-[#1E293B] mb-1.5"
                      >
                        Category <span className="text-red-600">*</span>
                      </label>
                      <select
                        id="landing-category"
                        value={category}
                        onChange={(e) => setCategory(e.target.value as Category)}
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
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
                        className="block text-sm font-medium text-[#1E293B] mb-1.5"
                      >
                        Class 12 Domicile State <span className="text-red-600">*</span>
                      </label>
                      <select
                        id="landing-state"
                        value={domicileState}
                        onChange={(e) => setDomicileState(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                      >
                        {INDIAN_STATES_AND_UTS.map((state) => (
                          <option key={state} value={state}>
                            {state}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <span className="block text-sm font-medium text-[#1E293B] mb-1.5">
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
                      className="block text-sm font-medium text-[#1E293B] mb-1.5"
                    >
                      JEE Advanced Rank{' '}
                      <span className="text-slate-400 font-normal">(Optional — for IITs)</span>
                    </label>
                    <input
                      id="landing-adv-rank"
                      type="number"
                      min={1}
                      max={250000}
                      value={jeeAdvancedRank}
                      onChange={(e) => setJeeAdvancedRank(e.target.value)}
                      placeholder="Leave blank if not qualified / predicting NITs & IIITs"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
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
