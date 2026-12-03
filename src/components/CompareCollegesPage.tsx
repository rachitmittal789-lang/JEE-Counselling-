import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  CheckCircle2,
  Eye,
  IndianRupee,
  MapPin,
  PhoneCall,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  TrendingUp,
  XCircle,
} from 'lucide-react';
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

  const formatINR = (n: number) => `₹${n.toLocaleString('en-IN')}`;

  const renderProbBadge = (prob: ProbabilityLevel) => {
    if (prob === 'High') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-emerald-50 text-emerald-900 border border-emerald-300 whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
          HIGH
        </span>
      );
    }
    if (prob === 'Medium') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-amber-50 text-amber-950 border border-amber-300 whitespace-nowrap">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
          MEDIUM
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-red-50 text-red-900 border border-red-300 whitespace-nowrap">
        <XCircle className="w-3.5 h-3.5 text-red-700 shrink-0" />
        LOW
      </span>
    );
  };

  // Compute key metric winners and summary takeaways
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
    const hasFeeDiff = new Set(feeValues).size > 1;

    const rankedPrograms = selectedPrograms.filter((p) => p.nirfRank !== null);
    const bestNirf =
      rankedPrograms.length > 0
        ? Math.min(...rankedPrograms.map((p) => p.nirfRank as number))
        : null;
    const hasNirfDiff =
      new Set(selectedPrograms.map((p) => p.nirfRank ?? 9999)).size > 1 &&
      bestNirf !== null;

    // Safest rank fit: highest relative margin (closing - studentRank) / closing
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
    const safestRankFit =
      selectedPrograms.find((p) => getRankMargin(p) === bestRankMargin) ??
      selectedPrograms[0];
    const topNirfChoice =
      bestNirf !== null
        ? selectedPrograms.find((p) => p.nirfRank === bestNirf) ?? null
        : null;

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
      hasFeeDiff,
      bestNirf,
      hasNirfDiff,
      bestRankMargin,
      hasRankMarginDiff,
      getRankMargin,
      bestForPlacements,
      mostAffordable,
      safestRankFit,
      topNirfChoice,
    };
  }, [selectedPrograms]);

  const sections = useMemo<ComparisonSectionDef[]>(() => {
    if (!analytics) return [];

    const winnerPill = (label: string) => (
      <span className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-md text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
        <Award className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
        <span>{label}</span>
      </span>
    );

    return [
      {
        id: 'college-info',
        title: '1. College Information',
        rows: [
          {
            id: 'institute-name',
            label: 'Institute Name',
            diffValue: (p) => p.collegeName,
            renderCell: (p) => (
              <span className="text-[15px] font-bold text-[#0F172A]">
                {p.collegeName}
              </span>
            ),
          },
          {
            id: 'nirf-rank',
            label: 'Institute Type & NIRF Rank',
            diffValue: (p) => `${p.collegeType}-${p.nirfRank ?? 'Unranked'}`,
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
                  <p className="text-[15px] font-bold text-[#0F172A] tabular-nums">
                    {p.collegeType}{' '}
                    {p.nirfRank
                      ? `· NIRF Engineering #${p.nirfRank}`
                      : '· NIRF Emerging'}
                  </p>
                  {isBest && winnerPill('Best NIRF Rank')}
                </div>
              );
            },
          },
          {
            id: 'duration-degree',
            label: 'Course Duration & Degree',
            diffValue: (p) => `${p.degree}-${p.duration}`,
            renderCell: (p) => (
              <span className="text-[15px] font-semibold text-[#0F172A]">
                {p.degree} · {p.duration}
              </span>
            ),
          },
          {
            id: 'campus-overview',
            label: 'Campus Overview',
            diffValue: (p) => p.campusInfo,
            renderCell: (p) => (
              <p className="text-[14px] sm:text-[15px] font-medium text-[#1E293B] leading-relaxed">
                {p.campusInfo}
              </p>
            ),
          },
        ],
      },
      {
        id: 'branch-info',
        title: '2. Branch Information',
        rows: [
          {
            id: 'curriculum',
            label: 'Curriculum Highlights',
            diffValue: (p) => p.curriculumHighlights.join('|'),
            renderCell: (p) => (
              <p className="text-[14px] sm:text-[15px] font-medium text-[#0F172A] leading-relaxed">
                {p.curriculumHighlights.join(' · ')}
              </p>
            ),
          },
          {
            id: 'specializations',
            label: 'Specializations',
            diffValue: (p) => p.specializations.join('|'),
            renderCell: (p) => (
              <p className="text-[14px] sm:text-[15px] font-medium text-[#1E293B] leading-relaxed">
                {p.specializations.join(', ')}
              </p>
            ),
          },
          {
            id: 'careers',
            label: 'Career Opportunities',
            diffValue: (p) => p.careerOpportunities.join('|'),
            renderCell: (p) => (
              <p className="text-[14px] sm:text-[15px] font-medium text-[#1E293B] leading-relaxed">
                {p.careerOpportunities.join(', ')}
              </p>
            ),
          },
        ],
      },
      {
        id: 'placement-info',
        title:
          '3. Placement Information (Branch-Level vs Institute-Level · Illustrative 2024–25)',
        rows: [
          {
            id: 'avg-pkg',
            label: 'Branch Average Package',
            diffValue: (p) => String(p.branchAvgPackageLpa),
            isWinnerCell: (p) =>
              analytics.hasAvgDiff &&
              p.branchAvgPackageLpa === analytics.maxAvgPkg,
            renderCell: (p) => {
              const isBest =
                analytics.hasAvgDiff &&
                p.branchAvgPackageLpa === analytics.maxAvgPkg;
              return (
                <div>
                  <p className="font-mono tabular-nums text-[16px] font-bold text-[#0F172A]">
                    ₹{p.branchAvgPackageLpa} LPA
                  </p>
                  {isBest && winnerPill('Highest Avg Package')}
                </div>
              );
            },
          },
          {
            id: 'median-pkg',
            label: 'Branch Median Package',
            diffValue: (p) => String(p.branchMedianPackageLpa),
            isWinnerCell: (p) =>
              analytics.hasMedianDiff &&
              p.branchMedianPackageLpa === analytics.maxMedianPkg,
            renderCell: (p) => {
              const isBest =
                analytics.hasMedianDiff &&
                p.branchMedianPackageLpa === analytics.maxMedianPkg;
              return (
                <div>
                  <p className="font-mono tabular-nums text-[16px] font-bold text-[#0F172A]">
                    ₹{p.branchMedianPackageLpa} LPA
                  </p>
                  {isBest && winnerPill('Highest Median Package')}
                </div>
              );
            },
          },
          {
            id: 'highest-pkg',
            label: 'Branch Highest Package',
            diffValue: (p) => String(p.branchHighestPackageLpa),
            isWinnerCell: (p) =>
              analytics.hasHighestDiff &&
              p.branchHighestPackageLpa === analytics.maxHighestPkg,
            renderCell: (p) => {
              const isBest =
                analytics.hasHighestDiff &&
                p.branchHighestPackageLpa === analytics.maxHighestPkg;
              return (
                <div>
                  <p className="font-mono tabular-nums text-[16px] font-bold text-[#0F172A]">
                    ₹{p.branchHighestPackageLpa} LPA
                  </p>
                  {isBest && winnerPill('Highest CTC')}
                </div>
              );
            },
          },
          {
            id: 'placement-pct',
            label: 'Branch Placement %',
            diffValue: (p) => String(p.branchPlacementPct),
            isWinnerCell: (p) =>
              analytics.hasPlacementDiff &&
              p.branchPlacementPct === analytics.maxPlacementPct,
            renderCell: (p) => {
              const isBest =
                analytics.hasPlacementDiff &&
                p.branchPlacementPct === analytics.maxPlacementPct;
              return (
                <div>
                  <p className="font-mono tabular-nums text-[16px] font-bold text-[#0F172A]">
                    {p.branchPlacementPct}%
                  </p>
                  {isBest && winnerPill('Highest Placement %')}
                </div>
              );
            },
          },
          {
            id: 'institute-overall',
            label: 'Overall Institute Avg & %',
            diffValue: (p) =>
              `${p.instituteAvgPackageLpa}-${p.institutePlacementPct}`,
            renderCell: (p) => (
              <p className="text-[15px] font-semibold text-[#0F172A] tabular-nums">
                ₹{p.instituteAvgPackageLpa} LPA overall · {p.institutePlacementPct}% placed
              </p>
            ),
          },
          {
            id: 'top-recruiters',
            label: 'Top Recruiters',
            diffValue: (p) => p.topRecruiters.join('|'),
            renderCell: (p) => (
              <p className="text-[14px] sm:text-[15px] font-medium text-[#1E293B] leading-relaxed">
                {p.topRecruiters.join(', ')}
              </p>
            ),
          },
        ],
      },
      {
        id: 'fee-info',
        title: '4. Fee Structure Breakdown (Full Programme Estimate)',
        rows: [
          {
            id: 'tuition',
            label: 'Tuition Fees',
            diffValue: (p) => String(p.fees.tuitionTotal),
            renderCell: (p) => (
              <span className="font-mono tabular-nums text-[15px] font-semibold text-[#0F172A]">
                {formatINR(p.fees.tuitionTotal)}
              </span>
            ),
          },
          {
            id: 'hostel',
            label: 'Hostel Fees',
            diffValue: (p) => String(p.fees.hostelTotal),
            renderCell: (p) => (
              <span className="font-mono tabular-nums text-[15px] font-semibold text-[#0F172A]">
                {formatINR(p.fees.hostelTotal)}
              </span>
            ),
          },
          {
            id: 'mess',
            label: 'Mess Charges',
            diffValue: (p) => String(p.fees.messTotal),
            renderCell: (p) => (
              <span className="font-mono tabular-nums text-[15px] font-semibold text-[#0F172A]">
                {formatINR(p.fees.messTotal)}
              </span>
            ),
          },
          {
            id: 'other-fees',
            label: 'Other Compulsory Fees',
            diffValue: (p) => String(p.fees.otherCompulsory),
            renderCell: (p) => (
              <span className="font-mono tabular-nums text-[15px] font-semibold text-[#0F172A]">
                {formatINR(p.fees.otherCompulsory)}
              </span>
            ),
          },
          {
            id: 'total-cost',
            label: 'Estimated Total Cost',
            diffValue: (p) => String(p.fees.estimatedTotal),
            isWinnerCell: (p) =>
              analytics.hasFeeDiff &&
              p.fees.estimatedTotal === analytics.minTotalFee,
            renderCell: (p) => {
              const isLowest =
                analytics.hasFeeDiff &&
                p.fees.estimatedTotal === analytics.minTotalFee;
              return (
                <div>
                  <p className="font-mono tabular-nums text-[16px] font-bold text-[#0F172A]">
                    {formatINR(p.fees.estimatedTotal)}
                  </p>
                  {isLowest && winnerPill('Lowest Total Fees')}
                </div>
              );
            },
          },
        ],
      },
      {
        id: 'admission-info',
        title: '5. Admission & Cutoff Information (For Your Profile)',
        rows: [
          {
            id: 'probability',
            label: 'Admission Probability',
            diffValue: (p) => p.probability,
            isWinnerCell: (p) =>
              analytics.hasRankMarginDiff &&
              analytics.getRankMargin(p) === analytics.bestRankMargin,
            renderCell: (p) => {
              const isSafest =
                analytics.hasRankMarginDiff &&
                analytics.getRankMargin(p) === analytics.bestRankMargin;
              return (
                <div>
                  <div>{renderProbBadge(p.probability)}</div>
                  {isSafest && winnerPill('Safest Rank Fit')}
                </div>
              );
            },
          },
          {
            id: 'opening-closing',
            label: 'Opening → Closing Rank',
            diffValue: (p) =>
              `${p.adjustedOpeningRank}-${p.adjustedClosingRank}`,
            renderCell: (p) => (
              <p className="font-mono tabular-nums text-[15px] sm:text-[16px] font-bold text-[#0F172A]">
                {p.adjustedOpeningRank.toLocaleString('en-IN')} →{' '}
                {p.adjustedClosingRank.toLocaleString('en-IN')}
              </p>
            ),
          },
          {
            id: 'round-trend',
            label: 'Round 1 → Round 6 Trend',
            diffValue: (p) => {
              const r1 = p.adjustedRoundCutoffs[0];
              const r6 = p.adjustedRoundCutoffs[p.adjustedRoundCutoffs.length - 1];
              return `${r1.closingRank}-${r6.closingRank}-${p.seatPool}`;
            },
            renderCell: (p) => {
              const r1 = p.adjustedRoundCutoffs[0];
              const r6 = p.adjustedRoundCutoffs[p.adjustedRoundCutoffs.length - 1];
              return (
                <div className="space-y-0.5">
                  <p className="font-mono tabular-nums text-[15px] font-semibold text-[#0F172A]">
                    R1: {r1.closingRank.toLocaleString('en-IN')} → R6:{' '}
                    {r6.closingRank.toLocaleString('en-IN')}
                  </p>
                  <p className="text-[13px] font-medium text-[#334155]">
                    {p.seatPool.split('·')[0].trim()}
                  </p>
                </div>
              );
            },
          },
        ],
      },
      {
        id: 'location-campus',
        title: '6. Location & Campus',
        rows: [
          {
            id: 'campus-image',
            label: 'Campus Picture',
            diffValue: (p) => p.campusImage,
            renderCell: (p) => (
              <div className="h-28 rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                <img
                  src={p.campusImage}
                  alt={`${p.shortName} campus`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            ),
          },
          {
            id: 'city-distance',
            label: `City & Distance from ${profile.domicileState}`,
            diffValue: (p) => `${p.city}-${p.state}`,
            renderCell: (p) => (
              <div>
                <p className="text-[15px] font-bold text-[#0F172A] flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-blue-700 shrink-0" />
                  <span>
                    {p.city}, {p.state}
                  </span>
                </p>
                <p className="text-[14px] font-medium text-[#334155] mt-1">
                  {estimateDistanceText(profile.domicileState, p.state)}
                </p>
              </div>
            ),
          },
          {
            id: 'hostel-facilities',
            label: 'Hostel & Facilities',
            diffValue: (p) =>
              `${p.hostelAvailable}-${p.campusFacilities.join('|')}`,
            renderCell: (p) => (
              <div className="space-y-1">
                <p className="text-[15px] font-bold text-emerald-800">
                  {p.hostelAvailable
                    ? 'On-Campus Hostels Available'
                    : 'Limited Hostel'}
                </p>
                <p className="text-[14px] font-medium text-[#1E293B]">
                  {p.campusFacilities.join(' · ')}
                </p>
              </div>
            ),
          },
        ],
      },
    ];
  }, [analytics, profile.domicileState]);

  const { visibleSections, totalRows, hiddenRowsCount } = useMemo(() => {
    let total = 0;
    let hidden = 0;

    const filtered = sections
      .map((sec) => {
        const rows = sec.rows.filter((row) => {
          total += 1;
          if (!highlightDiffsOnly) return true;
          const unique = new Set(selectedPrograms.map(row.diffValue));
          const differs = unique.size > 1;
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
    };
  }, [sections, highlightDiffsOnly, selectedPrograms]);

  if (selectedPrograms.length < 2) {
    return (
      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 space-y-6">
          <div className="text-center space-y-3">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
              Compare Selected Colleges Side by Side
            </h1>
            <p className="text-base text-[#334155] max-w-2xl mx-auto">
              {selectedPrograms.length === 1
                ? `You have 1 option selected (${selectedPrograms[0].shortName} · ${selectedPrograms[0].branchShort}). Search and select at least 1 more college & branch below to start comparing.`
                : 'Search and select 2 to 5 college and branch combinations below to compare placements, fees, round-wise cutoffs, curriculum, and campus facilities side by side.'}
            </p>
          </div>

          {selectedPrograms.length === 1 && (
            <div className="max-w-2xl mx-auto bg-blue-50/70 border border-blue-200 rounded-xl px-4 py-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-blue-900">
                  Selected for Comparison (1 / 5)
                </p>
                <p className="text-[15px] font-bold text-[#0F172A]">
                  {selectedPrograms[0].shortName} — {selectedPrograms[0].branchName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onRemoveProgram(selectedPrograms[0].id)}
                className="text-xs font-bold text-red-700 hover:underline cursor-pointer"
              >
                Remove
              </button>
            </div>
          )}

          {availableToAdd.length > 0 && (
            <div className="max-w-2xl mx-auto space-y-4">
              {/* Search Bar */}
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
                    placeholder="Type college name, branch, or city (e.g. NIT Surathkal CSE, IIIT Allahabad IT)..."
                    className="w-full pl-10 pr-4 py-2.5 text-[15px] text-[#0F172A] placeholder:text-[#334155]/75 bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              {compareSearch.trim() !== '' && (
                <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
                  {searchMatches.length === 0 ? (
                    <p className="p-4 text-sm font-medium text-[#334155]">
                      No remaining college + branch matches &ldquo;{compareSearch}&rdquo;.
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
                            {p.city}, {p.state} · Avg ₹{p.branchAvgPackageLpa} LPA ·
                            Fee ₹{(p.fees.estimatedTotal / 100000).toFixed(2)}L ·{' '}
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

              {/* Quick Dropdown */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <select
                  value={addDropdownId}
                  onChange={(e) => setAddDropdownId(e.target.value)}
                  className="flex-1 px-3.5 py-2.5 text-[15px] text-[#0F172A] bg-white border border-slate-300 rounded-lg"
                >
                  <option value="">Or select directly from eligible colleges...</option>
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
                  className="px-5 py-2.5 bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 text-white text-sm font-bold rounded-lg cursor-pointer shrink-0"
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
              className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold rounded-lg inline-flex items-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to College Predictor</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-7 pb-24 space-y-6">
      {/* Header & Independent Search/Add Controls */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <button
              type="button"
              onClick={onBackToPredictor}
              className="text-sm font-bold text-blue-700 hover:underline inline-flex items-center gap-1.5 mb-1 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to College Predictor</span>
            </button>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
              Compare Selected Colleges ({selectedPrograms.length} / 5)
            </h1>
            <p className="text-[15px] text-[#334155]">
              Top-performing values across your selected colleges are highlighted in green.
              Profile applied: <strong className="text-[#0F172A]">{profile.category}</strong>{' '}
              · <strong className="text-[#0F172A]">{profile.gender}</strong> ·{' '}
              <strong className="text-[#0F172A]">{profile.domicileState}</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onClearAll}
              className="px-4 py-2.5 text-sm font-bold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg cursor-pointer"
            >
              Clear Comparison
            </button>
          </div>
        </div>

        {selectedPrograms.length < 5 && (
          <div className="pt-4 border-t border-slate-200 space-y-3">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#334155] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={compareSearch}
                  onChange={(e) => setCompareSearch(e.target.value)}
                  placeholder="Search college or branch to add (max 5)..."
                  className="w-full pl-10 pr-4 py-2.5 text-[15px] text-[#0F172A] placeholder:text-[#334155]/75 bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                <select
                  value={addDropdownId}
                  onChange={(e) => setAddDropdownId(e.target.value)}
                  className="flex-1 px-3.5 py-2.5 text-[15px] text-[#0F172A] bg-slate-50 border border-slate-300 rounded-lg"
                >
                  <option value="">+ Add another option via dropdown (max 5)...</option>
                  {availableToAdd.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.shortName} · {p.branchShort}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={!addDropdownId}
                  onClick={() => addDropdownId && handleQuickAdd(addDropdownId)}
                  className="px-4 py-2.5 bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 text-white text-sm font-bold rounded-lg inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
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
                    No remaining college + branch matches &ldquo;{compareSearch}&rdquo;.
                  </p>
                ) : (
                  searchMatches.map((p) => (
                    <div
                      key={p.id}
                      className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-white"
                    >
                      <div className="text-sm">
                        <span className="font-bold text-[#0F172A]">
                          {p.shortName} — {p.branchName}
                        </span>{' '}
                        <span className="text-[#334155] tabular-nums">
                          · {p.city} · Avg ₹{p.branchAvgPackageLpa} LPA · {p.probability}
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
      </div>

      {/* Key Takeaways / Comparison Summary Card + Highlight Differences Toggle */}
      {analytics && (
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <h2 className="font-display text-xl font-bold text-[#0F172A]">
                Key Takeaways &amp; Comparison Summary
              </h2>
              <p className="text-sm font-medium text-[#334155] mt-0.5">
                Quick comparison winners at a glance across placements, affordability,
                rank fit, and NIRF standing.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {highlightDiffsOnly && (
                <span className="text-sm font-semibold text-blue-800">
                  {hiddenRowsCount > 0
                    ? `${totalRows - hiddenRowsCount} differing · ${hiddenRowsCount} identical hidden`
                    : `All ${totalRows} parameters differ`}
                </span>
              )}
              <button
                type="button"
                role="switch"
                aria-checked={highlightDiffsOnly}
                onClick={() => setHighlightDiffsOnly((prev) => !prev)}
                className={`px-4 py-2.5 rounded-lg border text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                  highlightDiffsOnly
                    ? 'bg-blue-700 text-white border-blue-700'
                    : 'bg-slate-50 text-[#0F172A] border-slate-300 hover:bg-slate-100'
                }`}
              >
                <Eye className="w-4 h-4" />
                <span>Highlight Differences Only</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {/* Best for Placements */}
            <div className="p-4 rounded-xl bg-emerald-50/75 border border-emerald-200 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
                <TrendingUp className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>Best for Placements</span>
              </div>
              <p className="font-display text-[17px] font-bold text-[#0F172A] leading-snug">
                {analytics.bestForPlacements.shortName} ·{' '}
                {analytics.bestForPlacements.branchShort}
              </p>
              <p className="text-sm font-semibold text-emerald-900 tabular-nums">
                ₹{analytics.bestForPlacements.branchAvgPackageLpa} LPA Avg ·{' '}
                {analytics.bestForPlacements.branchPlacementPct}% Placed
              </p>
            </div>

            {/* Most Affordable */}
            <div className="p-4 rounded-xl bg-blue-50/75 border border-blue-200 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-blue-900">
                <IndianRupee className="w-4 h-4 text-blue-700 shrink-0" />
                <span>Most Affordable</span>
              </div>
              <p className="font-display text-[17px] font-bold text-[#0F172A] leading-snug">
                {analytics.mostAffordable.shortName} ·{' '}
                {analytics.mostAffordable.branchShort}
              </p>
              <p className="text-sm font-semibold text-blue-900 tabular-nums">
                {formatINR(analytics.mostAffordable.fees.estimatedTotal)} Total Cost
              </p>
            </div>

            {/* Safest Rank Fit */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#1E293B]">
                <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0" />
                <span>Safest Rank Fit</span>
              </div>
              <p className="font-display text-[17px] font-bold text-[#0F172A] leading-snug">
                {analytics.safestRankFit.shortName} ·{' '}
                {analytics.safestRankFit.branchShort}
              </p>
              <p className="text-sm font-semibold text-[#334155] tabular-nums">
                {analytics.safestRankFit.probability.toUpperCase()} · Closes{' '}
                {analytics.safestRankFit.adjustedClosingRank.toLocaleString('en-IN')}
              </p>
            </div>

            {/* Top NIRF Ranked */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#1E293B]">
                <Award className="w-4 h-4 text-blue-700 shrink-0" />
                <span>Best NIRF Ranking</span>
              </div>
              {analytics.topNirfChoice ? (
                <>
                  <p className="font-display text-[17px] font-bold text-[#0F172A] leading-snug">
                    {analytics.topNirfChoice.shortName} ·{' '}
                    {analytics.topNirfChoice.branchShort}
                  </p>
                  <p className="text-sm font-semibold text-[#334155] tabular-nums">
                    NIRF Engineering #{analytics.topNirfChoice.nirfRank}
                  </p>
                </>
              ) : (
                <>
                  <p className="font-display text-[17px] font-bold text-[#0F172A]">
                    Emerging Institutes
                  </p>
                  <p className="text-sm font-semibold text-[#334155]">
                    No ranked NIRF entries in selection
                  </p>
                </>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Horizontal Comparison Table with Sticky Top Headers */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs">
        <div className="overflow-auto max-h-[78vh] xl:overflow-visible xl:max-h-none rounded-2xl">
          <table className="w-full text-left border-collapse min-w-[880px] xl:min-w-0 xl:table-fixed">
            <thead>
              <tr className="align-top">
                <th className="py-5 px-5 w-[225px] xl:w-[235px] text-[15px] font-bold text-[#1E293B] bg-slate-100 sticky top-0 xl:top-16 left-0 z-30 border-b-2 border-r border-slate-300 shadow-[0_2px_8px_rgba(15,23,42,0.06)]">
                  Comparison Attribute
                </th>
                {selectedPrograms.map((prog) => (
                  <th
                    key={prog.id}
                    className="py-5 px-5 min-w-[230px] xl:min-w-0 bg-white sticky top-0 xl:top-16 z-20 border-b-2 border-r border-slate-300 last:border-r-0 shadow-[0_2px_8px_rgba(15,23,42,0.06)]"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-3 min-w-0">
                          <div
                            className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-display font-bold text-xs shrink-0 shadow-xs"
                            style={{ backgroundColor: prog.crestBg }}
                          >
                            {prog.crestCode}
                          </div>
                          <div className="min-w-0">
                            <p className="font-display text-[17px] font-bold text-[#0F172A] leading-snug">
                              {prog.shortName}
                            </p>
                            <p className="text-[14px] font-semibold text-blue-700 leading-snug mt-0.5">
                              {prog.branchName}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveProgram(prog.id)}
                          className="p-1.5 text-[#334155] hover:text-red-700 rounded-lg hover:bg-red-50 cursor-pointer shrink-0"
                          title="Remove from comparison"
                          aria-label={`Remove ${prog.shortName}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
                        <span className="text-[13px] font-bold text-[#1E293B] tabular-nums">
                          {prog.nirfRank
                            ? `NIRF #${prog.nirfRank}`
                            : `${prog.collegeType} · Emerging`}
                        </span>
                        {renderProbBadge(prog.probability)}
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200">
              {visibleSections.map((section) => (
                <React.Fragment key={section.id}>
                  <tr className="bg-blue-50/80 border-t border-slate-200">
                    <td
                      colSpan={selectedPrograms.length + 1}
                      className="py-3 px-5 font-display text-[15px] font-bold text-[#1E293B] tracking-wide"
                    >
                      {section.title}
                    </td>
                  </tr>

                  {section.rows.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/40">
                      <td className="py-4 px-5 text-[14px] sm:text-[15px] font-bold text-[#1E293B] sticky left-0 bg-slate-50/95 z-10 border-r border-slate-200 align-top">
                        {row.label}
                      </td>
                      {selectedPrograms.map((p) => {
                        const isWinner = row.isWinnerCell?.(p) ?? false;
                        return (
                          <td
                            key={p.id}
                            className={`py-4 px-5 border-r border-slate-200 last:border-r-0 align-top ${
                              isWinner
                                ? 'bg-emerald-50/85 text-emerald-950'
                                : 'bg-white text-[#0F172A]'
                            }`}
                          >
                            {row.renderCell(p)}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Counselling Access Card from Comparison Page */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-bold text-red-700">
            Confused Between These Options? · ₹300 / Session
          </p>
          <h3 className="font-display text-xl font-bold text-[#0F172A]">
            Need Personal Guidance? Talk to a JEE Counselling Expert
          </h3>
          <p className="text-[15px] text-[#334155]">
            Discuss college vs branch trade-offs across your shortlisted options with a
            PW academic counsellor.
          </p>
        </div>
        <button
          type="button"
          onClick={onBookCounselling}
          className="px-5 py-3 bg-red-600 hover:bg-red-700 text-white text-sm font-bold rounded-lg inline-flex items-center gap-2 shrink-0 cursor-pointer whitespace-nowrap"
        >
          <PhoneCall className="w-4 h-4" />
          <span>Book One-to-One Session – ₹300</span>
        </button>
      </div>
    </div>
  );
};
