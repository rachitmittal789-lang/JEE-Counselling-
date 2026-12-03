import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Info,
  Lock,
  PhoneCall,
  ShieldCheck,
  X,
} from 'lucide-react';
import { StudentProfile } from '../types/college';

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
              className="font-display text-lg font-bold text-slate-900"
            >
              Book One-to-One Session – ₹300
            </h2>
            <p className="text-xs text-slate-500">
              Simulated prototype booking & payment demonstration
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-200/70 cursor-pointer"
            aria-label="Close booking form"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!confirmed ? (
          <form onSubmit={handleConfirm} className="p-6 space-y-4">
            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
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
              <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg p-2.5">
                {error}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Student Name <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Phone Number <span className="text-red-600">*</span>
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Counselling Topic
              </label>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {COUNSELLING_TOPICS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Preferred Date & Time Slot (Sample Slots)
              </label>
              <select
                value={slot}
                onChange={(e) => setSlot(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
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
                <p className="text-xs text-slate-500">1-on-1 Session Fee</p>
                <p className="text-sm font-bold text-slate-900">
                  PW Expert Counselling (30 Mins)
                </p>
              </div>
              <span className="font-display text-xl font-extrabold text-slate-900 tabular-nums">
                ₹300
              </span>
            </div>

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
              >
                Simulate Booking & Payment (₹300)
              </button>
            </div>
          </form>
        ) : (
          <div className="p-6 space-y-5 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h3 className="font-display text-xl font-bold text-slate-900">
                Simulated Booking Confirmed
              </h3>
              <p className="text-sm text-slate-600">
                Thank you, <strong>{studentName}</strong>. This is a simulated
                demonstration confirmation (no real session was booked or charged).
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-[#334155]">Topic</span>
                <span className="font-semibold text-[#0F172A]">{topic}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#334155]">Selected Slot</span>
                <span className="font-semibold text-[#0F172A]">{slot}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#334155]">Student Profile Attached</span>
                <span className="font-semibold text-[#0F172A] tabular-nums">
                  AIR {profile.jeeMainRank.toLocaleString('en-IN')} · {profile.category}
                </span>
              </div>
              {manualListCount !== undefined && manualListCount > 0 && (
                <div className="flex justify-between">
                  <span className="text-[#334155]">Manual Preference Sheet</span>
                  <span className="font-semibold text-blue-700 tabular-nums">
                    {manualListCount} choices attached for review
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#334155]">Simulated Fee</span>
                <span className="font-semibold text-emerald-700">₹300 (Demo)</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-lg cursor-pointer"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

interface CounsellingSectionProps {
  onOpenBookingModal: () => void;
}

export const CounsellingSection: React.FC<CounsellingSectionProps> = ({
  onOpenBookingModal,
}) => {
  const [mentorImgErr, setMentorImgErr] = useState(false);

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 space-y-8">
      {/* Main Hero Card */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-8 p-6 sm:p-8 lg:p-10 space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-red-600">
                PW One-to-One Expert Guidance
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
                Need Personal Guidance? Talk to a JEE Counselling Expert
              </h1>
              <p className="text-base text-[#334155]">
                Get your complete college and counselling doubts explained by an expert.
              </p>
            </div>

            <div className="flex items-baseline gap-3">
              <span className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A] tabular-nums">
                ₹300
              </span>
              <span className="text-base font-medium text-[#334155]">/ Session</span>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-bold text-slate-800">
                What is included in your 1-on-1 session:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {INCLUDED_POINTS.map((point) => (
                  <div
                    key={point}
                    className="flex items-start gap-2.5 text-sm text-slate-700"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onOpenBookingModal}
                className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white text-base font-semibold rounded-lg inline-flex items-center gap-2 shadow-sm cursor-pointer"
              >
                <PhoneCall className="w-4 h-4" />
                <span>Book One-to-One Session – ₹300</span>
              </button>
              <span className="text-xs text-[#334155] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-blue-700" />
                <span>Simulated booking & payment for prototype demonstration</span>
              </span>
            </div>
          </div>

          {/* Right Mentor Visual Panel */}
          <div className="lg:col-span-4 bg-slate-50 border-t lg:border-t-0 lg:border-l border-slate-200 p-6 sm:p-8 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className="aspect-square max-w-[240px] mx-auto rounded-2xl overflow-hidden border border-slate-200 bg-white">
                {!mentorImgErr ? (
                  <img
                    src={MENTOR_IMAGE}
                    alt="Senior JEE Counselling Mentor"
                    referrerPolicy="no-referrer"
                    onError={() => setMentorImgErr(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-slate-200 flex items-center justify-center text-[#334155] text-sm">
                    Mentor Portrait
                  </div>
                )}
              </div>
              <div className="text-center space-y-1">
                <p className="font-display font-bold text-[#0F172A]">
                  Dedicated PW Academic Counsellors
                </p>
                <p className="text-xs text-[#334155]">
                  JoSAA, CSAB & IIT/NIT/IIIT Admission Specialists
                </p>
              </div>
            </div>

            <div className="space-y-2 border-t border-slate-200 pt-4 text-xs text-[#334155]">
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-blue-700" />
                <span>30-minute focused video/phone consultation</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-blue-700" />
                <span>Flexible slots during JoSAA & CSAB rounds</span>
              </div>
              <div className="flex items-center gap-2">
                <Lock className="w-3.5 h-3.5 text-blue-700" />
                <span>Pre-syncs your rank & generated preference sheet</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Counselling Guide */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            JoSAA & CSAB Counselling Guide
          </h2>
          <p className="text-sm text-slate-600 mt-1">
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
              <h3 className="font-display text-sm font-bold text-slate-900">
                {item.term}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
