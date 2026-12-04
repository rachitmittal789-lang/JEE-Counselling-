export type Category = 'General' | 'GEN-EWS' | 'OBC-NCL' | 'SC' | 'ST' | 'PwD';

export type Gender = 'Male' | 'Female';

export type CollegeType = 'IIT' | 'NIT' | 'IIIT' | 'GFTI' | 'Other Government Colleges';

export type CourseDuration = '4 Years' | '5 Years';

export type DegreeType =
  | 'B.Tech'
  | 'B.Sc + M.Sc'
  | 'B.Tech + M.Tech'
  | 'Other integrated programmes';

export type BranchGroup =
  | 'Computer Science and Allied Branches'
  | 'Electronics and Electrical'
  | 'Mechanical and Industrial'
  | 'Civil and Chemical'
  | 'Biotechnology and Biomedical'
  | 'Architecture'
  | 'Other branches';

export type ProbabilityLevel = 'High' | 'Medium' | 'Low';

export type IndiaRegion =
  | 'North India'
  | 'South India'
  | 'East India'
  | 'West India'
  | 'Central India';

export interface StudentProfile {
  fullName: string;
  email: string;
  jeeMainRank: number;
  category: Category;
  domicileState: string;
  gender: Gender;
  jeeAdvancedRank?: number;
}

export interface RoundCutoff {
  round: string;
  openingRank: number;
  closingRank: number;
}

export interface FeeBreakdown {
  tuitionTotal: number;
  hostelTotal: number;
  messTotal: number;
  otherCompulsory: number;
  estimatedTotal: number;
  note: string;
}

export interface CollegeProgram {
  id: string;
  collegeName: string;
  shortName: string;
  collegeType: CollegeType;
  nirfRank: number | null;
  isTop5Nit?: boolean;
  isTop10Nit?: boolean;
  city: string;
  state: string;
  region: IndiaRegion;
  branchName: string;
  branchShort: string;
  branchGroup: BranchGroup;
  degree: DegreeType;
  duration: CourseDuration;
  // Placements (explicitly separated)
  branchAvgPackageLpa: number;
  branchMedianPackageLpa: number;
  branchHighestPackageLpa: number;
  branchPlacementPct: number;
  instituteAvgPackageLpa: number;
  institutePlacementPct: number;
  placementYear: string;
  topRecruiters: string[];
  // General Category Other-State Male base cutoffs (used for illustrative simulation)
  baseOpeningRank: number;
  baseClosingRank: number;
  roundCutoffs: RoundCutoff[];
  // Fees
  fees: FeeBreakdown;
  // Academics & Campus
  collegeOverview: string;
  branchOverview: string;
  curriculumHighlights: string[];
  specializations: string[];
  careerOpportunities: string[];
  campusInfo: string;
  campusFacilities: string[];
  hostelAvailable: boolean;
  campusImage: string;
  crestBg: string;
  crestCode: string;
}

export interface PredictedProgram extends CollegeProgram {
  probability: ProbabilityLevel;
  seatPool: string;
  adjustedOpeningRank: number;
  adjustedClosingRank: number;
  adjustedRoundCutoffs: RoundCutoff[];
  studentRankUsed: number;
  rankExamLabel: 'JEE Main' | 'JEE Advanced';
}

export type PreferencePriorityApproach = 'Branch First' | 'College First' | 'Balanced Approach';

export type BudgetBand =
  | 'Under ₹5 Lakh'
  | '₹5–10 Lakh'
  | '₹10–15 Lakh'
  | '₹15–20 Lakh'
  | 'No Budget Restriction';

export type CareerPriority =
  | 'Highest Placement Opportunities'
  | 'Better College Reputation'
  | 'Computer Science / IT Career'
  | 'Core Engineering Career'
  | 'Higher Studies'
  | 'Research Opportunities'
  | 'Startup Ecosystem';

export interface PreferenceWizardInput {
  preferredBranches: string[];
  approach: PreferencePriorityApproach;
  preferredCollegeTypes: CollegeType[];
  preferredLocation: IndiaRegion | 'Anywhere in India';
  budget: BudgetBand;
  otherPreferences: string[];
  careerPriority: CareerPriority;
}

export type PreferenceStrategyKey = 'Branch First' | 'College First' | 'Balanced Strategy';

export type FitCategory = 'Reach Options' | 'Competitive Options' | 'Additional Options';

export interface PreferenceListItem {
  program: PredictedProgram;
  fitCategory: FitCategory;
  reason: string;
}

export type JourneyStatus = 'Completed' | 'Upcoming' | 'Pending';

export interface JourneyStep {
  id: number;
  title: string;
  status: JourneyStatus;
  exampleDate: string;
  description: string;
}

export type ManualPriority = 'College First' | 'Branch First' | 'Balanced';

export type ManualLocationPref =
  | 'Home State'
  | 'North India'
  | 'South India'
  | 'East India'
  | 'West India'
  | 'Anywhere in India';

export type ManualHomeStatePref = 'Prefer Home State' | 'Any State';

export type ManualPlacementPriority =
  | 'High Package Focus'
  | 'High Placement % Focus'
  | 'Balanced Placements & Academics';

export interface ManualRequirements {
  priority: ManualPriority;
  preferredBranches: string[];
  locationPreference: ManualLocationPref;
  homeStatePreference?: ManualHomeStatePref;
  preferredCollegeTypes: CollegeType[];
  budget: BudgetBand;
  placementPriority?: ManualPlacementPriority;
  additionalRequirements: string[];
}

export interface ManualWarning {
  id: string;
  severity: 'red' | 'yellow';
  title: string;
  explanation: string;
}

export interface ManualEvaluationResult {
  status: 'good' | 'warning' | 'mismatch';
  headline: string;
  explanation: string;
  warnings: ManualWarning[];
}

export interface ManualPreferenceChoice {
  program: PredictedProgram;
  evaluation: ManualEvaluationResult;
  addedAt: string;
}

export interface ManualOrderAlert {
  message: string;
  explanation: string;
}

export type AppSection =
  | 'predictor'
  | 'preference'
  | 'manual'
  | 'compare'
  | 'videos'
  | 'counselling';
