export type FinancialYear = 'FY 2025-26';

export type AssessmentYear = 'AY 2026-27';

export type AgeBracket = 'below_60' | '60_to_79' | '80_plus';

export type ResidentialStatus = 'resident' | 'non_resident';

export type EmploymentType = 'salaried' | 'self_employed' | 'retired' | 'other';

export type TaxRegime = 'new' | 'old';

export type AppRoute =
  | 'landing'
  | 'signin'
  | 'signup'
  | 'calculator'
  | 'dashboard'
  | 'optimisation'
  | 'advisor'
  | 'reports';

export interface TaxProfile {
  financialYear: FinancialYear;
  assessmentYear: AssessmentYear;
  ageBracket: AgeBracket;
  residentialStatus: ResidentialStatus;
  employmentType: EmploymentType;
  isMetroCity: boolean;
}

export interface IncomeInputs {
  // Salary income
  basicSalaryAndDA: number;
  hraReceived: number;
  specialAllowanceAndBonus: number;
  otherAllowances: number;
  professionalTax: number;

  // House property income
  rentalIncomeReceived: number;
  municipalTaxesPaid: number;
  letOutHomeLoanInterest: number;
  selfOccupiedHomeLoanInterest: number;

  // Business or professional income
  businessNetProfit: number;

  // Capital gains (illustrative special-rate estimate)
  stcgListedEquity111A: number;
  ltcgListedEquity112A: number;

  // Other income
  savingsInterest: number;
  fdAndOtherInterest: number;
  familyPension: number;
  otherMiscIncome: number;
}

export interface DeductionInputs {
  // Rent details for HRA (Old Regime only)
  annualRentPaid: number;

  // Old Regime Chapter VI-A & Exemptions
  section80C: number; // Cap 1,50,000
  section80CCD1B: number; // NPS additional cap 50,000
  section80DSelf: number; // Cap 25,000 (50,000 senior)
  section80DParents: number; // Cap 25,000 (50,000 senior parents)
  parentsAreSenior: boolean;
  section80E: number; // Education loan interest (no cap)
  section80G: number; // Eligible donations (simplified)
  ltaExemption: number; // Leave travel allowance exemption

  // Available under BOTH regimes (with rules)
  employerNps80CCD2: number; // Cap 14% of basic+DA (New) / 10% private (Old, simplified)
}

export interface TaxFormState {
  profile: TaxProfile;
  income: IncomeInputs;
  deductions: DeductionInputs;
}

export interface SlabBreakdownRow {
  rangeLabel: string;
  ratePercent: number;
  taxableAmount: number;
  taxAmount: number;
}

export interface RegimeDeductionItem {
  label: string;
  section: string;
  amount: number;
  note?: string;
}

export interface RegimeCalculationResult {
  regime: TaxRegime;
  regimeLabel: string;
  financialYear: FinancialYear;
  grossIncome: number;
  normalGrossIncome: number;
  specialRateIncome: number;
  standardDeduction: number;
  exemptionsAndDeductions: number;
  deductionBreakdown: RegimeDeductionItem[];
  taxableNormalIncome: number;
  taxableSpecialIncome: number;
  totalTaxableIncome: number;
  slabBreakdown: SlabBreakdownRow[];
  slabTax: number;
  specialRateTax: number;
  taxBeforeRebateAndCess: number;
  rebate87A: number;
  marginalRelief: number;
  taxAfterRebate: number;
  surcharge: number;
  surchargeRatePercent: number;
  healthAndEducationCess: number;
  finalTaxLiability: number;
  effectiveTaxRatePercent: number;
  monthlyTaxEstimate: number;
}

export interface TaxComparisonResult {
  financialYear: FinancialYear;
  assessmentYear: AssessmentYear;
  calculatedAt: string;
  isDemoCalculation: true;
  oldRegime: RegimeCalculationResult;
  newRegime: RegimeCalculationResult;
  recommendedRegime: TaxRegime;
  taxDifference: number; // Always >= 0
  savingsPercent: number;
  incomeBreakdown: {
    name: string;
    value: number;
    category: 'salary' | 'house_property' | 'business' | 'capital_gains' | 'other';
  }[];
  assumptions: string[];
}

export interface OptimisationAdjustments {
  additional80C: number;
  additional80CCD1B: number;
  additional80DSelf: number;
  additional80DParents: number;
  additionalEmployerNps: number;
  additionalRentPaid: number;
}

export interface OptimisationOpportunity {
  id: string;
  title: string;
  section: string;
  regimeScope: 'old' | 'both' | 'new';
  currentAmount: number;
  statutoryCap: number | null;
  remainingHeadroom: number | null;
  eligibilityNote: string;
  estimatedImpactLabel: string;
  potentialSavingAmount: number;
}

export interface AdvisorMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  isSimulated: boolean;
  sourceLabel?: string;
  isError?: boolean;
  followUpSuggestions?: string[];
  sources?: { title: string; url: string }[];
}

export interface SavedReport {
  id: string;
  title: string;
  financialYear: FinancialYear;
  assessmentYear: AssessmentYear;
  createdAt: string;
  isIllustrativeDemo: boolean;
  formSnapshot: TaxFormState;
  resultSnapshot: TaxComparisonResult;
  notes?: string;
}

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  isSimulatedSession: true;
  signedInAt: string;
}
