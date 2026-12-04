import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Info,
  ListChecks,
  MapPin,
  PhoneCall,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
  XCircle,
} from 'lucide-react';
import { INDIAN_STATES_AND_UTS, getNeighboringStates } from '../data/indianStates';
import {
  BranchGroup,
  CollegeType,
  CourseDuration,
  DegreeType,
  ManualEvaluationResult,
  PredictedProgram,
  ProbabilityLevel,
  StudentProfile,
} from '../types/college';
import { CollegeEmblem } from './CollegeEmblem';

export interface ManualAddFeedback {
  program: PredictedProgram;
  message: string;
  evaluation: ManualEvaluationResult | null;
  isDuplicate?: boolean;
}

interface PredictorDashboardProps {
  profile: StudentProfile;
  programs: PredictedProgram[];
  manualIds: string[];
  manualFeedback: ManualAddFeedback | null;
  onDismissFeedback: () => void;
  onAddToManualPreference: (program: PredictedProgram) => void;
  onSelectProgram: (program: PredictedProgram, tab?: 'overview' | 'cutoffs') => void;
  onOpenRoundWiseModal: (program: PredictedProgram) => void;
  onGoToManualBuilder: () => void;
  onBookCounselling: () => void;
  onEditProfile: () => void;
  journeyTrackerNode: React.ReactNode;
}

const PROBABILITY_OPTIONS: ProbabilityLevel[] = ['High', 'Medium', 'Low'];
const COLLEGE_TYPE_OPTIONS: CollegeType[] = [
  'IIT',
  'NIT',
  'IIIT',
  'GFTI',
  'Other Government Colleges',
];
const DURATION_OPTIONS: CourseDuration[] = ['4 Years', '5 Years'];
const DEGREE_OPTIONS: DegreeType[] = [
  'B.Tech',
  'B.Sc + M.Sc',
  'B.Tech + M.Tech',
  'Other integrated programmes',
];
const BRANCH_GROUP_OPTIONS: BranchGroup[] = [
  'Computer Science and Allied Branches',
  'Electronics and Electrical',
  'Mechanical and Industrial',
  'Civil and Chemical',
  'Biotechnology and Biomedical',
  'Architecture',
  'Other branches',
];

type QuickFilterKey =
  | 'top5_nits'
  | 'top10_nits'
  | 'cs_it'
  | 'core'
  | 'near_domicile'
  | 'high_prob';

interface CollegeGroup {
  collegeName: string;
  shortName: string;
  collegeType: CollegeType;
  nirfRank: number | null;
  city: string;
  state: string;
  crestBg: string;
  crestCode: string;
  seatPoolShort: string;
  branches: PredictedProgram[];
}

export const PredictorDashboard: React.FC<PredictorDashboardProps> = ({
  profile,
  programs,
  manualIds,
  manualFeedback,
  onDismissFeedback,
  onAddToManualPreference,
  onSelectProgram,
  onOpenRoundWiseModal,
  onGoToManualBuilder,
  onBookCounselling,
  onEditProfile,
  journeyTrackerNode,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Filter states
  const [selectedProbs, setSelectedProbs] = useState<ProbabilityLevel[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<CollegeType[]>([]);
  const [selectedDurations, setSelectedDurations] = useState<CourseDuration[]>([]);
  const [selectedDegrees, setSelectedDegrees] = useState<DegreeType[]>([]);
  const [selectedBranchGroups, setSelectedBranchGroups] = useState<BranchGroup[]>([]);
  const [selectedState, setSelectedState] = useState<string>('ALL');
  const [collegePrefScope, setCollegePrefScope] = useState<'all' | 'govt'>('all');
  const [activeQuickFilters, setActiveQuickFilters] = useState<QuickFilterKey[]>([]);

  const toggleItem = <T,>(
    list: T[],
    item: T,
    setter: React.Dispatch<React.SetStateAction<T[]>>
  ) => {
    setter(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  };

  const toggleQuickFilter = (key: QuickFilterKey) => {
    setActiveQuickFilters((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedProbs([]);
    setSelectedTypes([]);
    setSelectedDurations([]);
    setSelectedDegrees([]);
    setSelectedBranchGroups([]);
    setSelectedState('ALL');
    setCollegePrefScope('all');
    setActiveQuickFilters([]);
  };

  const activeFilterCount =
    selectedProbs.length +
    selectedTypes.length +
    selectedDurations.length +
    selectedDegrees.length +
    selectedBranchGroups.length +
    (selectedState !== 'ALL' ? 1 : 0) +
    (collegePrefScope !== 'all' ? 1 : 0) +
    activeQuickFilters.length +
    (searchQuery.trim() ? 1 : 0);

  const filteredPrograms = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const nearbyStates = getNeighboringStates(profile.domicileState);

    return programs.filter((prog) => {
      if (query) {
        const hay =
          `${prog.collegeName} ${prog.shortName} ${prog.branchName} ${prog.branchShort} ${prog.city} ${prog.state}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }

      if (selectedProbs.length > 0 && !selectedProbs.includes(prog.probability)) {
        return false;
      }
      if (selectedTypes.length > 0 && !selectedTypes.includes(prog.collegeType)) {
        return false;
      }
      if (selectedDurations.length > 0 && !selectedDurations.includes(prog.duration)) {
        return false;
      }
      if (selectedDegrees.length > 0 && !selectedDegrees.includes(prog.degree)) {
        return false;
      }
      if (
        selectedBranchGroups.length > 0 &&
        !selectedBranchGroups.includes(prog.branchGroup)
      ) {
        return false;
      }
      if (selectedState !== 'ALL' && prog.state !== selectedState) {
        return false;
      }
      if (
        collegePrefScope === 'govt' &&
        prog.collegeType === 'GFTI' &&
        prog.shortName === 'BIT Mesra'
      ) {
        return false;
      }

      // Quick filters
      if (activeQuickFilters.includes('top5_nits') && !prog.isTop5Nit) return false;
      if (activeQuickFilters.includes('top10_nits') && !prog.isTop10Nit) return false;
      if (
        activeQuickFilters.includes('cs_it') &&
        prog.branchGroup !== 'Computer Science and Allied Branches'
      ) {
        return false;
      }
      if (
        activeQuickFilters.includes('core') &&
        ![
          'Electronics and Electrical',
          'Mechanical and Industrial',
          'Civil and Chemical',
        ].includes(prog.branchGroup)
      ) {
        return false;
      }
      if (
        activeQuickFilters.includes('near_domicile') &&
        !nearbyStates.includes(prog.state)
      ) {
        return false;
      }
      if (activeQuickFilters.includes('high_prob') && prog.probability !== 'High') {
        return false;
      }

      return true;
    });
  }, [
    programs,
    searchQuery,
    selectedProbs,
    selectedTypes,
    selectedDurations,
    selectedDegrees,
    selectedBranchGroups,
    selectedState,
    collegePrefScope,
    activeQuickFilters,
    profile.domicileState,
  ]);

  // Group filtered branches by college while preserving order
  const groupedColleges = useMemo<CollegeGroup[]>(() => {
    const map = new Map<string, CollegeGroup>();
    for (const prog of filteredPrograms) {
      const existing = map.get(prog.collegeName);
      if (existing) {
        existing.branches.push(prog);
      } else {
        const poolLabel = prog.seatPool.includes('Home State')
          ? 'Home State (HS)'
          : prog.seatPool.includes('Other State')
          ? 'Other State (OS)'
          : 'All India (AI)';
        map.set(prog.collegeName, {
          collegeName: prog.collegeName,
          shortName: prog.shortName,
          collegeType: prog.collegeType,
          nirfRank: prog.nirfRank,
          city: prog.city,
          state: prog.state,
          crestBg: prog.crestBg,
          crestCode: prog.crestCode,
          seatPoolShort: poolLabel,
          branches: [prog],
        });
      }
    }
    return Array.from(map.values());
  }, [filteredPrograms]);

  const highCount = filteredPrograms.filter((p) => p.probability === 'High').length;
  const mediumCount = filteredPrograms.filter((p) => p.probability === 'Medium').length;

  const renderProbBadge = (prob: ProbabilityLevel) => {
    if (prob === 'High') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[13px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-300 whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
          High
        </span>
      );
    }
    if (prob === 'Medium') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[13px] font-bold bg-amber-50 text-amber-900 border border-amber-300 whitespace-nowrap">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
          Medium
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[13px] font-bold bg-red-50 text-red-800 border border-red-300 whitespace-nowrap">
        <XCircle className="w-3.5 h-3.5 text-red-700 shrink-0" />
        Low
      </span>
    );
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-20 space-y-6">
      {/* Top Student Summary Strip */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A]">
            Predicted Colleges for {profile.fullName}
          </h1>
          <p className="text-sm sm:text-[15px] text-[#334155] mt-1 tabular-nums">
            JEE Main Rank:{' '}
            <strong className="text-[#0F172A] font-bold">
              {profile.jeeMainRank.toLocaleString('en-IN')}
            </strong>
            {profile.jeeAdvancedRank ? (
              <>
                {' · '}JEE Adv Rank:{' '}
                <strong className="text-[#0F172A] font-bold">
                  {profile.jeeAdvancedRank.toLocaleString('en-IN')}
                </strong>
              </>
            ) : null}
            {' · '}Category:{' '}
            <strong className="text-[#0F172A] font-bold">{profile.category}</strong>
            {' · '}Domicile:{' '}
            <strong className="text-[#0F172A] font-bold">{profile.domicileState}</strong>
            {' · '}Gender:{' '}
            <strong className="text-[#0F172A] font-bold">{profile.gender}</strong>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onEditProfile}
            className="px-4 py-2 text-sm font-semibold text-[#0F172A] bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            Edit Profile
          </button>
          <button
            type="button"
            onClick={onGoToManualBuilder}
            className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap tabular-nums"
          >
            <ListChecks className="w-4 h-4" />
            <span>
              {manualIds.length > 0
                ? `Manual Preference Builder (${manualIds.length})`
                : 'Manual Preference Builder'}
            </span>
          </button>
        </div>
      </div>

      {/* Live Confirmation + Requirement Evaluation Alert Banner */}
      {manualFeedback && (
        <div
          className={`rounded-xl border p-4 sm:px-5 space-y-3 ${
            manualFeedback.isDuplicate
              ? 'bg-slate-100 border-slate-300 text-[#0F172A]'
              : manualFeedback.evaluation?.status === 'mismatch'
              ? 'bg-red-50 border-red-300 text-red-950'
              : manualFeedback.evaluation?.status === 'warning'
              ? 'bg-amber-50 border-amber-300 text-amber-950'
              : 'bg-emerald-50 border-emerald-300 text-emerald-950'
          }`}
          role="status"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm sm:text-[15px] font-bold">
              {manualFeedback.isDuplicate ? (
                <Info className="w-5 h-5 text-blue-700 shrink-0" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
              )}
              <span>
                {manualFeedback.message}{' '}
                <span className="font-semibold text-[#334155]">
                  ({manualFeedback.program.shortName} —{' '}
                  {manualFeedback.program.branchName})
                </span>
              </span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onGoToManualBuilder}
                className="text-sm font-bold text-blue-800 hover:underline cursor-pointer whitespace-nowrap"
              >
                Open Manual Preference Builder →
              </button>
              <button
                type="button"
                onClick={onDismissFeedback}
                className="text-xs font-bold text-[#334155] hover:text-[#0F172A] cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>

          {manualFeedback.evaluation && (
            <div className="pt-2.5 border-t border-black/10 space-y-2">
              {manualFeedback.evaluation.status === 'good' ? (
                <div className="flex items-start gap-2.5 text-sm">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-emerald-950">
                      {manualFeedback.evaluation.headline}
                    </p>
                    <p className="text-[13px] font-medium text-emerald-900 mt-0.5">
                      {manualFeedback.evaluation.explanation}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {manualFeedback.evaluation.warnings.map((w) => (
                    <div key={w.id} className="flex items-start gap-2 text-sm">
                      {w.severity === 'red' ? (
                        <XCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <p className="font-bold">{w.title}</p>
                        <p className="text-[13px] font-medium opacity-90">
                          {w.explanation}
                        </p>
                      </div>
                    </div>
                  ))}
                  <p className="text-xs font-semibold opacity-80 pl-6">
                    This college has been kept in your Manual Preference List — you can
                    rearrange or remove choices anytime.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Main Split: Collapsible Left Sidebar + Results */}
      <div className="flex flex-col lg:flex-row gap-5 items-start">
        {/* Left Sidebar Filters */}
        {sidebarOpen ? (
          <aside className="w-full lg:w-[240px] shrink-0 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-100/90">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-blue-700" />
                <h2 className="font-display text-sm font-bold text-[#1E293B]">
                  Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-xs font-bold text-red-700 hover:text-red-800 inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>CLEAR ALL</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  className="p-1 text-[#334155] hover:text-[#0F172A] rounded cursor-pointer"
                  aria-label="Collapse filters sidebar"
                  title="Collapse sidebar"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-4 space-y-5 text-sm max-h-[calc(100vh-140px)] overflow-y-auto">
              {/* A. Admission Probability */}
              <div>
                <p className="text-[13px] font-bold text-[#1E293B] mb-2">
                  Admission Probability
                </p>
                <div className="space-y-1.5">
                  {PROBABILITY_OPTIONS.map((prob) => (
                    <label
                      key={prob}
                      className="flex items-center gap-2.5 text-[#0F172A] font-medium cursor-pointer hover:text-blue-700"
                    >
                      <input
                        type="checkbox"
                        checked={selectedProbs.includes(prob)}
                        onChange={() =>
                          toggleItem(selectedProbs, prob, setSelectedProbs)
                        }
                        className="w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                      />
                      <span>{prob}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-200 pt-4">
                <p className="text-[13px] font-bold text-[#1E293B] mb-2">
                  College Type
                </p>
                <div className="space-y-1.5">
                  {COLLEGE_TYPE_OPTIONS.map((type) => (
                    <label
                      key={type}
                      className="flex items-center gap-2.5 text-[#0F172A] font-medium cursor-pointer hover:text-blue-700"
                    >
                      <input
                        type="checkbox"
                        checked={selectedTypes.includes(type)}
                        onChange={() =>
                          toggleItem(selectedTypes, type, setSelectedTypes)
                        }
                        className="w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                      />
                      <span>{type}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-200 pt-4">
                <p className="text-[13px] font-bold text-[#1E293B] mb-2">
                  Course Duration
                </p>
                <div className="space-y-1.5">
                  {DURATION_OPTIONS.map((dur) => (
                    <label
                      key={dur}
                      className="flex items-center gap-2.5 text-[#0F172A] font-medium cursor-pointer hover:text-blue-700"
                    >
                      <input
                        type="checkbox"
                        checked={selectedDurations.includes(dur)}
                        onChange={() =>
                          toggleItem(selectedDurations, dur, setSelectedDurations)
                        }
                        className="w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                      />
                      <span>{dur}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-200 pt-4">
                <p className="text-[13px] font-bold text-[#1E293B] mb-2">Degree</p>
                <div className="space-y-1.5">
                  {DEGREE_OPTIONS.map((deg) => (
                    <label
                      key={deg}
                      className="flex items-center gap-2.5 text-[#0F172A] font-medium cursor-pointer hover:text-blue-700"
                    >
                      <input
                        type="checkbox"
                        checked={selectedDegrees.includes(deg)}
                        onChange={() =>
                          toggleItem(selectedDegrees, deg, setSelectedDegrees)
                        }
                        className="w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                      />
                      <span>{deg}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-200 pt-4">
                <p className="text-[13px] font-bold text-[#1E293B] mb-2">
                  Branch Types
                </p>
                <div className="space-y-1.5">
                  {BRANCH_GROUP_OPTIONS.map((bg) => (
                    <label
                      key={bg}
                      className="flex items-start gap-2.5 text-[#0F172A] font-medium cursor-pointer hover:text-blue-700"
                    >
                      <input
                        type="checkbox"
                        checked={selectedBranchGroups.includes(bg)}
                        onChange={() =>
                          toggleItem(selectedBranchGroups, bg, setSelectedBranchGroups)
                        }
                        className="w-4 h-4 mt-0.5 rounded border-slate-300 text-blue-700 focus:ring-blue-600 shrink-0"
                      />
                      <span className="leading-snug">{bg}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-200 pt-4">
                <label
                  htmlFor="filter-college-state"
                  className="block text-[13px] font-bold text-[#1E293B] mb-2"
                >
                  College State
                </label>
                <select
                  id="filter-college-state"
                  value={selectedState}
                  onChange={(e) => setSelectedState(e.target.value)}
                  className="w-full px-3 py-2 text-sm text-[#0F172A] bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="ALL">All States & UTs</option>
                  {INDIAN_STATES_AND_UTS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="border-t border-slate-200 pt-4">
                <p className="text-[13px] font-bold text-[#1E293B] mb-2">
                  College Preferences
                </p>
                <div className="space-y-1.5">
                  <label className="flex items-center gap-2.5 text-[#0F172A] font-medium cursor-pointer">
                    <input
                      type="radio"
                      name="collegePrefScope"
                      checked={collegePrefScope === 'all'}
                      onChange={() => setCollegePrefScope('all')}
                      className="w-4 h-4 text-blue-700 focus:ring-blue-600"
                    />
                    <span>All eligible colleges</span>
                  </label>
                  <label className="flex items-center gap-2.5 text-[#0F172A] font-medium cursor-pointer">
                    <input
                      type="radio"
                      name="collegePrefScope"
                      checked={collegePrefScope === 'govt'}
                      onChange={() => setCollegePrefScope('govt')}
                      className="w-4 h-4 text-blue-700 focus:ring-blue-600"
                    />
                    <span>Government only</span>
                  </label>
                </div>
              </div>
            </div>
          </aside>
        ) : (
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-[#0F172A] hover:bg-slate-50 inline-flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4 text-blue-700" />
            <span>Show Filters</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        )}

        {/* Main Content Area */}
        <div className="flex-1 min-w-0 space-y-5">
          {/* Search + Quick Filters */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3.5">
            <div className="relative">
              <Search className="w-4 h-4 text-[#334155] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by college name or branch..."
                className="w-full pl-10 pr-4 py-2.5 text-[15px] text-[#0F172A] placeholder:text-[#334155]/75 bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[13px] font-bold text-[#334155] mr-1">
                Quick Filters:
              </span>
              {(
                [
                  { key: 'top5_nits', label: 'Top 5 NITs' },
                  { key: 'top10_nits', label: 'Top 10 NITs' },
                  { key: 'cs_it', label: 'CS & IT Branches' },
                  { key: 'core', label: 'Core Branches' },
                  { key: 'near_domicile', label: 'Near My Domicile State' },
                  { key: 'high_prob', label: 'High Probability Colleges' },
                ] as { key: QuickFilterKey; label: string }[]
              ).map((qf) => {
                const active = activeQuickFilters.includes(qf.key);
                return (
                  <button
                    key={qf.key}
                    type="button"
                    onClick={() => toggleQuickFilter(qf.key)}
                    className={`px-3 py-1.5 rounded-lg text-[13px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-blue-700 text-white border-blue-700'
                        : 'bg-white text-[#0F172A] border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {qf.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Important Information Panel */}
          <div className="bg-blue-50/80 border border-blue-200 rounded-xl p-4 flex items-start gap-3">
            <Info className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
            <div className="text-[13px] text-[#334155] space-y-1">
              <p className="font-bold text-[#0F172A]">
                Important Admission & Prototype Information
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1">
                <span>• Predictions use illustrative previous-year JoSAA opening/closing ranks.</span>
                <span>• Admission probability is estimated, not guaranteed.</span>
                <span>• Cutoffs vary by category, gender pool, and Home/Other State quota.</span>
                <span>• Placement & fee figures reflect illustrative 2024–25 prototype data.</span>
              </div>
            </div>
          </div>

          {/* Results Summary Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#334155]">
            <p className="tabular-nums font-medium">
              Showing{' '}
              <strong className="text-[#0F172A] font-bold">
                {groupedColleges.length}
              </strong>{' '}
              institutes and{' '}
              <strong className="text-[#0F172A] font-bold">
                {filteredPrograms.length}
              </strong>{' '}
              eligible branches ({highCount} High · {mediumCount} Medium probability)
            </p>
            <p className="text-[13px] font-medium text-[#334155]">
              Click any institute or branch for full cutoffs, placements & fee breakdown
            </p>
          </div>

          {/* College-Grouped Results Cards */}
          {groupedColleges.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-3">
              <p className="font-display text-lg font-bold text-[#0F172A]">
                No college options match the current filters
              </p>
              <p className="text-sm text-[#334155] max-w-md mx-auto">
                Try clearing one or more branch, state, or probability filters to view
                more eligible institutes.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Desktop Sticky Column Header Bar (No horizontal scroll) */}
              <div className="hidden lg:flex items-center bg-slate-100/95 border border-slate-300 rounded-xl px-4 xl:px-5 py-3 text-[13px] xl:text-[14px] font-bold text-[#1E293B]">
                <div className="w-[215px] xl:w-[235px] shrink-0 pr-4">
                  College Name & Info
                </div>
                <div className="flex-1 min-w-0 grid grid-cols-[minmax(95px,1.1fr)_62px_94px_48px_86px_126px_92px] min-[1360px]:grid-cols-[minmax(108px,1.2fr)_66px_100px_52px_88px_132px_146px] gap-1.5 min-[1360px]:gap-2 items-center">
                  <div>Branch</div>
                  <div className="text-right">Avg. Pkg</div>
                  <div className="text-right whitespace-nowrap">College Fees</div>
                  <div className="text-right">Placed</div>
                  <div>Probability</div>
                  <div className="text-right">Open / Close</div>
                  <div className="text-right">Manual List</div>
                </div>
              </div>

              {/* Grouped College Cards */}
              {groupedColleges.map((group) => {
                const firstProg = group.branches[0];
                return (
                  <article
                    key={group.collegeName}
                    className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs hover:border-slate-300 transition-colors"
                  >
                    <div className="flex flex-col lg:flex-row">
                      {/* Left Side: College Identity Panel */}
                      <div className="lg:w-[225px] xl:w-[245px] shrink-0 bg-slate-50/75 border-b lg:border-b-0 lg:border-r border-slate-200 p-4 sm:p-5 flex flex-col justify-between gap-4">
                        <div className="space-y-3">
                          <div className="flex items-start gap-3">
                            <CollegeEmblem
                              crestCode={group.crestCode}
                              collegeType={group.collegeType}
                              collegeName={group.collegeName}
                            />
                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() => onSelectProgram(firstProg, 'overview')}
                                className="text-left group cursor-pointer"
                              >
                                <h3 className="font-display text-[17px] xl:text-[18px] font-bold text-[#0F172A] group-hover:text-blue-700 leading-snug">
                                  {group.shortName}
                                </h3>
                              </button>
                              <p className="text-[13px] font-medium text-[#334155] leading-snug mt-0.5">
                                {group.collegeName}
                              </p>
                            </div>
                          </div>

                          <div className="space-y-1.5 text-[13px] text-[#334155] font-medium">
                            <p className="flex items-center gap-1.5 text-[#0F172A] font-semibold">
                              <MapPin className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                              <span>
                                {group.city}, {group.state}
                              </span>
                            </p>
                            <p className="tabular-nums">
                              {group.collegeType}
                              {group.nirfRank
                                ? ` · NIRF #${group.nirfRank}`
                                : ' · NIRF Emerging'}
                            </p>
                            <p>Quota: {group.seatPoolShort}</p>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-blue-50 text-blue-800 border border-blue-200 tabular-nums">
                            {group.branches.length}{' '}
                            {group.branches.length === 1
                              ? 'Eligible Branch'
                              : 'Eligible Branches'}
                          </span>
                          <button
                            type="button"
                            onClick={() => onSelectProgram(firstProg, 'overview')}
                            className="text-xs font-bold text-blue-700 hover:underline cursor-pointer whitespace-nowrap"
                          >
                            Campus Info
                          </button>
                        </div>
                      </div>

                      {/* Right Side: Branch Sub-Rows */}
                      <div className="flex-1 min-w-0 divide-y divide-slate-200">
                        {/* Mobile/Tablet Sub-header inside card */}
                        <div className="lg:hidden bg-slate-100/90 px-4 py-2.5 border-b border-slate-200 text-xs font-bold text-[#1E293B]">
                          Matching Branches ({group.branches.length})
                        </div>

                        {group.branches.map((prog) => {
                          const isInManual = manualIds.includes(prog.id);

                          return (
                            <div
                              key={prog.id}
                              className="px-4 sm:px-5 py-3.5 hover:bg-blue-50/35 transition-colors"
                            >
                              {/* Desktop Grid Row — fits cleanly without horizontal scroll */}
                              <div className="hidden lg:grid grid-cols-[minmax(95px,1.1fr)_62px_94px_48px_86px_126px_92px] min-[1360px]:grid-cols-[minmax(108px,1.2fr)_66px_100px_52px_88px_132px_146px] gap-1.5 min-[1360px]:gap-2 items-center">
                                {/* Branch Name */}
                                <div className="min-w-0 pr-1">
                                  <button
                                    type="button"
                                    onClick={() => onSelectProgram(prog, 'overview')}
                                    className="text-left group cursor-pointer block"
                                  >
                                    <p className="text-[15px] font-semibold text-[#0F172A] group-hover:text-blue-700 leading-snug">
                                      {prog.branchShort}
                                    </p>
                                    <p className="text-[13px] font-medium text-[#334155] leading-snug truncate">
                                      {prog.degree} · {prog.duration}
                                    </p>
                                  </button>
                                </div>

                                {/* Avg Package */}
                                <div className="text-right font-mono tabular-nums text-[15px] font-bold text-[#0F172A] whitespace-nowrap">
                                  ₹{prog.branchAvgPackageLpa}L
                                </div>

                                {/* College Fees */}
                                <div className="text-right font-mono tabular-nums text-[14px] min-[1360px]:text-[15px] font-bold text-[#0F172A] whitespace-nowrap">
                                  ₹{(prog.fees.estimatedTotal / 100000).toFixed(1)} Lakhs
                                </div>

                                {/* Placement % */}
                                <div className="text-right font-mono tabular-nums text-[15px] font-bold text-[#0F172A] whitespace-nowrap">
                                  {prog.branchPlacementPct}%
                                </div>

                                {/* Probability */}
                                <div>{renderProbBadge(prog.probability)}</div>

                                {/* Opening / Closing Rank */}
                                <div className="text-right">
                                  <p className="font-mono tabular-nums text-[15px] font-bold text-[#0F172A] whitespace-nowrap">
                                    {prog.adjustedOpeningRank.toLocaleString('en-IN')}–
                                    {prog.adjustedClosingRank.toLocaleString('en-IN')}
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() => onOpenRoundWiseModal(prog)}
                                    className="text-xs font-bold text-blue-700 hover:underline cursor-pointer whitespace-nowrap"
                                  >
                                    View Round-wise Details →
                                  </button>
                                </div>

                                {/* + Add to Manual List */}
                                <div className="text-right">
                                  <button
                                    type="button"
                                    onClick={() => onAddToManualPreference(prog)}
                                    title={
                                      isInManual
                                        ? 'Already added to Manual Preference List'
                                        : 'Add to Manual Preference List'
                                    }
                                    className={`inline-flex items-center justify-center gap-1 px-2.5 min-[1360px]:px-3 py-1.5 rounded-lg text-[13px] font-bold border transition-colors whitespace-nowrap cursor-pointer ${
                                      isInManual
                                        ? 'bg-emerald-700 text-white border-emerald-700 hover:bg-emerald-800'
                                        : 'bg-white text-blue-700 border-blue-400 hover:bg-blue-50'
                                    }`}
                                  >
                                    {isInManual ? (
                                      <>
                                        <Check className="w-3.5 h-3.5 shrink-0" />
                                        <span>Added</span>
                                      </>
                                    ) : (
                                      <>
                                        <Plus className="w-3.5 h-3.5 shrink-0" />
                                        <span>
                                          Add
                                          <span className="hidden min-[1360px]:inline">
                                            {' '}
                                            to Manual List
                                          </span>
                                        </span>
                                      </>
                                    )}
                                  </button>
                                </div>
                              </div>

                              {/* Mobile / Tablet Responsive Sub-Row */}
                              <div className="lg:hidden space-y-3">
                                <div className="flex items-start justify-between gap-3">
                                  <button
                                    type="button"
                                    onClick={() => onSelectProgram(prog, 'overview')}
                                    className="text-left cursor-pointer"
                                  >
                                    <p className="text-[15px] font-semibold text-[#0F172A]">
                                      {prog.branchName}
                                    </p>
                                    <p className="text-[13px] font-medium text-[#334155]">
                                      {prog.degree} · {prog.duration}
                                    </p>
                                  </button>
                                  {renderProbBadge(prog.probability)}
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                                  <div>
                                    <p className="text-xs font-bold text-[#334155]">
                                      Avg. Package
                                    </p>
                                    <p className="font-mono tabular-nums text-[15px] font-bold text-[#0F172A]">
                                      ₹{prog.branchAvgPackageLpa} LPA
                                    </p>
                                  </div>
                                  <div>
                                    <p className="text-xs font-bold text-[#334155]">
                                      College Fees
                                    </p>
                                    <p className="font-mono tabular-nums text-[15px] font-bold text-[#0F172A]">
                                      ₹{(prog.fees.estimatedTotal / 100000).toFixed(1)} Lakhs
                                    </p>
                                  </div>
                                  <div>
                                    <p className="text-xs font-bold text-[#334155]">
                                      Placement %
                                    </p>
                                    <p className="font-mono tabular-nums text-[15px] font-bold text-[#0F172A]">
                                      {prog.branchPlacementPct}%
                                    </p>
                                  </div>
                                  <div>
                                    <p className="text-xs font-bold text-[#334155]">
                                      Opening / Closing
                                    </p>
                                    <p className="font-mono tabular-nums text-[15px] font-bold text-[#0F172A]">
                                      {prog.adjustedOpeningRank.toLocaleString('en-IN')}–
                                      {prog.adjustedClosingRank.toLocaleString('en-IN')}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                                  <button
                                    type="button"
                                    onClick={() => onOpenRoundWiseModal(prog)}
                                    className="text-[13px] font-bold text-blue-700 hover:underline cursor-pointer"
                                  >
                                    View Round-wise Details →
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onAddToManualPreference(prog)}
                                    className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg text-[13px] font-bold border cursor-pointer ${
                                      isInManual
                                        ? 'bg-emerald-700 text-white border-emerald-700 hover:bg-emerald-800'
                                        : 'bg-white text-blue-700 border-blue-400 hover:bg-blue-50'
                                    }`}
                                  >
                                    {isInManual ? (
                                      <>
                                        <Check className="w-3.5 h-3.5" />
                                        <span>Added</span>
                                      </>
                                    ) : (
                                      <>
                                        <Plus className="w-3.5 h-3.5" />
                                        <span>Add to Manual List</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Embedded Expert Counselling Prompt Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-bold text-red-700">
                1-on-1 Expert Guidance · ₹300 / Session
              </p>
              <h3 className="font-display text-lg font-bold text-[#0F172A]">
                Need Personal Guidance? Talk to a JEE Counselling Expert
              </h3>
              <p className="text-sm text-[#334155]">
                Get your rank possibilities, branch vs college trade-offs, and JoSAA/CSAB
                choice locking reviewed personally.
              </p>
            </div>
            <button
              type="button"
              onClick={onBookCounselling}
              className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg inline-flex items-center gap-2 shrink-0 cursor-pointer whitespace-nowrap"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Book One-to-One Session – ₹300</span>
            </button>
          </div>

          {/* My Admission Journey Tracker inside main dashboard */}
          {journeyTrackerNode}
        </div>
      </div>

      {/* Floating Immediate Alert Notification (visible even when scrolled down) */}
      {manualFeedback && (
        <div
          className={`fixed bottom-5 right-5 z-40 w-[calc(100vw-2.5rem)] max-w-md rounded-2xl border p-4 shadow-2xl ${
            manualFeedback.isDuplicate
              ? 'bg-white border-slate-300 text-[#0F172A]'
              : manualFeedback.evaluation?.status === 'mismatch'
              ? 'bg-red-50 border-red-300 text-red-950'
              : manualFeedback.evaluation?.status === 'warning'
              ? 'bg-amber-50 border-amber-300 text-amber-950'
              : 'bg-emerald-50 border-emerald-300 text-emerald-950'
          }`}
          role="alert"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              {manualFeedback.isDuplicate ? (
                <Info className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
              ) : manualFeedback.evaluation?.status === 'mismatch' ? (
                <XCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
              ) : manualFeedback.evaluation?.status === 'warning' ? (
                <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1">
                <p className="text-sm font-bold">{manualFeedback.message}</p>
                <p className="text-xs font-semibold text-[#334155]">
                  {manualFeedback.program.shortName} —{' '}
                  {manualFeedback.program.branchName}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onDismissFeedback}
              className="p-1 rounded-lg hover:bg-black/5 text-[#334155] cursor-pointer shrink-0"
              aria-label="Close notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {manualFeedback.evaluation && (
            <div className="mt-2.5 pt-2.5 border-t border-black/10 space-y-1.5 text-xs">
              <p className="font-bold">{manualFeedback.evaluation.headline}</p>
              <p className="font-medium opacity-90 leading-relaxed">
                {manualFeedback.evaluation.explanation}
              </p>
            </div>
          )}

          <div className="mt-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onGoToManualBuilder}
              className="text-xs font-bold text-blue-800 hover:underline cursor-pointer"
            >
              View Manual Preference List ({manualIds.length}) →
            </button>
            <button
              type="button"
              onClick={onDismissFeedback}
              className="text-xs font-semibold text-[#334155] hover:text-[#0F172A] cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
