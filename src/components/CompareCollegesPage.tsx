import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowLeftRight,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  Eye,
  GraduationCap,
  IndianRupee,
  MapPin,
  PhoneCall,
  Plus,
  Search,
  ShieldCheck,
  Target,
  Trash2,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import { MotionConfig, motion } from 'motion/react';
import { PredictedProgram, ProbabilityLevel, StudentProfile } from '../types/college';
import { estimateDistanceText } from '../utils/predictionEngine';

interface CompareCollegesPageProps {
  selectedPrograms: PredictedProgram[];
  allPrograms: PredictedProgram[];
  profile: StudentProfile;
  onAddProgram: (program: PredictedProgram) => void;
  onRemoveProgram: (id: string) => void;
  onClearAll: () => void;
  onBackToPredictor: () => void;
  onBookCounselling: () => void;
}

interface ComparisonRowDef {
  id: string;
  label: string;
  diffValue: (p: PredictedProgram) => string;
  renderCell: (p: PredictedProgram) => React.ReactNode;
  isWinnerCell?: (p: PredictedProgram) => boolean;
}

interface ComparisonSectionDef {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  rows: ComparisonRowDef[];
}

export const CompareCollegesPage: React.FC<CompareCollegesPageProps> = ({
  selectedPrograms,
  allPrograms,
  profile,
  onAddProgram,
  onRemoveProgram,
  onClearAll,
  onBackToPredictor,
  onBookCounselling,
}) => {
  const [addDropdownId, setAddDropdownId] = useState('');
  const [compareSearch, setCompareSearch] = useState('');
  const [highlightDiffsOnly, setHighlightDiffsOnly] = useState(false);
  const [replacingId, setReplacingId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const availableToAdd = useMemo(
    () =>
      allPrograms.filter(
        (p) => !selectedPrograms.some((s) => s.id === p.id)
      ),
    [allPrograms, selectedPrograms]
  );

  const searchMatches = useMemo(() => {
    const q = compareSearch.trim().toLowerCase();
    if (!q) return [];
    return availableToAdd
      .filter((p) =>
        `${p.collegeName} ${p.shortName} ${p.branchName} ${p.branchShort} ${p.city} ${p.state} ${p.collegeType}`
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 6);
  }, [availableToAdd, compareSearch]);

  const handleQuickAdd = (id: string) => {
    const found = allPrograms.find((p) => p.id === id);
    if (found) {
      onAddProgram(found);
      setAddDropdownId('');
      setCompareSearch('');
    }
  };

  const handleReplaceProgram = (oldId: string, newId: string) => {
    if (!newId) return;
    const found = allPrograms.find((p) => p.id === newId);
    if (!found) return;
    onRemoveProgram(oldId);
    onAddProgram(found);
    setReplacingId(null);
  };

  const formatINR = (n: number) => `₹${n.toLocaleString('en-IN')}`;
  const formatLakhs = (n: number) => `₹${(n / 100000).toFixed(2)} L`;

  const renderProbBadge = (prob: ProbabilityLevel) => {
    if (prob === 'High') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-emerald-50 text-emerald-900 border border-emerald-300 whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
          HIGH CHANCE
        </span>
      );
    }
    if (prob === 'Medium') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-amber-50 text-amber-950 border border-amber-300 whitespace-nowrap">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
          MEDIUM CHANCE
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-red-50 text-red-900 border border-red-300 whitespace-nowrap">
        <XCircle className="w-3.5 h-3.5 text-red-700 shrink-0" />
        LOW CHANCE
      </span>
    );
  };

  // Compute key metric winners and overview insights
  const analytics = useMemo(() => {
    if (selectedPrograms.length === 0) return null;

    const avgValues = selectedPrograms.map((p) => p.branchAvgPackageLpa);
    const maxAvgPkg = Math.max(...avgValues);
    const hasAvgDiff = new Set(avgValues).size > 1;

    const medianValues = selectedPrograms.map((p) => p.branchMedianPackageLpa);
    const maxMedianPkg = Math.max(...medianValues);
    const hasMedianDiff = new Set(medianValues).size > 1;

    const highestValues = selectedPrograms.map((p) => p.branchHighestPackageLpa);
    const maxHighestPkg = Math.max(...highestValues);
    const hasHighestDiff = new Set(highestValues).size > 1;

    const placementPctValues = selectedPrograms.map((p) => p.branchPlacementPct);
    const maxPlacementPct = Math.max(...placementPctValues);
    const hasPlacementDiff = new Set(placementPctValues).size > 1;

    const feeValues = selectedPrograms.map((p) => p.fees.estimatedTotal);
    const minTotalFee = Math.min(...feeValues);
    const maxTotalFee = Math.max(...feeValues);
    const hasFeeDiff = new Set(feeValues).size > 1;

    const rankedPrograms = selectedPrograms.filter((p) => p.nirfRank !== null);
    const bestNirf =
      rankedPrograms.length > 0
        ? Math.min(...rankedPrograms.map((p) => p.nirfRank as number))
        : null;
    const hasNirfDiff =
      new Set(selectedPrograms.map((p) => p.nirfRank ?? 9999)).size > 1 &&
      bestNirf !== null;

    const getRankMargin = (p: PredictedProgram) =>
      (p.adjustedClosingRank - p.studentRankUsed) /
      Math.max(1, p.adjustedClosingRank);
    const rankMargins = selectedPrograms.map(getRankMargin);
    const bestRankMargin = Math.max(...rankMargins);
    const hasRankMarginDiff =
      new Set(rankMargins.map((m) => m.toFixed(4))).size > 1;

    const bestForPlacements =
      selectedPrograms.find((p) => p.branchAvgPackageLpa === maxAvgPkg) ??
      selectedPrograms[0];
    const mostAffordable =
      selectedPrograms.find((p) => p.fees.estimatedTotal === minTotalFee) ??
      selectedPrograms[0];
    const safestAdmission =
      selectedPrograms.find((p) => getRankMargin(p) === bestRankMargin) ??
      selectedPrograms[0];
    const topNirfChoice =
      bestNirf !== null
        ? selectedPrograms.find((p) => p.nirfRank === bestNirf) ?? null
        : null;

    // Best Match for Student's JEE Rank:
    // Prefer the strongest realistic target (within ~1.12x closing rank with lowest closing rank / highest prestige),
    // otherwise fall back to closest closing rank to studentRankUsed.
    const realisticOptions = selectedPrograms.filter(
      (p) => p.studentRankUsed <= p.adjustedClosingRank * 1.12
    );
    const bestMatchForRank =
      realisticOptions.length > 0
        ? [...realisticOptions].sort((a, b) => {
            if (a.probability === 'High' && b.probability !== 'High') return -1;
            if (b.probability === 'High' && a.probability !== 'High') return 1;
            return a.adjustedClosingRank - b.adjustedClosingRank;
          })[0]
        : [...selectedPrograms].sort(
            (a, b) =>
              Math.abs(a.adjustedClosingRank - a.studentRankUsed) -
              Math.abs(b.adjustedClosingRank - b.studentRankUsed)
          )[0];

    return {
      maxAvgPkg,
      hasAvgDiff,
      maxMedianPkg,
      hasMedianDiff,
      maxHighestPkg,
      hasHighestDiff,
      maxPlacementPct,
      hasPlacementDiff,
      minTotalFee,
      maxTotalFee,
      hasFeeDiff,
      bestNirf,
      hasNirfDiff,
      bestRankMargin,
      hasRankMarginDiff,
      getRankMargin,
      bestForPlacements,
      mostAffordable,
      safestAdmission,
      topNirfChoice,
      bestMatchForRank,
    };
  }, [selectedPrograms]);

  const sections = useMemo<ComparisonSectionDef[]>(() => {
    if (!analytics) return [];

    const winnerTag = (label: string) => (
      <span className="inline-flex items-center gap-1 mt-2 px-2 py-0.5 rounded-md text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
        <Award className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
        <span>{label}</span>
      </span>
    );

    return [
      {
        id: 'college-info',
        title: 'College Information',
        subtitle: 'Institute standing, type, and location details',
        icon: Building2,
        rows: [
          {
            id: 'institute-name',
            label: 'College Name',
            diffValue: (p) => p.collegeName,
            renderCell: (p) => (
              <div className="space-y-1">
                <p className="font-display text-[16px] font-bold text-[#0F172A] leading-snug">
                  {p.collegeName}
                </p>
                <p className="text-xs font-semibold text-blue-700">
                  {p.branchName}
                </p>
              </div>
            ),
          },
          {
            id: 'nirf-rank',
            label: 'NIRF Ranking',
            diffValue: (p) => String(p.nirfRank ?? 'Emerging'),
            isWinnerCell: (p) =>
              analytics.hasNirfDiff &&
              p.nirfRank !== null &&
              p.nirfRank === analytics.bestNirf,
            renderCell: (p) => {
              const isBest =
                analytics.hasNirfDiff &&
                p.nirfRank !== null &&
                p.nirfRank === analytics.bestNirf;
              return (
                <div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 font-mono tabular-nums text-[15px] font-bold text-[#0F172A]">
                    <Award className="w-4 h-4 text-blue-700 shrink-0" />
                    {p.nirfRank ? `NIRF #${p.nirfRank}` : 'NIRF Emerging'}
                  </span>
                  {isBest && <div>{winnerTag('Best NIRF Rank')}</div>}
                </div>
              );
            },
          },
          {
            id: 'college-type',
            label: 'College Type',
            diffValue: (p) => p.collegeType,
            renderCell: (p) => (
              <p className="text-[15px] font-bold text-[#0F172A]">
                {p.collegeType}{' '}
                <span className="text-sm font-medium text-[#334155]">
                  ({p.region})
                </span>
              </p>
            ),
          },
          {
            id: 'location',
            label: 'Location',
            diffValue: (p) => `${p.city}-${p.state}`,
            renderCell: (p) => (
              <div className="space-y-1">
                <p className="text-[15px] font-bold text-[#0F172A] flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-blue-700 shrink-0" />
                  <span>
                    {p.city}, {p.state}
                  </span>
                </p>
                <p className="text-xs font-medium text-[#334155]">
                  {estimateDistanceText(profile.domicileState, p.state)}
                </p>
              </div>
            ),
          },
        ],
      },
      {
        id: 'placement-info',
        title: 'Placement Information',
        subtitle: 'Branch-level career outcomes & visual package comparison',
        icon: TrendingUp,
        rows: [
          {
            id: 'avg-pkg',
            label: 'Average Package',
            diffValue: (p) => String(p.branchAvgPackageLpa),
            isWinnerCell: (p) =>
              analytics.hasAvgDiff &&
              p.branchAvgPackageLpa === analytics.maxAvgPkg,
            renderCell: (p) => {
              const isBest =
                analytics.hasAvgDiff &&
                p.branchAvgPackageLpa === analytics.maxAvgPkg;
              const pct = Math.max(
                14,
                Math.round(
                  (p.branchAvgPackageLpa / Math.max(1, analytics.maxAvgPkg)) * 100
                )
              );
              return (
                <div className="space-y-2">
                  <p className="font-mono tabular-nums text-xl font-bold text-[#0F172A]">
                    ₹{p.branchAvgPackageLpa} LPA
                  </p>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        isBest ? 'bg-emerald-600' : 'bg-blue-600'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  {isBest && winnerTag('Highest Average')}
                </div>
              );
            },
          },
          {
            id: 'median-pkg',
            label: 'Median Package',
            diffValue: (p) => String(p.branchMedianPackageLpa),
            isWinnerCell: (p) =>
              analytics.hasMedianDiff &&
              p.branchMedianPackageLpa === analytics.maxMedianPkg,
            renderCell: (p) => {
              const isBest =
                analytics.hasMedianDiff &&
                p.branchMedianPackageLpa === analytics.maxMedianPkg;
              const pct = Math.max(
                14,
                Math.round(
                  (p.branchMedianPackageLpa /
                    Math.max(1, analytics.maxMedianPkg)) *
                    100
                )
              );
              return (
                <div className="space-y-2">
                  <p className="font-mono tabular-nums text-xl font-bold text-[#0F172A]">
                    ₹{p.branchMedianPackageLpa} LPA
                  </p>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        isBest ? 'bg-emerald-600' : 'bg-blue-600'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  {isBest && winnerTag('Highest Median')}
                </div>
              );
            },
          },
          {
            id: 'highest-pkg',
            label: 'Highest Package',
            diffValue: (p) => String(p.branchHighestPackageLpa),
            isWinnerCell: (p) =>
              analytics.hasHighestDiff &&
              p.branchHighestPackageLpa === analytics.maxHighestPkg,
            renderCell: (p) => {
              const isBest =
                analytics.hasHighestDiff &&
                p.branchHighestPackageLpa === analytics.maxHighestPkg;
              const pct = Math.max(
                14,
                Math.round(
                  (p.branchHighestPackageLpa /
                    Math.max(1, analytics.maxHighestPkg)) *
                    100
                )
              );
              return (
                <div className="space-y-2">
                  <p className="font-mono tabular-nums text-xl font-bold text-[#0F172A]">
                    ₹{p.branchHighestPackageLpa} LPA
                  </p>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        isBest ? 'bg-emerald-600' : 'bg-indigo-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  {isBest && winnerTag('Highest CTC')}
                </div>
              );
            },
          },
          {
            id: 'placement-pct',
            label: 'Placement Percentage',
            diffValue: (p) => String(p.branchPlacementPct),
            isWinnerCell: (p) =>
              analytics.hasPlacementDiff &&
              p.branchPlacementPct === analytics.maxPlacementPct,
            renderCell: (p) => {
              const isBest =
                analytics.hasPlacementDiff &&
                p.branchPlacementPct === analytics.maxPlacementPct;
              return (
                <div className="space-y-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-mono tabular-nums text-xl font-bold text-[#0F172A]">
                      {p.branchPlacementPct}%
                    </p>
                    <span className="text-xs font-medium text-[#334155]">
                      Institute: {p.institutePlacementPct}%
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        isBest ? 'bg-emerald-600' : 'bg-blue-600'
                      }`}
                      style={{ width: `${p.branchPlacementPct}%` }}
                    />
                  </div>
                  <p className="text-xs font-medium text-[#334155]">
                    Top Recruiters: {p.topRecruiters.slice(0, 3).join(', ')}
                  </p>
                  {isBest && winnerTag('Highest Placement %')}
                </div>
              );
            },
          },
        ],
      },
      {
        id: 'fee-info',
        title: 'Fees & Affordability',
        subtitle: 'Full programme tuition, hostel & estimated 4-year expenditure',
        icon: IndianRupee,
        rows: [
          {
            id: 'tuition-fees',
            label: 'Total Tuition Fees',
            diffValue: (p) => String(p.fees.tuitionTotal),
            renderCell: (p) => (
              <p className="font-mono tabular-nums text-[17px] font-bold text-[#0F172A]">
                {formatINR(p.fees.tuitionTotal)}
              </p>
            ),
          },
          {
            id: 'hostel-fees',
            label: 'Hostel Fees',
            diffValue: (p) => String(p.fees.hostelTotal),
            renderCell: (p) => (
              <div className="space-y-0.5">
                <p className="font-mono tabular-nums text-[17px] font-bold text-[#0F172A]">
                  {formatINR(p.fees.hostelTotal)}
                </p>
                <p className="text-xs font-medium text-[#334155] tabular-nums">
                  Mess: {formatINR(p.fees.messTotal)} · Other:{' '}
                  {formatINR(p.fees.otherCompulsory)}
                </p>
              </div>
            ),
          },
          {
            id: 'total-expenditure',
            label: 'Estimated Four-Year Expenditure',
            diffValue: (p) => String(p.fees.estimatedTotal),
            isWinnerCell: (p) =>
              analytics.hasFeeDiff &&
              p.fees.estimatedTotal === analytics.minTotalFee,
            renderCell: (p) => {
              const isLowest =
                analytics.hasFeeDiff &&
                p.fees.estimatedTotal === analytics.minTotalFee;
              const diffAboveMin = p.fees.estimatedTotal - analytics.minTotalFee;
              const pct = Math.max(
                20,
                Math.round(
                  (p.fees.estimatedTotal /
                    Math.max(1, analytics.maxTotalFee)) *
                    100
                )
              );
              return (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-1.5">
                    <p className="font-mono tabular-nums text-xl font-bold text-[#0F172A]">
                      {formatINR(p.fees.estimatedTotal)}
                    </p>
                    <span className="text-xs font-bold text-[#334155] tabular-nums">
                      ({formatLakhs(p.fees.estimatedTotal)})
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        isLowest ? 'bg-emerald-600' : 'bg-blue-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  {analytics.hasFeeDiff && diffAboveMin > 0 && (
                    <p className="text-xs font-semibold text-[#334155] tabular-nums">
                      +{formatLakhs(diffAboveMin)} higher than lowest option
                    </p>
                  )}
                  {isLowest && winnerTag('Most Affordable')}
                </div>
              );
            },
          },
        ],
      },
      {
        id: 'academic-info',
        title: 'Academic Information',
        subtitle: 'Course structure, curriculum focus, and campus facilities',
        icon: BookOpen,
        rows: [
          {
            id: 'course-duration',
            label: 'Course Duration',
            diffValue: (p) => `${p.degree}-${p.duration}`,
            renderCell: (p) => (
              <p className="text-[16px] font-bold text-[#0F172A]">
                {p.duration}{' '}
                <span className="text-sm font-semibold text-blue-800">
                  ({p.degree})
                </span>
              </p>
            ),
          },
          {
            id: 'curriculum',
            label: 'Curriculum',
            diffValue: (p) => p.curriculumHighlights.join('|'),
            renderCell: (p) => (
              <div className="space-y-1.5">
                <p className="text-[14px] sm:text-[15px] font-semibold text-[#0F172A] leading-relaxed">
                  {p.curriculumHighlights.join(' · ')}
                </p>
                <p className="text-xs font-medium text-[#334155]">
                  Specializations: {p.specializations.join(', ')}
                </p>
              </div>
            ),
          },
          {
            id: 'major-facilities',
            label: 'Major Facilities',
            diffValue: (p) =>
              `${p.hostelAvailable}-${p.campusFacilities.join('|')}`,
            renderCell: (p) => (
              <div className="space-y-1.5">
                <p className="text-sm font-bold text-emerald-800">
                  {p.hostelAvailable
                    ? 'On-Campus Hostels Available'
                    : 'Limited Hostel Capacity'}
                </p>
                <p className="text-[14px] font-medium text-[#1E293B] leading-relaxed">
                  {p.campusFacilities.join(' · ')}
                </p>
              </div>
            ),
          },
        ],
      },
      {
        id: 'admission-info',
        title: 'Admission & Cutoff Information',
        subtitle: `Calibrated for your profile (${profile.category} · ${profile.gender} · ${profile.domicileState})`,
        icon: Target,
        rows: [
          {
            id: 'opening-rank',
            label: 'Previous Year Opening Rank',
            diffValue: (p) => String(p.adjustedOpeningRank),
            renderCell: (p) => (
              <p className="font-mono tabular-nums text-xl font-bold text-[#0F172A]">
                {p.adjustedOpeningRank.toLocaleString('en-IN')}
              </p>
            ),
          },
          {
            id: 'closing-rank',
            label: 'Previous Year Closing Rank',
            diffValue: (p) => String(p.adjustedClosingRank),
            renderCell: (p) => (
              <div className="space-y-1">
                <p className="font-mono tabular-nums text-xl font-bold text-blue-800">
                  {p.adjustedClosingRank.toLocaleString('en-IN')}
                </p>
                <p className="text-xs font-medium text-[#334155]">
                  Quota: {p.seatPool.split('·')[0].trim()}
                </p>
              </div>
            ),
          },
          {
            id: 'round-trends',
            label: 'Round-wise Cutoff Trends',
            diffValue: (p) => {
              const r1 = p.adjustedRoundCutoffs[0];
              const r6 = p.adjustedRoundCutoffs[p.adjustedRoundCutoffs.length - 1];
              return `${r1.closingRank}-${r6.closingRank}`;
            },
            renderCell: (p) => {
              const r1 = p.adjustedRoundCutoffs[0];
              const r6 = p.adjustedRoundCutoffs[p.adjustedRoundCutoffs.length - 1];
              const shift = r6.closingRank - r1.closingRank;
              return (
                <div className="space-y-1.5">
                  <p className="font-mono tabular-nums text-[15px] font-bold text-[#0F172A]">
                    R1: {r1.closingRank.toLocaleString('en-IN')} → R6:{' '}
                    {r6.closingRank.toLocaleString('en-IN')}
                  </p>
                  <p className="text-xs font-semibold text-blue-700 tabular-nums">
                    +{shift.toLocaleString('en-IN')} ranks movement across rounds
                  </p>
                </div>
              );
            },
          },
          {
            id: 'admission-prob',
            label: 'Admission Probability (Your JEE Rank)',
            diffValue: (p) => `${p.probability}-${p.adjustedClosingRank}`,
            isWinnerCell: (p) =>
              analytics.hasRankMarginDiff &&
              analytics.getRankMargin(p) === analytics.bestRankMargin,
            renderCell: (p) => {
              const isSafest =
                analytics.hasRankMarginDiff &&
                analytics.getRankMargin(p) === analytics.bestRankMargin;
              const diff = p.adjustedClosingRank - p.studentRankUsed;
              return (
                <div className="space-y-2">
                  <div>{renderProbBadge(p.probability)}</div>
                  <p
                    className={`text-xs font-bold tabular-nums ${
                      diff >= 0 ? 'text-emerald-800' : 'text-red-700'
                    }`}
                  >
                    {diff >= 0
                      ? `${diff.toLocaleString('en-IN')} ranks inside closing cutoff`
                      : `${Math.abs(diff).toLocaleString('en-IN')} ranks above closing cutoff`}
                  </p>
                  {isSafest && winnerTag('Safest Option')}
                </div>
              );
            },
          },
        ],
      },
    ];
  }, [analytics, profile.category, profile.domicileState, profile.gender]);

  const { visibleSections, totalRows, hiddenRowsCount, differingRowIds } =
    useMemo(() => {
      let total = 0;
      let hidden = 0;
      const diffSet = new Set<string>();

      const filtered = sections
        .map((sec) => {
          const rows = sec.rows.filter((row) => {
            total += 1;
            const unique = new Set(selectedPrograms.map(row.diffValue));
            const differs = unique.size > 1;
            if (differs) diffSet.add(row.id);
            if (!highlightDiffsOnly) return true;
            if (!differs) hidden += 1;
            return differs;
          });
          return { ...sec, rows };
        })
        .filter((sec) => sec.rows.length > 0);

      return {
        visibleSections: filtered,
        totalRows: total,
        hiddenRowsCount: hidden,
        differingRowIds: diffSet,
      };
    }, [sections, highlightDiffsOnly, selectedPrograms]);

  // Empty or 1-college selection state
  if (selectedPrograms.length < 2) {
    return (
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 space-y-7 shadow-xs">
          <div className="text-center space-y-3">
            <p className="text-sm font-bold text-blue-700">
              PW College Decision Workspace
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] tracking-tight text-balance">
              Compare Colleges Side by Side
            </h1>
            <p className="text-base sm:text-[17px] text-[#334155] max-w-2xl mx-auto leading-relaxed">
              {selectedPrograms.length === 1
                ? `You have 1 option selected (${selectedPrograms[0].shortName} · ${selectedPrograms[0].branchShort}). Add at least 1 more college & branch below to view campus photos, summary winners, and full metrics.`
                : 'Select 2 to 5 college and branch combinations below to compare campus life, placement packages, 4-year fees, curriculum, and JoSAA cutoffs side by side.'}
            </p>
          </div>

          {selectedPrograms.length === 1 && (
            <div className="max-w-2xl mx-auto bg-blue-50/80 border border-blue-200 rounded-xl px-5 py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-display font-bold text-xs shrink-0"
                  style={{ backgroundColor: selectedPrograms[0].crestBg }}
                >
                  {selectedPrograms[0].crestCode}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-blue-900">
                    Selected for Comparison (1 / 5)
                  </p>
                  <p className="text-base font-bold text-[#0F172A] truncate">
                    {selectedPrograms[0].shortName} —{' '}
                    {selectedPrograms[0].branchName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onRemoveProgram(selectedPrograms[0].id)}
                className="text-xs font-bold text-red-700 hover:underline cursor-pointer shrink-0"
              >
                Remove
              </button>
            </div>
          )}

          {availableToAdd.length > 0 && (
            <div className="max-w-2xl mx-auto space-y-4">
              <div className="space-y-2">
                <label
                  htmlFor="compare-empty-search"
                  className="block text-sm font-bold text-[#0F172A]"
                >
                  Search Colleges &amp; Branches to Compare
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-[#334155] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="compare-empty-search"
                    type="text"
                    value={compareSearch}
                    onChange={(e) => setCompareSearch(e.target.value)}
                    placeholder="Type college name, branch, or city (e.g. NIT Trichy CSE, IIIT Hyderabad)..."
                    className="w-full pl-10 pr-4 py-3 text-[15px] text-[#0F172A] placeholder:text-[#334155]/75 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              {compareSearch.trim() !== '' && (
                <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200 shadow-xs">
                  {searchMatches.length === 0 ? (
                    <p className="p-4 text-sm font-medium text-[#334155]">
                      No remaining college + branch matches &ldquo;{compareSearch}
                      &rdquo;.
                    </p>
                  ) : (
                    searchMatches.map((p) => (
                      <div
                        key={p.id}
                        className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50"
                      >
                        <div>
                          <p className="text-[15px] font-bold text-[#0F172A]">
                            {p.shortName} — {p.branchName}
                          </p>
                          <p className="text-sm text-[#334155] tabular-nums">
                            {p.city}, {p.state} · Avg ₹{p.branchAvgPackageLpa} LPA ·
                            Fee {formatLakhs(p.fees.estimatedTotal)} ·{' '}
                            {p.probability} Probability
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleQuickAdd(p.id)}
                          className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold rounded-lg inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Select to Compare</span>
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <select
                  value={addDropdownId}
                  onChange={(e) => setAddDropdownId(e.target.value)}
                  className="flex-1 px-3.5 py-3 text-[15px] text-[#0F172A] bg-white border border-slate-300 rounded-xl"
                >
                  <option value="">
                    Or select directly from eligible colleges...
                  </option>
                  {availableToAdd.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.shortName} — {p.branchShort} ({p.probability})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={!addDropdownId}
                  onClick={() => addDropdownId && handleQuickAdd(addDropdownId)}
                  className="px-5 py-3 bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 text-white text-sm font-bold rounded-xl cursor-pointer shrink-0"
                >
                  Add Option
                </button>
              </div>
            </div>
          )}

          <div className="pt-2 text-center">
            <button
              type="button"
              onClick={onBackToPredictor}
              className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold rounded-xl inline-flex items-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to College Predictor</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Responsive grid columns for top college photo showcase cards
  const showcaseGridClass =
    selectedPrograms.length === 2
      ? 'grid-cols-1 md:grid-cols-2'
      : selectedPrograms.length === 3
      ? 'grid-cols-1 md:grid-cols-3'
      : selectedPrograms.length === 4
      ? 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5';

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 space-y-8"
      >
        {/* 1. Header & Clean Selection / Search Controls */}
        <header className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
            <div className="space-y-2">
              <button
                type="button"
                onClick={onBackToPredictor}
                className="text-sm font-bold text-blue-700 hover:underline inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to College Predictor</span>
              </button>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] tracking-tight text-balance">
                Compare Selected Colleges ({selectedPrograms.length} / 5)
              </h1>
              <p className="text-base text-[#334155]">
                Profile applied:{' '}
                <strong className="text-[#0F172A] font-mono tabular-nums">
                  AIR {profile.jeeMainRank.toLocaleString('en-IN')}
                </strong>{' '}
                · <strong className="text-[#0F172A]">{profile.category}</strong> ·{' '}
                <strong className="text-[#0F172A]">{profile.gender}</strong> ·{' '}
                <strong className="text-[#0F172A]">{profile.domicileState}</strong>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onClearAll}
                className="px-4 py-2.5 text-sm font-bold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl cursor-pointer transition-colors"
              >
                Clear Comparison
              </button>
            </div>
          </div>

          {/* Selected Colleges Quick Strip + Add Search / Dropdown */}
          {selectedPrograms.length < 5 && (
            <div className="pt-5 border-t border-slate-200 space-y-3">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#334155] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={compareSearch}
                    onChange={(e) => setCompareSearch(e.target.value)}
                    placeholder="Search college or branch to add (up to 5)..."
                    className="w-full pl-10 pr-4 py-2.5 text-[15px] text-[#0F172A] placeholder:text-[#334155]/75 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                  <select
                    value={addDropdownId}
                    onChange={(e) => setAddDropdownId(e.target.value)}
                    className="flex-1 px-3.5 py-2.5 text-[15px] text-[#0F172A] bg-slate-50 border border-slate-300 rounded-xl"
                  >
                    <option value="">
                      + Add another option from dropdown (max 5)...
                    </option>
                    {availableToAdd.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.shortName} · {p.branchShort} ({p.probability})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={!addDropdownId}
                    onClick={() => addDropdownId && handleQuickAdd(addDropdownId)}
                    className="px-5 py-2.5 bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 text-white text-sm font-bold rounded-xl inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add</span>
                  </button>
                </div>
              </div>

              {compareSearch.trim() !== '' && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl divide-y divide-slate-200">
                  {searchMatches.length === 0 ? (
                    <p className="p-3.5 text-sm font-medium text-[#334155]">
                      No remaining college + branch matches &ldquo;{compareSearch}
                      &rdquo;.
                    </p>
                  ) : (
                    searchMatches.map((p) => (
                      <div
                        key={p.id}
                        className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-white"
                      >
                        <div className="text-sm">
                          <span className="font-bold text-[#0F172A]">
                            {p.shortName} — {p.branchName}
                          </span>{' '}
                          <span className="text-[#334155] tabular-nums">
                            · {p.city} · Avg ₹{p.branchAvgPackageLpa} LPA ·{' '}
                            {p.probability}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleQuickAdd(p.id)}
                          className="px-3.5 py-1.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-lg inline-flex items-center gap-1 shrink-0 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add to Compare</span>
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
        </header>

        {/* 2. TOP COLLEGE PHOTOGRAPH SHOWCASE (Before any stats or tables!) */}
        <section aria-label="Selected Colleges Overview" className="space-y-4">
          <div className={`grid gap-5 ${showcaseGridClass}`}>
            {selectedPrograms.map((prog) => {
              const isReplacing = replacingId === prog.id;
              const imgFailed = Boolean(failedImages[prog.id]);

              return (
                <article
                  key={prog.id}
                  className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs flex flex-col"
                >
                  {/* Equal-Sized High-Quality Campus Photo */}
                  <div className="relative h-48 sm:h-52 w-full bg-slate-100 overflow-hidden shrink-0">
                    {!imgFailed ? (
                      <img
                        src={prog.campusImage}
                        alt={`${prog.collegeName} campus`}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({
                            ...prev,
                            [prog.id]: true,
                          }))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div
                        className="w-full h-full flex flex-col items-center justify-center p-4 text-white"
                        style={{ backgroundColor: prog.crestBg }}
                      >
                        <GraduationCap className="w-10 h-10 mb-2 opacity-90" />
                        <span className="font-display font-bold text-base text-center">
                          {prog.shortName}
                        </span>
                      </div>
                    )}

                    {/* Subtle Gradient for Top Controls Legibility */}
                    <div
                      className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-slate-950/55 to-transparent pointer-events-none"
                      aria-hidden="true"
                    />

                    {/* Remove & Replace Controls */}
                    <div className="absolute top-3 right-3 flex items-center gap-1.5">
                      {availableToAdd.length > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setReplacingId(isReplacing ? null : prog.id)
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-white/95 hover:bg-white text-[#0F172A] text-xs font-bold inline-flex items-center gap-1 shadow-sm cursor-pointer transition-colors"
                          title="Replace this college"
                        >
                          <ArrowLeftRight className="w-3.5 h-3.5 text-blue-700" />
                          <span>Replace</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onRemoveProgram(prog.id)}
                        className="p-1.5 rounded-lg bg-white/95 hover:bg-red-50 text-[#334155] hover:text-red-700 shadow-sm cursor-pointer transition-colors"
                        title={`Remove ${prog.shortName}`}
                        aria-label={`Remove ${prog.shortName}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* College Logo, Name, Location, NIRF Ranking & Branch */}
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <div
                          className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-display font-bold text-xs shrink-0 shadow-xs mt-0.5"
                          style={{ backgroundColor: prog.crestBg }}
                        >
                          {prog.crestCode}
                        </div>
                        <div className="min-w-0 space-y-0.5">
                          <h2 className="font-display text-lg font-bold text-[#0F172A] leading-snug">
                            {prog.collegeName}
                          </h2>
                          <p className="text-sm font-semibold text-blue-800 leading-snug">
                            {prog.branchName}
                          </p>
                        </div>
                      </div>

                      {/* Clean Unboxed Metadata Line */}
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm font-medium text-[#334155]">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-4 h-4 text-blue-700 shrink-0" />
                          <span>
                            {prog.city}, {prog.state}
                          </span>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-bold text-[#0F172A] tabular-nums">
                          {prog.nirfRank
                            ? `NIRF Rank #${prog.nirfRank}`
                            : `${prog.collegeType} · Emerging`}
                        </span>
                      </div>
                    </div>

                    {/* Inline Replace Selector when clicked */}
                    {isReplacing && (
                      <div className="pt-3 border-t border-slate-200 space-y-2">
                        <label className="block text-xs font-bold text-[#0F172A]">
                          Replace with another college &amp; branch:
                        </label>
                        <select
                          defaultValue=""
                          onChange={(e) =>
                            handleReplaceProgram(prog.id, e.target.value)
                          }
                          className="w-full px-3 py-2 text-sm text-[#0F172A] bg-slate-50 border border-slate-300 rounded-lg"
                        >
                          <option value="">Choose replacement...</option>
                          {availableToAdd.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.shortName} — {opt.branchShort}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 3. ATTRACTIVE COMPARISON OVERVIEW (5 Highlight Cards) */}
        {analytics && (
          <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xs">
            <div className="space-y-1">
              <h2 className="font-display text-2xl font-bold text-[#0F172A]">
                Comparison Overview
              </h2>
              <p className="text-[15px] text-[#334155]">
                Instant decision highlights across placements, cost, national
                ranking, and your JEE rank fit.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {/* 1. Best for Placements */}
              <div className="rounded-xl border border-emerald-300 bg-emerald-50/75 p-5 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
                  <TrendingUp className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Best for Placements</span>
                </div>
                <p className="font-display text-lg font-bold text-[#0F172A] leading-snug">
                  {analytics.bestForPlacements.shortName}
                </p>
                <p className="text-xs font-semibold text-[#334155]">
                  {analytics.bestForPlacements.branchShort}
                </p>
                <p className="font-mono tabular-nums text-base font-bold text-emerald-800 pt-1">
                  ₹{analytics.bestForPlacements.branchAvgPackageLpa} LPA Avg
                </p>
              </div>

              {/* 2. Most Affordable */}
              <div className="rounded-xl border border-emerald-300 bg-emerald-50/75 p-5 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
                  <IndianRupee className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Most Affordable</span>
                </div>
                <p className="font-display text-lg font-bold text-[#0F172A] leading-snug">
                  {analytics.mostAffordable.shortName}
                </p>
                <p className="text-xs font-semibold text-[#334155]">
                  {analytics.mostAffordable.branchShort}
                </p>
                <p className="font-mono tabular-nums text-base font-bold text-emerald-800 pt-1">
                  {formatLakhs(analytics.mostAffordable.fees.estimatedTotal)} Total
                </p>
              </div>

              {/* 3. Best NIRF Ranking */}
              <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-5 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-blue-900">
                  <Award className="w-4 h-4 text-blue-700 shrink-0" />
                  <span>Best NIRF Ranking</span>
                </div>
                {analytics.topNirfChoice ? (
                  <>
                    <p className="font-display text-lg font-bold text-[#0F172A] leading-snug">
                      {analytics.topNirfChoice.shortName}
                    </p>
                    <p className="text-xs font-semibold text-[#334155]">
                      {analytics.topNirfChoice.branchShort}
                    </p>
                    <p className="font-mono tabular-nums text-base font-bold text-blue-800 pt-1">
                      NIRF Rank #{analytics.topNirfChoice.nirfRank}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-display text-lg font-bold text-[#0F172A]">
                      Emerging Institutes
                    </p>
                    <p className="text-xs font-medium text-[#334155]">
                      No ranked NIRF entries selected
                    </p>
                  </>
                )}
              </div>

              {/* 4. Safest Admission Option */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#1E293B]">
                  <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0" />
                  <span>Safest Admission Option</span>
                </div>
                <p className="font-display text-lg font-bold text-[#0F172A] leading-snug">
                  {analytics.safestAdmission.shortName}
                </p>
                <p className="text-xs font-semibold text-[#334155]">
                  {analytics.safestAdmission.branchShort}
                </p>
                <p className="font-mono tabular-nums text-base font-bold text-[#0F172A] pt-1">
                  Closes{' '}
                  {analytics.safestAdmission.adjustedClosingRank.toLocaleString(
                    'en-IN'
                  )}
                </p>
              </div>

              {/* 5. Best Match for Student's JEE Rank */}
              <div className="rounded-xl border border-emerald-300 bg-emerald-50/75 p-5 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
                  <Target className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Best Match for Your Rank</span>
                </div>
                <p className="font-display text-lg font-bold text-[#0F172A] leading-snug">
                  {analytics.bestMatchForRank.shortName}
                </p>
                <p className="text-xs font-semibold text-[#334155]">
                  {analytics.bestMatchForRank.branchShort}
                </p>
                <p className="font-mono tabular-nums text-base font-bold text-emerald-800 pt-1">
                  {analytics.bestMatchForRank.probability} · Cutoff{' '}
                  {analytics.bestMatchForRank.adjustedClosingRank.toLocaleString(
                    'en-IN'
                  )}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* 4 & 5. DETAILED SECTIONED VISUAL COMPARISON */}
        <section className="space-y-5">
          {/* Toolbar with Highlight Differences Only Toggle */}
          <div className="bg-white border border-slate-200 rounded-2xl px-6 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
            <div className="space-y-1">
              <h2 className="font-display text-2xl font-bold text-[#0F172A]">
                Detailed Comparison Breakdown
              </h2>
              <p className="text-[15px] text-[#334155]">
                Winning metrics are subtly highlighted in green. All figures
                update dynamically for your profile.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {highlightDiffsOnly && (
                <span className="text-sm font-semibold text-blue-800 tabular-nums">
                  {hiddenRowsCount > 0
                    ? `${totalRows - hiddenRowsCount} differing · ${hiddenRowsCount} identical hidden`
                    : `All ${totalRows} attributes differ`}
                </span>
              )}
              <button
                type="button"
                role="switch"
                aria-checked={highlightDiffsOnly}
                onClick={() => setHighlightDiffsOnly((prev) => !prev)}
                className={`px-4 py-2.5 rounded-xl border text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                  highlightDiffsOnly
                    ? 'bg-blue-700 text-white border-blue-700 shadow-xs'
                    : 'bg-slate-50 text-[#0F172A] border-slate-300 hover:bg-slate-100'
                }`}
              >
                <Eye className="w-4 h-4" />
                <span>Highlight Differences Only</span>
              </button>
            </div>
          </div>

          {/* Desktop & Tablet Side-by-Side Table */}
          <div className="hidden md:block bg-white border border-slate-200 rounded-2xl shadow-xs">
            <div className="overflow-auto xl:overflow-visible rounded-2xl">
              <table className="w-full text-left border-collapse min-w-[820px] xl:min-w-0 xl:table-fixed">
                <thead>
                  <tr className="align-top">
                    <th className="py-5 px-6 w-[230px] xl:w-[250px] text-[15px] font-bold text-[#1E293B] bg-slate-100 sticky top-[70px] left-0 z-30 border-b border-r border-slate-200">
                      Comparison Parameter
                    </th>
                    {selectedPrograms.map((prog) => (
                      <th
                        key={prog.id}
                        className="py-5 px-6 min-w-[230px] xl:min-w-0 bg-white sticky top-[70px] z-20 border-b border-r border-slate-200 last:border-r-0"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-3 min-w-0">
                            <div
                              className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-display font-bold text-xs shrink-0"
                              style={{ backgroundColor: prog.crestBg }}
                            >
                              {prog.crestCode}
                            </div>
                            <div className="min-w-0">
                              <p className="font-display text-[17px] font-bold text-[#0F172A] leading-snug">
                                {prog.shortName}
                              </p>
                              <p className="text-sm font-semibold text-blue-700 leading-snug mt-0.5">
                                {prog.branchShort} ·{' '}
                                <span className="text-[#334155]">
                                  {prog.nirfRank
                                    ? `NIRF #${prog.nirfRank}`
                                    : prog.collegeType}
                                </span>
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => onRemoveProgram(prog.id)}
                            className="p-1.5 text-[#334155] hover:text-red-700 rounded-lg hover:bg-red-50 cursor-pointer shrink-0"
                            title={`Remove ${prog.shortName}`}
                            aria-label={`Remove ${prog.shortName}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200">
                  {visibleSections.map((section) => {
                    const SectionIcon = section.icon;
                    return (
                      <React.Fragment key={section.id}>
                        <tr className="bg-blue-50/75 border-t border-slate-200">
                          <td
                            colSpan={selectedPrograms.length + 1}
                            className="py-4 px-6"
                          >
                            <div className="flex items-center gap-2.5">
                              <SectionIcon className="w-5 h-5 text-blue-700 shrink-0" />
                              <div>
                                <p className="font-display text-base font-bold text-[#0F172A]">
                                  {section.title}
                                </p>
                                <p className="text-xs font-medium text-[#334155]">
                                  {section.subtitle}
                                </p>
                              </div>
                            </div>
                          </td>
                        </tr>

                        {section.rows.map((row) => {
                          const rowDiffers = differingRowIds.has(row.id);
                          return (
                            <tr key={row.id} className="hover:bg-slate-50/50">
                              <td className="py-5 px-6 text-[15px] font-bold text-[#1E293B] sticky left-0 bg-slate-50/95 z-10 border-r border-slate-200 align-top">
                                <div className="space-y-1">
                                  <span>{row.label}</span>
                                  {highlightDiffsOnly && rowDiffers && (
                                    <p className="text-[11px] font-semibold text-blue-700">
                                      Differs across selection
                                    </p>
                                  )}
                                </div>
                              </td>
                              {selectedPrograms.map((p) => {
                                const isWinner = row.isWinnerCell?.(p) ?? false;
                                return (
                                  <td
                                    key={p.id}
                                    className={`py-5 px-6 border-r border-slate-200 last:border-r-0 align-top transition-colors ${
                                      isWinner
                                        ? 'bg-emerald-50/80 text-emerald-950'
                                        : 'bg-white text-[#0F172A]'
                                    }`}
                                  >
                                    {row.renderCell(p)}
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card-Based Attribute View (No cramped horizontal scroll) */}
          <div className="md:hidden space-y-5">
            {visibleSections.map((section) => {
              const SectionIcon = section.icon;
              return (
                <div
                  key={section.id}
                  className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs"
                >
                  <div className="px-5 py-4 bg-blue-50/80 border-b border-slate-200 flex items-center gap-2.5">
                    <SectionIcon className="w-5 h-5 text-blue-700 shrink-0" />
                    <div>
                      <h3 className="font-display text-base font-bold text-[#0F172A]">
                        {section.title}
                      </h3>
                      <p className="text-xs font-medium text-[#334155]">
                        {section.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="divide-y divide-slate-200">
                    {section.rows.map((row) => (
                      <div key={row.id} className="p-5 space-y-3">
                        <p className="text-sm font-bold text-[#1E293B]">
                          {row.label}
                        </p>
                        <div className="space-y-3">
                          {selectedPrograms.map((p) => {
                            const isWinner = row.isWinnerCell?.(p) ?? false;
                            return (
                              <div
                                key={p.id}
                                className={`p-3.5 rounded-xl border ${
                                  isWinner
                                    ? 'bg-emerald-50/80 border-emerald-300'
                                    : 'bg-slate-50/70 border-slate-200'
                                }`}
                              >
                                <p className="text-xs font-bold text-blue-800 mb-1.5">
                                  {p.shortName} · {p.branchShort}
                                </p>
                                {row.renderCell(p)}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 6. PREMIUM ONE-TO-ONE COUNSELLING GUIDANCE CARD */}
        <section className="rounded-2xl bg-gradient-to-r from-[#0B2254] via-[#102E6E] to-[#1D4ED8] text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-md">
          <div className="space-y-2 max-w-2xl">
            <p className="text-sm font-bold text-sky-200">
              Personal JoSAA Guidance · ₹300 / Session
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold leading-snug text-balance">
              Still Deciding Between These Colleges?
            </h3>
            <p className="text-[15px] sm:text-base text-blue-100 leading-relaxed">
              Speak directly with a PW JEE academic counsellor to weigh branch vs
              institute trade-offs, placement reality, and choice-order strategy for
              your exact rank.
            </p>
          </div>
          <button
            type="button"
            onClick={onBookCounselling}
            className="px-6 py-3.5 bg-white hover:bg-blue-50 text-[#0B2254] text-sm sm:text-base font-bold rounded-xl inline-flex items-center justify-center gap-2.5 shrink-0 cursor-pointer whitespace-nowrap shadow-sm transition-colors"
          >
            <PhoneCall className="w-4 h-4 text-blue-700" />
            <span>Book One-to-One Session – ₹300</span>
          </button>
        </section>
      </motion.div>
    </MotionConfig>
  );
};
