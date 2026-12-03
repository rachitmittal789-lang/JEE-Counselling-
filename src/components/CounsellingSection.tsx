import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  Info,
  Lock,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import {
  Category,
  PredictedProgram,
  PreferenceListItem,
  StudentProfile,
} from '../types/college';

const MENTOR_IMAGE = '/src/assets/images/counsellor_mentor_1796208740860.jpg';

const INCLUDED_POINTS = [
  'Understand your JEE rank and college possibilities.',
  'Get your personalized preference list explained.',
  'Understand college vs branch decisions.',
  'Learn how to fill JoSAA choices.',
  'Understand Freeze, Float and Slide.',
  'Learn about CSAB and other admission options.',
  'Get answers to your personal admission-related questions.',
];

const REVIEW_FEATURES = [
  'Check choice ordering errors (e.g., placing lower-tier branches above better options).',
  'Verify category, home-state quota, and rank-fit alignment.',
  'Receive an annotated, expert-corrected preference list and personalized notes within 4–6 hours (simulated turnaround).',
];

const COUNSELLING_TOPICS = [
  'Personalized Preference List Review',
  'Manual Preference List Review',
  'College vs Branch Decision Guidance',
  'JoSAA Choice Filling & Locking Strategy',
  'Freeze / Float / Slide & CSAB Special Rounds',
  'Rank Possibilities & Backup Options',
];

const SAMPLE_SLOTS = [
  'Tomorrow · 11:00 AM – 11:30 AM (Example Slot)',
  'Tomorrow · 04:30 PM – 05:00 PM (Example Slot)',
  'Day After · 10:30 AM – 11:00 AM (Example Slot)',
  'Day After · 06:00 PM – 06:30 PM (Example Slot)',
];

const CATEGORIES: Category[] = [
  'General',
  'GEN-EWS',
  'OBC-NCL',
  'SC',
  'ST',
  'PwD',
];

const COUNSELLING_GLOSSARY = [
  {
    term: 'What is JoSAA?',
    desc: 'Joint Seat Allocation Authority (JoSAA) manages centralized counselling and seat allotment across IITs, NITs, IIITs, and GFTIs in 6 rounds.',
  },
  {
    term: 'What is CSAB?',
    desc: 'Central Seat Allocation Board (CSAB) conducts Special Rounds after JoSAA to fill remaining vacant seats in NITs, IIITs, and GFTIs (NIT+ system).',
  },
  {
    term: 'What is Freeze?',
    desc: 'You are satisfied with the currently allotted college & branch and do not wish to participate in further upgradation rounds.',
  },
  {
    term: 'What is Float?',
    desc: 'You accept the current seat temporarily while keeping yourself eligible for ANY higher-preference college or branch in subsequent rounds.',
  },
  {
    term: 'What is Slide?',
    desc: 'You accept the allotted institute and wish to upgrade only to a higher-preference branch within the SAME institute.',
  },
  {
    term: 'Why is Choice Locking Important?',
    desc: 'Locking finalizes your preference order before the deadline. Once locked, choices cannot be edited—and your allotment follows your exact top-to-bottom order.',
  },
];

interface BookingModalProps {
  profile: StudentProfile;
  initialTopic?: string;
  manualListCount?: number;
  onClose: () => void;
}

export const CounsellingBookingModal: React.FC<BookingModalProps> = ({
  profile,
  initialTopic,
  manualListCount,
  onClose,
}) => {
  const [studentName, setStudentName] = useState(profile.fullName);
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState(initialTopic ?? COUNSELLING_TOPICS[0]);
  const [slot, setSlot] = useState(SAMPLE_SLOTS[0]);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!studentName.trim()) {
      setError('Please enter your name.');
      return;
    }
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }
    setConfirmed(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h2
              id="booking-modal-title"
              className="font-display text-lg font-bold text-[#0F172A]"
            >
              Book One-to-One Session – ₹300
            </h2>
            <p className="text-xs font-medium text-[#334155]">
              Simulated prototype booking &amp; payment demonstration
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#334155] hover:bg-slate-200/70 cursor-pointer"
            aria-label="Close booking form"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!confirmed ? (
          <form onSubmit={handleConfirm} className="p-6 space-y-4">
            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-950 font-medium">
              <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <span>
                Prototype Notice: Booking and ₹300 payment confirmation are simulated for
                demonstration. No real payment gateway or live reservation is executed.
              </span>
            </div>

            {manualListCount !== undefined && manualListCount > 0 && (
              <div className="flex items-start gap-2.5 p-3 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-950 font-medium">
                <CheckCircle2 className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                <span>
                  Your Manual Preference Sheet (<strong>{manualListCount} choices</strong>)
                  is attached for PW Expert Review during this session.
                </span>
              </div>
            )}

            {error && (
              <p className="text-xs font-semibold text-red-800 bg-red-50 border border-red-200 rounded-lg p-2.5">
                {error}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#1E293B] mb-1">
                  Student Name <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="w-full px-3 py-2 text-sm text-[#0F172A] border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#1E293B] mb-1">
                  Phone Number <span className="text-red-600">*</span>
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full px-3 py-2 text-sm text-[#0F172A] border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Counselling Topic
              </label>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full px-3 py-2 text-sm text-[#0F172A] border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {COUNSELLING_TOPICS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Preferred Date &amp; Time Slot (Sample Slots)
              </label>
              <select
                value={slot}
                onChange={(e) => setSlot(e.target.value)}
                className="w-full px-3 py-2 text-sm text-[#0F172A] border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {SAMPLE_SLOTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-[#334155]">1-on-1 Session Fee</p>
                <p className="text-sm font-bold text-[#0F172A]">
                  PW Expert Counselling (30 Mins)
                </p>
              </div>
              <span className="font-display text-xl font-extrabold text-[#0F172A] tabular-nums">
                ₹300
              </span>
            </div>

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-semibold text-[#334155] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
              >
                Simulate Booking &amp; Payment (₹300)
              </button>
            </div>
          </form>
        ) : (
          <div className="p-6 space-y-5 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h3 className="font-display text-xl font-bold text-[#0F172A]">
                Simulated Booking Confirmed
              </h3>
              <p className="text-sm text-[#334155]">
                Thank you, <strong className="text-[#0F172A]">{studentName}</strong>. This
                is a simulated demonstration confirmation (no real session was booked or
                charged).
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-left text-xs space-y-2">
              <div className="flex justify-between gap-4">
                <span className="text-[#334155]">Topic</span>
                <span className="font-semibold text-[#0F172A] text-right">{topic}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#334155]">Selected Slot</span>
                <span className="font-semibold text-[#0F172A] text-right">{slot}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#334155]">Student Profile Attached</span>
                <span className="font-semibold text-[#0F172A] tabular-nums">
                  AIR {profile.jeeMainRank.toLocaleString('en-IN')} · {profile.category}
                </span>
              </div>
              {manualListCount !== undefined && manualListCount > 0 && (
                <div className="flex justify-between gap-4">
                  <span className="text-[#334155]">Manual Preference Sheet</span>
                  <span className="font-semibold text-blue-700 tabular-nums">
                    {manualListCount} choices attached for review
                  </span>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <span className="text-[#334155]">Simulated Fee</span>
                <span className="font-semibold text-emerald-700">₹300 (Demo)</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold rounded-lg cursor-pointer"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

interface PreferenceReviewModalProps {
  profile: StudentProfile;
  generatedList: { strategy: string; items: PreferenceListItem[] } | null;
  manualPrograms: PredictedProgram[];
  allPrograms: PredictedProgram[];
  onClose: () => void;
}

const PreferenceReviewModal: React.FC<PreferenceReviewModalProps> = ({
  profile,
  generatedList,
  manualPrograms,
  allPrograms,
  onClose,
}) => {
  const [studentName, setStudentName] = useState(profile.fullName);
  const [contactInfo, setContactInfo] = useState(profile.email);
  const [rankInput, setRankInput] = useState(String(profile.jeeMainRank));
  const [categoryInput, setCategoryInput] = useState<Category>(profile.category);
  const [requirementsNote, setRequirementsNote] = useState('');

  const [attachMode, setAttachMode] = useState<'auto' | 'custom'>('auto');
  const [autoAttachedLabel, setAutoAttachedLabel] = useState<string | null>(null);
  const [autoAttachedChoices, setAutoAttachedChoices] = useState<string[]>([]);

  const [customText, setCustomText] = useState('');
  const [uploadedFileMeta, setUploadedFileMeta] = useState<{
    name: string;
    sizeKb: number;
  } | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [submittedTrackingId, setSubmittedTrackingId] = useState<string | null>(
    null
  );

  // Check localStorage fallback if generatedList wasn't passed in memory
  const savedLocalStorageList = useMemo(() => {
    try {
      const raw = localStorage.getItem('pw_jee_saved_preference_list');
      if (!raw) return null;
      const parsed = JSON.parse(raw) as {
        strategy?: string;
        items?: { college: string; branch: string }[];
      };
      if (parsed?.items && parsed.items.length > 0) {
        return {
          strategy: parsed.strategy ?? 'Saved Preference List',
          choices: parsed.items.map((i) => `${i.college} — ${i.branch}`),
        };
      }
    } catch {
      // ignore storage errors
    }
    return null;
  }, []);

  const handleAutoAttachPwList = (preferSource?: 'generated' | 'manual') => {
    setAttachMode('auto');
    setError(null);

    if (
      preferSource === 'manual' &&
      manualPrograms.length > 0
    ) {
      setAutoAttachedLabel(
        `Manual Preference Builder List (${manualPrograms.length} choices)`
      );
      setAutoAttachedChoices(
        manualPrograms.map((p) => `${p.shortName} — ${p.branchName}`)
      );
      return;
    }

    if (generatedList && generatedList.items.length > 0) {
      setAutoAttachedLabel(
        `PW Auto-Generated List (${generatedList.strategy} · ${generatedList.items.length} choices)`
      );
      setAutoAttachedChoices(
        generatedList.items.map(
          (i) => `${i.program.shortName} — ${i.program.branchName}`
        )
      );
      return;
    }

    if (savedLocalStorageList) {
      setAutoAttachedLabel(
        `Saved PW Preference List (${savedLocalStorageList.strategy} · ${savedLocalStorageList.choices.length} choices)`
      );
      setAutoAttachedChoices(savedLocalStorageList.choices);
      return;
    }

    if (manualPrograms.length > 0) {
      setAutoAttachedLabel(
        `Manual Preference Builder List (${manualPrograms.length} choices)`
      );
      setAutoAttachedChoices(
        manualPrograms.map((p) => `${p.shortName} — ${p.branchName}`)
      );
      return;
    }

    // Fallback: build clean 8-choice rank-matched preview from predicted programs
    const preview = allPrograms.slice(0, 8);
    setAutoAttachedLabel(
      `PW Rank-Matched Preference Sheet Preview (${preview.length} choices)`
    );
    setAutoAttachedChoices(
      preview.map((p) => `${p.shortName} — ${p.branchName}`)
    );
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAttachMode('custom');
    setError(null);
    setUploadedFileMeta({
      name: file.name,
      sizeKb: Math.max(1, Math.round(file.size / 1024)),
    });

    if (
      file.type.includes('text') ||
      file.name.endsWith('.csv') ||
      file.name.endsWith('.txt')
    ) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string' && reader.result.trim()) {
          setCustomText(reader.result.trim());
        }
      };
      reader.readAsText(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!studentName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!contactInfo.trim()) {
      setError('Please enter your Email or WhatsApp number for delivery.');
      return;
    }
    const parsedRank = Number(rankInput);
    if (!parsedRank || parsedRank < 1) {
      setError('Please enter a valid JEE Main rank.');
      return;
    }

    const hasAuto = attachMode === 'auto' && autoAttachedChoices.length > 0;
    const hasCustom =
      attachMode === 'custom' &&
      (customText.trim().length > 0 || uploadedFileMeta !== null);

    if (!hasAuto && !hasCustom) {
      setError(
        'Please auto-attach your PW Preference List or upload/paste your custom preference list.'
      );
      return;
    }

    const codeSuffix = String(
      ((parsedRank * 17 + studentName.trim().length * 31) % 9000) + 1000
    );
    setSubmittedTrackingId(`PW-REV-2026-${codeSuffix}`);
  };

  const attachedSummaryText =
    attachMode === 'auto'
      ? autoAttachedLabel ?? `${autoAttachedChoices.length} choices`
      : uploadedFileMeta
      ? `${uploadedFileMeta.name} (${uploadedFileMeta.sizeKb} KB)${
          customText.trim() ? ' + custom notes' : ''
        }`
      : `Custom pasted preference list (${
          customText.trim().split('\n').filter(Boolean).length
        } lines)`;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50 shrink-0">
          <div>
            <h2
              id="review-modal-title"
              className="font-display text-lg sm:text-xl font-bold text-[#0F172A]"
            >
              Submit Your Preference Sheet for Expert Review
            </h2>
            <p className="text-xs sm:text-sm font-medium text-[#334155]">
              Expert Preference Sheet Audit &amp; Review · ₹149 (Simulated · 4–6 Hours)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#334155] hover:bg-slate-200/70 cursor-pointer"
            aria-label="Close preference review form"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          {!submittedTrackingId ? (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Attach Preference List Mode Selector */}
              <div className="space-y-3">
                <p className="text-sm font-bold text-[#0F172A]">
                  1. Attach Your Preference List <span className="text-red-600">*</span>
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleAutoAttachPwList('generated')}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      attachMode === 'auto' && autoAttachedChoices.length > 0
                        ? 'bg-blue-50 border-blue-600 text-[#0F172A]'
                        : 'bg-white border-slate-300 text-[#0F172A] hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-sm font-bold text-blue-800">
                      <Sparkles className="w-4 h-4 shrink-0" />
                      <span>Auto-Attach PW Preference List</span>
                    </div>
                    <p className="text-xs font-medium text-[#334155] mt-1">
                      One-click attach from your PW Preference Sheet
                      {generatedList
                        ? ` (${generatedList.items.length} choices ready)`
                        : manualPrograms.length > 0
                        ? ` (${manualPrograms.length} manual choices ready)`
                        : ''}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAttachMode('custom')}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      attachMode === 'custom'
                        ? 'bg-blue-50 border-blue-600 text-[#0F172A]'
                        : 'bg-white border-slate-300 text-[#0F172A] hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                      <Upload className="w-4 h-4 text-blue-700 shrink-0" />
                      <span>Upload / Paste Custom List</span>
                    </div>
                    <p className="text-xs font-medium text-[#334155] mt-1">
                      Upload PDF, CSV, TXT or paste your own JoSAA choice order
                    </p>
                  </button>
                </div>

                {/* One-click option to switch between Generated & Manual if both exist */}
                {attachMode === 'auto' &&
                  generatedList &&
                  manualPrograms.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleAutoAttachPwList('generated')}
                        className="px-3 py-1.5 rounded-lg border border-blue-300 bg-white hover:bg-blue-50 text-xs font-bold text-blue-800 cursor-pointer"
                      >
                        Use Auto-Generated Sheet ({generatedList.items.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAutoAttachPwList('manual')}
                        className="px-3 py-1.5 rounded-lg border border-blue-300 bg-white hover:bg-blue-50 text-xs font-bold text-blue-800 cursor-pointer"
                      >
                        Use Manual Preference List ({manualPrograms.length})
                      </button>
                    </div>
                  )}

                {/* Auto-Attach Preview */}
                {attachMode === 'auto' && autoAttachedChoices.length > 0 && (
                  <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                        <span>Attached: {autoAttachedLabel}</span>
                      </span>
                    </div>
                    <div className="max-h-28 overflow-y-auto text-xs font-medium text-[#0F172A] space-y-0.5 pl-1">
                      {autoAttachedChoices.slice(0, 6).map((line, i) => (
                        <p key={`${line}-${i}`} className="tabular-nums">
                          {i + 1}. {line}
                        </p>
                      ))}
                      {autoAttachedChoices.length > 6 && (
                        <p className="text-[#334155] font-semibold">
                          + {autoAttachedChoices.length - 6} more choices included
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Custom Upload / Paste Area */}
                {attachMode === 'custom' && (
                  <div className="space-y-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-xs font-bold text-[#0F172A] cursor-pointer">
                        <FileText className="w-4 h-4 text-blue-700" />
                        <span>Choose File (PDF / CSV / TXT)</span>
                        <input
                          type="file"
                          accept=".pdf,.csv,.txt"
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                      </label>
                      {uploadedFileMeta && (
                        <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md tabular-nums">
                          Attached: {uploadedFileMeta.name} ({uploadedFileMeta.sizeKb} KB)
                        </span>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="custom-pref-paste"
                        className="block text-xs font-bold text-[#1E293B] mb-1"
                      >
                        Or Paste Your Custom Preference List
                      </label>
                      <textarea
                        id="custom-pref-paste"
                        rows={4}
                        value={customText}
                        onChange={(e) => setCustomText(e.target.value)}
                        placeholder={
                          '1. NIT Trichy - Computer Science and Engineering\n2. NIT Surathkal - Information Technology\n3. IIIT Allahabad - IT...'
                        }
                        className="w-full px-3 py-2 text-sm text-[#0F172A] bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>
                  </div>
                )}
              </div>

              {error && (
                <p className="text-xs sm:text-sm font-semibold text-red-800 bg-red-50 border border-red-200 rounded-lg p-3">
                  {error}
                </p>
              )}

              {/* Student Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 border-t border-slate-200">
                <div>
                  <label className="block text-xs font-bold text-[#1E293B] mb-1">
                    Student Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    className="w-full px-3 py-2 text-sm text-[#0F172A] border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#1E293B] mb-1">
                    Email / WhatsApp Number <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={contactInfo}
                    onChange={(e) => setContactInfo(e.target.value)}
                    placeholder="Email or 10-digit WhatsApp number"
                    className="w-full px-3 py-2 text-sm text-[#0F172A] border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#1E293B] mb-1">
                    JEE Main Rank <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={rankInput}
                    onChange={(e) => setRankInput(e.target.value)}
                    className="w-full px-3 py-2 text-sm text-[#0F172A] border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#1E293B] mb-1">
                    Category <span className="text-red-600">*</span>
                  </label>
                  <select
                    value={categoryInput}
                    onChange={(e) => setCategoryInput(e.target.value as Category)}
                    className="w-full px-3 py-2 text-sm text-[#0F172A] border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1E293B] mb-1">
                  Specific Requirements or Doubts
                </label>
                <textarea
                  rows={3}
                  value={requirementsNote}
                  onChange={(e) => setRequirementsNote(e.target.value)}
                  placeholder='e.g., "Prioritize North India NITs with CSE/ECE under ₹10L budget"'
                  className="w-full px-3 py-2 text-sm text-[#0F172A] border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-[#334155]">
                    Expert Audit &amp; Annotated Correction (4–6 Hours Turnaround)
                  </p>
                  <p className="text-sm font-bold text-[#0F172A]">
                    Preference Sheet Audit Fee (Simulated)
                  </p>
                </div>
                <span className="font-display text-xl font-extrabold text-[#0F172A] tabular-nums">
                  ₹149
                </span>
              </div>

              <div className="flex items-center justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-sm font-semibold text-[#334155] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>Submit for Expert Audit – ₹149</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-5 text-center py-2">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>

              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold bg-amber-50 text-amber-950 border border-amber-300">
                  <Clock className="w-3.5 h-3.5 text-amber-700" />
                  <span>Submitted – Under Expert Review</span>
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A]">
                  Preference Sheet Received for Review
                </h3>
                <p className="text-sm text-[#334155]">
                  Tracking ID:{' '}
                  <strong className="font-mono tabular-nums text-[#0F172A]">
                    {submittedTrackingId}
                  </strong>
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-left text-sm space-y-2">
                <div className="flex justify-between gap-4">
                  <span className="text-[#334155]">Student</span>
                  <span className="font-bold text-[#0F172A]">{studentName}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#334155]">Delivery Contact</span>
                  <span className="font-semibold text-[#0F172A]">{contactInfo}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#334155]">Rank &amp; Category</span>
                  <span className="font-bold text-[#0F172A] tabular-nums">
                    AIR {Number(rankInput).toLocaleString('en-IN')} · {categoryInput}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#334155]">Attached List</span>
                  <span className="font-semibold text-blue-800 text-right">
                    {attachedSummaryText}
                  </span>
                </div>
                {requirementsNote.trim() && (
                  <div className="pt-2 border-t border-slate-200">
                    <span className="text-xs font-bold text-[#334155] block mb-0.5">
                      Specific Requirements / Doubts:
                    </span>
                    <p className="text-xs font-medium text-[#0F172A]">
                      {requirementsNote}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-left text-xs font-medium text-amber-950">
                <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>
                  Prototype Simulation Notice: Expert feedback, choice-order audit
                  notes, and your corrected preference list are delivered within a few
                  hours (4–6 hours simulated turnaround). No real payment or live
                  counselling dispatch was executed.
                </span>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold rounded-lg cursor-pointer"
              >
                Done
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface CounsellingSectionProps {
  profile: StudentProfile;
  generatedList: { strategy: string; items: PreferenceListItem[] } | null;
  manualPrograms: PredictedProgram[];
  allPrograms: PredictedProgram[];
  onOpenBookingModal: () => void;
}

export const CounsellingSection: React.FC<CounsellingSectionProps> = ({
  profile,
  generatedList,
  manualPrograms,
  allPrograms,
  onOpenBookingModal,
}) => {
  const [mentorImgErr, setMentorImgErr] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 space-y-8">
      {/* Page Title Strip */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <p className="text-xs font-bold text-red-700 tracking-wide">
            PW JEE Expert Counselling Services
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
            Choose How You Want Expert Counselling Support
          </h1>
          <p className="text-[15px] text-[#334155] leading-relaxed">
            Book a live 1-on-1 video/phone call with a PW academic counsellor, or submit
            your completed preference sheet for a thorough async audit and correction.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-[#334155] bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 shrink-0">
          <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0" />
          <span>Simulated demonstration services · No live payment charged</span>
        </div>
      </div>

      {/* Two-Card Split Layout: Option 1 (Live 1-on-1) + Option 2 (Preference Sheet Review) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* OPTION 1 (Left Card): Live 1-on-1 JEE Counselling Session (₹300 / Session) */}
        <article className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs flex flex-col">
          <div className="px-6 sm:px-8 py-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-red-700">
                Option 1 · Live Phone / Video Call
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A] mt-0.5">
                Live 1-on-1 JEE Counselling Session
              </h2>
            </div>
            <div className="text-right shrink-0">
              <span className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] tabular-nums">
                ₹300
              </span>
              <p className="text-xs font-semibold text-[#334155]">/ Session</p>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6 flex-1 flex flex-col justify-between">
            <div className="space-y-5">
              {/* Mentor Preview Row */}
              <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="w-16 h-16 rounded-xl overflow-hidden border border-slate-200 bg-white shrink-0">
                  {!mentorImgErr ? (
                    <img
                      src={MENTOR_IMAGE}
                      alt="Senior JEE Counselling Mentor"
                      referrerPolicy="no-referrer"
                      onError={() => setMentorImgErr(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-slate-200 flex items-center justify-center text-[#334155] text-xs font-semibold">
                      Mentor
                    </div>
                  )}
                </div>
                <div className="space-y-1">
                  <p className="font-display text-[15px] font-bold text-[#0F172A]">
                    Dedicated PW Academic Counsellors
                  </p>
                  <p className="text-xs font-medium text-[#334155]">
                    JoSAA, CSAB &amp; IIT/NIT/IIIT Admission Specialists · 30-minute
                    focused consultation
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="text-sm font-bold text-[#0F172A]">
                  What is included in your live 1-on-1 session:
                </p>
                <div className="space-y-2">
                  {INCLUDED_POINTS.map((point) => (
                    <div
                      key={point}
                      className="flex items-start gap-2.5 text-[14px] font-medium text-[#1E293B]"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-slate-200 text-xs font-medium text-[#334155]">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                  <span>30-min call</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                  <span>Flexible JoSAA slots</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                  <span>Pre-syncs your rank</span>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={onOpenBookingModal}
                className="w-full px-6 py-3.5 bg-red-600 hover:bg-red-700 text-white text-base font-bold rounded-xl inline-flex items-center justify-center gap-2 shadow-xs cursor-pointer"
              >
                <PhoneCall className="w-4 h-4" />
                <span>Book One-to-One Session – ₹300</span>
              </button>
            </div>
          </div>
        </article>

        {/* OPTION 2 (Right Card): Submit Your Preference Sheet for Expert Review (₹149 / Review) */}
        <article className="bg-white border-2 border-blue-200 rounded-2xl overflow-hidden shadow-xs flex flex-col">
          <div className="px-6 sm:px-8 py-5 bg-[#0B2254] text-white flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-blue-200">
                Option 2 · Async Expert Audit (4–6 Hours)
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white mt-0.5">
                Submit Your Preference Sheet for Expert Review
              </h2>
            </div>
            <div className="text-right shrink-0">
              <span className="font-display text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                ₹149
              </span>
              <p className="text-xs font-semibold text-blue-200">
                / Review (Simulated)
              </p>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6 flex-1 flex flex-col justify-between">
            <div className="space-y-5">
              <div className="p-4 rounded-xl bg-blue-50/80 border border-blue-200 space-y-1.5">
                <p className="text-sm font-bold text-blue-950 flex items-center gap-2">
                  <ClipboardCheck className="w-4 h-4 text-blue-700 shrink-0" />
                  <span>Expert Preference Sheet Audit &amp; Review</span>
                </p>
                <p className="text-[14px] font-medium text-[#1E293B] leading-relaxed">
                  Designed for students who have already created their preference sheet
                  and want a JoSAA counsellor to verify and optimize it according to
                  their rank, category, and career goals within a few hours.
                </p>
              </div>

              <div className="space-y-3">
                <p className="text-sm font-bold text-[#0F172A]">
                  What our JoSAA expert checks in your list:
                </p>
                <div className="space-y-3">
                  {REVIEW_FEATURES.map((feat) => (
                    <div
                      key={feat}
                      className="flex items-start gap-2.5 text-[14px] font-medium text-[#1E293B]"
                    >
                      <CheckCircle2 className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-medium text-[#334155] space-y-1">
                <p className="font-bold text-[#0F172A]">
                  Easy Submission Options:
                </p>
                <p>
                  Auto-attach your{' '}
                  <strong className="text-[#0F172A]">PW Preference Sheet</strong>{' '}
                  {generatedList
                    ? `(${generatedList.items.length} generated choices ready)`
                    : manualPrograms.length > 0
                    ? `(${manualPrograms.length} manual choices ready)`
                    : ''}{' '}
                  in one click, or upload/paste a custom PDF, CSV, or text list.
                </p>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setShowReviewModal(true)}
                className="w-full px-6 py-3.5 bg-blue-700 hover:bg-blue-800 text-white text-base font-bold rounded-xl inline-flex items-center justify-center gap-2 shadow-xs cursor-pointer"
              >
                <span>Submit Preference Sheet →</span>
              </button>
            </div>
          </div>
        </article>
      </div>

      {/* Counselling Guide */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0F172A]">
            JoSAA &amp; CSAB Counselling Guide
          </h2>
          <p className="text-sm font-medium text-[#334155] mt-1">
            Essential admission terminology every JEE aspirant should understand before
            choice locking.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {COUNSELLING_GLOSSARY.map((item) => (
            <div
              key={item.term}
              className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1.5"
            >
              <h3 className="font-display text-[15px] font-bold text-[#0F172A]">
                {item.term}
              </h3>
              <p className="text-sm text-[#334155] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Preference Sheet Expert Review Modal */}
      {showReviewModal && (
        <PreferenceReviewModal
          profile={profile}
          generatedList={generatedList}
          manualPrograms={manualPrograms}
          allPrograms={allPrograms}
          onClose={() => setShowReviewModal(false)}
        />
      )}
    </div>
  );
};
