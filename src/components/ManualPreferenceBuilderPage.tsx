import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  CheckCircle2,
  Download,
  Edit3,
  GripVertical,
  HelpCircle,
  Info,
  MapPin,
  PhoneCall,
  Plus,
  Search,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  BudgetBand,
  CollegeType,
  ManualHomeStatePref,
  ManualLocationPref,
  ManualPlacementPriority,
  ManualPreferenceChoice,
  ManualPriority,
  ManualRequirements,
  PredictedProgram,
  ProbabilityLevel,
  StudentProfile,
} from '../types/college';
import { evaluateManualOrder } from '../utils/manualPreferenceEvaluator';
import { CollegeEmblem } from './CollegeEmblem';
import { CutoffDetailsModal } from './CutoffDetailsModal';

const BRANCH_OPTIONS = [
  'Computer Science',
  'Information Technology',
  'Artificial Intelligence',
  'Data Science',
  'Electronics & Communication',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Chemical Engineering',
  'Other branches',
];

const LOCATION_OPTIONS: ManualLocationPref[] = [
  'Anywhere in India',
  'North India',
  'South India',
  'East India',
  'West India',
  'Home State',
];

const COLLEGE_TYPE_OPTIONS: CollegeType[] = [
  'IIT',
  'NIT',
  'IIIT',
  'GFTI',
  'Other Government Colleges',
];

const BUDGET_OPTIONS: BudgetBand[] = [
  'Under ₹5 Lakh',
  '₹5–10 Lakh',
  '₹10–15 Lakh',
  '₹15–20 Lakh',
  'No Budget Restriction',
];

const PLACEMENT_PRIORITY_OPTIONS: ManualPlacementPriority[] = [
  'High Package Focus',
  'High Placement % Focus',
  'Balanced Placements & Academics',
];

const ADDITIONAL_PREF_OPTIONS = [
  'Government Colleges Only',
  'Hostel Required',
  '4-Year Course Only',
  'Near Home State',
  'Good Campus Life',
];

interface ManualPreferenceBuilderPageProps {
  profile: StudentProfile;
  requirements: ManualRequirements | null;
  manualChoices: ManualPreferenceChoice[];
  allPrograms: PredictedProgram[];
  pendingProgram: PredictedProgram | null;
  justSavedMessage: string | null;
  onDismissSavedMessage: () => void;
  onSaveRequirements: (req: ManualRequirements) => void;
  onAddProgram: (program: PredictedProgram) => void;
  onRemoveProgram: (id: string) => void;
  onReorderPrograms: (nextPrograms: PredictedProgram[]) => void;
  onClearList: () => void;
  onGoToPredictor: () => void;
  onSubmitForExpertReview: () => void;
}

export const ManualPreferenceBuilderPage: React.FC<
  ManualPreferenceBuilderPageProps
> = ({
  profile,
  requirements,
  manualChoices,
  allPrograms,
  pendingProgram,
  justSavedMessage,
  onDismissSavedMessage,
  onSaveRequirements,
  onAddProgram,
  onRemoveProgram,
  onReorderPrograms,
  onClearList,
  onGoToPredictor,
  onSubmitForExpertReview,
}) => {
  const [isEditingRequirements, setIsEditingRequirements] = useState(
    requirements === null
  );

  // Requirement form local state
  const [priority, setPriority] = useState<ManualPriority>(
    requirements?.priority ?? 'Balanced'
  );
  const [preferredBranches, setPreferredBranches] = useState<string[]>(
    requirements?.preferredBranches ?? [
      'Computer Science',
      'Information Technology',
      'Electronics & Communication',
    ]
  );
  const [locationPreference, setLocationPreference] = useState<ManualLocationPref>(
    requirements?.locationPreference ?? 'Anywhere in India'
  );
  const [homeStatePreference, setHomeStatePreference] =
    useState<ManualHomeStatePref>(
      requirements?.homeStatePreference ?? 'Any State'
    );
  const [preferredCollegeTypes, setPreferredCollegeTypes] = useState<CollegeType[]>(
    requirements?.preferredCollegeTypes ?? ['IIT', 'NIT', 'IIIT', 'GFTI']
  );
  const [budget, setBudget] = useState<BudgetBand>(
    requirements?.budget ?? '₹10–15 Lakh'
  );
  const [placementPriority, setPlacementPriority] =
    useState<ManualPlacementPriority>(
      requirements?.placementPriority ?? 'Balanced Placements & Academics'
    );
  const [additionalRequirements, setAdditionalRequirements] = useState<string[]>(
    requirements?.additionalRequirements ?? ['Hostel Required']
  );
  const [formError, setFormError] = useState<string | null>(null);

  // List interaction states
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [openWhyIds, setOpenWhyIds] = useState<Record<string, boolean>>({});
  const [showOrderWhy, setShowOrderWhy] = useState(false);
  const [manualSearch, setManualSearch] = useState('');
  const [selectedAddId, setSelectedAddId] = useState('');
  const [localAddNotice, setLocalAddNotice] = useState<string | null>(null);
  const [cutoffModalProgram, setCutoffModalProgram] =
    useState<PredictedProgram | null>(null);

  const manualPrograms = useMemo(
    () => manualChoices.map((c) => c.program),
    [manualChoices]
  );

  const toggleItem = <T,>(
    list: T[],
    item: T,
    setter: React.Dispatch<React.SetStateAction<T[]>>
  ) => {
    setter(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  };

  const handleOpenEditRequirements = () => {
    if (requirements) {
      setPriority(requirements.priority);
      setPreferredBranches(requirements.preferredBranches);
      setLocationPreference(requirements.locationPreference);
      setHomeStatePreference(requirements.homeStatePreference ?? 'Any State');
      setPreferredCollegeTypes(requirements.preferredCollegeTypes);
      setBudget(requirements.budget);
      setPlacementPriority(
        requirements.placementPriority ?? 'Balanced Placements & Academics'
      );
      setAdditionalRequirements(requirements.additionalRequirements);
    }
    setFormError(null);
    setIsEditingRequirements(true);
  };

  const handleSubmitRequirements = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (preferredBranches.length === 0) {
      setFormError('Please select at least one preferred branch.');
      return;
    }
    if (preferredCollegeTypes.length === 0) {
      setFormError('Please select at least one preferred college type.');
      return;
    }

    onSaveRequirements({
      priority,
      preferredBranches,
      locationPreference,
      homeStatePreference,
      preferredCollegeTypes,
      budget,
      placementPriority,
      additionalRequirements,
    });
    setIsEditingRequirements(false);
  };

  const orderAlert = useMemo(() => {
    if (!requirements) return null;
    return evaluateManualOrder(manualPrograms, requirements, profile);
  }, [manualPrograms, requirements, profile]);

  const summary = useMemo(() => {
    const totalChoices = manualChoices.length;
    const uniqueColleges = new Set(manualChoices.map((c) => c.program.collegeName))
      .size;
    const goodMatches = manualChoices.filter(
      (c) => c.evaluation.status === 'good'
    ).length;
    const reviewItems = totalChoices - goodMatches;

    let alignmentLabel = 'Not Started';
    let alignmentTone = 'bg-slate-100 text-[#334155] border-slate-300';
    let alignmentKind: 'idle' | 'good' | 'warn' | 'bad' = 'idle';

    if (!requirements) {
      alignmentLabel = 'Set Requirements';
    } else if (totalChoices === 0) {
      alignmentLabel = 'Ready to Build';
      alignmentTone = 'bg-blue-50 text-blue-900 border-blue-200';
    } else {
      const ratio = goodMatches / totalChoices;
      if (ratio >= 0.75 && !orderAlert) {
        alignmentLabel = 'Strong Alignment';
        alignmentTone = 'bg-emerald-50 text-emerald-900 border-emerald-300';
        alignmentKind = 'good';
      } else if (ratio >= 0.4) {
        alignmentLabel = 'Moderate Alignment';
        alignmentTone = 'bg-amber-50 text-amber-950 border-amber-300';
        alignmentKind = 'warn';
      } else {
        alignmentLabel = 'Needs Review';
        alignmentTone = 'bg-red-50 text-red-900 border-red-300';
        alignmentKind = 'bad';
      }
    }

    return {
      uniqueColleges,
      totalChoices,
      goodMatches,
      reviewItems,
      alignmentLabel,
      alignmentTone,
      alignmentKind,
    };
  }, [manualChoices, orderAlert, requirements]);

  const availableToAdd = useMemo(
    () =>
      allPrograms.filter((p) => !manualPrograms.some((m) => m.id === p.id)),
    [allPrograms, manualPrograms]
  );

  const searchMatches = useMemo(() => {
    const q = manualSearch.trim().toLowerCase();
    if (!q) return [];
    return availableToAdd
      .filter((p) =>
        `${p.collegeName} ${p.shortName} ${p.branchName} ${p.branchShort} ${p.city} ${p.state}`
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 6);
  }, [availableToAdd, manualSearch]);

  const handleManualAdd = (prog: PredictedProgram) => {
    onAddProgram(prog);
    setLocalAddNotice(`Added ${prog.shortName} — ${prog.branchName} to your list.`);
    setManualSearch('');
    setSelectedAddId('');
  };

  const handleSelectDropdownAdd = () => {
    if (!selectedAddId) return;
    const found = allPrograms.find((p) => p.id === selectedAddId);
    if (found) {
      handleManualAdd(found);
    }
  };

  const toggleWhy = (id: string) => {
    setOpenWhyIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleMove = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= manualPrograms.length) return;
    const copy = [...manualPrograms];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    onReorderPrograms(copy);
  };

  const handleDragStart = (idx: number) => setDragIdx(idx);

  const handleDragOver = (e: React.DragEvent, idx: number) => {
    e.preventDefault();
    if (dragIdx === null || dragIdx === idx) return;
    const copy = [...manualPrograms];
    const [dragged] = copy.splice(dragIdx, 1);
    copy.splice(idx, 0, dragged);
    setDragIdx(idx);
    onReorderPrograms(copy);
  };

  const handleDragEnd = () => setDragIdx(null);

  const renderProbBadge = (prob: ProbabilityLevel) => {
    if (prob === 'High') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[13px] font-bold bg-emerald-50 text-emerald-900 border border-emerald-300 whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
          High
        </span>
      );
    }
    if (prob === 'Medium') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[13px] font-bold bg-amber-50 text-amber-950 border border-amber-300 whitespace-nowrap">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
          Medium
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[13px] font-bold bg-red-50 text-red-900 border border-red-300 whitespace-nowrap">
        <XCircle className="w-3.5 h-3.5 text-red-700 shrink-0" />
        Low
      </span>
    );
  };

  const showRequirementsForm = !requirements || isEditingRequirements;

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 space-y-8">
      {/* Print-only Header */}
      <div className="hidden print-only border-b border-slate-300 pb-4">
        <h1 className="font-display text-2xl font-bold text-[#0F172A]">
          PW JEE College Predictor — Manual Preference Builder List
        </h1>
        <p className="text-sm text-[#334155] mt-1">
          Student: {profile.fullName} · JEE Main Rank:{' '}
          {profile.jeeMainRank.toLocaleString('en-IN')} · Category: {profile.category} ·
          Domicile: {profile.domicileState} · Total Choices: {manualPrograms.length}
        </p>
        <p className="text-xs text-[#334155] mt-1">
          Illustrative prototype preference list. Students retain full control over final
          JoSAA choice ordering.
        </p>
      </div>

      {/* Page Heading & Top Summary */}
      <header className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6 no-print">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
          <div className="space-y-2.5 max-w-4xl">
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] tracking-tight text-balance">
              Build Your Own College Preference List
            </h1>
            <p className="text-base sm:text-[17px] text-[#334155] leading-relaxed">
              Select your requirements, add your preferred colleges and branches, arrange
              them in your own order, and get personalized suggestions while building your
              list.
            </p>
          </div>

          <button
            type="button"
            onClick={onGoToPredictor}
            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-[#0F172A] text-sm font-bold rounded-lg inline-flex items-center gap-2 shrink-0 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 text-blue-700" />
            <span>Back to College Results</span>
          </button>
        </div>

        {/* Section 6 Top Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 pt-2 border-t border-slate-200">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <p className="text-sm font-semibold text-[#334155]">
              Total Colleges Added
            </p>
            <p className="font-mono tabular-nums text-2xl font-bold text-[#0F172A]">
              {summary.uniqueColleges}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <p className="text-sm font-semibold text-[#334155]">
              Branch Combinations
            </p>
            <p className="font-mono tabular-nums text-2xl font-bold text-[#0F172A]">
              {summary.totalChoices}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-emerald-50/80 border border-emerald-200 space-y-1">
            <p className="text-sm font-semibold text-emerald-900">Good Matches</p>
            <p className="font-mono tabular-nums text-2xl font-bold text-emerald-800">
              {summary.goodMatches}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200 space-y-1">
            <p className="text-sm font-semibold text-amber-950">
              Items Requiring Review
            </p>
            <p className="font-mono tabular-nums text-2xl font-bold text-amber-900">
              {summary.reviewItems}
            </p>
          </div>
          <div
            className={`col-span-2 sm:col-span-1 p-4 rounded-xl border space-y-1 flex flex-col justify-center ${summary.alignmentTone}`}
          >
            <p className="text-sm font-semibold">Overall Alignment</p>
            <div className="flex items-center gap-1.5 font-display text-lg font-bold">
              {summary.alignmentKind === 'good' && (
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
              )}
              {summary.alignmentKind === 'warn' && (
                <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0" />
              )}
              {summary.alignmentKind === 'bad' && (
                <XCircle className="w-5 h-5 text-red-700 shrink-0" />
              )}
              <span>{summary.alignmentLabel}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Confirmation Notice After Saving Requirements + Auto-Adding Pending Choice */}
      {justSavedMessage && (
        <div
          className="rounded-xl border border-emerald-300 bg-emerald-50 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print"
          role="status"
        >
          <div className="flex items-center gap-3 text-[15px] font-semibold text-emerald-950">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
            <span>{justSavedMessage}</span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onGoToPredictor}
              className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold rounded-lg cursor-pointer whitespace-nowrap"
            >
              Return to College Results →
            </button>
            <button
              type="button"
              onClick={onDismissSavedMessage}
              className="text-sm font-semibold text-[#334155] hover:text-[#0F172A] cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* FIRST SECTION – SET YOUR REQUIREMENTS */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden no-print">
        <div className="px-6 sm:px-8 py-5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A]">
              Step 1: Set Your Requirements
            </h2>
            <p className="text-[15px] text-[#334155] mt-1">
              Live suggestions will evaluate every college and branch you add against
              these personal preferences.
            </p>
          </div>
          {requirements && !showRequirementsForm && (
            <button
              type="button"
              onClick={handleOpenEditRequirements}
              className="px-4 py-2.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-sm font-bold text-blue-700 inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Edit3 className="w-4 h-4" />
              <span>Edit Requirements</span>
            </button>
          )}
        </div>

        {/* Compact Summary When Saved */}
        {requirements && !showRequirementsForm ? (
          <div className="p-6 sm:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 text-[15px]">
            <div>
              <p className="text-xs font-bold text-[#334155] mb-1">
                College vs Branch Priority
              </p>
              <p className="font-bold text-[#0F172A]">{requirements.priority}</p>
            </div>
            <div>
              <p className="text-xs font-bold text-[#334155] mb-1">
                Location &amp; Home State
              </p>
              <p className="font-bold text-[#0F172A]">
                {requirements.locationPreference === 'Home State'
                  ? `Home State (${profile.domicileState})`
                  : requirements.locationPreference}
                {requirements.homeStatePreference === 'Prefer Home State' &&
                requirements.locationPreference !== 'Home State'
                  ? ` · Prefer ${profile.domicileState}`
                  : ''}
              </p>
            </div>
            <div>
              <p className="text-xs font-bold text-[#334155] mb-1">Course Budget</p>
              <p className="font-bold text-[#0F172A]">{requirements.budget}</p>
            </div>
            <div>
              <p className="text-xs font-bold text-[#334155] mb-1">
                Placement Priority
              </p>
              <p className="font-bold text-[#0F172A]">
                {requirements.placementPriority ?? 'Balanced Placements & Academics'}
              </p>
            </div>
            <div className="md:col-span-2">
              <p className="text-xs font-bold text-[#334155] mb-1">
                Preferred Branches
              </p>
              <p className="font-semibold text-[#0F172A]">
                {requirements.preferredBranches.join(', ')}
              </p>
            </div>
            <div>
              <p className="text-xs font-bold text-[#334155] mb-1">
                Preferred College Types
              </p>
              <p className="font-semibold text-[#0F172A]">
                {requirements.preferredCollegeTypes.join(', ')}
              </p>
            </div>
            <div>
              <p className="text-xs font-bold text-[#334155] mb-1">
                Other Requirements
              </p>
              <p className="font-semibold text-[#0F172A]">
                {requirements.additionalRequirements.length > 0
                  ? requirements.additionalRequirements.join(', ')
                  : 'None selected'}
              </p>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmitRequirements}
            className="p-6 sm:p-8 space-y-7"
          >
            {pendingProgram && (
              <div className="flex items-start gap-3 p-4 rounded-xl bg-blue-50 border border-blue-200 text-[15px] text-[#0F172A]">
                <Info className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
                <span>
                  Set your requirements first before adding colleges. Once you save,{' '}
                  <strong>
                    {pendingProgram.shortName} — {pendingProgram.branchName}
                  </strong>{' '}
                  will be added automatically to your Manual Preference List.
                </span>
              </div>
            )}

            {formError && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-[15px] font-medium text-red-900">
                <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            {/* College vs Branch Priority */}
            <div className="space-y-3">
              <p className="text-[15px] font-bold text-[#0F172A]">
                1. College vs Branch Priority
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(
                  [
                    {
                      value: 'College First',
                      desc: 'Prefer top-ranked institutes even if branch choices vary.',
                    },
                    {
                      value: 'Branch First',
                      desc: 'Prefer your chosen branches above institute ranking.',
                    },
                    {
                      value: 'Balanced',
                      desc: 'Balance institute reputation, branch choice, location, and budget.',
                    },
                  ] as { value: ManualPriority; desc: string }[]
                ).map((opt) => {
                  const active = priority === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setPriority(opt.value)}
                      className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-blue-700 text-white border-blue-700'
                          : 'bg-white text-[#0F172A] border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <p className="text-[15px] font-bold">{opt.value}</p>
                      <p
                        className={`text-sm mt-1 leading-snug ${
                          active ? 'text-blue-100' : 'text-[#334155]'
                        }`}
                      >
                        {opt.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Preferred Branches */}
            <div className="space-y-3 pt-2 border-t border-slate-200">
              <p className="text-[15px] font-bold text-[#0F172A]">
                2. Preferred Branches{' '}
                <span className="font-normal text-[#334155]">
                  (Select all that interest you)
                </span>
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                {BRANCH_OPTIONS.map((br) => {
                  const active = preferredBranches.includes(br);
                  return (
                    <button
                      key={br}
                      type="button"
                      onClick={() =>
                        toggleItem(preferredBranches, br, setPreferredBranches)
                      }
                      className={`px-3.5 py-2.5 rounded-lg border text-left text-sm font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        active
                          ? 'bg-blue-50 border-blue-600 text-blue-950'
                          : 'bg-white border-slate-300 text-[#0F172A] hover:bg-slate-50'
                      }`}
                    >
                      <span>{br}</span>
                      {active && (
                        <Check className="w-4 h-4 text-blue-700 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Location, Home State, Budget & Placement Priority */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-slate-200">
              <div className="space-y-2">
                <label
                  htmlFor="builder-location-pref"
                  className="block text-[15px] font-bold text-[#0F172A]"
                >
                  3. Location Preference
                </label>
                <select
                  id="builder-location-pref"
                  value={locationPreference}
                  onChange={(e) =>
                    setLocationPreference(e.target.value as ManualLocationPref)
                  }
                  className="w-full px-3.5 py-3 text-[15px] font-medium text-[#0F172A] bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  {LOCATION_OPTIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc === 'Home State'
                        ? `Home State Only (${profile.domicileState})`
                        : loc}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <p className="text-[15px] font-bold text-[#0F172A]">
                  4. Home State Preference ({profile.domicileState})
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {(
                    [
                      {
                        value: 'Any State',
                        label: 'Any State (OS / AI)',
                      },
                      {
                        value: 'Prefer Home State',
                        label: `Prefer ${profile.domicileState}`,
                      },
                    ] as { value: ManualHomeStatePref; label: string }[]
                  ).map((hs) => {
                    const active = homeStatePreference === hs.value;
                    return (
                      <button
                        key={hs.value}
                        type="button"
                        onClick={() => setHomeStatePreference(hs.value)}
                        className={`px-3 py-3 rounded-lg border text-sm font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-blue-700 text-white border-blue-700'
                            : 'bg-white text-[#0F172A] border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        {hs.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="builder-budget-pref"
                  className="block text-[15px] font-bold text-[#0F172A]"
                >
                  5. Budget (Total 4-Year / Programme Cost)
                </label>
                <select
                  id="builder-budget-pref"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value as BudgetBand)}
                  className="w-full px-3.5 py-3 text-[15px] font-medium text-[#0F172A] bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  {BUDGET_OPTIONS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="builder-placement-priority"
                  className="block text-[15px] font-bold text-[#0F172A]"
                >
                  6. Placement Priority
                </label>
                <select
                  id="builder-placement-priority"
                  value={placementPriority}
                  onChange={(e) =>
                    setPlacementPriority(e.target.value as ManualPlacementPriority)
                  }
                  className="w-full px-3.5 py-3 text-[15px] font-medium text-[#0F172A] bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  {PLACEMENT_PRIORITY_OPTIONS.map((pp) => (
                    <option key={pp} value={pp}>
                      {pp}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Preferred College Types */}
            <div className="space-y-3 pt-2 border-t border-slate-200">
              <p className="text-[15px] font-bold text-[#0F172A]">
                7. Preferred College Types
              </p>
              <div className="flex flex-wrap gap-2.5">
                {COLLEGE_TYPE_OPTIONS.map((ct) => {
                  const active = preferredCollegeTypes.includes(ct);
                  return (
                    <button
                      key={ct}
                      type="button"
                      onClick={() =>
                        toggleItem(
                          preferredCollegeTypes,
                          ct,
                          setPreferredCollegeTypes
                        )
                      }
                      className={`px-4 py-2.5 rounded-lg border text-sm font-semibold cursor-pointer transition-colors ${
                        active
                          ? 'bg-blue-700 text-white border-blue-700'
                          : 'bg-white text-[#0F172A] border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {ct}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Other Personal Requirements */}
            <div className="space-y-3 pt-2 border-t border-slate-200">
              <p className="text-[15px] font-bold text-[#0F172A]">
                8. Other Personal Requirements
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                {ADDITIONAL_PREF_OPTIONS.map((opt) => {
                  const active = additionalRequirements.includes(opt);
                  return (
                    <label
                      key={opt}
                      className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border text-sm font-semibold cursor-pointer ${
                        active
                          ? 'bg-blue-50 border-blue-600 text-blue-950'
                          : 'bg-white border-slate-300 text-[#0F172A] hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={active}
                        onChange={() =>
                          toggleItem(
                            additionalRequirements,
                            opt,
                            setAdditionalRequirements
                          )
                        }
                        className="w-4 h-4 rounded border-slate-300 text-blue-700 shrink-0"
                      />
                      <span>{opt}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-end gap-3">
              {requirements && (
                <button
                  type="button"
                  onClick={() => setIsEditingRequirements(false)}
                  className="px-5 py-3 text-sm font-bold text-[#334155] bg-white hover:bg-slate-50 border border-slate-300 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                className="px-6 py-3 bg-blue-700 hover:bg-blue-800 text-white text-base font-bold rounded-lg shadow-xs cursor-pointer"
              >
                Save My Requirements &amp; Start Building
              </button>
            </div>
          </form>
        )}
      </section>

      {/* SECOND & THIRD SECTIONS – MY MANUAL PREFERENCE LIST + LIVE SUGGESTIONS */}
      {requirements && (
        <section className="bg-white border border-slate-200 rounded-2xl">
          <div className="px-6 sm:px-8 py-5 bg-slate-50 border-b border-slate-200 rounded-t-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-4 no-print">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A]">
                Step 2: My Manual Preference List
              </h2>
              <p className="text-[15px] text-[#334155] mt-1">
                Drag and drop rows to rearrange priority. Serial numbers and live
                requirement suggestions update automatically — you keep full control.
              </p>
            </div>
            <button
              type="button"
              onClick={onGoToPredictor}
              className="px-4 py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold rounded-lg inline-flex items-center gap-2 shrink-0 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Add More from College Predictor</span>
            </button>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Search & Manually Add College + Branch Bar */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4 no-print">
              <div className="flex flex-col lg:flex-row gap-4">
                {/* Live Search Input */}
                <div className="flex-1 space-y-2">
                  <label
                    htmlFor="manual-builder-search"
                    className="block text-sm font-bold text-[#0F172A]"
                  >
                    Search &amp; Manually Add a College + Branch
                  </label>
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#334155] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="manual-builder-search"
                      type="text"
                      value={manualSearch}
                      onChange={(e) => setManualSearch(e.target.value)}
                      placeholder="Type college name, city, or branch (e.g. NIT Trichy CSE, IIIT Hyderabad)..."
                      className="w-full pl-10 pr-4 py-2.5 text-[15px] text-[#0F172A] placeholder:text-[#334155]/75 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                </div>

                {/* Dropdown Quick Add */}
                {availableToAdd.length > 0 && (
                  <div className="lg:w-[440px] space-y-2">
                    <label
                      htmlFor="manual-builder-dropdown"
                      className="block text-sm font-bold text-[#0F172A]"
                    >
                      Or Choose Directly from Eligible Combinations
                    </label>
                    <div className="flex items-center gap-2">
                      <select
                        id="manual-builder-dropdown"
                        value={selectedAddId}
                        onChange={(e) => setSelectedAddId(e.target.value)}
                        className="flex-1 min-w-0 px-3 py-2.5 text-[15px] text-[#0F172A] bg-white border border-slate-300 rounded-lg"
                      >
                        <option value="">Select college &amp; branch...</option>
                        {availableToAdd.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.shortName} — {p.branchShort} ({p.probability})
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        disabled={!selectedAddId}
                        onClick={handleSelectDropdownAdd}
                        className="px-4 py-2.5 bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 text-white text-sm font-bold rounded-lg inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Search Results List */}
              {manualSearch.trim() !== '' && (
                <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
                  {searchMatches.length === 0 ? (
                    <p className="p-4 text-sm font-medium text-[#334155]">
                      No remaining college + branch matches &ldquo;{manualSearch}&rdquo;.
                    </p>
                  ) : (
                    searchMatches.map((p) => (
                      <div
                        key={p.id}
                        className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50"
                      >
                        <div>
                          <p className="text-[15px] font-bold text-[#0F172A]">
                            {p.shortName} — {p.branchName}
                          </p>
                          <p className="text-sm text-[#334155] tabular-nums">
                            {p.city}, {p.state} · Closing Rank:{' '}
                            {p.adjustedClosingRank.toLocaleString('en-IN')} · Fee: ₹
                            {(p.fees.estimatedTotal / 100000).toFixed(2)}L ·{' '}
                            {p.probability} Probability
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleManualAdd(p)}
                          className="px-3.5 py-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold rounded-lg inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Add to List</span>
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}

              {localAddNotice && (
                <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-sm font-semibold text-emerald-900">
                  <span>{localAddNotice}</span>
                  <button
                    type="button"
                    onClick={() => setLocalAddNotice(null)}
                    className="text-xs font-bold underline cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
              )}
            </div>

            {/* Live Order-Level Suggestion Banner */}
            {orderAlert && (
              <div className="p-5 rounded-xl bg-amber-50 border border-amber-300 space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="text-base font-bold text-amber-950">
                        {orderAlert.message}
                      </p>
                      <p className="text-sm font-medium text-amber-900">
                        Review recommended based on your{' '}
                        <strong>{requirements.priority}</strong> priority. Your current
                        order is never changed automatically.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowOrderWhy((prev) => !prev)}
                    className="text-sm font-bold text-amber-950 underline shrink-0 cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <HelpCircle className="w-4 h-4" />
                    <span>Why am I seeing this?</span>
                  </button>
                </div>
                {showOrderWhy && (
                  <div className="pt-2 border-t border-amber-200/80 text-sm font-medium text-amber-950 pl-7">
                    {orderAlert.explanation} You can rearrange choices via drag-and-drop
                    above or keep your preferred sequence as it is.
                  </div>
                )}
              </div>
            )}

            {/* Empty State or Draggable Choice List */}
            {manualChoices.length === 0 ? (
              <div className="border border-dashed border-slate-300 rounded-xl p-10 text-center space-y-4 bg-slate-50/60">
                <p className="font-display text-xl font-bold text-[#0F172A]">
                  Your Manual Preference List is currently empty
                </p>
                <p className="text-base text-[#334155] max-w-xl mx-auto">
                  Click <strong>+ Add to Manual List</strong> next to any college branch
                  on the College Predictor results page, or search and add programmes
                  directly above.
                </p>
                <button
                  type="button"
                  onClick={onGoToPredictor}
                  className="px-5 py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold rounded-lg cursor-pointer"
                >
                  Browse College Predictor Results →
                </button>
              </div>
            ) : (
              <div className="border border-slate-200 rounded-xl divide-y divide-slate-200">
                {manualChoices.map(({ program: p, evaluation: evalResult }, idx) => {
                  const isWhyOpen = Boolean(openWhyIds[p.id]);
                  return (
                    <div
                      key={p.id}
                      draggable
                      onDragStart={() => handleDragStart(idx)}
                      onDragOver={(e) => handleDragOver(e, idx)}
                      onDragEnd={handleDragEnd}
                      className={`p-5 sm:p-6 space-y-4 transition-colors ${
                        dragIdx === idx ? 'bg-blue-50/80' : 'hover:bg-slate-50/70'
                      }`}
                    >
                      {/* Choice Header + Metrics */}
                      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                        <div className="flex items-start gap-3.5 min-w-0">
                          <div className="flex items-center gap-2 pt-1 shrink-0 no-print">
                            <span
                              className="text-[#334155] cursor-grab active:cursor-grabbing p-1 rounded hover:bg-slate-200/70"
                              title="Drag to reorder"
                            >
                              <GripVertical className="w-5 h-5" />
                            </span>
                          </div>

                          {/* Auto-updating Serial Number */}
                          <div
                            className="w-9 h-9 rounded-lg bg-[#0B2254] text-white font-mono text-sm font-bold flex items-center justify-center shrink-0 tabular-nums mt-0.5"
                            aria-label={`Choice number ${idx + 1}`}
                          >
                            {idx + 1}
                          </div>

                          {/* College Crest + Prominent College & Branch Names */}
                          <div className="flex items-start gap-3 min-w-0">
                            <CollegeEmblem
                              crestCode={p.crestCode}
                              collegeType={p.collegeType}
                              collegeName={p.collegeName}
                              className="hidden sm:flex bg-slate-50/90 border-slate-200/90 mt-0.5"
                            />

                            <div className="min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center gap-2.5">
                                <h3 className="font-display text-lg sm:text-[19px] font-bold text-[#0F172A] leading-snug">
                                  {p.collegeName}
                                </h3>
                                {evalResult.status === 'good' ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                                    Good Match
                                  </span>
                                ) : evalResult.status === 'mismatch' ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-bold bg-red-100 text-red-900 border border-red-300">
                                    <XCircle className="w-3.5 h-3.5 text-red-700" />
                                    Mismatch Alert
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-bold bg-amber-100 text-amber-950 border border-amber-300">
                                    <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
                                    Review Alert
                                  </span>
                                )}
                              </div>
                              <p className="text-base font-semibold text-blue-800 leading-snug">
                                {p.branchName}{' '}
                                <span className="text-sm font-medium text-[#334155]">
                                  ({p.degree} · {p.duration})
                                </span>
                              </p>
                              <p className="text-sm font-medium text-[#334155] flex items-center gap-1.5">
                                <MapPin className="w-4 h-4 text-blue-700 shrink-0" />
                                <span>
                                  {p.city}, {p.state} ({p.region}) · {p.collegeType}
                                  {p.nirfRank ? ` · NIRF #${p.nirfRank}` : ''}
                                </span>
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Key Numbers + Probability + Reorder/Remove Controls */}
                        <div className="flex flex-wrap items-center gap-4 sm:gap-6 pl-12 xl:pl-0 shrink-0">
                          <div>
                            <p className="text-xs font-bold text-[#334155]">
                              Prev. Closing Rank
                            </p>
                            <p className="font-mono tabular-nums text-[16px] font-bold text-[#0F172A]">
                              {p.adjustedClosingRank.toLocaleString('en-IN')}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs font-bold text-[#334155]">
                              Estimated Fees
                            </p>
                            <p className="font-mono tabular-nums text-[16px] font-bold text-[#0F172A]">
                              ₹{(p.fees.estimatedTotal / 100000).toFixed(2)} Lakh
                            </p>
                          </div>

                          <div>
                            <p className="text-xs font-bold text-[#334155] mb-0.5">
                              Probability &amp; Cutoffs
                            </p>
                            <div className="flex flex-wrap items-center gap-2">
                              {renderProbBadge(p.probability)}

                              <button
                                type="button"
                                onClick={() => setCutoffModalProgram(p)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs sm:text-[13px] font-bold text-blue-800 bg-blue-50 hover:bg-blue-100 border border-blue-200 transition-colors cursor-pointer whitespace-nowrap no-print"
                                aria-label={`View cutoff details for ${p.shortName} ${p.branchShort}`}
                              >
                                <span>View Cutoff Details</span>
                                <Info className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 no-print">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => handleMove(idx, -1)}
                              className="p-2 rounded-lg border border-slate-300 text-[#0F172A] hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                              aria-label="Move choice up"
                              title="Move up"
                            >
                              <ArrowUp className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === manualPrograms.length - 1}
                              onClick={() => handleMove(idx, 1)}
                              className="p-2 rounded-lg border border-slate-300 text-[#0F172A] hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                              aria-label="Move choice down"
                              title="Move down"
                            >
                              <ArrowDown className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onRemoveProgram(p.id)}
                              className="p-2 rounded-lg border border-slate-300 text-[#334155] hover:text-red-700 hover:bg-red-50 hover:border-red-300 cursor-pointer"
                              aria-label={`Remove ${p.shortName} ${p.branchShort}`}
                              title="Remove choice"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Saved Match Status & Explanation */}
                      <div className="pl-0 sm:pl-12 space-y-2">
                        {evalResult.status === 'good' ? (
                          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2 text-[15px] font-bold text-emerald-950">
                                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                                <span>{evalResult.headline}</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => toggleWhy(p.id)}
                                className="text-xs font-bold text-emerald-900 underline cursor-pointer no-print"
                              >
                                {isWhyOpen ? 'Hide details' : 'Why am I seeing this?'}
                              </button>
                            </div>
                            <p className="text-sm font-medium text-emerald-900 pl-7">
                              {evalResult.explanation}
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {evalResult.warnings.map((w) => (
                              <div
                                key={w.id}
                                className={`p-3.5 rounded-xl border space-y-1 ${
                                  w.severity === 'red'
                                    ? 'bg-red-50 border-red-200 text-red-950'
                                    : 'bg-amber-50 border-amber-200 text-amber-950'
                                }`}
                              >
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                  <div className="flex items-start gap-2.5 text-[15px] font-bold">
                                    {w.severity === 'red' ? (
                                      <XCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
                                    ) : (
                                      <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                                    )}
                                    <span>{w.title}</span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => toggleWhy(p.id)}
                                    className="text-xs font-bold underline cursor-pointer shrink-0 no-print"
                                  >
                                    {isWhyOpen ? 'Hide details' : 'Why am I seeing this?'}
                                  </button>
                                </div>
                                <p className="text-sm font-medium opacity-90 pl-7">
                                  {w.explanation}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}

                        {isWhyOpen && (
                          <div className="p-3.5 rounded-xl bg-slate-100 border border-slate-200 text-sm font-medium text-[#0F172A] leading-relaxed">
                            <strong>Evaluated against your saved requirements:</strong>{' '}
                            {evalResult.explanation}{' '}
                            {evalResult.status !== 'good' &&
                              'This is an advisory alert — you can keep this college in your list at any position.'}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* FOURTH SECTION – BOTTOM ACTIONS */}
            <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
              <button
                type="button"
                disabled={manualPrograms.length === 0}
                onClick={onClearList}
                className="px-5 py-2.5 text-sm font-bold text-red-700 bg-red-50 hover:bg-red-100 disabled:opacity-40 border border-red-200 rounded-lg cursor-pointer"
              >
                Clear My List
              </button>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={manualPrograms.length === 0}
                  onClick={() => window.print()}
                  className="px-5 py-2.5 text-sm font-bold text-[#0F172A] bg-slate-100 hover:bg-slate-200 disabled:opacity-40 border border-slate-300 rounded-lg inline-flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Preference List (PDF)</span>
                </button>
                <button
                  type="button"
                  disabled={manualPrograms.length === 0}
                  onClick={onSubmitForExpertReview}
                  className="px-6 py-2.5 text-sm font-bold text-white bg-red-600 hover:bg-red-700 disabled:opacity-40 rounded-lg inline-flex items-center gap-2 cursor-pointer"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>Submit for Expert Review</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Historical Cutoff Details Modal (stays within Manual Preference Builder) */}
      {cutoffModalProgram && (
        <CutoffDetailsModal
          program={cutoffModalProgram}
          profile={profile}
          onClose={() => setCutoffModalProgram(null)}
        />
      )}
    </div>
  );
};
