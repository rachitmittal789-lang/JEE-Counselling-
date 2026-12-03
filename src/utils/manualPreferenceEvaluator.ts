import { getNeighboringStates } from '../data/indianStates';
import {
  BudgetBand,
  ManualEvaluationResult,
  ManualOrderAlert,
  ManualRequirements,
  ManualWarning,
  PredictedProgram,
  StudentProfile,
} from '../types/college';

const BUDGET_CAP_INR: Record<BudgetBand, number | null> = {
  'Under ₹5 Lakh': 500000,
  '₹5–10 Lakh': 1000000,
  '₹10–15 Lakh': 1500000,
  '₹15–20 Lakh': 2000000,
  'No Budget Restriction': null,
};

export function branchMatchesRequirements(
  prog: PredictedProgram,
  preferredBranches: string[]
): boolean {
  if (preferredBranches.length === 0) return true;
  const text = `${prog.branchName} ${prog.branchShort} ${prog.branchGroup}`.toLowerCase();

  return preferredBranches.some((pref) => {
    const p = pref.toLowerCase();
    if (p.includes('computer science')) {
      return text.includes('computer') || text.includes('dual cse');
    }
    if (p.includes('information technology')) {
      return text.includes('information technology') || prog.branchShort === 'IT' || prog.branchShort === 'B.Tech+M.Tech IT';
    }
    if (p.includes('artificial intelligence')) {
      return text.includes('artificial intelligence') || text.includes('cs & ai');
    }
    if (p.includes('data science')) {
      return (
        text.includes('data science') ||
        text.includes('mathematics and computing') ||
        text.includes('mathematics & computing')
      );
    }
    if (p.includes('electronics')) {
      return text.includes('electronics');
    }
    if (p.includes('electrical')) {
      return text.includes('electrical');
    }
    if (p.includes('mechanical')) {
      return text.includes('mechanical');
    }
    if (p.includes('civil')) {
      return text.includes('civil');
    }
    if (p.includes('chemical')) {
      return text.includes('chemical');
    }
    if (p.includes('other branches')) {
      return (
        prog.branchGroup === 'Biotechnology and Biomedical' ||
        prog.branchGroup === 'Architecture' ||
        prog.branchGroup === 'Other branches'
      );
    }
    return false;
  });
}

function locationMatchesRequirements(
  prog: PredictedProgram,
  requirements: ManualRequirements,
  profile: StudentProfile
): { ok: boolean; reason: string } {
  const loc = requirements.locationPreference;

  if (
    loc === 'Home State' ||
    requirements.homeStatePreference === 'Prefer Home State'
  ) {
    if (prog.state !== profile.domicileState) {
      return {
        ok: false,
        reason: `Your requirement prioritizes Home State (${profile.domicileState}), whereas ${prog.shortName} is located in ${prog.city}, ${prog.state}.`,
      };
    }
  } else if (loc !== 'Anywhere in India') {
    if (prog.region !== loc) {
      return {
        ok: false,
        reason: `You prefer colleges in ${loc}, whereas ${prog.shortName} is located in ${prog.city}, ${prog.state} (${prog.region}).`,
      };
    }
  }

  if (
    requirements.additionalRequirements.includes('Near Home State') &&
    loc !== 'Home State' &&
    requirements.homeStatePreference !== 'Prefer Home State'
  ) {
    const nearbyStates = getNeighboringStates(profile.domicileState);
    if (!nearbyStates.includes(prog.state)) {
      return {
        ok: false,
        reason: `You enabled "Near Home State" (${profile.domicileState}), whereas ${prog.shortName} is in ${prog.state}, outside your neighbouring state group.`,
      };
    }
  }

  return { ok: true, reason: '' };
}

export function evaluateManualProgram(
  prog: PredictedProgram,
  requirements: ManualRequirements,
  profile: StudentProfile
): ManualEvaluationResult {
  const warnings: ManualWarning[] = [];

  // 1. Branch preference check
  const branchOk = branchMatchesRequirements(prog, requirements.preferredBranches);
  if (!branchOk) {
    warnings.push({
      id: 'branch',
      severity: 'red',
      title: `Branch Preference Mismatch – ${prog.branchName} is not included in your selected preferred branches.`,
      explanation: `Your preferred branches are ${requirements.preferredBranches.join(
        ', '
      )}, whereas this option is ${prog.branchName}.`,
    });
  }

  // 2. Location & Home State preference check
  const locCheck = locationMatchesRequirements(prog, requirements, profile);
  if (!locCheck.ok) {
    warnings.push({
      id: 'location',
      severity: 'yellow',
      title:
        'Location Preference Alert – This college is outside your preferred location.',
      explanation: locCheck.reason,
    });
  }

  // 3. Budget check
  const cap = BUDGET_CAP_INR[requirements.budget];
  if (cap !== null && prog.fees.estimatedTotal > cap) {
    warnings.push({
      id: 'budget',
      severity: 'yellow',
      title: 'Budget Alert – This college may exceed your selected budget.',
      explanation: `Estimated ${prog.duration} cost is ₹${(
        prog.fees.estimatedTotal / 100000
      ).toFixed(2)} Lakh, which exceeds your "${requirements.budget}" budget.`,
    });
  }

  // 4. Preferred College Type check
  if (
    requirements.preferredCollegeTypes.length > 0 &&
    !requirements.preferredCollegeTypes.includes(prog.collegeType)
  ) {
    warnings.push({
      id: 'collegeType',
      severity: 'yellow',
      title: `College Type Alert – ${prog.shortName} (${prog.collegeType}) is outside your selected preferred college types.`,
      explanation: `You selected ${requirements.preferredCollegeTypes.join(
        ', '
      )}, while ${prog.shortName} falls under ${prog.collegeType}.`,
    });
  }

  // 5. IIT JEE Advanced eligibility check
  if (prog.collegeType === 'IIT' && !profile.jeeAdvancedRank) {
    warnings.push({
      id: 'eligibility-iit',
      severity: 'red',
      title:
        'Eligibility Alert – IIT admission requires a valid JEE Advanced rank.',
      explanation: `You have not entered a JEE Advanced rank in your student profile. ${prog.shortName} admits through JEE Advanced rather than JEE Main.`,
    });
  }

  // 6. Placement priority check
  if (
    requirements.placementPriority === 'High Package Focus' &&
    prog.branchAvgPackageLpa < 12
  ) {
    warnings.push({
      id: 'placement-pkg',
      severity: 'yellow',
      title:
        'Placement Priority Note – Average package is below ₹12 LPA for this branch.',
      explanation: `You selected High Package Focus; illustrative branch average package for ${prog.shortName} (${prog.branchShort}) is ₹${prog.branchAvgPackageLpa} LPA.`,
    });
  } else if (
    requirements.placementPriority === 'High Placement % Focus' &&
    prog.branchPlacementPct < 80
  ) {
    warnings.push({
      id: 'placement-pct',
      severity: 'yellow',
      title:
        'Placement Priority Note – Historical placement rate is below 80% for this branch.',
      explanation: `You selected High Placement % Focus; illustrative placement rate is ${prog.branchPlacementPct}%.`,
    });
  }

  // 7. Government colleges only check
  if (
    requirements.additionalRequirements.includes('Government Colleges Only') &&
    prog.collegeType === 'GFTI' &&
    prog.shortName === 'BIT Mesra'
  ) {
    warnings.push({
      id: 'govtOnly',
      severity: 'yellow',
      title: 'Institute Funding Review – Self-financed GFTI fee structure.',
      explanation:
        'You selected "Government Colleges Only"; BIT Mesra is a GFTI with self-financed tuition fees higher than fully centrally funded institutes.',
    });
  }

  // 8. Hostel required check
  if (
    requirements.additionalRequirements.includes('Hostel Required') &&
    !prog.hostelAvailable
  ) {
    warnings.push({
      id: 'hostel',
      severity: 'yellow',
      title: 'Hostel Review – On-campus hostel availability requires verification.',
      explanation:
        'You selected "Hostel Required", and guaranteed on-campus hostel accommodation for all years is not confirmed for this institute.',
    });
  }

  // 9. 4-Year Course Only check
  if (
    requirements.additionalRequirements.includes('4-Year Course Only') &&
    prog.duration !== '4 Years'
  ) {
    warnings.push({
      id: 'duration',
      severity: 'yellow',
      title: `Course Duration Alert – This is a ${prog.duration} programme.`,
      explanation: `You selected "4-Year Course Only", whereas ${prog.branchName} at ${prog.shortName} is a ${prog.duration} (${prog.degree}) programme.`,
    });
  }

  if (warnings.length === 0) {
    const rankNote =
      prog.probability === 'Low'
        ? ` Note: Historical closing rank (${prog.adjustedClosingRank.toLocaleString(
            'en-IN'
          )}) is competitive for your current rank, so also keep High/Medium probability backups.`
        : '';
    return {
      status: 'good',
      headline: 'Good Match – This college aligns with your requirements.',
      explanation: `Aligns with your preferred branch (${prog.branchShort}), ${
        requirements.homeStatePreference === 'Prefer Home State'
          ? `Home State (${profile.domicileState})`
          : requirements.locationPreference
      } location, ${prog.collegeType} preference, and ${requirements.budget} budget.${rankNote}`,
      warnings: [],
    };
  }

  const hasRed = warnings.some((w) => w.severity === 'red');
  return {
    status: hasRed ? 'mismatch' : 'warning',
    headline: warnings[0].title,
    explanation: warnings.map((w) => w.explanation).join(' '),
    warnings,
  };
}

export function evaluateManualOrder(
  items: PredictedProgram[],
  requirements: ManualRequirements,
  profile: StudentProfile
): ManualOrderAlert | null {
  if (items.length < 2) return null;

  if (requirements.priority === 'Branch First') {
    for (let i = 0; i < items.length; i++) {
      const currMatch = branchMatchesRequirements(
        items[i],
        requirements.preferredBranches
      );
      if (!currMatch) {
        for (let j = i + 1; j < items.length; j++) {
          const laterMatch = branchMatchesRequirements(
            items[j],
            requirements.preferredBranches
          );
          if (laterMatch) {
            return {
              message:
                'Branch Preference Warning – A non-preferred branch is placed above your preferred branch choice.',
              explanation: `Choice #${i + 1} (${items[i].shortName} – ${items[i].branchShort}) is outside your preferred branches, while Choice #${j + 1} (${items[j].shortName} – ${items[j].branchShort}) matches your preferred branches under your "Branch First" priority.`,
            };
          }
        }
      }
    }
  }

  if (requirements.priority === 'College First') {
    const getCollegeTierScore = (p: PredictedProgram): number => {
      const typeMatch =
        requirements.preferredCollegeTypes.length === 0 ||
        requirements.preferredCollegeTypes.includes(p.collegeType);
      const nirfScore = p.nirfRank !== null ? Math.max(0, 120 - p.nirfRank) : 15;
      return (typeMatch ? 100 : 0) + nirfScore;
    };

    for (let i = 0; i < items.length; i++) {
      const scoreI = getCollegeTierScore(items[i]);
      for (let j = i + 1; j < items.length; j++) {
        const scoreJ = getCollegeTierScore(items[j]);
        if (items[i].collegeName !== items[j].collegeName && scoreJ - scoreI >= 25) {
          return {
            message:
              'Priority Order Review – This arrangement may conflict with your College First preference.',
            explanation: `Choice #${j + 1} (${items[j].shortName}${
              items[j].nirfRank ? `, NIRF #${items[j].nirfRank}` : ''
            }) sits below Choice #${i + 1} (${items[i].shortName}${
              items[i].nirfRank ? `, NIRF #${items[i].nirfRank}` : ''
            }), even though it aligns stronger with your preferred institute type and ranking criteria.`,
          };
        }
      }
    }
  }

  if (requirements.priority === 'Balanced') {
    for (let i = 0; i < items.length; i++) {
      const evalI = evaluateManualProgram(items[i], requirements, profile);
      if (evalI.warnings.length >= 2) {
        for (let j = i + 1; j < items.length; j++) {
          const evalJ = evaluateManualProgram(items[j], requirements, profile);
          if (evalJ.status === 'good') {
            return {
              message:
                'Order Review – A choice with multiple requirement mismatches is placed above a Good Match.',
              explanation: `Choice #${i + 1} (${items[i].shortName} – ${items[i].branchShort}) triggers ${evalI.warnings.length} requirement alerts, while Choice #${j + 1} (${items[j].shortName} – ${items[j].branchShort}) is a Good Match for your saved requirements.`,
            };
          }
        }
      }
    }
  }

  return null;
}
