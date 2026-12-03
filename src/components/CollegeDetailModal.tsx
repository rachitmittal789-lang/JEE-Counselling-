import React, { useState } from 'react';
import {
  Building2,
  Check,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  IndianRupee,
  MapPin,
  Plus,
  TrendingUp,
  X,
  PhoneCall,
} from 'lucide-react';
import { PredictedProgram, StudentProfile } from '../types/college';
import { estimateDistanceText } from '../utils/predictionEngine';

interface CollegeDetailModalProps {
  program: PredictedProgram;
  profile: StudentProfile;
  initialTab?: 'overview' | 'cutoffs' | 'placements' | 'fees';
  isInManualList: boolean;
  onAddToManualPreference: (program: PredictedProgram) => void;
  onBookCounselling: () => void;
  onClose: () => void;
}

export const CollegeDetailModal: React.FC<CollegeDetailModalProps> = ({
  program,
  profile,
  initialTab = 'overview',
  isInManualList,
  onAddToManualPreference,
  onBookCounselling,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'cutoffs' | 'placements' | 'fees'>(
    initialTab
  );
  const [imgFailed, setImgFailed] = useState(false);

  const probBadge = () => {
    if (program.probability === 'High') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          High Probability
        </span>
      );
    }
    if (program.probability === 'Medium') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
          Medium Probability
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-red-50 text-red-800 border border-red-200">
        <XCircle className="w-3.5 h-3.5 text-red-600" />
        Low Probability
      </span>
    );
  };

  const formatINR = (val: number) =>
    `₹${val.toLocaleString('en-IN')}`;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="college-detail-title"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Campus Image Header */}
        <div className="relative h-44 sm:h-52 bg-slate-900 shrink-0 overflow-hidden">
          {!imgFailed ? (
            <img
              src={program.campusImage}
              alt={`${program.shortName} campus view`}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#0F2A5C] to-[#1D4ED8] flex items-center justify-center">
              <Building2 className="w-12 h-12 text-white/40" />
            </div>
          )}
          <div
            className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/50 to-transparent"
            aria-hidden="true"
          />

          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-lg bg-slate-950/60 hover:bg-slate-950/80 text-white transition-colors cursor-pointer"
            aria-label="Close institute details"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-display font-bold text-xs tracking-tight border border-white/25 shrink-0"
                style={{ backgroundColor: program.crestBg }}
              >
                {program.crestCode}
              </div>
              <div>
                <h2
                  id="college-detail-title"
                  className="font-display text-lg sm:text-xl font-bold text-white leading-snug"
                >
                  {program.collegeName}
                </h2>
                <p className="text-sm text-blue-100 font-medium">
                  {program.branchName} · {program.degree} ({program.duration})
                </p>
              </div>
            </div>
            <div className="shrink-0">{probBadge()}</div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="border-b border-slate-200 px-6 flex items-center gap-6 overflow-x-auto bg-slate-50/70 shrink-0">
          {(
            [
              { id: 'overview', label: 'College & Branch Overview' },
              { id: 'cutoffs', label: 'Round-wise Cutoffs' },
              { id: 'placements', label: 'Placements' },
              { id: 'fees', label: 'Fee Structure' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`py-3.5 text-sm font-medium border-b-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'border-blue-700 text-blue-700 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-xs text-[#334155]">Institute Type</p>
                  <p className="text-sm font-semibold text-slate-900 mt-0.5">
                    {program.collegeType}
                    {program.nirfRank ? ` · NIRF #${program.nirfRank}` : ''}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-xs text-[#334155]">Location</p>
                  <p className="text-sm font-semibold text-slate-900 mt-0.5">
                    {program.city}, {program.state}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-xs text-[#334155]">Your Seat Pool</p>
                  <p className="text-sm font-semibold text-slate-900 mt-0.5">
                    {program.seatPool}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-xs text-[#334155]">Distance Estimate</p>
                  <p className="text-sm font-semibold text-slate-900 mt-0.5">
                    {estimateDistanceText(profile.domicileState, program.state).split('(')[0]}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <h3 className="font-display text-base font-bold text-slate-900">
                    College Overview
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {program.collegeOverview}
                  </p>
                  <div className="pt-2">
                    <p className="text-xs font-semibold text-slate-700 mb-1.5">
                      Campus Information & Facilities
                    </p>
                    <p className="text-sm text-slate-600 mb-2">{program.campusInfo}</p>
                    <p className="text-xs text-[#334155]">
                      Facilities: {program.campusFacilities.join(' · ')}
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Branch Overview & Career Paths
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {program.branchOverview}
                  </p>
                  <div>
                    <p className="text-xs font-semibold text-slate-700 mb-1">
                      Curriculum Focus
                    </p>
                    <p className="text-xs text-slate-600">
                      {program.curriculumHighlights.join(' · ')}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-700 mb-1">
                      Specializations
                    </p>
                    <p className="text-xs text-slate-600">
                      {program.specializations.join(' · ')}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-700 mb-1">
                      Career Opportunities
                    </p>
                    <p className="text-xs text-slate-600">
                      {program.careerOpportunities.join(' · ')}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'cutoffs' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-blue-50 border border-blue-200 rounded-xl p-4">
                <div>
                  <p className="text-sm font-semibold text-blue-950">
                    Estimated Cutoff for {profile.category} · {profile.gender} ·{' '}
                    {program.seatPool}
                  </p>
                  <p className="text-xs text-blue-800 mt-0.5">
                    Your {program.rankExamLabel} Rank:{' '}
                    <span className="font-mono font-semibold">
                      {program.studentRankUsed.toLocaleString('en-IN')}
                    </span>{' '}
                    · Final Round Closing Rank:{' '}
                    <span className="font-mono font-semibold">
                      {program.adjustedClosingRank.toLocaleString('en-IN')}
                    </span>
                  </p>
                </div>
                {probBadge()}
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100 border-b border-slate-300 text-[13px] font-bold text-[#1E293B]">
                      <th className="py-3 px-4">JoSAA Counselling Round</th>
                      <th className="py-3 px-4 text-right">Opening Rank (Illustrative)</th>
                      <th className="py-3 px-4 text-right">Closing Rank (Illustrative)</th>
                      <th className="py-3 px-4 text-right">Your Rank vs Closing</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-[15px]">
                    {program.adjustedRoundCutoffs.map((rc) => {
                      const diff = rc.closingRank - program.studentRankUsed;
                      return (
                        <tr key={rc.round} className="hover:bg-slate-50/60">
                          <td className="py-3 px-4 font-semibold text-[#0F172A]">
                            {rc.round}
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[#334155]">
                            {rc.openingRank.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-[#0F172A]">
                            {rc.closingRank.toLocaleString('en-IN')}
                          </td>
                          <td
                            className={`py-3 px-4 text-right font-mono tabular-nums text-[13px] font-bold ${
                              diff >= 0 ? 'text-emerald-700' : 'text-red-700'
                            }`}
                          >
                            {diff >= 0
                              ? `+${diff.toLocaleString('en-IN')} buffer`
                              : `${diff.toLocaleString('en-IN')} outside`}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-[#334155]">
                Note: Round-wise ranks shown above are illustrative prototype estimates
                derived from historical JoSAA trends and do not guarantee admission.
              </p>
            </div>
          )}

          {activeTab === 'placements' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-blue-700" />
                  <span>Branch vs Institute Placement Metrics</span>
                </h3>
                <span className="text-xs text-[#334155]">{program.placementYear}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/40 space-y-3">
                  <p className="text-xs font-semibold text-blue-800">
                    Branch-Level Metrics ({program.branchShort})
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs text-[#334155]">Branch Avg. Package</p>
                      <p className="text-lg font-bold text-slate-900 tabular-nums">
                        ₹{program.branchAvgPackageLpa} LPA
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#334155]">Branch Median</p>
                      <p className="text-lg font-bold text-slate-900 tabular-nums">
                        ₹{program.branchMedianPackageLpa} LPA
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#334155]">Highest Package</p>
                      <p className="text-base font-semibold text-slate-900 tabular-nums">
                        ₹{program.branchHighestPackageLpa} LPA
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#334155]">Branch Placement %</p>
                      <p className="text-base font-semibold text-slate-900 tabular-nums">
                        {program.branchPlacementPct}%
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                  <p className="text-xs font-semibold text-slate-700">
                    Overall Institute-Level Metrics ({program.shortName})
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs text-[#334155]">Institute Avg. Package</p>
                      <p className="text-lg font-bold text-slate-900 tabular-nums">
                        ₹{program.instituteAvgPackageLpa} LPA
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#334155]">Overall Placement %</p>
                      <p className="text-lg font-bold text-slate-900 tabular-nums">
                        {program.institutePlacementPct}%
                      </p>
                    </div>
                  </div>
                  <div className="pt-1">
                    <p className="text-xs text-[#334155] mb-1">Key Recruiters</p>
                    <p className="text-xs font-medium text-slate-800">
                      {program.topRecruiters.join(' · ')}
                    </p>
                  </div>
                </div>
              </div>
              <p className="text-xs text-[#334155]">
                Illustrative prototype data shown for business demonstration; not verified
                official placement cell disclosures.
              </p>
            </div>
          )}

          {activeTab === 'fees' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
                  <IndianRupee className="w-4 h-4 text-blue-700" />
                  <span>Estimated {program.duration} Programme Cost</span>
                </h3>
                <span className="text-xs text-[#334155]">Illustrative Prototype Estimate</span>
              </div>

              <div className="border border-slate-200 rounded-xl divide-y divide-slate-200">
                <div className="flex items-center justify-between px-4 py-3 text-sm">
                  <span className="text-slate-600">Total Tuition Fees ({program.duration})</span>
                  <span className="font-mono tabular-nums font-medium text-slate-900">
                    {formatINR(program.fees.tuitionTotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between px-4 py-3 text-sm">
                  <span className="text-slate-600">Hostel Accommodation</span>
                  <span className="font-mono tabular-nums font-medium text-slate-900">
                    {formatINR(program.fees.hostelTotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between px-4 py-3 text-sm">
                  <span className="text-slate-600">Mess & Dining Charges</span>
                  <span className="font-mono tabular-nums font-medium text-slate-900">
                    {formatINR(program.fees.messTotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between px-4 py-3 text-sm">
                  <span className="text-slate-600">Other Compulsory Institute Fees</span>
                  <span className="font-mono tabular-nums font-medium text-slate-900">
                    {formatINR(program.fees.otherCompulsory)}
                  </span>
                </div>
                <div className="flex items-center justify-between px-4 py-3.5 text-base bg-slate-50 font-bold text-slate-900">
                  <span>Estimated Total Cost</span>
                  <span className="font-mono tabular-nums text-blue-700">
                    {formatINR(program.fees.estimatedTotal)}
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-500">{program.fees.note}</p>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <MapPin className="w-3.5 h-3.5" />
            <span>
              {program.city}, {program.state}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBookCounselling}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
            >
              <PhoneCall className="w-3.5 h-3.5 text-red-600" />
              <span>Ask Counsellor (₹300)</span>
            </button>
            <button
              type="button"
              onClick={() => onAddToManualPreference(program)}
              className={`px-4 py-2 text-sm font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                isInManualList
                  ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                  : 'bg-blue-700 hover:bg-blue-800 text-white'
              }`}
            >
              {isInManualList ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Added to Manual List</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Add to Manual List</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
