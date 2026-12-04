import React, { useEffect, useMemo } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Info,
  X,
  XCircle,
} from 'lucide-react';
import { PredictedProgram, StudentProfile } from '../types/college';
import { getCutoffProfileMetadata } from '../utils/historicalCutoffs';
import { CollegeEmblem } from './CollegeEmblem';

interface CutoffDetailsModalProps {
  program: PredictedProgram;
  profile: StudentProfile;
  onClose: () => void;
}

export const CutoffDetailsModal: React.FC<CutoffDetailsModalProps> = ({
  program,
  profile,
  onClose,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const meta = useMemo(
    () => getCutoffProfileMetadata(program, profile),
    [program, profile]
  );

  const prevOpening = program.adjustedOpeningRank;
  const prevClosing = program.adjustedClosingRank;
  const hasHistoricalData = prevOpening > 0 && prevClosing > 0;

  const isIIT = program.collegeType === 'IIT';
  const studentRank = isIIT
    ? profile.jeeAdvancedRank && profile.jeeAdvancedRank > 0
      ? profile.jeeAdvancedRank
      : 0
    : profile.jeeMainRank;

  const rankDiff = studentRank - prevClosing; // > 0 => needs extension; <= 0 => within range
  const absDiff = Math.abs(rankDiff);
  const isWithinClosing =
    hasHistoricalData && !meta.isIitMissingAdvRank && studentRank <= prevClosing;
  const isInsideOpenCloseBand =
    isWithinClosing && studentRank >= prevOpening;

  // Gap severity: green (within closing rank), yellow (relatively close gap), red (significant gap)
  const gapState = useMemo(() => {
    if (meta.isIitMissingAdvRank || !hasHistoricalData) {
      return {
        tone: 'neutral' as const,
        label: meta.isIitMissingAdvRank
          ? 'JEE Advanced Rank Required'
          : 'Historical Data Unavailable',
        panelClass: 'bg-slate-50 border-slate-300 text-[#0F172A]',
        barColorClass: 'bg-slate-400',
        badgeTextClass: 'text-[#334155]',
      };
    }

    if (studentRank <= prevClosing) {
      return {
        tone: 'green' as const,
        label: 'Within Historical Closing Range',
        panelClass: 'bg-emerald-50 border-emerald-300 text-emerald-950',
        barColorClass: 'bg-emerald-600',
        badgeTextClass: 'text-emerald-800',
      };
    }

    const relativeRatio = (studentRank - prevClosing) / Math.max(1, prevClosing);
    const isCloseGap = relativeRatio <= 0.35 || studentRank - prevClosing <= 2500;

    if (isCloseGap) {
      return {
        tone: 'yellow' as const,
        label: 'Relatively Close Gap',
        panelClass: 'bg-amber-50 border-amber-300 text-amber-950',
        barColorClass: 'bg-amber-500',
        badgeTextClass: 'text-amber-900',
      };
    }

    return {
      tone: 'red' as const,
      label: 'Significant Rank Gap',
      panelClass: 'bg-red-50 border-red-300 text-red-950',
      barColorClass: 'bg-red-600',
      badgeTextClass: 'text-red-800',
    };
  }, [meta.isIitMissingAdvRank, hasHistoricalData, studentRank, prevClosing]);

  // Horizontal bar geometry (clean 0 -> maxScale axis)
  const barGeometry = useMemo(() => {
    if (!hasHistoricalData || meta.isIitMissingAdvRank) {
      return { closingPct: 0, studentPct: 0, gapStartPct: 0, gapWidthPct: 0 };
    }
    const maxAxis = Math.max(prevClosing, studentRank) * 1.12;
    const closingPct = Math.min(96, Math.max(6, (prevClosing / maxAxis) * 100));
    const studentPct = Math.min(96, Math.max(6, (studentRank / maxAxis) * 100));
    const gapStartPct = Math.min(closingPct, studentPct);
    const gapWidthPct = Math.max(1.5, Math.abs(studentPct - closingPct));

    return { closingPct, studentPct, gapStartPct, gapWidthPct };
  }, [hasHistoricalData, meta.isIitMissingAdvRank, prevClosing, studentRank]);

  const card1Label = isIIT
    ? profile.category === 'General'
      ? "Student's Current JEE Advanced AIR"
      : `Student's Current JEE Advanced (${profile.category})`
    : profile.category === 'General'
    ? "Student's Current JEE Main AIR"
    : `Student's Current JEE Main (${profile.category} Rank)`;

  const genderShort = meta.genderPool.split('(')[0].trim();
  const quotaShort = meta.quotaLabel.split('(')[0].trim();

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cutoff-details-title"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header: College Name, Branch Name, Counselling Year */}
        <div className="px-6 sm:px-8 py-5 sm:py-6 border-b border-slate-200 bg-white flex items-start justify-between gap-4 shrink-0">
          <div className="flex items-start gap-4 min-w-0">
            <CollegeEmblem
              crestCode={program.crestCode}
              collegeType={program.collegeType}
              collegeName={program.collegeName}
              className="hidden sm:flex bg-slate-50/90 border-slate-200/90 mt-0.5"
            />
            <div className="min-w-0 space-y-1">
              <p className="text-sm font-bold text-blue-700">
                Counselling Year: JoSAA 2025
              </p>
              <h2
                id="cutoff-details-title"
                className="font-display text-xl sm:text-2xl font-bold text-[#0F172A] leading-snug"
              >
                {program.collegeName}
              </h2>
              <p className="text-base sm:text-lg font-semibold text-blue-800 leading-snug">
                {program.branchName}
              </p>
              <p className="text-xs sm:text-sm font-medium text-[#334155] pt-0.5">
                {meta.categoryLabel}
                <span aria-hidden="true"> · </span>
                {quotaShort}
                <span aria-hidden="true"> · </span>
                {genderShort}
                <span aria-hidden="true"> · </span>
                {meta.applicableRankType}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#334155] hover:text-[#0F172A] hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
            aria-label="Close cutoff details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 sm:p-8 space-y-6 overflow-y-auto">
          {/* Two Prominent Information Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-1.5">
              <p className="text-sm font-bold text-[#334155]">{card1Label}</p>
              <p className="font-mono tabular-nums text-3xl sm:text-4xl font-bold text-[#0F172A]">
                {meta.isIitMissingAdvRank
                  ? 'Not Entered'
                  : studentRank.toLocaleString('en-IN')}
              </p>
              <p className="text-xs font-semibold text-[#334155]">
                {meta.isIitMissingAdvRank
                  ? 'IITs require a JEE Advanced rank'
                  : `From your saved profile (${meta.categoryLabel})`}
              </p>
            </div>

            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-5 space-y-1.5">
              <p className="text-sm font-bold text-blue-900">
                Previous Year&apos;s Closing Rank
              </p>
              <p className="font-mono tabular-nums text-3xl sm:text-4xl font-bold text-blue-800">
                {hasHistoricalData
                  ? prevClosing.toLocaleString('en-IN')
                  : 'Unavailable'}
              </p>
              <p className="text-xs font-semibold text-blue-900/80">
                {hasHistoricalData
                  ? `JoSAA 2025 · ${meta.categoryLabel} · ${quotaShort}`
                  : 'Historical cutoff data unavailable'}
              </p>
            </div>
          </div>

          {/* Previous Year's Opening and Closing Ranks */}
          <section className="space-y-3">
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#0F172A]">
              Previous Year Cutoff – JoSAA 2025
            </h3>

            {hasHistoricalData ? (
              <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-8">
                <div className="space-y-1">
                  <p className="text-sm font-bold text-[#334155]">
                    Opening Rank
                  </p>
                  <p className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#0F172A]">
                    {prevOpening.toLocaleString('en-IN')}
                  </p>
                  <p className="text-xs font-medium text-[#334155]">
                    First rank admitted in this branch &amp; pool
                  </p>
                </div>

                <div className="space-y-1 sm:border-l sm:border-slate-200 sm:pl-8">
                  <p className="text-sm font-bold text-[#334155]">
                    Closing Rank
                  </p>
                  <p className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-blue-800">
                    {prevClosing.toLocaleString('en-IN')}
                  </p>
                  <p className="text-xs font-medium text-[#334155]">
                    Last rank admitted in JoSAA 2025
                  </p>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-base font-semibold text-[#334155]">
                Historical cutoff data unavailable for this college and branch.
              </div>
            )}
          </section>

          {/* Most Important Feature: Required Cutoff Movement */}
          <section className="space-y-4">
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#0F172A]">
              How much does the cutoff need to move for you?
            </h3>

            {meta.isIitMissingAdvRank ? (
              <div className="rounded-xl border border-slate-300 bg-slate-50 p-5 flex items-start gap-3.5">
                <Info className="w-6 h-6 text-blue-700 shrink-0 mt-0.5" />
                <div className="space-y-1.5">
                  <p className="text-base font-bold text-[#0F172A]">
                    JEE Advanced Rank Needed for Accurate Comparison
                  </p>
                  <p className="text-[15px] text-[#334155] leading-relaxed">
                    IIT cutoffs are based on <strong>JEE Advanced Rank</strong>, not your
                    JEE Main AIR ({profile.jeeMainRank.toLocaleString('en-IN')}). Enter
                    your JEE Advanced rank in your profile to calculate the exact cutoff gap.
                  </p>
                </div>
              </div>
            ) : !hasHistoricalData ? (
              <div className="rounded-xl border border-slate-300 bg-slate-50 p-5 flex items-start gap-3.5">
                <Info className="w-6 h-6 text-blue-700 shrink-0 mt-0.5" />
                <p className="text-[15px] font-medium text-[#334155] leading-relaxed">
                  Previous year closing rank data is unavailable for this programme, so a
                  cutoff movement calculation cannot be shown.
                </p>
              </div>
            ) : (
              <div className={`rounded-xl border p-5 sm:p-6 space-y-5 ${gapState.panelClass}`}>
                {/* Status Heading */}
                <div className="flex items-start gap-3">
                  {gapState.tone === 'green' && (
                    <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
                  )}
                  {gapState.tone === 'yellow' && (
                    <AlertTriangle className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
                  )}
                  {gapState.tone === 'red' && (
                    <XCircle className="w-6 h-6 text-red-700 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1">
                    <p className="text-base sm:text-lg font-bold">
                      {gapState.label}
                    </p>
                    <p className="text-[15px] font-medium leading-relaxed">
                      {isWithinClosing
                        ? isInsideOpenCloseBand
                          ? `Good news: Your rank (${studentRank.toLocaleString(
                              'en-IN'
                            )}) already falls within the previous year's opening and closing rank range (${prevOpening.toLocaleString(
                              'en-IN'
                            )} – ${prevClosing.toLocaleString(
                              'en-IN'
                            )}). No cutoff extension was needed based on last year's numbers.`
                          : `Good news: Your rank (${studentRank.toLocaleString(
                              'en-IN'
                            )}) is ${absDiff.toLocaleString(
                              'en-IN'
                            )} ranks better than last year's closing rank (${prevClosing.toLocaleString(
                              'en-IN'
                            )}). No cutoff extension was needed based on last year's numbers.`
                        : `For your rank to fall within the previous year's closing-rank range, the closing rank would need to extend from ${prevClosing.toLocaleString(
                            'en-IN'
                          )} to approximately ${studentRank.toLocaleString('en-IN')}.`}
                    </p>
                  </div>
                </div>

                {/* Clear 3-Line Numeric Breakdown */}
                <div className="bg-white rounded-xl border border-slate-200/90 p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-0.5">
                    <p className="text-xs sm:text-sm font-semibold text-[#334155]">
                      Previous Closing Rank
                    </p>
                    <p className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#0F172A]">
                      {prevClosing.toLocaleString('en-IN')}
                    </p>
                  </div>

                  <div className="space-y-0.5">
                    <p className="text-xs sm:text-sm font-semibold text-[#334155]">
                      Your Current Rank
                    </p>
                    <p className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#0F172A]">
                      {studentRank.toLocaleString('en-IN')}
                    </p>
                  </div>

                  <div className="space-y-0.5">
                    <p className="text-xs sm:text-sm font-semibold text-[#334155]">
                      {isWithinClosing
                        ? 'Your Rank Buffer'
                        : 'Required Closing Rank Extension'}
                    </p>
                    <p
                      className={`font-mono tabular-nums text-xl sm:text-2xl font-bold ${gapState.badgeTextClass}`}
                    >
                      {isWithinClosing
                        ? `${absDiff.toLocaleString('en-IN')} ranks inside`
                        : `${absDiff.toLocaleString('en-IN')} ranks`}
                    </p>
                  </div>
                </div>

                {/* Simple Horizontal Rank Comparison Visual */}
                <div className="bg-white rounded-xl border border-slate-200/90 p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-[#0F172A]">
                    <span className="inline-flex items-center gap-1.5">
                      <span>Previous Closing Rank</span>
                      <ArrowRight className="w-4 h-4 text-blue-700" />
                      <span className="font-mono tabular-nums text-blue-800">
                        {prevClosing.toLocaleString('en-IN')}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span>Your Rank</span>
                      <ArrowRight className="w-4 h-4 text-[#334155]" />
                      <span
                        className={`font-mono tabular-nums ${gapState.badgeTextClass}`}
                      >
                        {studentRank.toLocaleString('en-IN')}
                      </span>
                    </span>
                  </div>

                  {/* Horizontal Track */}
                  <div className="space-y-2">
                    <div
                      className="relative h-5 w-full rounded-full bg-slate-100 border border-slate-200 overflow-hidden"
                      role="img"
                      aria-label={`Rank comparison from previous closing rank ${prevClosing.toLocaleString(
                        'en-IN'
                      )} to your rank ${studentRank.toLocaleString('en-IN')}`}
                    >
                      {/* Safe closing rank zone from Rank 1 to Previous Closing Rank */}
                      <div
                        className="absolute inset-y-0 left-0 bg-blue-100"
                        style={{ width: `${barGeometry.closingPct}%` }}
                      />

                      {/* Highlighted Gap or Buffer Segment */}
                      <div
                        className={`absolute inset-y-0 ${gapState.barColorClass}`}
                        style={{
                          left: `${barGeometry.gapStartPct}%`,
                          width: `${barGeometry.gapWidthPct}%`,
                        }}
                      />

                      {/* Marker: Previous Closing Rank */}
                      <div
                        className="absolute inset-y-0 w-1 bg-[#0B2254]"
                        style={{ left: `calc(${barGeometry.closingPct}% - 2px)` }}
                        title={`Previous Closing Rank: ${prevClosing.toLocaleString(
                          'en-IN'
                        )}`}
                      />

                      {/* Marker: Your Rank */}
                      <div
                        className="absolute inset-y-0 w-1 bg-[#0F172A]"
                        style={{ left: `calc(${barGeometry.studentPct}% - 2px)` }}
                        title={`Your Rank: ${studentRank.toLocaleString('en-IN')}`}
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#334155]">
                      <span>Rank 1 (Higher Merit)</span>
                      <span className={`font-bold ${gapState.badgeTextClass}`}>
                        {isWithinClosing
                          ? `Within closing rank by ${absDiff.toLocaleString('en-IN')} ranks`
                          : `Gap highlighted: ${absDiff.toLocaleString('en-IN')} ranks`}
                      </span>
                      <span>Higher Rank Number</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Accuracy & Non-Guarantee Note */}
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs sm:text-sm font-medium text-[#334155] leading-relaxed">
            <strong>Important Note:</strong> This is a historical comparison based on{' '}
            <strong>JoSAA 2025</strong> reference data for{' '}
            <strong>{meta.categoryLabel}</strong>, <strong>{genderShort}</strong>, and{' '}
            <strong>{quotaShort}</strong> ({meta.applicableRankType}). Opening and closing
            ranks change each year based on exam difficulty, seat matrix, and student
            choices — this is not a guarantee of future admission.
          </div>
        </div>

        {/* Footer Action */}
        <div className="px-6 sm:px-8 py-4 border-t border-slate-200 bg-slate-50 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold rounded-lg transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
