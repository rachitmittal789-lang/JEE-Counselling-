import { COLLEGE_PROGRAMS } from '../data/collegePrograms';
import { STATE_TO_REGION } from '../data/indianStates';
import {
  Category,
  CollegeProgram,
  FitCategory,
  PredictedProgram,
  PreferenceListItem,
  PreferenceStrategyKey,
  PreferenceWizardInput,
  ProbabilityLevel,
  StudentProfile,
} from '../types/college';

// Illustrative category-rank multiplier so reserved category ranks map sensibly to General OS baselines
const CATEGORY_CUTOFF_SCALE: Record<Category, number> = {
  General: 1.0,
  'GEN-EWS': 0.24,
  'OBC-NCL': 0.36,
  SC: 0.16,
  ST: 0.08,
  PwD: 0.05,
};

export function getCategoryRankNote(category: Category): string {
  switch (category) {
    case 'General':
      return 'Enter your JEE Main All India Rank (CRL).';
    case 'GEN-EWS':
      return 'For GEN-EWS seats in JoSAA/CSAB, enter your GEN-EWS Category Rank (shown on your NTA scorecard).';
    case 'OBC-NCL':
      return 'For OBC-NCL seats in JoSAA/CSAB, enter your OBC-NCL Category Rank rather than CRL.';
    case 'SC':
      return 'For SC reserved seats in JoSAA/CSAB, enter your SC Category Rank.';
    case 'ST':
      return 'For ST reserved seats in JoSAA/CSAB, enter your ST Category Rank.';
    case 'PwD':
      return 'For PwD horizontal reservation seats, enter your PwD Sub-Category Rank.';
  }
}

export function predictPrograms(profile: StudentProfile): PredictedProgram[] {
  const catScale = CATEGORY_CUTOFF_SCALE[profile.category] ?? 1.0;
  const femaleBoost = profile.gender === 'Female' ? 1.24 : 1.0;

  return COLLEGE_PROGRAMS.map((prog: CollegeProgram) => {
    const isIIT = prog.collegeType === 'IIT';
    const isNIT = prog.collegeType === 'NIT';
    const isHomeState = isNIT && prog.state === profile.domicileState;

    // NITs have 50% Home State quota (generally slightly wider closing rank)
    const homeStateBoost = isHomeState ? 1.32 : 1.0;

    // Compute illustrative adjusted opening & closing ranks for the student's profile
    const multiplier = catScale * femaleBoost * homeStateBoost;
    const adjustedOpeningRank = Math.max(
      1,
      Math.round(prog.baseOpeningRank * multiplier)
    );
    const adjustedClosingRank = Math.max(
      adjustedOpeningRank + 15,
      Math.round(prog.baseClosingRank * multiplier)
    );

    const adjustedRoundCutoffs = prog.roundCutoffs.map((rc) => {
      const op = Math.max(1, Math.round(rc.openingRank * multiplier));
      const cl = Math.max(op + 10, Math.round(rc.closingRank * multiplier));
      return {
        round: rc.round,
        openingRank: op,
        closingRank: cl,
      };
    });

    const rankExamLabel: 'JEE Main' | 'JEE Advanced' = isIIT
      ? 'JEE Advanced'
      : 'JEE Main';

    const studentRankUsed = isIIT
      ? profile.jeeAdvancedRank && profile.jeeAdvancedRank > 0
        ? profile.jeeAdvancedRank
        : Math.max(200, Math.round(profile.jeeMainRank * 0.45))
      : profile.jeeMainRank;

    let probability: ProbabilityLevel = 'Low';
    if (studentRankUsed <= adjustedClosingRank * 0.92) {
      probability = 'High';
    } else if (studentRankUsed <= adjustedClosingRank * 1.22) {
      probability = 'Medium';
    } else {
      probability = 'Low';
    }

    let seatPool = 'Other State (OS)';
    if (isIIT || prog.collegeType === 'IIIT') {
      seatPool = 'All India (AI)';
    } else if (isHomeState) {
      seatPool = 'Home State (HS)';
    } else if (
      prog.collegeType === 'GFTI' ||
      prog.collegeType === 'Other Government Colleges'
    ) {
      seatPool = prog.state === profile.domicileState ? 'Home State / AI' : 'All India (AI)';
    }

    if (profile.gender === 'Female') {
      seatPool += ' · Female-Only Pool';
    }

    return {
      ...prog,
      probability,
      seatPool,
      adjustedOpeningRank,
      adjustedClosingRank,
      adjustedRoundCutoffs,
      studentRankUsed,
      rankExamLabel,
    };
  });
}

export function estimateDistanceText(
  domicileState: string,
  collegeState: string
): string {
  if (domicileState === collegeState) {
    return 'Same Home State (approx. 50–350 km)';
  }
  const homeRegion = STATE_TO_REGION[domicileState];
  const collegeRegion = STATE_TO_REGION[collegeState];
  if (homeRegion && collegeRegion && homeRegion === collegeRegion) {
    return 'Neighboring State (approx. 350–750 km)';
  }
  return 'Inter-Regional (approx. 800–1,900 km)';
}

function matchesPreferredBranch(
  prog: PredictedProgram,
  preferredBranches: string[]
): boolean {
  if (preferredBranches.length === 0) return true;
  const full = `${prog.branchName} ${prog.branchShort} ${prog.branchGroup}`.toLowerCase();
  return preferredBranches.some((pref) => {
    const p = pref.toLowerCase();
    if (p.includes('computer science')) return full.includes('computer');
    if (p.includes('information technology')) return full.includes('information technology') || full.includes('it');
    if (p.includes('artificial intelligence')) return full.includes('artificial intelligence') || full.includes('ai') || full.includes('computer');
    if (p.includes('data science')) return full.includes('mathematics and computing') || full.includes('computer') || full.includes('data');
    if (p.includes('electronics')) return full.includes('electronics');
    if (p.includes('electrical')) return full.includes('electrical');
    if (p.includes('mechanical')) return full.includes('mechanical');
    if (p.includes('civil')) return full.includes('civil');
    if (p.includes('chemical')) return full.includes('chemical');
    return true;
  });
}

function matchesBudget(prog: PredictedProgram, budget: PreferenceWizardInput['budget']): boolean {
  const total = prog.fees.estimatedTotal;
  switch (budget) {
    case 'Under ₹5 Lakh':
      return total <= 550000;
    case '₹5–10 Lakh':
      return total <= 1050000;
    case '₹10–15 Lakh':
      return total <= 1550000;
    case '₹15–20 Lakh':
      return total <= 2000000;
    default:
      return true;
  }
}

function determineFitCategory(prog: PredictedProgram): FitCategory {
  if (prog.probability === 'Low') return 'Reach Options';
  if (prog.probability === 'Medium') return 'Competitive Options';
  return 'Additional Options';
}

export function generatePreferenceStrategies(
  profile: StudentProfile,
  allPredicted: PredictedProgram[],
  input: PreferenceWizardInput
): Record<PreferenceStrategyKey, PreferenceListItem[]> {
  // Filter to eligible / relevant colleges based on types & IIT availability
  const hasAdvRank = Boolean(profile.jeeAdvancedRank && profile.jeeAdvancedRank > 0);
  const candidates = allPredicted.filter((prog) => {
    if (prog.collegeType === 'IIT' && !hasAdvRank && !input.preferredCollegeTypes.includes('IIT')) {
      return false;
    }
    if (
      input.preferredCollegeTypes.length > 0 &&
      !input.preferredCollegeTypes.includes(prog.collegeType)
    ) {
      return false;
    }
    if (
      input.otherPreferences.includes('Government Colleges Only') &&
      prog.collegeType === 'GFTI' &&
      prog.shortName === 'BIT Mesra'
    ) {
      return false;
    }
    if (
      input.otherPreferences.includes('4-Year Course Preferred') &&
      prog.duration !== '4 Years'
    ) {
      return false;
    }
    return true;
  });

  const pool = candidates.length >= 6 ? candidates : allPredicted;

  const scoreItem = (prog: PredictedProgram, strategy: PreferenceStrategyKey): number => {
    let score = 0;
    const branchMatch = matchesPreferredBranch(prog, input.preferredBranches);
    const regionMatch =
      input.preferredLocation === 'Anywhere in India' ||
      prog.region === input.preferredLocation;
    const homeMatch = prog.state === profile.domicileState;
    const budgetOk = matchesBudget(prog, input.budget);

    // Prestige / NIRF component
    const nirfBonus = prog.nirfRank ? Math.max(0, 100 - prog.nirfRank) : 25;

    // Placement component
    const placementScore = prog.branchAvgPackageLpa * 3.5;

    // Career priority alignment
    let careerBonus = 0;
    if (
      input.careerPriority === 'Computer Science / IT Career' &&
      prog.branchGroup === 'Computer Science and Allied Branches'
    ) {
      careerBonus += 45;
    } else if (
      input.careerPriority === 'Core Engineering Career' &&
      ['Mechanical and Industrial', 'Civil and Chemical', 'Electronics and Electrical'].includes(
        prog.branchGroup
      )
    ) {
      careerBonus += 42;
    } else if (input.careerPriority === 'Highest Placement Opportunities') {
      careerBonus += prog.branchAvgPackageLpa * 2.2;
    } else if (input.careerPriority === 'Better College Reputation') {
      careerBonus += nirfBonus * 0.9;
    } else if (
      input.careerPriority === 'Research Opportunities' &&
      (prog.collegeType === 'IIT' || prog.degree === 'B.Sc + M.Sc' || prog.collegeType === 'NIT')
    ) {
      careerBonus += 35;
    } else if (
      input.careerPriority === 'Startup Ecosystem' &&
      ['Mumbai', 'New Delhi', 'Lucknow', 'Jaipur', 'Mangaluru'].includes(prog.city)
    ) {
      careerBonus += 30;
    }

    // Rank feasibility sanity check so completely unreachable colleges aren't 100% dominating
    const rankRatio = prog.studentRankUsed / Math.max(1, prog.adjustedClosingRank);
    const feasibilityBonus =
      rankRatio <= 1.0 ? 25 : rankRatio <= 1.6 ? 12 : rankRatio <= 2.8 ? 0 : -25;

    if (strategy === 'Branch First') {
      score += branchMatch ? 120 : -40;
      score += placementScore * 1.1;
      score += regionMatch ? 20 : 0;
      score += budgetOk ? 18 : -15;
      score += careerBonus;
      score += feasibilityBonus;
    } else if (strategy === 'College First') {
      score += nirfBonus * 1.45;
      score += prog.collegeType === 'IIT' ? 55 : prog.isTop5Nit ? 45 : prog.isTop10Nit ? 25 : 10;
      score += branchMatch ? 35 : 0;
      score += regionMatch ? 15 : 0;
      score += budgetOk ? 12 : -10;
      score += careerBonus * 0.7;
      score += feasibilityBonus;
    } else {
      // Balanced Strategy
      score += branchMatch ? 75 : 0;
      score += nirfBonus * 0.85;
      score += placementScore * 0.95;
      score += regionMatch ? 28 : 0;
      score += homeMatch && input.otherPreferences.includes('Near Home State') ? 35 : 0;
      score += budgetOk ? 28 : -20;
      score += careerBonus * 0.85;
      score += feasibilityBonus * 1.1;
    }

    return score;
  };

  const buildReason = (prog: PredictedProgram, strategy: PreferenceStrategyKey): string => {
    const reasons: string[] = [];
    if (matchesPreferredBranch(prog, input.preferredBranches)) {
      reasons.push(`Matches your target ${prog.branchShort} interest`);
    }
    if (prog.nirfRank && prog.nirfRank <= 25) {
      reasons.push(`Top-tier NIRF #${prog.nirfRank} institute reputation`);
    } else if (prog.isTop10Nit) {
      reasons.push('Established Top-10 NIT peer & alumni network');
    }
    if (prog.branchAvgPackageLpa >= 20) {
      reasons.push(`Strong ₹${prog.branchAvgPackageLpa} LPA branch average`);
    }
    if (prog.state === profile.domicileState && prog.collegeType === 'NIT') {
      reasons.push('Home State quota advantage');
    } else if (
      input.preferredLocation !== 'Anywhere in India' &&
      prog.region === input.preferredLocation
    ) {
      reasons.push(`Located in ${input.preferredLocation}`);
    }
    if (matchesBudget(prog, input.budget) && prog.fees.estimatedTotal <= 850000) {
      reasons.push('Within preferred fee budget');
    }
    if (reasons.length === 0) {
      reasons.push(
        strategy === 'College First'
          ? 'Strong institute brand and multidisciplinary exposure'
          : 'Balanced academic, placement, and historical cutoff fit'
      );
    }
    return reasons.slice(0, 2).join(' · ');
  };

  const strategies: PreferenceStrategyKey[] = [
    'Branch First',
    'College First',
    'Balanced Strategy',
  ];

  const result = {} as Record<PreferenceStrategyKey, PreferenceListItem[]>;

  for (const strat of strategies) {
    const ranked = [...pool]
      .sort((a, b) => scoreItem(b, strat) - scoreItem(a, strat))
      .slice(0, 10)
      .map((prog) => ({
        program: prog,
        fitCategory: determineFitCategory(prog),
        reason: buildReason(prog, strat),
      }));
    result[strat] = ranked;
  }

  return result;
}
