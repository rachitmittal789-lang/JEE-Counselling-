import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BookmarkCheck,
  Check,
  CheckCircle2,
  Download,
  GripVertical,
  Info,
  PhoneCall,
  Plus,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import { INDIAN_STATES_AND_UTS } from '../data/indianStates';
import {
  BudgetBand,
  CareerPriority,
  Category,
  CollegeType,
  Gender,
  IndiaRegion,
  PredictedProgram,
  PreferenceListItem,
  PreferencePriorityApproach,
  PreferenceStrategyKey,
  PreferenceWizardInput,
  StudentProfile,
} from '../types/college';
import { generatePreferenceStrategies } from '../utils/predictionEngine';

interface PreferenceSheetPageProps {
  profile: StudentProfile;
  onUpdateProfile: (profile: StudentProfile) => void;
  allPrograms: PredictedProgram[];
  compareIds: string[];
  onToggleCompare: (program: PredictedProgram) => void;
  onBookCounselling: () => void;
  onSyncGeneratedList?: (
    strategy: PreferenceStrategyKey,
    items: PreferenceListItem[]
  ) => void;
}

const BRANCH_CHOICES = [
  'Computer Science',
  'Information Technology',
  'Artificial Intelligence',
  'Data Science',
  'Electronics and Communication',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Chemical Engineering',
  'Other branches',
];

const COLLEGE_TYPE_CHOICES: CollegeType[] = [
  'IIT',
  'NIT',
  'IIIT',
  'GFTI',
  'Other Government Colleges',
];

const LOCATION_CHOICES: (IndiaRegion | 'Anywhere in India')[] = [
  'Anywhere in India',
  'North India',
  'South India',
  'East India',
  'West India',
  'Central India',
];

const BUDGET_CHOICES: BudgetBand[] = [
  'Under ₹5 Lakh',
  '₹5–10 Lakh',
  '₹10–15 Lakh',
  '₹15–20 Lakh',
  'No Budget Restriction',
];

const OTHER_PREF_CHOICES = [
  'Government Colleges Only',
  'Hostel Required',
  'Placement Priority',
  'Good Campus Life',
  'Near Home State',
  '4-Year Course Preferred',
];

const CAREER_PRIORITIES: CareerPriority[] = [
  'Highest Placement Opportunities',
  'Better College Reputation',
  'Computer Science / IT Career',
  'Core Engineering Career',
  'Higher Studies',
  'Research Opportunities',
  'Startup Ecosystem',
];

const CATEGORIES: Category[] = ['General', 'GEN-EWS', 'OBC-NCL', 'SC', 'ST', 'PwD'];

export const PreferenceSheetPage: React.FC<PreferenceSheetPageProps> = ({
  profile,
  onUpdateProfile,
  allPrograms,
  compareIds,
  onToggleCompare,
  onBookCounselling,
  onSyncGeneratedList,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  // Step 1 editable profile state synced on submit
  const [localRank, setLocalRank] = useState(String(profile.jeeMainRank));
  const [localAdvRank, setLocalAdvRank] = useState(
    profile.jeeAdvancedRank ? String(profile.jeeAdvancedRank) : ''
  );
  const [localCategory, setLocalCategory] = useState<Category>(profile.category);
  const [localGender, setLocalGender] = useState<Gender>(profile.gender);
  const [localDomicile, setLocalDomicile] = useState(profile.domicileState);

  // Step 2–4 preferences
  const [preferredBranches, setPreferredBranches] = useState<string[]>([
    'Computer Science',
    'Information Technology',
    'Artificial Intelligence',
    'Electronics and Communication',
  ]);
  const [approach, setApproach] =
    useState<PreferencePriorityApproach>('Balanced Approach');
  const [preferredCollegeTypes, setPreferredCollegeTypes] = useState<CollegeType[]>([
    'NIT',
    'IIIT',
    'IIT',
    'GFTI',
  ]);
  const [preferredLocation, setPreferredLocation] = useState<
    IndiaRegion | 'Anywhere in India'
  >('Anywhere in India');
  const [budget, setBudget] = useState<BudgetBand>('₹10–15 Lakh');
  const [otherPreferences, setOtherPreferences] = useState<string[]>([
    'Hostel Required',
    'Placement Priority',
    '4-Year Course Preferred',
  ]);
  const [careerPriority, setCareerPriority] = useState<CareerPriority>(
    'Highest Placement Opportunities'
  );

  // Generated lists (Step 5 results)
  const [generatedLists, setGeneratedLists] = useState<Record<
    PreferenceStrategyKey,
    PreferenceListItem[]
  > | null>(null);
  const [activeStrategy, setActiveStrategy] =
    useState<PreferenceStrategyKey>('Balanced Strategy');
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [addChoiceId, setAddChoiceId] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const [willingnessAnswer, setWillingnessAnswer] = useState<'yes' | 'review' | null>(
    null
  );

  const toggleArr = <T,>(arr: T[], item: T, setter: React.Dispatch<React.SetStateAction<T[]>>) => {
    setter(arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item]);
  };

  const commitStep1Profile = () => {
    const updated: StudentProfile = {
      ...profile,
      jeeMainRank: Math.max(1, Number(localRank) || profile.jeeMainRank),
      jeeAdvancedRank: localAdvRank.trim()
        ? Math.max(1, Number(localAdvRank) || 1)
        : undefined,
      category: localCategory,
      gender: localGender,
      domicileState: localDomicile,
    };
    onUpdateProfile(updated);
    return updated;
  };

  const handleGenerate = () => {
    const latestProfile = commitStep1Profile();
    const wizardInput: PreferenceWizardInput = {
      preferredBranches,
      approach,
      preferredCollegeTypes,
      preferredLocation,
      budget,
      otherPreferences,
      careerPriority,
    };
    const strategies = generatePreferenceStrategies(
      latestProfile,
      allPrograms,
      wizardInput
    );
    setGeneratedLists(strategies);

    let targetStrategy: PreferenceStrategyKey = 'Balanced Strategy';
    if (approach === 'Branch First') targetStrategy = 'Branch First';
    else if (approach === 'College First') targetStrategy = 'College First';
    setActiveStrategy(targetStrategy);
    onSyncGeneratedList?.(targetStrategy, strategies[targetStrategy]);

    setSavedNotice(false);
    setStep(5);
  };

  const currentList = generatedLists ? generatedLists[activeStrategy] : [];

  const updateCurrentList = (nextItems: PreferenceListItem[]) => {
    if (!generatedLists) return;
    setGeneratedLists({
      ...generatedLists,
      [activeStrategy]: nextItems,
    });
    onSyncGeneratedList?.(activeStrategy, nextItems);
    setSavedNotice(false);
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= currentList.length) return;
    const copy = [...currentList];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    updateCurrentList(copy);
  };

  const handleDragStart = (idx: number) => {
    setDragIndex(idx);
  };

  const handleDragOver = (e: React.DragEvent, idx: number) => {
    e.preventDefault();
    if (dragIndex === null || dragIndex === idx) return;
    const copy = [...currentList];
    const [dragged] = copy.splice(dragIndex, 1);
    copy.splice(idx, 0, dragged);
    setDragIndex(idx);
    updateCurrentList(copy);
  };

  const handleDragEnd = () => {
    setDragIndex(null);
  };

  const handleRemoveItem = (id: string) => {
    updateCurrentList(currentList.filter((item) => item.program.id !== id));
  };

  const handleAddProgram = () => {
    if (!addChoiceId) return;
    const found = allPrograms.find((p) => p.id === addChoiceId);
    if (!found) return;
    if (currentList.some((item) => item.program.id === found.id)) return;

    const fit =
      found.probability === 'Low'
        ? 'Reach Options'
        : found.probability === 'Medium'
        ? 'Competitive Options'
        : 'Additional Options';

    updateCurrentList([
      ...currentList,
      {
        program: found,
        fitCategory: fit,
        reason: 'Manually added to your personalized preference sheet',
      },
    ]);
    setAddChoiceId('');
  };

  const handleSaveList = () => {
    try {
      localStorage.setItem(
        'pw_jee_saved_preference_list',
        JSON.stringify({
          strategy: activeStrategy,
          updatedAt: new Date().toISOString(),
          items: currentList.map((i) => ({
            id: i.program.id,
            college: i.program.shortName,
            branch: i.program.branchShort,
          })),
        })
      );
    } catch {
      // ignore storage quota errors
    }
    setSavedNotice(true);
  };

  const handleDownloadPdf = () => {
    window.print();
  };

  const availableToAdd = allPrograms.filter(
    (p) => !currentList.some((item) => item.program.id === p.id)
  );

  const stepsMeta = [
    { num: 1, label: 'Student Profile' },
    { num: 2, label: 'Branch Preferences' },
    { num: 3, label: 'College Preferences' },
    { num: 4, label: 'Career Priorities' },
    { num: 5, label: 'Generated Preference Lists' },
  ] as const;

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 space-y-6">
      {/* Header & Stepper */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 no-print">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <p className="text-xs font-semibold text-blue-700 mb-1">
              PW Personalized Preference Builder
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
              My Preference Sheet
            </h1>
            <p className="text-sm text-[#334155] mt-1">
              Tell us what matters to you. We will help you build your personalized
              college preference list.
            </p>
          </div>
          <button
            type="button"
            onClick={onBookCounselling}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-semibold rounded-lg inline-flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
          >
            <PhoneCall className="w-4 h-4" />
            <span>Expert Review · ₹300</span>
          </button>
        </div>

        {/* Stepper */}
        <div className="pt-4 grid grid-cols-2 sm:grid-cols-5 gap-2">
          {stepsMeta.map((s) => {
            const isCurrent = step === s.num;
            const isLocked5 = s.num === 5 && !generatedLists;
            return (
              <button
                key={s.num}
                type="button"
                disabled={isLocked5}
                onClick={() => !isLocked5 && setStep(s.num)}
                className={`px-3 py-2 rounded-lg text-left border transition-colors ${
                  isCurrent
                    ? 'bg-blue-700 text-white border-blue-700'
                    : isLocked5
                    ? 'bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 cursor-pointer'
                }`}
              >
                <p
                  className={`text-[11px] font-semibold ${
                    isCurrent ? 'text-blue-100' : 'text-slate-500'
                  }`}
                >
                  Step {s.num}
                </p>
                <p className="text-xs font-semibold truncate">{s.label}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* STEP 1: STUDENT PROFILE */}
      {step === 1 && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Step 1 – Verify Your Student Profile
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Pre-filled from your details. Edit any field below before proceeding.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                JEE Main Rank
              </label>
              <input
                type="number"
                min={1}
                value={localRank}
                onChange={(e) => setLocalRank(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Category
              </label>
              <select
                value={localCategory}
                onChange={(e) => setLocalCategory(e.target.value as Category)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Gender
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['Male', 'Female'] as Gender[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setLocalGender(g)}
                    className={`py-2.5 text-sm font-medium rounded-lg border cursor-pointer ${
                      localGender === g
                        ? 'bg-blue-700 text-white border-blue-700'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Class 12 Domicile State
              </label>
              <select
                value={localDomicile}
                onChange={(e) => setLocalDomicile(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {INDIAN_STATES_AND_UTS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                JEE Advanced Rank (Optional)
              </label>
              <input
                type="number"
                min={1}
                value={localAdvRank}
                onChange={(e) => setLocalAdvRank(e.target.value)}
                placeholder="Optional for IIT options"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => {
                commitStep1Profile();
                setStep(2);
              }}
              className="px-6 py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Continue to Branch Preferences</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: BRANCH PREFERENCES */}
      {step === 2 && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Step 2 – Branch Preferences
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Select all engineering branches you genuinely want to study.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {BRANCH_CHOICES.map((br) => {
              const selected = preferredBranches.includes(br);
              return (
                <button
                  key={br}
                  type="button"
                  onClick={() =>
                    toggleArr(preferredBranches, br, setPreferredBranches)
                  }
                  className={`p-3.5 rounded-xl border text-left text-sm font-medium flex items-center justify-between transition-colors cursor-pointer ${
                    selected
                      ? 'bg-blue-50 border-blue-600 text-blue-900'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span>{br}</span>
                  {selected && <Check className="w-4 h-4 text-blue-700 shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-slate-200 space-y-3">
            <p className="font-display text-base font-bold text-slate-900">
              What matters more to you?
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(
                [
                  {
                    title: 'Branch First',
                    desc: 'Prioritize preferred branches like CS/AI/ECE even in newer institutes.',
                  },
                  {
                    title: 'College First',
                    desc: 'Prioritize top IIT/NIT/IIIT campus brand even with broader branches.',
                  },
                  {
                    title: 'Balanced Approach',
                    desc: 'Balance institute reputation, branch demand, budget, and location.',
                  },
                ] as { title: PreferencePriorityApproach; desc: string }[]
              ).map((opt) => (
                <button
                  key={opt.title}
                  type="button"
                  onClick={() => setApproach(opt.title)}
                  className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                    approach === opt.title
                      ? 'bg-blue-700 text-white border-blue-700'
                      : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <p className="font-semibold text-sm">{opt.title}</p>
                  <p
                    className={`text-xs mt-1 leading-relaxed ${
                      approach === opt.title ? 'text-blue-100' : 'text-slate-500'
                    }`}
                  >
                    {opt.desc}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="px-6 py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Continue to College Preferences</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: COLLEGE PREFERENCES */}
      {step === 3 && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Step 3 – College Preferences
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Specify institute types, preferred Indian region, fee budget, and campus
              requirements.
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold text-slate-800">Preferred College Type</p>
            <div className="flex flex-wrap gap-2.5">
              {COLLEGE_TYPE_CHOICES.map((ct) => {
                const active = preferredCollegeTypes.includes(ct);
                return (
                  <button
                    key={ct}
                    type="button"
                    onClick={() =>
                      toggleArr(preferredCollegeTypes, ct, setPreferredCollegeTypes)
                    }
                    className={`px-3.5 py-2 rounded-lg border text-sm font-medium cursor-pointer ${
                      active
                        ? 'bg-blue-700 text-white border-blue-700'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {ct}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-800">Preferred Location</p>
              <select
                value={preferredLocation}
                onChange={(e) =>
                  setPreferredLocation(
                    e.target.value as IndiaRegion | 'Anywhere in India'
                  )
                }
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {LOCATION_CHOICES.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-800">
                Total Programme Budget
              </p>
              <select
                value={budget}
                onChange={(e) => setBudget(e.target.value as BudgetBand)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {BUDGET_CHOICES.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <p className="text-sm font-semibold text-slate-800">Other Preferences</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {OTHER_PREF_CHOICES.map((pref) => {
                const active = otherPreferences.includes(pref);
                return (
                  <label
                    key={pref}
                    className={`flex items-center gap-2.5 p-3 rounded-lg border text-sm cursor-pointer ${
                      active
                        ? 'bg-blue-50 border-blue-500 text-blue-950 font-medium'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={() =>
                        toggleArr(otherPreferences, pref, setOtherPreferences)
                      }
                      className="w-4 h-4 rounded border-slate-300 text-blue-700"
                    />
                    <span>{pref}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => setStep(4)}
              className="px-6 py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Continue to Career Priorities</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: CAREER PRIORITIES */}
      {step === 4 && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Step 4 – Career Priorities
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              What is your biggest priority after graduation?
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {CAREER_PRIORITIES.map((cp) => {
              const selected = careerPriority === cp;
              return (
                <button
                  key={cp}
                  type="button"
                  onClick={() => setCareerPriority(cp)}
                  className={`p-4 rounded-xl border text-left text-sm font-medium flex items-center justify-between cursor-pointer ${
                    selected
                      ? 'bg-blue-700 text-white border-blue-700'
                      : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span>{cp}</span>
                  {selected && <Check className="w-4 h-4 shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-600 space-y-1">
            <p className="font-semibold text-slate-900">
              Ready to build your 3 personalized strategies
            </p>
            <p>
              We will generate <strong>List A (Branch First)</strong>,{' '}
              <strong>List B (College First)</strong>, and{' '}
              <strong>List C (Balanced Strategy)</strong> ordered around your chosen
              branches, location, budget, and career goal — not just raw rank sorting.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => setStep(3)}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
            >
              Back
            </button>
            <button
              type="button"
              onClick={handleGenerate}
              className="px-6 py-3 bg-blue-700 hover:bg-blue-800 text-white text-base font-semibold rounded-lg inline-flex items-center gap-2 shadow-sm cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Generate My Personalized Preference List</span>
            </button>
          </div>
        </div>
      )}

      {/* STEP 5: GENERATED PREFERENCE LISTS & EDITOR */}
      {step === 5 && generatedLists && (
        <div className="space-y-6">
          {/* Print-only Header */}
          <div className="hidden print-only border-b border-slate-300 pb-4 mb-4">
            <h1 className="font-display text-2xl font-bold text-slate-900">
              PW JEE College Predictor — Personalized Preference Sheet ({activeStrategy})
            </h1>
            <p className="text-sm text-slate-700 mt-1">
              Student: {profile.fullName} · JEE Main Rank: {profile.jeeMainRank} · Category:{' '}
              {profile.category} · Domicile: {profile.domicileState} · Gender: {profile.gender}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Illustrative prototype preference list. Historical rank fit categories do not
              guarantee admission outcomes.
            </p>
          </div>

          {/* Strategy Switcher & Export Bar */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 no-print">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Your Personalized Preference Strategies
                </h2>
                <p className="text-sm text-slate-600">
                  Drag and drop rows to reorder your choices, add/remove programmes, or
                  switch strategies below.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleSaveList}
                  className="px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <BookmarkCheck className="w-4 h-4 text-emerald-700" />
                  <span>{savedNotice ? 'Saved Locally' : 'Save List'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download / Print PDF</span>
                </button>
              </div>
            </div>

            {/* 3 Strategy Tabs */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {(
                [
                  {
                    key: 'Branch First',
                    label: 'List A – Branch First',
                    desc: 'Prioritizes your preferred engineering branches first.',
                  },
                  {
                    key: 'College First',
                    label: 'List B – College First',
                    desc: 'Prioritizes top institutes and their eligible branches.',
                  },
                  {
                    key: 'Balanced Strategy',
                    label: 'List C – Balanced Strategy',
                    desc: 'Balances college reputation, branch, placements, budget & location.',
                  },
                ] as { key: PreferenceStrategyKey; label: string; desc: string }[]
              ).map((tab) => {
                const active = activeStrategy === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => {
                      setActiveStrategy(tab.key);
                      setSavedNotice(false);
                      if (generatedLists) {
                        onSyncGeneratedList?.(tab.key, generatedLists[tab.key]);
                      }
                    }}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-blue-700 text-white border-blue-700'
                        : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <p className="font-display text-sm font-bold">{tab.label}</p>
                    <p
                      className={`text-xs mt-0.5 ${
                        active ? 'text-blue-100' : 'text-slate-500'
                      }`}
                    >
                      {tab.desc}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Category Explanation */}
            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-950">
              <Info className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
              <span>
                <strong>Reach Options</strong> (ambitious rank stretch),{' '}
                <strong>Competitive Options</strong> (close to historical closing ranks),
                and <strong>Additional Options</strong> (comfortable historical buffer)
                represent historical rank fit only and are not guaranteed admission
                outcomes.
              </span>
            </div>

            {/* Add More College + Branch Combination */}
            {availableToAdd.length > 0 && (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
                <select
                  value={addChoiceId}
                  onChange={(e) => setAddChoiceId(e.target.value)}
                  className="flex-1 px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                >
                  <option value="">+ Add another college & branch to this list...</option>
                  {availableToAdd.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.shortName} — {p.branchName} ({p.probability} · Closing{' '}
                      {p.adjustedClosingRank.toLocaleString('en-IN')})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={!addChoiceId}
                  onClick={handleAddProgram}
                  className="px-4 py-2 bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 text-white text-sm font-semibold rounded-lg inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Choice</span>
                </button>
              </div>
            )}
          </div>

          {/* Draggable Preference Table */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="divide-y divide-slate-200">
              {currentList.map((item, idx) => {
                const p = item.program;
                const isCompared = compareIds.includes(p.id);
                return (
                  <div
                    key={p.id}
                    draggable
                    onDragStart={() => handleDragStart(idx)}
                    onDragOver={(e) => handleDragOver(e, idx)}
                    onDragEnd={handleDragEnd}
                    className={`p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-colors ${
                      dragIndex === idx ? 'bg-blue-50' : 'hover:bg-slate-50/70'
                    }`}
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="flex items-center gap-1.5 pt-1 shrink-0 no-print">
                        <span
                          className="text-slate-400 cursor-grab active:cursor-grabbing"
                          title="Drag to reorder"
                        >
                          <GripVertical className="w-4 h-4" />
                        </span>
                      </div>

                      <div className="w-8 h-8 rounded-lg bg-slate-900 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                        {idx + 1}
                      </div>

                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-[17px] font-bold text-[#0F172A]">
                            {p.shortName} — {p.branchName}
                          </h3>
                          <span className="text-sm font-semibold text-[#334155]">
                            · {item.fitCategory}
                          </span>
                        </div>

                        <p className="text-sm text-[#334155] tabular-nums">
                          {p.city}, {p.state} · Prev. Cutoff:{' '}
                          <strong className="font-mono text-[15px] font-bold text-[#0F172A]">
                            {p.adjustedOpeningRank.toLocaleString('en-IN')}–
                            {p.adjustedClosingRank.toLocaleString('en-IN')}
                          </strong>{' '}
                          · Approx. Fee:{' '}
                          <strong className="font-mono text-[15px] font-bold text-[#0F172A]">
                            ₹{(p.fees.estimatedTotal / 100000).toFixed(1)}L
                          </strong>{' '}
                          · Avg Pkg:{' '}
                          <strong className="font-mono text-[15px] font-bold text-[#0F172A]">
                            ₹{p.branchAvgPackageLpa} LPA ({p.branchPlacementPct}%)
                          </strong>
                        </p>

                        <p className="text-[13px] text-blue-800 font-semibold">
                          Why recommended: {item.reason}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0 pl-11 lg:pl-0">
                      {/* Probability badge */}
                      {p.probability === 'High' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          High
                        </span>
                      )}
                      {p.probability === 'Medium' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                          Medium
                        </span>
                      )}
                      {p.probability === 'Low' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-red-50 text-red-800 border border-red-200">
                          <XCircle className="w-3.5 h-3.5 text-red-600" />
                          Low
                        </span>
                      )}

                      <div className="flex items-center gap-1 no-print">
                        <button
                          type="button"
                          onClick={() => onToggleCompare(p)}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                            isCompared
                              ? 'bg-emerald-700 text-white border-emerald-700'
                              : 'bg-white text-blue-700 border-blue-300 hover:bg-blue-50'
                          }`}
                        >
                          {isCompared ? 'Compared' : '+ Compare'}
                        </button>

                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMove(idx, -1)}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                          aria-label="Move preference up"
                          title="Move up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === currentList.length - 1}
                          onClick={() => handleMove(idx, 1)}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                          aria-label="Move preference down"
                          title="Move down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(p.id)}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                          aria-label="Remove choice"
                          title="Remove from list"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Final Acceptance Question */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 no-print">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Are you genuinely willing to accept admission in every programme
                  included in this list?
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  In JoSAA counselling, once a higher-ranked choice is allotted, lower
                  choices are discarded. Only keep choices you would gladly join.
                </p>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setWillingnessAnswer('yes')}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold border cursor-pointer ${
                    willingnessAnswer === 'yes'
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  Yes, I would join any of these
                </button>
                <button
                  type="button"
                  onClick={() => setWillingnessAnswer('review')}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold border cursor-pointer ${
                    willingnessAnswer === 'review'
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  Need Expert Review
                </button>
              </div>
            </div>

            {willingnessAnswer === 'yes' && (
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                Great! Your {currentList.length}-choice {activeStrategy} list is ready to
                download as a PDF or review with a PW Counsellor before JoSAA Choice
                Locking.
              </div>
            )}
            {willingnessAnswer === 'review' && (
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span>
                  Remove any option above you would not attend, or book a 1-on-1 PW
                  counselling session to validate your choice order.
                </span>
                <button
                  type="button"
                  onClick={onBookCounselling}
                  className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg shrink-0 cursor-pointer"
                >
                  Book Expert Session – ₹300
                </button>
              </div>
            )}
          </div>

          {/* Expert Counselling Access from Preference Sheet */}
          <div className="bg-slate-900 text-white rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-blue-300">
                1-on-1 Personalized Preference Audit · ₹300 / Session
              </p>
              <h3 className="font-display text-lg font-bold">
                Need Personal Guidance? Talk to a JEE Counselling Expert
              </h3>
              <p className="text-sm text-slate-300">
                Get your generated preference sheet checked line-by-line before JoSAA
                choice locking.
              </p>
            </div>
            <button
              type="button"
              onClick={onBookCounselling}
              className="px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white text-sm font-semibold rounded-lg inline-flex items-center gap-2 shrink-0 cursor-pointer whitespace-nowrap"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Book One-to-One Session – ₹300</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
