import type { SavedReport, TaxFormState } from '../types/tax';
import { compareTaxRegimes } from './taxEngine';

/**
 * Clearly labelled illustrative demo profile (salaried taxpayer in a metro city, FY 2025-26).
 */
export const ILLUSTRATIVE_DEMO_FORM: TaxFormState = {
  profile: {
    financialYear: 'FY 2025-26',
    assessmentYear: 'AY 2026-27',
    ageBracket: 'below_60',
    residentialStatus: 'resident',
    employmentType: 'salaried',
    isMetroCity: true,
  },
  income: {
    basicSalaryAndDA: 840000,
    hraReceived: 336000,
    specialAllowanceAndBonus: 484000,
    otherAllowances: 60000,
    professionalTax: 2400,
    rentalIncomeReceived: 0,
    municipalTaxesPaid: 0,
    letOutHomeLoanInterest: 0,
    selfOccupiedHomeLoanInterest: 0,
    businessNetProfit: 0,
    stcgListedEquity111A: 0,
    ltcgListedEquity112A: 0,
    savingsInterest: 14000,
    fdAndOtherInterest: 28000,
    familyPension: 0,
    otherMiscIncome: 0,
  },
  deductions: {
    annualRentPaid: 360000,
    section80C: 115000,
    section80CCD1B: 0,
    section80DSelf: 18000,
    section80DParents: 25000,
    parentsAreSenior: true,
    section80E: 0,
    section80G: 0,
    ltaExemption: 0,
    employerNps80CCD2: 0,
  },
};

export const EMPTY_TAX_FORM: TaxFormState = {
  profile: {
    financialYear: 'FY 2025-26',
    assessmentYear: 'AY 2026-27',
    ageBracket: 'below_60',
    residentialStatus: 'resident',
    employmentType: 'salaried',
    isMetroCity: true,
  },
  income: {
    basicSalaryAndDA: 0,
    hraReceived: 0,
    specialAllowanceAndBonus: 0,
    otherAllowances: 0,
    professionalTax: 0,
    rentalIncomeReceived: 0,
    municipalTaxesPaid: 0,
    letOutHomeLoanInterest: 0,
    selfOccupiedHomeLoanInterest: 0,
    businessNetProfit: 0,
    stcgListedEquity111A: 0,
    ltcgListedEquity112A: 0,
    savingsInterest: 0,
    fdAndOtherInterest: 0,
    familyPension: 0,
    otherMiscIncome: 0,
  },
  deductions: {
    annualRentPaid: 0,
    section80C: 0,
    section80CCD1B: 0,
    section80DSelf: 0,
    section80DParents: 0,
    parentsAreSenior: false,
    section80E: 0,
    section80G: 0,
    ltaExemption: 0,
    employerNps80CCD2: 0,
  },
};

const sampleFormWithHomeLoan: TaxFormState = {
  profile: {
    financialYear: 'FY 2025-26',
    assessmentYear: 'AY 2026-27',
    ageBracket: 'below_60',
    residentialStatus: 'resident',
    employmentType: 'salaried',
    isMetroCity: true,
  },
  income: {
    basicSalaryAndDA: 1050000,
    hraReceived: 420000,
    specialAllowanceAndBonus: 630000,
    otherAllowances: 50000,
    professionalTax: 2400,
    rentalIncomeReceived: 0,
    municipalTaxesPaid: 0,
    letOutHomeLoanInterest: 0,
    selfOccupiedHomeLoanInterest: 200000,
    businessNetProfit: 0,
    stcgListedEquity111A: 0,
    ltcgListedEquity112A: 0,
    savingsInterest: 12000,
    fdAndOtherInterest: 32000,
    familyPension: 0,
    otherMiscIncome: 0,
  },
  deductions: {
    annualRentPaid: 420000,
    section80C: 150000,
    section80CCD1B: 50000,
    section80DSelf: 25000,
    section80DParents: 50000,
    parentsAreSenior: true,
    section80E: 0,
    section80G: 0,
    ltaExemption: 25000,
    employerNps80CCD2: 60000,
  },
};

export function createInitialDemoReports(): SavedReport[] {
  const demo1Result = compareTaxRegimes(ILLUSTRATIVE_DEMO_FORM);
  const demo2Result = compareTaxRegimes(sampleFormWithHomeLoan);

  return [
    {
      id: 'demo-report-1',
      title: 'Salaried Metro Profile (Baseline)',
      financialYear: 'FY 2025-26',
      assessmentYear: 'AY 2026-27',
      createdAt: '2026-01-14T10:20:00.000Z',
      isIllustrativeDemo: true,
      formSnapshot: ILLUSTRATIVE_DEMO_FORM,
      resultSnapshot: demo1Result,
      notes: 'Illustrative demo scenario showing a ₹17.2L salary plus savings and FD interest.',
    },
    {
      id: 'demo-report-2',
      title: 'High-Deduction Home Loan Scenario',
      financialYear: 'FY 2025-26',
      assessmentYear: 'AY 2026-27',
      createdAt: '2026-02-02T14:45:00.000Z',
      isIllustrativeDemo: true,
      formSnapshot: sampleFormWithHomeLoan,
      resultSnapshot: demo2Result,
      notes: 'Illustrative comparison combining HRA, Sec 80C, 80CCD(1B), 80D, and Sec 24(b) home loan interest.',
    },
  ];
}
