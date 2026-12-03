import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CircleDot,
  Clock,
} from 'lucide-react';
import { JourneyStatus, JourneyStep } from '../types/college';

const INITIAL_STEPS: JourneyStep[] = [
  {
    id: 1,
    title: 'JEE Main Result',
    status: 'Completed',
    exampleDate: 'Example Date: April',
    description: 'NTA scorecards & All India / Category ranks published.',
  },
  {
    id: 2,
    title: 'JEE Advanced (if eligible)',
    status: 'Completed',
    exampleDate: 'Example Date: May–June',
    description: 'Qualification exam for admission into the 23 IITs.',
  },
  {
    id: 3,
    title: 'JoSAA Registration',
    status: 'Upcoming',
    exampleDate: 'Example Date: Early June',
    description: 'Online registration on josaa.nic.in using JEE credentials.',
  },
  {
    id: 4,
    title: 'Choice Filling',
    status: 'Upcoming',
    exampleDate: 'Example Date: Mid June',
    description: 'Order your eligible IIT, NIT, IIIT & GFTI programmes carefully.',
  },
  {
    id: 5,
    title: 'Choice Locking',
    status: 'Pending',
    exampleDate: 'Example Date: Late June',
    description: 'Finalize and lock your preference list before the deadline.',
  },
  {
    id: 6,
    title: 'Mock Seat Allocation',
    status: 'Pending',
    exampleDate: 'Example Date: Late June',
    description: 'Indicative allotment previews (Mock 1 & 2) to refine choices.',
  },
  {
    id: 7,
    title: 'Actual Seat Allocation',
    status: 'Pending',
    exampleDate: 'Example Date: June–July',
    description: 'Round 1 to Round 6 official seat allotments and fee payment.',
  },
  {
    id: 8,
    title: 'Freeze / Float / Slide',
    status: 'Pending',
    exampleDate: 'Example Date: Each Round',
    description: 'Select willingness option after document verification.',
  },
  {
    id: 9,
    title: 'CSAB Counselling',
    status: 'Pending',
    exampleDate: 'Example Date: Late July–Aug',
    description: 'Special rounds for vacant NIT, IIIT & GFTI seats.',
  },
  {
    id: 10,
    title: 'Institute Reporting',
    status: 'Pending',
    exampleDate: 'Example Date: August',
    description: 'Physical reporting, balance fee payment & semester orientation.',
  },
];

const EDUCATION_CARDS = [
  {
    title: 'What is JoSAA?',
    body: 'Joint Seat Allocation Authority conducts centralized online counselling across 6 rounds for IITs, NITs, IIITs, and GFTIs.',
  },
  {
    title: 'What is CSAB?',
    body: 'Central Seat Allocation Board runs Special Rounds after JoSAA ends to allot leftover vacant seats in NITs, IIITs, and GFTIs.',
  },
  {
    title: 'Freeze vs Float vs Slide',
    body: 'Freeze locks your allotted seat. Float seeks any higher-ranked choice across institutes. Slide seeks a better branch within the same institute.',
  },
  {
    title: 'Why is Choice Locking Important?',
    body: 'Once locked, your preference order determines every round’s upgrade. Never place an unwanted branch above a branch you genuinely prefer.',
  },
];

const NEXT_STATUS: Record<JourneyStatus, JourneyStatus> = {
  Completed: 'Upcoming',
  Upcoming: 'Pending',
  Pending: 'Completed',
};

export const AdmissionJourney: React.FC = () => {
  const [steps, setSteps] = useState<JourneyStep[]>(INITIAL_STEPS);
  const [showGuide, setShowGuide] = useState(false);

  const cycleStatus = (id: number) => {
    setSteps((prev) =>
      prev.map((step) =>
        step.id === id ? { ...step, status: NEXT_STATUS[step.status] } : step
      )
    );
  };

  const completedCount = steps.filter((s) => s.status === 'Completed').length;

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-[#0F172A]">
            My Admission Journey
          </h2>
          <p className="text-[13px] text-[#334155] mt-0.5">
            Interactive 10-step counselling roadmap ({completedCount}/10 completed · click
            any step status to simulate progress). Dates shown are demo examples.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowGuide((prev) => !prev)}
          className="px-3.5 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>JoSAA / CSAB & Freeze-Float-Slide Guide</span>
          {showGuide ? (
            <ChevronUp className="w-3.5 h-3.5" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" />
          )}
        </button>
      </div>

      {/* 10-step responsive roadmap grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {steps.map((step) => {
          const isCompleted = step.status === 'Completed';
          const isUpcoming = step.status === 'Upcoming';

          return (
            <button
              key={step.id}
              type="button"
              onClick={() => cycleStatus(step.id)}
              title="Click to cycle status (Completed / Upcoming / Pending)"
              className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer flex flex-col justify-between gap-2 ${
                isCompleted
                  ? 'bg-emerald-50/60 border-emerald-200 hover:bg-emerald-50'
                  : isUpcoming
                  ? 'bg-blue-50/60 border-blue-200 hover:bg-blue-50'
                  : 'bg-slate-50/70 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-xs font-bold text-[#334155]">
                    {String(step.id).padStart(2, '0')}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-bold ${
                      isCompleted
                        ? 'text-emerald-800'
                        : isUpcoming
                        ? 'text-blue-800'
                        : 'text-[#334155]'
                    }`}
                  >
                    {isCompleted && <CheckCircle2 className="w-3.5 h-3.5" />}
                    {isUpcoming && <CircleDot className="w-3.5 h-3.5" />}
                    {!isCompleted && !isUpcoming && <Clock className="w-3.5 h-3.5" />}
                    <span>{step.status}</span>
                  </span>
                </div>
                <p className="font-display text-sm font-bold text-[#0F172A] leading-snug">
                  {step.title}
                </p>
                <p className="text-xs text-[#334155] leading-snug">
                  {step.description}
                </p>
              </div>
              <p className="text-[11px] font-semibold text-[#334155]">{step.exampleDate}</p>
            </button>
          );
        })}
      </div>

      {/* Expandable JoSAA/CSAB Guide */}
      {showGuide && (
        <div className="pt-3 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {EDUCATION_CARDS.map((card) => (
            <div
              key={card.title}
              className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1"
            >
              <p className="font-display text-xs font-bold text-slate-900">
                {card.title}
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">{card.body}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
