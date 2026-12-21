import type {
  AgeBracket,
  OptimisationAdjustments,
  OptimisationOpportunity,
  RegimeCalculationResult,
  RegimeDeductionItem,
  SlabBreakdownRow,
  TaxComparisonResult,
  TaxFormState,
} from '../types/tax';

interface SlabDef {
  min: number;
  max: number | null;
  rate: number; // e.g., 0.05
  label: string;
}

/**
 * FY 2025-26 (AY 2026-27) New Tax Regime slabs (Section 115BAC, Finance Act 2025)
 */
const NEW_REGIME_SLABS_FY2526: SlabDef[] = [
  { min: 0, max: 400000, rate: 0, label: 'Up to ₹4,00,000' },
  { min: 400000, max: 800000, rate: 0.05, label: '₹4,00,001 – ₹8,00,000' },
  { min: 800000, max: 1200000, rate: 0.1, label: '₹8,00,001 – ₹12,00,000' },
  { min: 1200000, max: 1600000, rate: 0.15, label: '₹12,00,001 – ₹16,00,000' },
  { min: 1600000, max: 2000000, rate: 0.2, label: '₹16,00,001 – ₹20,00,000' },
  { min: 2000000, max: 2400000, rate: 0.25, label: '₹20,00,001 – ₹24,00,000' },
  { min: 2400000, max: null, rate: 0.3, label: 'Above ₹24,00,000' },
];

function getOldRegimeSlabs(ageBracket: AgeBracket): SlabDef[] {
  if (ageBracket === '80_plus') {
    return [
      { min: 0, max: 500000, rate: 0, label: 'Up to ₹5,00,000' },
      { min: 500000, max: 1000000, rate: 0.2, label: '₹5,00,001 – ₹10,00,000' },
      { min: 1000000, max: null, rate: 0.3, label: 'Above ₹10,00,000' },
    ];
  }
  if (ageBracket === '60_to_79') {
    return [
      { min: 0, max: 300000, rate: 0, label: 'Up to ₹3,00,000' },
      { min: 300000, max: 500000, rate: 0.05, label: '₹3,00,001 – ₹5,00,000' },
      { min: 500000, max: 1000000, rate: 0.2, label: '₹5,00,001 – ₹10,00,000' },
      { min: 1000000, max: null, rate: 0.3, label: 'Above ₹10,00,000' },
    ];
  }
  return [
    { min: 0, max: 250000, rate: 0, label: 'Up to ₹2,50,000' },
    { min: 250000, max: 500000, rate: 0.05, label: '₹2,50,001 – ₹5,00,000' },
    { min: 500000, max: 1000000, rate: 0.2, label: '₹5,00,001 – ₹10,00,000' },
    { min: 1000000, max: null, rate: 0.3, label: 'Above ₹10,00,000' },
  ];
}

function computeSlabs(income: number, slabs: SlabDef[]): { total: number; rows: SlabBreakdownRow[] } {
  const safeIncome = Math.max(0, income);
  let total = 0;
  const rows: SlabBreakdownRow[] = slabs.map((slab) => {
    const upper = slab.max ?? Infinity;
    const taxableAmount = safeIncome > slab.min ? Math.min(safeIncome, upper) - slab.min : 0;
    const taxAmount = Math.round(taxableAmount * slab.rate);
    total += taxAmount;
    return {
      rangeLabel: slab.label,
      ratePercent: Math.round(slab.rate * 100),
      taxableAmount: Math.round(taxableAmount),
      taxAmount,
    };
  });
  return { total, rows };
}

function roundToNearestTen(amount: number): number {
  return Math.max(0, Math.round(amount / 10) * 10);
}

/**
 * Simplified HRA exemption calculation for Old Regime (Section 10(13A)).
 */
export function calculateHraExemption(form: TaxFormState): number {
  if (form.profile.employmentType !== 'salaried') return 0;
  const basic = Math.max(0, form.income.basicSalaryAndDA);
  const hraReceived = Math.max(0, form.income.hraReceived);
  const rentPaid = Math.max(0, form.deductions.annualRentPaid);
  if (basic <= 0 || hraReceived <= 0 || rentPaid <= 0) return 0;

  const rentMinusTenPercent = Math.max(0, rentPaid - basic * 0.1);
  const metroPercent = form.profile.isMetroCity ? 0.5 : 0.4;
  const basicCap = basic * metroPercent;
  return Math.round(Math.min(hraReceived, rentMinusTenPercent, basicCap));
}

function calculateSurcharge(
  totalTaxableIncome: number,
  taxAfterRebate: number,
  regime: 'old' | 'new'
): { surcharge: number; ratePercent: number } {
  if (taxAfterRebate <= 0 || totalTaxableIncome <= 5000000) {
    return { surcharge: 0, ratePercent: 0 };
  }

  let rate = 0;
  let threshold = 0;
  let prevRate = 0;

  if (totalTaxableIncome > 50000000) {
    rate = regime === 'new' ? 0.25 : 0.37;
    threshold = 50000000;
    prevRate = 0.25;
  } else if (totalTaxableIncome > 20000000) {
    rate = 0.25;
    threshold = 20000000;
    prevRate = 0.15;
  } else if (totalTaxableIncome > 10000000) {
    rate = 0.15;
    threshold = 10000000;
    prevRate = 0.1;
  } else {
    rate = 0.1;
    threshold = 5000000;
    prevRate = 0;
  }

  const rawSurcharge = taxAfterRebate * rate;
  // Simplified marginal relief check near threshold
  const excessIncome = totalTaxableIncome - threshold;
  const estimatedTaxAtThreshold = Math.max(0, taxAfterRebate - excessIncome * 0.3);
  const surchargeAtThreshold = estimatedTaxAtThreshold * prevRate;
  const totalWithRawSurcharge = taxAfterRebate + rawSurcharge;
  const maxAllowedTotal = estimatedTaxAtThreshold + surchargeAtThreshold + excessIncome;

  const surcharge = Math.round(
    totalWithRawSurcharge > maxAllowedTotal
      ? Math.max(0, maxAllowedTotal - taxAfterRebate)
      : rawSurcharge
  );

  return { surcharge, ratePercent: Math.round(rate * 100) };
}

function getGrossIncomeComponents(form: TaxFormState) {
  const { income, profile } = form;
  const grossSalary =
    profile.employmentType === 'salaried'
      ? income.basicSalaryAndDA +
        income.hraReceived +
        income.specialAllowanceAndBonus +
        income.otherAllowances
      : 0;

  const navLetOut = Math.max(0, income.rentalIncomeReceived - income.municipalTaxesPaid);
  const businessNet =
    profile.employmentType === 'self_employed' ? Math.max(0, income.businessNetProfit) : 0;
  const specialRateIncome =
    Math.max(0, income.stcgListedEquity111A) + Math.max(0, income.ltcgListedEquity112A);
  const otherSourcesIncome =
    Math.max(0, income.savingsInterest) +
    Math.max(0, income.fdAndOtherInterest) +
    Math.max(0, income.familyPension) +
    Math.max(0, income.otherMiscIncome);

  const normalGrossIncome = grossSalary + navLetOut + businessNet + otherSourcesIncome;
  const grossIncome = normalGrossIncome + specialRateIncome;

  return {
    grossSalary,
    navLetOut,
    businessNet,
    specialRateIncome,
    otherSourcesIncome,
    normalGrossIncome,
    grossIncome,
  };
}

function computeCapitalGainsTax(income: TaxFormState['income']): number {
  const stcg = Math.max(0, income.stcgListedEquity111A);
  const ltcg = Math.max(0, income.ltcgListedEquity112A);
  // FY 2025-26 Finance Act illustrative rates: STCG 111A = 20%, LTCG 112A = 12.5% above ₹1.25L
  const stcgTax = Math.round(stcg * 0.2);
  const taxableLtcg = Math.max(0, ltcg - 125000);
  const ltcgTax = Math.round(taxableLtcg * 0.125);
  return stcgTax + ltcgTax;
}

function calculateRegime(form: TaxFormState, regime: 'old' | 'new'): RegimeCalculationResult {
  const { profile, income, deductions } = form;
  const gross = getGrossIncomeComponents(form);
  const breakdown: RegimeDeductionItem[] = [];
  let standardDeduction = 0;

  if (regime === 'new') {
    if (profile.employmentType === 'salaried' && gross.grossSalary > 0) {
      standardDeduction = Math.min(75000, gross.grossSalary);
    }

    // Standard 30% deduction on let-out house property + let-out interest capped to NAV (no loss set-off under New Regime)
    if (gross.navLetOut > 0) {
      const std30 = Math.round(gross.navLetOut * 0.3);
      const interestAllowed = Math.min(
        Math.max(0, gross.navLetOut - std30),
        Math.max(0, income.letOutHomeLoanInterest)
      );
      if (std30 > 0) {
        breakdown.push({
          label: '30% standard deduction on rental income',
          section: 'Sec 24(a)',
          amount: std30,
        });
      }
      if (interestAllowed > 0) {
        breakdown.push({
          label: 'Let-out home loan interest (capped to rent)',
          section: 'Sec 24(b)',
          amount: interestAllowed,
          note: 'New Regime disallows house property loss set-off against other income.',
        });
      }
    }

    // Employer NPS u/s 80CCD(2): up to 14% of Basic + DA for FY 2025-26 under New Regime
    if (profile.employmentType === 'salaried' && deductions.employerNps80CCD2 > 0) {
      const cap14 = Math.round(income.basicSalaryAndDA * 0.14);
      const allowed = Math.min(deductions.employerNps80CCD2, cap14);
      if (allowed > 0) {
        breakdown.push({
          label: 'Employer NPS contribution',
          section: 'Sec 80CCD(2)',
          amount: allowed,
          note: 'Capped at 14% of Basic + DA under FY 2025–26 New Regime.',
        });
      }
    }

    // Family pension deduction (₹25,000 or 1/3rd under New Regime FY 2025-26)
    if (income.familyPension > 0) {
      const allowedPension = Math.min(25000, Math.round(income.familyPension / 3));
      if (allowedPension > 0) {
        breakdown.push({
          label: 'Family pension deduction',
          section: 'Sec 57(iia)',
          amount: allowedPension,
        });
      }
    }
  } else {
    // OLD REGIME
    if (profile.employmentType === 'salaried' && gross.grossSalary > 0) {
      standardDeduction = Math.min(50000, gross.grossSalary);
    }

    // Professional Tax
    if (profile.employmentType === 'salaried' && income.professionalTax > 0) {
      breakdown.push({
        label: 'Professional tax paid',
        section: 'Sec 16(iii)',
        amount: Math.min(2500, income.professionalTax),
      });
    }

    // HRA Exemption
    const hraExemption = calculateHraExemption(form);
    if (hraExemption > 0) {
      breakdown.push({
        label: 'House Rent Allowance exemption',
        section: 'Sec 10(13A)',
        amount: hraExemption,
        note: `Based on ${profile.isMetroCity ? '50% metro' : '40% non-metro'} basic salary rule.`,
      });
    }

    // LTA Exemption
    if (profile.employmentType === 'salaried' && deductions.ltaExemption > 0) {
      breakdown.push({
        label: 'Leave Travel Allowance exemption',
        section: 'Sec 10(5)',
        amount: Math.min(deductions.ltaExemption, gross.grossSalary),
      });
    }

    // House Property Deductions (loss set-off allowed up to ₹2,00,000)
    const std30 = gross.navLetOut > 0 ? Math.round(gross.navLetOut * 0.3) : 0;
    const selfOccInterest = Math.min(200000, Math.max(0, income.selfOccupiedHomeLoanInterest));
    const totalHpInterest = Math.max(0, income.letOutHomeLoanInterest) + selfOccInterest;
    const maxHpAdjustment = gross.navLetOut + 200000;
    const actualHpAdjustment = Math.min(maxHpAdjustment, std30 + totalHpInterest);
    if (std30 > 0) {
      breakdown.push({
        label: '30% standard deduction on rental income',
        section: 'Sec 24(a)',
        amount: std30,
      });
    }
    const interestAdjustment = Math.max(0, actualHpAdjustment - std30);
    if (interestAdjustment > 0) {
      breakdown.push({
        label: 'Home loan interest deduction',
        section: 'Sec 24(b)',
        amount: interestAdjustment,
        note: 'Loss set-off against other income capped at ₹2,00,000.',
      });
    }

    // Section 80C
    const sec80C = Math.min(150000, Math.max(0, deductions.section80C));
    if (sec80C > 0) {
      breakdown.push({
        label: 'Investments & eligible expenses',
        section: 'Sec 80C',
        amount: sec80C,
        note: 'Combined statutory cap of ₹1,50,000.',
      });
    }

    // Section 80CCD(1B) NPS
    const sec80CCD1B = Math.min(50000, Math.max(0, deductions.section80CCD1B));
    if (sec80CCD1B > 0) {
      breakdown.push({
        label: 'Additional NPS contribution',
        section: 'Sec 80CCD(1B)',
        amount: sec80CCD1B,
      });
    }

    // Section 80CCD(2) Employer NPS (simplified 10% cap for private sector under Old Regime)
    if (profile.employmentType === 'salaried' && deductions.employerNps80CCD2 > 0) {
      const cap10 = Math.round(income.basicSalaryAndDA * 0.1);
      const allowed = Math.min(deductions.employerNps80CCD2, cap10);
      if (allowed > 0) {
        breakdown.push({
          label: 'Employer NPS contribution',
          section: 'Sec 80CCD(2)',
          amount: allowed,
          note: 'Capped at 10% of Basic + DA (private sector assumption) under Old Regime.',
        });
      }
    }

    // Section 80D Health Insurance
    const selfCap = profile.ageBracket === 'below_60' ? 25000 : 50000;
    const parentsCap = deductions.parentsAreSenior ? 50000 : 25000;
    const sec80DSelf = Math.min(selfCap, Math.max(0, deductions.section80DSelf));
    const sec80DParents = Math.min(parentsCap, Math.max(0, deductions.section80DParents));
    if (sec80DSelf + sec80DParents > 0) {
      breakdown.push({
        label: 'Health insurance premium',
        section: 'Sec 80D',
        amount: sec80DSelf + sec80DParents,
        note: `Cap ₹${selfCap.toLocaleString('en-IN')} (self) + ₹${parentsCap.toLocaleString('en-IN')} (parents).`,
      });
    }

    // Section 80E
    if (deductions.section80E > 0) {
      breakdown.push({
        label: 'Education loan interest',
        section: 'Sec 80E',
        amount: Math.round(deductions.section80E),
      });
    }

    // Section 80G
    if (deductions.section80G > 0) {
      breakdown.push({
        label: 'Eligible donations (illustrative)',
        section: 'Sec 80G',
        amount: Math.round(deductions.section80G),
        note: 'Actual eligibility depends on 50%/100% qualifying limit rules.',
      });
    }

    // Section 80TTA / 80TTB
    const isSenior = profile.ageBracket !== 'below_60';
    const interestEligible = isSenior
      ? Math.max(0, income.savingsInterest) + Math.max(0, income.fdAndOtherInterest)
      : Math.max(0, income.savingsInterest);
    const interestCap = isSenior ? 50000 : 10000;
    const sec80TT = Math.min(interestCap, interestEligible);
    if (sec80TT > 0) {
      breakdown.push({
        label: isSenior ? 'Senior citizen interest deduction' : 'Savings account interest deduction',
        section: isSenior ? 'Sec 80TTB' : 'Sec 80TTA',
        amount: sec80TT,
      });
    }

    // Family pension deduction under Old Regime (₹15,000 or 1/3rd)
    if (income.familyPension > 0) {
      const allowedPension = Math.min(15000, Math.round(income.familyPension / 3));
      if (allowedPension > 0) {
        breakdown.push({
          label: 'Family pension deduction',
          section: 'Sec 57(iia)',
          amount: allowedPension,
        });
      }
    }
  }

  // Clamp non-standard deductions so they never exceed normalGrossIncome - standardDeduction
  const maxOtherDeductions = Math.max(0, gross.normalGrossIncome - standardDeduction);
  const rawDeductionsSum = breakdown.reduce((sum, item) => sum + item.amount, 0);
  const exemptionsAndDeductions = Math.min(maxOtherDeductions, rawDeductionsSum);

  const taxableNormalIncome = roundToNearestTen(
    Math.max(0, gross.normalGrossIncome - standardDeduction - exemptionsAndDeductions)
  );
  const taxableSpecialIncome = Math.round(gross.specialRateIncome);
  const totalTaxableIncome = taxableNormalIncome + taxableSpecialIncome;

  const slabs = regime === 'new' ? NEW_REGIME_SLABS_FY2526 : getOldRegimeSlabs(profile.ageBracket);
  const { total: slabTax, rows: slabBreakdown } = computeSlabs(taxableNormalIncome, slabs);
  const specialRateTax = computeCapitalGainsTax(income);
  const taxBeforeRebateAndCess = slabTax + specialRateTax;

  // Rebate u/s 87A (Resident individuals only, applies to normal slab-rate tax)
  let rebate87A = 0;
  let marginalRelief = 0;
  if (profile.residentialStatus === 'resident') {
    if (regime === 'new') {
      if (taxableNormalIncome <= 1200000) {
        rebate87A = Math.min(60000, slabTax);
      } else {
        // Marginal relief above ₹12,00,000: slab tax cannot exceed excess over ₹12,00,000
        const excessOver12L = taxableNormalIncome - 1200000;
        if (slabTax > excessOver12L) {
          marginalRelief = Math.round(slabTax - excessOver12L);
        }
      }
    } else if (taxableNormalIncome <= 500000) {
      rebate87A = Math.min(12500, slabTax);
    }
  }

  const taxAfterRebate = Math.max(0, taxBeforeRebateAndCess - rebate87A - marginalRelief);
  const { surcharge, ratePercent: surchargeRatePercent } = calculateSurcharge(
    totalTaxableIncome,
    taxAfterRebate,
    regime
  );
  const healthAndEducationCess = Math.round((taxAfterRebate + surcharge) * 0.04);
  const finalTaxLiability = Math.round(taxAfterRebate + surcharge + healthAndEducationCess);

  const effectiveTaxRatePercent =
    gross.grossIncome > 0 ? Number(((finalTaxLiability / gross.grossIncome) * 100).toFixed(1)) : 0;

  return {
    regime,
    regimeLabel: regime === 'new' ? 'New Regime (Sec 115BAC)' : 'Old Regime',
    financialYear: 'FY 2025-26',
    grossIncome: Math.round(gross.grossIncome),
    normalGrossIncome: Math.round(gross.normalGrossIncome),
    specialRateIncome: Math.round(gross.specialRateIncome),
    standardDeduction: Math.round(standardDeduction),
    exemptionsAndDeductions: Math.round(exemptionsAndDeductions),
    deductionBreakdown: breakdown,
    taxableNormalIncome,
    taxableSpecialIncome,
    totalTaxableIncome,
    slabBreakdown,
    slabTax,
    specialRateTax,
    taxBeforeRebateAndCess,
    rebate87A,
    marginalRelief,
    taxAfterRebate,
    surcharge,
    surchargeRatePercent,
    healthAndEducationCess,
    finalTaxLiability,
    effectiveTaxRatePercent,
    monthlyTaxEstimate: Math.round(finalTaxLiability / 12),
  };
}

export function compareTaxRegimes(form: TaxFormState): TaxComparisonResult {
  const newRegime = calculateRegime(form, 'new');
  const oldRegime = calculateRegime(form, 'old');

  const recommendedRegime =
    newRegime.finalTaxLiability <= oldRegime.finalTaxLiability ? 'new' : 'old';
  const higherTax = Math.max(newRegime.finalTaxLiability, oldRegime.finalTaxLiability);
  const lowerTax = Math.min(newRegime.finalTaxLiability, oldRegime.finalTaxLiability);
  const taxDifference = higherTax - lowerTax;
  const savingsPercent =
    higherTax > 0 ? Number(((taxDifference / higherTax) * 100).toFixed(1)) : 0;

  const gross = getGrossIncomeComponents(form);
  const incomeBreakdown = [
    { name: 'Salary Income', value: Math.round(gross.grossSalary), category: 'salary' as const },
    {
      name: 'House Property',
      value: Math.round(gross.navLetOut),
      category: 'house_property' as const,
    },
    { name: 'Business / Profession', value: Math.round(gross.businessNet), category: 'business' as const },
    {
      name: 'Capital Gains',
      value: Math.round(gross.specialRateIncome),
      category: 'capital_gains' as const,
    },
    { name: 'Other Sources', value: Math.round(gross.otherSourcesIncome), category: 'other' as const },
  ].filter((item) => item.value > 0);

  return {
    financialYear: 'FY 2025-26',
    assessmentYear: 'AY 2026-27',
    calculatedAt: new Date().toISOString(),
    isDemoCalculation: true,
    oldRegime,
    newRegime,
    recommendedRegime,
    taxDifference,
    savingsPercent,
    incomeBreakdown,
    assumptions: [
      'Uses FY 2025–26 (AY 2026–27) slab rates and illustrative Finance Act 2025 provisions.',
      'New Regime includes ₹75,000 standard deduction (salaried) and Section 87A rebate up to ₹60,000 on normal taxable income up to ₹12,00,000 (residents only).',
      'Employer NPS u/s 80CCD(2) is capped at 14% of Basic + DA under New Regime and 10% under Old Regime (private sector assumption).',
      'Listed equity capital gains are modelled as illustrative special-rate estimates (STCG u/s 111A at 20%, LTCG u/s 112A at 12.5% above ₹1.25L) and excluded from Section 87A rebate.',
      'These calculations are illustrative. Always verify final filings with a Chartered Accountant or the official Income Tax e-Filing utility.',
    ],
  };
}

export function applyOptimisationScenario(
  baseForm: TaxFormState,
  adj: OptimisationAdjustments
): TaxFormState {
  return {
    ...baseForm,
    deductions: {
      ...baseForm.deductions,
      section80C: baseForm.deductions.section80C + adj.additional80C,
      section80CCD1B: baseForm.deductions.section80CCD1B + adj.additional80CCD1B,
      section80DSelf: baseForm.deductions.section80DSelf + adj.additional80DSelf,
      section80DParents: baseForm.deductions.section80DParents + adj.additional80DParents,
      employerNps80CCD2: baseForm.deductions.employerNps80CCD2 + adj.additionalEmployerNps,
      annualRentPaid: baseForm.deductions.annualRentPaid + adj.additionalRentPaid,
    },
  };
}

export function identifyOptimisationOpportunities(
  form: TaxFormState,
  comparison: TaxComparisonResult
): OptimisationOpportunity[] {
  const opportunities: OptimisationOpportunity[] = [];
  const { deductions, profile, income } = form;

  // 1. Section 80C headroom
  const rem80C = Math.max(0, 150000 - deductions.section80C);
  if (rem80C > 0) {
    const testForm = applyOptimisationScenario(form, {
      additional80C: rem80C,
      additional80CCD1B: 0,
      additional80DSelf: 0,
      additional80DParents: 0,
      additionalEmployerNps: 0,
      additionalRentPaid: 0,
    });
    const testRes = compareTaxRegimes(testForm);
    const saving = Math.max(
      0,
      comparison.oldRegime.finalTaxLiability - testRes.oldRegime.finalTaxLiability
    );
    opportunities.push({
      id: 'sec-80c',
      title: 'Section 80C Investments & Expenses',
      section: 'Sec 80C',
      regimeScope: 'old',
      currentAmount: deductions.section80C,
      statutoryCap: 150000,
      remainingHeadroom: rem80C,
      eligibilityNote:
        'EPF, PPF, ELSS mutual funds, life insurance premiums, and children tuition fees count toward the ₹1.5L limit (Old Regime only).',
      estimatedImpactLabel:
        saving > 0 ? `Est. Old Regime reduction up to ₹${saving.toLocaleString('en-IN')}` : 'No change at current slab',
      potentialSavingAmount: saving,
    });
  }

  // 2. Employer NPS 80CCD(2) — available in BOTH regimes!
  if (profile.employmentType === 'salaried' && income.basicSalaryAndDA > 0) {
    const capNew = Math.round(income.basicSalaryAndDA * 0.14);
    const remNpsEmp = Math.max(0, capNew - deductions.employerNps80CCD2);
    if (remNpsEmp > 0) {
      const testForm = applyOptimisationScenario(form, {
        additional80C: 0,
        additional80CCD1B: 0,
        additional80DSelf: 0,
        additional80DParents: 0,
        additionalEmployerNps: remNpsEmp,
        additionalRentPaid: 0,
      });
      const testRes = compareTaxRegimes(testForm);
      const savingNew = Math.max(
        0,
        comparison.newRegime.finalTaxLiability - testRes.newRegime.finalTaxLiability
      );
      opportunities.push({
        id: 'sec-80ccd2',
        title: 'Employer NPS Contribution (Corporate NPS)',
        section: 'Sec 80CCD(2)',
        regimeScope: 'both',
        currentAmount: deductions.employerNps80CCD2,
        statutoryCap: capNew,
        remainingHeadroom: remNpsEmp,
        eligibilityNote:
          'Requires employer participation in Corporate NPS. Eligible under both New (up to 14% of Basic + DA) and Old (up to 10% private) Regimes.',
        estimatedImpactLabel:
          savingNew > 0
            ? `Est. New Regime reduction up to ₹${savingNew.toLocaleString('en-IN')}`
            : 'Verify employer eligibility',
        potentialSavingAmount: savingNew,
      });
    }
  }

  // 3. Additional NPS 80CCD(1B)
  const remNps = Math.max(0, 50000 - deductions.section80CCD1B);
  if (remNps > 0) {
    const testForm = applyOptimisationScenario(form, {
      additional80C: 0,
      additional80CCD1B: remNps,
      additional80DSelf: 0,
      additional80DParents: 0,
      additionalEmployerNps: 0,
      additionalRentPaid: 0,
    });
    const testRes = compareTaxRegimes(testForm);
    const saving = Math.max(
      0,
      comparison.oldRegime.finalTaxLiability - testRes.oldRegime.finalTaxLiability
    );
    opportunities.push({
      id: 'sec-80ccd1b',
      title: 'Voluntary NPS Tier-1 Contribution',
      section: 'Sec 80CCD(1B)',
      regimeScope: 'old',
      currentAmount: deductions.section80CCD1B,
      statutoryCap: 50000,
      remainingHeadroom: remNps,
      eligibilityNote:
        'Over and above the ₹1.5L Section 80C limit. Lock-in applies until retirement subject to NPS withdrawal rules (Old Regime only).',
      estimatedImpactLabel:
        saving > 0 ? `Est. Old Regime reduction up to ₹${saving.toLocaleString('en-IN')}` : 'No change at current slab',
      potentialSavingAmount: saving,
    });
  }

  // 4. Health Insurance 80D (Self + Family)
  const selfCap = profile.ageBracket === 'below_60' ? 25000 : 50000;
  const rem80DSelf = Math.max(0, selfCap - deductions.section80DSelf);
  if (rem80DSelf > 0) {
    const testForm = applyOptimisationScenario(form, {
      additional80C: 0,
      additional80CCD1B: 0,
      additional80DSelf: rem80DSelf,
      additional80DParents: 0,
      additionalEmployerNps: 0,
      additionalRentPaid: 0,
    });
    const testRes = compareTaxRegimes(testForm);
    const saving = Math.max(
      0,
      comparison.oldRegime.finalTaxLiability - testRes.oldRegime.finalTaxLiability
    );
    opportunities.push({
      id: 'sec-80d-self',
      title: 'Health Insurance (Self, Spouse & Children)',
      section: 'Sec 80D',
      regimeScope: 'old',
      currentAmount: deductions.section80DSelf,
      statutoryCap: selfCap,
      remainingHeadroom: rem80DSelf,
      eligibilityNote:
        'Covers non-cash medical insurance premiums and up to ₹5,000 preventive health check-ups within the overall cap (Old Regime only).',
      estimatedImpactLabel:
        saving > 0 ? `Est. Old Regime reduction up to ₹${saving.toLocaleString('en-IN')}` : 'No change at current slab',
      potentialSavingAmount: saving,
    });
  }

  // 5. Health Insurance 80D (Parents)
  const parentsCap = deductions.parentsAreSenior ? 50000 : 25000;
  const rem80DParents = Math.max(0, parentsCap - deductions.section80DParents);
  if (rem80DParents > 0) {
    const testForm = applyOptimisationScenario(form, {
      additional80C: 0,
      additional80CCD1B: 0,
      additional80DSelf: 0,
      additional80DParents: rem80DParents,
      additionalEmployerNps: 0,
      additionalRentPaid: 0,
    });
    const testRes = compareTaxRegimes(testForm);
    const saving = Math.max(
      0,
      comparison.oldRegime.finalTaxLiability - testRes.oldRegime.finalTaxLiability
    );
    opportunities.push({
      id: 'sec-80d-parents',
      title: 'Parents Health Insurance Premium',
      section: 'Sec 80D',
      regimeScope: 'old',
      currentAmount: deductions.section80DParents,
      statutoryCap: parentsCap,
      remainingHeadroom: rem80DParents,
      eligibilityNote: `Separate ₹${parentsCap.toLocaleString('en-IN')} limit for ${deductions.parentsAreSenior ? 'senior citizen (60+)' : 'non-senior'} parents (Old Regime only).`,
      estimatedImpactLabel:
        saving > 0 ? `Est. Old Regime reduction up to ₹${saving.toLocaleString('en-IN')}` : 'No change at current slab',
      potentialSavingAmount: saving,
    });
  }

  return opportunities.sort((a, b) => b.potentialSavingAmount - a.potentialSavingAmount);
}
