import React, { useEffect, useMemo } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  X,
  XCircle,
} from 'lucide-react';
import { PredictedProgram, StudentProfile } from '../types/college';
import { buildHistoricalCutoffs } from '../utils/historicalCutoffs';

interface RoundWiseCutoffModalProps {
  program: PredictedProgram;
  profile: StudentProfile;
  onClose: () => void;
}

export const RoundWiseCutoffModal: React.FC<RoundWiseCutoffModalProps> = ({
  program,
  profile,
  onClose,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const historicalRows = useMemo(() => buildHistoricalCutoffs(program), [program]);

  // Determine earliest JoSAA 2025 round where the student's rank is eligible
  const eligibleRoundIndex = historicalRows.findIndex(
    (row) => row.y25 !== null && program.studentRankUsed <= row.y25
  );

  const renderEligibilityMessage = () => {
    if (eligibleRoundIndex !== -1) {
      return (
        <p className="text-sm sm:text-[15px] font-bold text-emerald-700">
          Eligible for this branch in Round {eligibleRoundIndex + 1} of JoSAA 2025
        </p>
      );
    }
    if (program.probability === 'Medium') {
      return (
        <p className="text-sm sm:text-[15px] font-bold text-amber-700">
          Borderline chance — close to Round 6 previous-year closing ranks
        </p>
      );
    }
    return (
      <p className="text-sm sm:text-[15px] font-bold text-red-700">
        Low chance based on previous-year closing ranks
      </p>
    );
  };

  const renderProbabilityBadge = () => {
    if (program.probability === 'High') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-extrabold tracking-wide bg-emerald-100 text-emerald-800 border border-emerald-300">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
          HIGH
        </span>
      );
    }
    if (program.probability === 'Medium') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-extrabold tracking-wide bg-amber-100 text-amber-900 border border-amber-300">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
          MEDIUM
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-extrabold tracking-wide bg-red-100 text-red-800 border border-red-300">
        <XCircle className="w-3.5 h-3.5 text-red-700 shrink-0" />
        LOW
      </span>
    );
  };

  const formatCell = (val: number | null) =>
    val === null ? '-' : val.toLocaleString('en-IN');

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-4 transition-opacity"
      role="dialog"
      aria-modal="true"
      aria-labelledby="roundwise-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-slate-200 flex items-start justify-between gap-4 bg-white">
          <div className="flex items-start gap-3.5 min-w-0">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-display font-bold text-xs tracking-tight shrink-0 shadow-xs"
              style={{ backgroundColor: program.crestBg }}
            >
              {program.crestCode}
            </div>
            <div className="min-w-0">
              <h2
                id="roundwise-modal-title"
                className="font-display text-lg sm:text-xl font-bold text-[#0F172A] leading-snug"
              >
                {program.collegeName}
              </h2>
              <p className="text-[15px] font-semibold text-[#334155] mt-0.5">
                {program.branchName} · {program.degree} ({program.duration})
              </p>
              <p className="text-xs font-medium text-[#334155] mt-1">
                {profile.category} · {profile.gender} · {program.seatPool.split('·')[0].trim()}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#334155] hover:text-[#0F172A] hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
            aria-label="Close round-wise cutoffs popup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 overflow-y-auto">
          {/* Admission Chances Summary Card */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5 space-y-2">
            <h3 className="font-display text-base font-bold text-[#0F172A]">
              {program.rankExamLabel === 'JEE Advanced'
                ? 'JEE Advanced Admission Chances'
                : 'JEE Main Admission Chances'}
            </h3>

            <p className="text-[15px] font-semibold text-[#1E293B]">
              Your Rank:{' '}
              <span
                className={`font-mono tabular-nums font-extrabold ${
                  eligibleRoundIndex !== -1 ? 'text-emerald-700' : 'text-blue-700'
                }`}
              >
                {program.studentRankUsed.toLocaleString('en-IN')}
              </span>
            </p>

            {renderEligibilityMessage()}
          </div>

          {/* Probability Row */}
          <div className="flex items-center justify-between gap-4 px-1 py-1">
            <span className="text-[15px] font-bold text-[#0F172A]">
              Probability of getting this branch
            </span>
            {renderProbabilityBadge()}
          </div>

          {/* Historical Round-Wise Cutoff Table */}
          <div className="border border-slate-300 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-300 text-[13px] font-bold text-[#1E293B]">
                    <th className="py-3 px-4 border-r border-slate-200">JoSAA Round</th>
                    <th className="py-3 px-3 text-right border-r border-slate-200">
                      Closing Rank &apos;20
                    </th>
                    <th className="py-3 px-3 text-right border-r border-slate-200">
                      Closing Rank &apos;21
                    </th>
                    <th className="py-3 px-3 text-right border-r border-slate-200">
                      Closing Rank &apos;22
                    </th>
                    <th className="py-3 px-3 text-right border-r border-slate-200">
                      Closing Rank &apos;23
                    </th>
                    <th className="py-3 px-3 text-right border-r border-slate-200">
                      Closing Rank &apos;24
                    </th>
                    <th className="py-3 px-4 text-right bg-blue-50/70 text-[#0F172A]">
                      Closing Rank &apos;25
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-[15px]">
                  {historicalRows.map((row) => {
                    const isEligibleIn25 =
                      row.y25 !== null && program.studentRankUsed <= row.y25;
                    return (
                      <tr
                        key={row.round}
                        className="hover:bg-slate-50/80 transition-colors"
                      >
                        <td className="py-3 px-4 font-bold text-[#0F172A] border-r border-slate-200 whitespace-nowrap">
                          {row.round}
                        </td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-[#334155] border-r border-slate-200">
                          {formatCell(row.y20)}
                        </td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-[#334155] border-r border-slate-200">
                          {formatCell(row.y21)}
                        </td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-[#334155] border-r border-slate-200">
                          {formatCell(row.y22)}
                        </td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-[#1E293B] border-r border-slate-200">
                          {formatCell(row.y23)}
                        </td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-[#1E293B] border-r border-slate-200">
                          {formatCell(row.y24)}
                        </td>
                        <td
                          className={`py-3 px-4 text-right font-mono tabular-nums font-bold ${
                            isEligibleIn25
                              ? 'bg-emerald-50/70 text-emerald-800'
                              : 'bg-blue-50/35 text-[#0F172A]'
                          }`}
                        >
                          {formatCell(row.y25)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <p className="text-xs font-medium text-[#334155] leading-relaxed">
            Illustrative prototype data: Historical closing ranks (&apos;20–&apos;25) are
            representative estimates adjusted for your selected category, gender, and
            seat pool, not official JoSAA disclosures.
          </p>
        </div>
      </div>
    </div>
  );
};
