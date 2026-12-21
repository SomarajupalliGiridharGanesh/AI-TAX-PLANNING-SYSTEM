import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Pencil,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { CurrencyField } from '../components/ui/InputField';
import { formatINR } from '../lib/format';
import { EMPTY_TAX_FORM, ILLUSTRATIVE_DEMO_FORM } from '../lib/sampleData';
import { calculateHraExemption } from '../lib/taxEngine';
import type { AgeBracket, EmploymentType, ResidentialStatus, TaxFormState } from '../types/tax';

interface CalculatorPageProps {
  form: TaxFormState;
  onChangeForm: (next: TaxFormState) => void;
  onCalculateAndShowResults: () => Promise<void>;
  isCalculating: boolean;
  onNotify: (tone: 'success' | 'error' | 'info', title: string, description?: string) => void;
}

type StepNumber = 1 | 2 | 3 | 4;

const STEPS: { number: StepNumber | 5; label: string; shortLabel: string }[] = [
  { number: 1, label: 'Tax Profile', shortLabel: 'Profile' },
  { number: 2, label: 'Income', shortLabel: 'Income' },
  { number: 3, label: 'Deductions & Exemptions', shortLabel: 'Deductions' },
  { number: 4, label: 'Review', shortLabel: 'Review' },
  { number: 5, label: 'Results', shortLabel: 'Results' },
];

type IncomeSectionKey = 'salary' | 'house' | 'business' | 'capital' | 'other';

function CollapsibleSection({
  title,
  subtitle,
  total,
  isOpen,
  onToggle,
  children,
}: {
  title: string;
  subtitle: string;
  total: number;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-[#E2E5E9] bg-white overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#FAF9F6] transition-colors cursor-pointer"
      >
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#0B1F3A]">{title}</p>
          <p className="mt-0.5 text-xs text-[#64748B] truncate">{subtitle}</p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <span className="font-mono text-sm font-medium text-[#0B1F3A] tabular-nums">
            {formatINR(total)}
          </span>
          <ChevronDown
            className={`w-4 h-4 text-[#64748B] transition-transform duration-200 ${
              isOpen ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </div>
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden border-t border-[#E2E5E9]"
          >
            <div className="p-5 sm:p-6 space-y-5 bg-[#FCFBF9]">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function CalculatorPage({
  form,
  onChangeForm,
  onCalculateAndShowResults,
  isCalculating,
  onNotify,
}: CalculatorPageProps) {
  const [step, setStep] = useState<StepNumber>(1);
  const [validationError, setValidationError] = useState('');
  const [openSections, setOpenSections] = useState<Record<IncomeSectionKey, boolean>>({
    salary: form.profile.employmentType === 'salaried',
    house: form.income.rentalIncomeReceived > 0 || form.income.selfOccupiedHomeLoanInterest > 0,
    business: form.profile.employmentType === 'self_employed',
    capital: form.income.stcgListedEquity111A > 0 || form.income.ltcgListedEquity112A > 0,
    other: form.income.savingsInterest > 0 || form.income.fdAndOtherInterest > 0,
  });

  const toggleSection = (key: IncomeSectionKey) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const updateProfile = <K extends keyof TaxFormState['profile']>(
    key: K,
    value: TaxFormState['profile'][K]
  ) => {
    onChangeForm({
      ...form,
      profile: { ...form.profile, [key]: value },
    });
  };

  const updateIncome = <K extends keyof TaxFormState['income']>(
    key: K,
    value: TaxFormState['income'][K]
  ) => {
    setValidationError('');
    onChangeForm({
      ...form,
      income: { ...form.income, [key]: value },
    });
  };

  const updateDeduction = <K extends keyof TaxFormState['deductions']>(
    key: K,
    value: TaxFormState['deductions'][K]
  ) => {
    onChangeForm({
      ...form,
      deductions: { ...form.deductions, [key]: value },
    });
  };

  const salaryTotal = useMemo(
    () =>
      form.profile.employmentType === 'salaried'
        ? form.income.basicSalaryAndDA +
          form.income.hraReceived +
          form.income.specialAllowanceAndBonus +
          form.income.otherAllowances
        : 0,
    [form.income, form.profile.employmentType]
  );

  const houseTotal = useMemo(
    () => Math.max(0, form.income.rentalIncomeReceived - form.income.municipalTaxesPaid),
    [form.income.rentalIncomeReceived, form.income.municipalTaxesPaid]
  );

  const businessTotal =
    form.profile.employmentType === 'self_employed' ? form.income.businessNetProfit : 0;

  const capitalTotal = form.income.stcgListedEquity111A + form.income.ltcgListedEquity112A;

  const otherTotal =
    form.income.savingsInterest +
    form.income.fdAndOtherInterest +
    form.income.familyPension +
    form.income.otherMiscIncome;

  const totalGrossIncome = salaryTotal + houseTotal + businessTotal + capitalTotal + otherTotal;
  const estimatedHraExemption = useMemo(() => calculateHraExemption(form), [form]);
  const npsEmployerCapNew = Math.round(form.income.basicSalaryAndDA * 0.14);

  const handleNext = () => {
    setValidationError('');
    if (step === 2 && totalGrossIncome <= 0) {
      setValidationError(
        'Please enter at least one positive income amount before continuing to deductions.'
      );
      return;
    }
    if (step === 2 && form.profile.employmentType === 'salaried' && form.income.hraReceived > 0 && form.income.basicSalaryAndDA <= 0) {
      setValidationError(
        'Enter your Basic Salary + DA so HRA exemption and Employer NPS caps can be calculated accurately.'
      );
      return;
    }
    if (step < 4) {
      setStep((s) => (s + 1) as StepNumber);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBack = () => {
    setValidationError('');
    if (step > 1) {
      setStep((s) => (s - 1) as StepNumber);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleLoadSample = () => {
    onChangeForm(ILLUSTRATIVE_DEMO_FORM);
    setValidationError('');
    setOpenSections({
      salary: true,
      house: false,
      business: false,
      capital: false,
      other: true,
    });
    onNotify('info', 'Loaded illustrative FY 2025–26 demo profile', 'Review or modify any figure freely.');
  };

  const handleReset = () => {
    onChangeForm(EMPTY_TAX_FORM);
    setValidationError('');
    setStep(1);
    onNotify('info', 'Calculator inputs cleared', 'Enter your own figures or load the sample profile.');
  };

  const progressPercent = ((step - 1) / (STEPS.length - 1)) * 100;

  return (
    <div className="space-y-6">
      {/* Top utility row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#475569]">
          Target Financial Year:{' '}
          <span className="font-semibold text-[#0B1F3A]">FY 2025–26 (AY 2026–27)</span>
        </p>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Sparkles className="w-3.5 h-3.5 text-[#2863a5]" />}
            onClick={handleLoadSample}
          >
            Load Sample Data
          </Button>
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
            onClick={handleReset}
          >
            Reset
          </Button>
        </div>
      </div>

      {/* Progress Stepper */}
      <Card padding="md">
        <div className="relative">
          <div className="hidden sm:block absolute top-4 left-4 right-4 h-[2px] bg-[#E2E5E9]">
            <motion.div
              className="h-full bg-[#2863a5]"
              initial={false}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
          <ol className="relative grid grid-cols-5 gap-2">
            {STEPS.map((item) => {
              const isCurrent = item.number === step;
              const isCompleted = typeof item.number === 'number' && item.number < step;
              const isClickable = item.number <= 4;

              return (
                <li key={item.number} className="flex flex-col items-center text-center">
                  <button
                    type="button"
                    disabled={!isClickable}
                    onClick={() => {
                      if (item.number <= 4) {
                        setValidationError('');
                        setStep(item.number as StepNumber);
                      }
                    }}
                    aria-current={isCurrent ? 'step' : undefined}
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold transition-all duration-200 ${
                      isCompleted
                        ? 'bg-[#166534] text-white border border-[#166534] cursor-pointer'
                        : isCurrent
                        ? 'bg-[#0B1F3A] text-white ring-4 ring-[#0B1F3A]/12'
                        : 'bg-[#F1F5F9] text-[#64748B] border border-[#CBD5E1]'
                    } ${isClickable && !isCurrent ? 'cursor-pointer hover:border-[#0B1F3A]' : ''}`}
                  >
                    {isCompleted ? <Check className="w-4 h-4 text-white" strokeWidth={3} aria-hidden="true" /> : item.number}
                  </button>
                  <span
                    className={`mt-2 text-[11px] sm:text-xs font-medium ${
                      isCurrent ? 'text-[#0B1F3A]' : 'text-[#64748B]'
                    }`}
                  >
                    <span className="hidden sm:inline">{item.label}</span>
                    <span className="sm:hidden">{item.shortLabel}</span>
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </Card>

      {/* Validation Alert */}
      {validationError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]"
        >
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Step Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        >
          {step === 1 && (
            <Card padding="lg" className="space-y-7">
              <div>
                <h2 className="text-xl font-semibold text-[#0B1F3A]">Step 1: Tax Profile</h2>
                <p className="mt-1 text-sm text-[#64748B]">
                  We collect only the details that change FY 2025–26 slabs, rebates, and deduction
                  eligibility.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Financial Year locked display */}
                <div className="space-y-2">
                  <p className="text-sm font-medium text-[#1E293B]">Financial Year</p>
                  <div className="rounded-lg border border-[#CBD5E1] bg-[#F7F6F2] px-4 py-3 flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#0B1F3A]">FY 2025–26</span>
                    <span className="text-xs text-[#64748B]">AY 2026–27</span>
                  </div>
                  <p className="text-xs text-[#64748B]">
                    Locked to FY 2025–26 rules so different years are never silently substituted.
                  </p>
                </div>

                {/* Residential Status */}
                <div className="space-y-2">
                  <p className="text-sm font-medium text-[#1E293B]">Residential Status</p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(
                      [
                        { id: 'resident', label: 'Resident Indian', note: 'Eligible for 87A rebate' },
                        { id: 'non_resident', label: 'Non-Resident (NRI)', note: 'No 87A rebate' },
                      ] as { id: ResidentialStatus; label: string; note: string }[]
                    ).map((opt) => {
                      const active = form.profile.residentialStatus === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => updateProfile('residentialStatus', opt.id)}
                          className={`option-choice rounded-lg border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                            active
                              ? 'border-[#0B1F3A] bg-[#0B1F3A]/5 text-[#0B1F3A]'
                              : 'border-[#CBD5E1] bg-white hover:border-[#94A3B8]'
                          }`}
                        >
                          <p className="text-sm font-medium">{opt.label}</p>
                          <p className="text-[11px] text-[#64748B] mt-0.5">{opt.note}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Age Bracket */}
                <div className="space-y-2 md:col-span-2">
                  <p className="text-sm font-medium text-[#1E293B]">Age Category (as of 31 Mar 2026)</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {(
                      [
                        { id: 'below_60', label: 'Below 60 years', note: 'Old Regime exemption ₹2.5L' },
                        { id: '60_to_79', label: 'Senior (60–79 years)', note: 'Old Regime exemption ₹3L · 80TTB' },
                        { id: '80_plus', label: 'Super Senior (80+)', note: 'Old Regime exemption ₹5L · 80TTB' },
                      ] as { id: AgeBracket; label: string; note: string }[]
                    ).map((opt) => {
                      const active = form.profile.ageBracket === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => updateProfile('ageBracket', opt.id)}
                          className={`option-choice rounded-lg border px-4 py-3 text-left transition-colors cursor-pointer ${
                            active
                              ? 'border-[#0B1F3A] bg-[#0B1F3A]/5 text-[#0B1F3A]'
                              : 'border-[#CBD5E1] bg-white hover:border-[#94A3B8]'
                          }`}
                        >
                          <p className="text-sm font-medium">{opt.label}</p>
                          <p className="text-xs text-[#64748B] mt-0.5">{opt.note}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Employment Type */}
                <div className="space-y-2 md:col-span-2">
                  <p className="text-sm font-medium text-[#1E293B]">Primary Income Type</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {(
                      [
                        { id: 'salaried', label: 'Salaried' },
                        { id: 'self_employed', label: 'Business / Freelance' },
                        { id: 'retired', label: 'Pension / Retired' },
                        { id: 'other', label: 'Other / Mixed' },
                      ] as { id: EmploymentType; label: string }[]
                    ).map((opt) => {
                      const active = form.profile.employmentType === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            updateProfile('employmentType', opt.id);
                            setOpenSections((prev) => ({
                              ...prev,
                              salary: opt.id === 'salaried',
                              business: opt.id === 'self_employed',
                            }));
                          }}
                          className={`option-choice rounded-lg border px-4 py-3 text-sm font-medium transition-colors cursor-pointer ${
                            active
                              ? 'border-[#0B1F3A] bg-[#0B1F3A] text-white'
                              : 'border-[#CBD5E1] bg-white text-[#1E293B] hover:border-[#94A3B8]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* City tier (only relevant for salaried HRA) */}
                {form.profile.employmentType === 'salaried' && (
                  <div className="space-y-2 md:col-span-2">
                    <p className="text-sm font-medium text-[#1E293B]">
                      City Tier (used only for Old Regime HRA calculation)
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl">
                      {[
                        {
                          metro: true,
                          label: 'Metro City (50% cap)',
                          note: 'Delhi, Mumbai, Kolkata, or Chennai',
                        },
                        {
                          metro: false,
                          label: 'Non-Metro City (40% cap)',
                          note: 'All other cities including Bengaluru, Hyderabad, Pune',
                        },
                      ].map((opt) => {
                        const active = form.profile.isMetroCity === opt.metro;
                        return (
                          <button
                            key={String(opt.metro)}
                            type="button"
                          aria-pressed={active}
                            onClick={() => updateProfile('isMetroCity', opt.metro)}
                            className={`option-choice rounded-lg border px-4 py-3 text-left transition-colors cursor-pointer ${
                              active
                                ? 'border-[#0B1F3A] bg-[#0B1F3A]/5 text-[#0B1F3A]'
                                : 'border-[#CBD5E1] bg-white hover:border-[#94A3B8]'
                            }`}
                          >
                            <p className="text-sm font-medium">{opt.label}</p>
                            <p className="text-xs text-[#64748B] mt-0.5">{opt.note}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </Card>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold text-[#0B1F3A]">Step 2: Annual Income</h2>
                  <p className="mt-1 text-sm text-[#64748B]">
                    Expand only the income categories that apply to you for FY 2025–26.
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-[#64748B]">Total Gross Income</p>
                  <p className="font-mono text-xl font-bold text-[#0B1F3A] tabular-nums">
                    {formatINR(totalGrossIncome)}
                  </p>
                </div>
              </div>

              {form.profile.employmentType === 'salaried' && (
                <CollapsibleSection
                  title="Salary Income"
                  subtitle="Basic salary, DA, HRA received, bonuses, and allowances"
                  total={salaryTotal}
                  isOpen={openSections.salary}
                  onToggle={() => toggleSection('salary')}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <CurrencyField
                      label="Basic Salary + DA"
                      value={form.income.basicSalaryAndDA}
                      onChange={(v) => updateIncome('basicSalaryAndDA', v)}
                      helperText="Used to calculate HRA exemption and Employer NPS limits."
                    />
                    <CurrencyField
                      label="HRA Received"
                      value={form.income.hraReceived}
                      onChange={(v) => updateIncome('hraReceived', v)}
                      helperText="Exempt only under Old Regime if you pay eligible rent."
                    />
                    <CurrencyField
                      label="Special Allowance & Annual Bonus"
                      value={form.income.specialAllowanceAndBonus}
                      onChange={(v) => updateIncome('specialAllowanceAndBonus', v)}
                    />
                    <CurrencyField
                      label="Other Taxable Allowances"
                      value={form.income.otherAllowances}
                      onChange={(v) => updateIncome('otherAllowances', v)}
                    />
                    <CurrencyField
                      label="Professional Tax Paid"
                      value={form.income.professionalTax}
                      onChange={(v) => updateIncome('professionalTax', v)}
                      capHint="Deductible u/s 16(iii) · Old only"
                      max={2500}
                    />
                  </div>
                </CollapsibleSection>
              )}

              <CollapsibleSection
                title="House Property Income"
                subtitle="Let-out rental income and home loan interest"
                total={houseTotal}
                isOpen={openSections.house}
                onToggle={() => toggleSection('house')}
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <CurrencyField
                    label="Annual Rental Income Received"
                    value={form.income.rentalIncomeReceived}
                    onChange={(v) => updateIncome('rentalIncomeReceived', v)}
                    helperText="For let-out property only. 30% standard deduction applies automatically."
                  />
                  <CurrencyField
                    label="Municipal Taxes Paid"
                    value={form.income.municipalTaxesPaid}
                    onChange={(v) => updateIncome('municipalTaxesPaid', v)}
                  />
                  <CurrencyField
                    label="Home Loan Interest (Let-Out Property)"
                    value={form.income.letOutHomeLoanInterest}
                    onChange={(v) => updateIncome('letOutHomeLoanInterest', v)}
                    helperText="Under New Regime, loss cannot be set off against other income."
                  />
                  <CurrencyField
                    label="Home Loan Interest (Self-Occupied)"
                    value={form.income.selfOccupiedHomeLoanInterest}
                    onChange={(v) => updateIncome('selfOccupiedHomeLoanInterest', v)}
                    capHint="Up to ₹2,00,000 · Old Regime only"
                    helperText="Not deductible under the New Regime."
                  />
                </div>
              </CollapsibleSection>

              <CollapsibleSection
                title="Business or Professional Income"
                subtitle="Net taxable profit from business or freelancing"
                total={businessTotal}
                isOpen={openSections.business}
                onToggle={() => toggleSection('business')}
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <CurrencyField
                    label="Net Annual Profit (after business expenses)"
                    value={form.income.businessNetProfit}
                    onChange={(v) => updateIncome('businessNetProfit', v)}
                    disabled={form.profile.employmentType !== 'self_employed'}
                    helperText={
                      form.profile.employmentType !== 'self_employed'
                        ? 'Select "Business / Freelance" in Step 1 to include net business income.'
                        : 'Simplified estimate before audit or presumptive scheme adjustments.'
                    }
                  />
                </div>
              </CollapsibleSection>

              <CollapsibleSection
                title="Capital Gains (Illustrative Special-Rate Estimate)"
                subtitle="Listed equity / equity mutual funds STCG and LTCG"
                total={capitalTotal}
                isOpen={openSections.capital}
                onToggle={() => toggleSection('capital')}
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <CurrencyField
                    label="STCG Listed Equity (Sec 111A)"
                    value={form.income.stcgListedEquity111A}
                    onChange={(v) => updateIncome('stcgListedEquity111A', v)}
                    capHint="Est. 20% special rate"
                    helperText="Excluded from Section 87A rebate in this demo calculation."
                  />
                  <CurrencyField
                    label="LTCG Listed Equity (Sec 112A)"
                    value={form.income.ltcgListedEquity112A}
                    onChange={(v) => updateIncome('ltcgListedEquity112A', v)}
                    capHint="Est. 12.5% above ₹1.25L"
                    helperText="Annual exemption of ₹1,25,000 is applied before taxing the balance."
                  />
                </div>
              </CollapsibleSection>

              <CollapsibleSection
                title="Other Income"
                subtitle="Savings interest, FD interest, family pension, miscellaneous"
                total={otherTotal}
                isOpen={openSections.other}
                onToggle={() => toggleSection('other')}
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <CurrencyField
                    label="Savings Account Interest"
                    value={form.income.savingsInterest}
                    onChange={(v) => updateIncome('savingsInterest', v)}
                    helperText="Eligible for Sec 80TTA / 80TTB under Old Regime only."
                  />
                  <CurrencyField
                    label="FD / Recurring Deposit & Bond Interest"
                    value={form.income.fdAndOtherInterest}
                    onChange={(v) => updateIncome('fdAndOtherInterest', v)}
                    helperText="Senior citizens may claim up to ₹50,000 u/s 80TTB (Old Regime)."
                  />
                  <CurrencyField
                    label="Family Pension Received"
                    value={form.income.familyPension}
                    onChange={(v) => updateIncome('familyPension', v)}
                    helperText="Deductible up to ₹25,000 (New) or ₹15,000 (Old) u/s 57(iia)."
                  />
                  <CurrencyField
                    label="Other Taxable Income"
                    value={form.income.otherMiscIncome}
                    onChange={(v) => updateIncome('otherMiscIncome', v)}
                  />
                </div>
              </CollapsibleSection>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-[#0B1F3A]">
                  Step 3: Deductions & Exemptions
                </h2>
                <p className="mt-1 text-sm text-[#64748B]">
                  New Regime excludes most Chapter VI-A deductions. We clearly separate what applies
                  to both regimes versus Old Regime only.
                </p>
              </div>

              {/* Both Regimes */}
              <Card padding="lg" tone="emerald" className="space-y-4">
                <div>
                  <h3 className="text-base font-semibold text-[#183c65]">
                    Available under Both New & Old Regimes (FY 2025–26)
                  </h3>
                  <p className="mt-0.5 text-xs text-[#214b7b]">
                    Standard Deduction is applied automatically: ₹75,000 (New Regime) and ₹50,000
                    (Old Regime) for salaried taxpayers.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1">
                  <CurrencyField
                    label="Employer NPS Contribution (Sec 80CCD(2))"
                    value={form.deductions.employerNps80CCD2}
                    onChange={(v) => updateDeduction('employerNps80CCD2', v)}
                    disabled={form.profile.employmentType !== 'salaried'}
                    capHint={
                      form.income.basicSalaryAndDA > 0
                        ? `New cap: ${formatINR(npsEmployerCapNew)} (14%)`
                        : '14% New / 10% Old'
                    }
                    helperText="Must be contributed by your employer under a Corporate NPS structure."
                  />
                </div>
              </Card>

              {/* Old Regime Only */}
              <Card padding="lg" className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E2E5E9]">
                  <div>
                    <h3 className="text-base font-semibold text-[#0B1F3A]">
                      Old Regime Only Deductions & Exemptions
                    </h3>
                    <p className="mt-0.5 text-xs text-[#64748B]">
                      Ignored automatically when computing the New Regime (Sec 115BAC).
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[#8F671E]">
                    Old Regime comparison only
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {form.profile.employmentType === 'salaried' && (
                    <CurrencyField
                      label="Annual Rent Paid (for HRA Exemption)"
                      value={form.deductions.annualRentPaid}
                      onChange={(v) => updateDeduction('annualRentPaid', v)}
                      capHint={
                        estimatedHraExemption > 0
                          ? `Est. exempt: ${formatINR(estimatedHraExemption)}`
                          : 'Sec 10(13A)'
                      }
                      helperText={`Calculated using ${form.profile.isMetroCity ? '50% metro' : '40% non-metro'} rule against your HRA received.`}
                    />
                  )}

                  <CurrencyField
                    label="Section 80C (EPF, PPF, ELSS, LIC, Tuition)"
                    value={form.deductions.section80C}
                    onChange={(v) => updateDeduction('section80C', v)}
                    capHint="Max ₹1,50,000"
                    helperText="Combined ceiling across all eligible 80C instruments."
                  />

                  <CurrencyField
                    label="Additional NPS Tier-1 (Sec 80CCD(1B))"
                    value={form.deductions.section80CCD1B}
                    onChange={(v) => updateDeduction('section80CCD1B', v)}
                    capHint="Max ₹50,000"
                    helperText="Additional voluntary NPS limit over and above Section 80C."
                  />

                  <CurrencyField
                    label="Health Insurance — Self & Family (Sec 80D)"
                    value={form.deductions.section80DSelf}
                    onChange={(v) => updateDeduction('section80DSelf', v)}
                    capHint={
                      form.profile.ageBracket === 'below_60'
                        ? 'Max ₹25,000'
                        : 'Max ₹50,000 (senior)'
                    }
                    helperText="Non-cash premiums plus up to ₹5,000 preventive check-up."
                  />

                  <div className="space-y-2">
                    <CurrencyField
                      label="Health Insurance — Parents (Sec 80D)"
                      value={form.deductions.section80DParents}
                      onChange={(v) => updateDeduction('section80DParents', v)}
                      capHint={
                        form.deductions.parentsAreSenior ? 'Max ₹50,000' : 'Max ₹25,000'
                      }
                    />
                    <label className="inline-flex items-center gap-2 text-xs text-[#475569] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.deductions.parentsAreSenior}
                        onChange={(e) => updateDeduction('parentsAreSenior', e.target.checked)}
                        className="h-4 w-4 rounded border-[#CBD5E1] accent-[#0B1F3A]"
                      />
                      <span>At least one parent is aged 60 or above</span>
                    </label>
                  </div>

                  <CurrencyField
                    label="Education Loan Interest (Sec 80E)"
                    value={form.deductions.section80E}
                    onChange={(v) => updateDeduction('section80E', v)}
                    capHint="No upper cap (interest only)"
                    helperText="Applicable for higher education loan interest up to 8 assessment years."
                  />

                  <CurrencyField
                    label="Eligible Charitable Donations (Sec 80G)"
                    value={form.deductions.section80G}
                    onChange={(v) => updateDeduction('section80G', v)}
                    helperText="Enter qualifying deductible amount; 50%/100% limits depend on recipient."
                  />

                  {form.profile.employmentType === 'salaried' && (
                    <CurrencyField
                      label="Leave Travel Allowance Exemption (Sec 10(5))"
                      value={form.deductions.ltaExemption}
                      onChange={(v) => updateDeduction('ltaExemption', v)}
                      helperText="Actual domestic travel fare exemption for eligible journeys."
                    />
                  )}
                </div>
              </Card>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-semibold text-[#0B1F3A]">Step 4: Review Your Inputs</h2>
                <p className="mt-1 text-sm text-[#64748B]">
                  Confirm your FY 2025–26 summary below before running the regime comparison.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                <Card padding="md" className="space-y-4">
                  <div className="flex items-center justify-between border-b border-[#E2E5E9] pb-3">
                    <h3 className="text-sm font-semibold text-[#0B1F3A]">Tax Profile</h3>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#24558c] hover:text-[#214b7b] cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" /> Edit
                    </button>
                  </div>
                  <dl className="space-y-2.5 text-sm">
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#64748B]">Financial Year</dt>
                      <dd className="font-medium text-[#0F172A]">FY 2025–26</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#64748B]">Age Category</dt>
                      <dd className="font-medium text-[#0F172A]">
                        {form.profile.ageBracket === 'below_60'
                          ? 'Below 60'
                          : form.profile.ageBracket === '60_to_79'
                          ? 'Senior (60–79)'
                          : 'Super Senior (80+)'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#64748B]">Status</dt>
                      <dd className="font-medium text-[#0F172A]">
                        {form.profile.residentialStatus === 'resident' ? 'Resident' : 'Non-Resident'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#64748B]">Income Type</dt>
                      <dd className="font-medium text-[#0F172A] capitalize">
                        {form.profile.employmentType.replace('_', ' ')}
                      </dd>
                    </div>
                  </dl>
                </Card>

                <Card padding="md" className="space-y-4">
                  <div className="flex items-center justify-between border-b border-[#E2E5E9] pb-3">
                    <h3 className="text-sm font-semibold text-[#0B1F3A]">Income Summary</h3>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#24558c] hover:text-[#214b7b] cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" /> Edit
                    </button>
                  </div>
                  <dl className="space-y-2.5 text-sm">
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#64748B]">Salary</dt>
                      <dd className="font-mono tabular-nums">{formatINR(salaryTotal)}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#64748B]">House Property (NAV)</dt>
                      <dd className="font-mono tabular-nums">{formatINR(houseTotal)}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#64748B]">Business / Capital</dt>
                      <dd className="font-mono tabular-nums">
                        {formatINR(businessTotal + capitalTotal)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#64748B]">Other Sources</dt>
                      <dd className="font-mono tabular-nums">{formatINR(otherTotal)}</dd>
                    </div>
                    <div className="pt-2 border-t border-[#E2E5E9] flex justify-between gap-2 font-semibold text-[#0B1F3A]">
                      <dt>Total Gross</dt>
                      <dd className="font-mono tabular-nums">{formatINR(totalGrossIncome)}</dd>
                    </div>
                  </dl>
                </Card>

                <Card padding="md" className="space-y-4">
                  <div className="flex items-center justify-between border-b border-[#E2E5E9] pb-3">
                    <h3 className="text-sm font-semibold text-[#0B1F3A]">Deductions Entered</h3>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#24558c] hover:text-[#214b7b] cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" /> Edit
                    </button>
                  </div>
                  <dl className="space-y-2.5 text-sm">
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#64748B]">Employer NPS 80CCD(2)</dt>
                      <dd className="font-mono tabular-nums">
                        {formatINR(form.deductions.employerNps80CCD2)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#64748B]">Est. HRA Exemption</dt>
                      <dd className="font-mono tabular-nums">{formatINR(estimatedHraExemption)}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#64748B]">Sec 80C</dt>
                      <dd className="font-mono tabular-nums">
                        {formatINR(Math.min(150000, form.deductions.section80C))}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#64748B]">Sec 80D + 80CCD(1B)</dt>
                      <dd className="font-mono tabular-nums">
                        {formatINR(
                          form.deductions.section80DSelf +
                            form.deductions.section80DParents +
                            form.deductions.section80CCD1B
                        )}
                      </dd>
                    </div>
                  </dl>
                </Card>
              </div>

              <Card padding="md" tone="gold">
                <p className="text-xs leading-relaxed text-[#5C4112]">
                  Note: Statutory caps are enforced automatically during calculation. Calculations
                  run locally as an illustrative FY 2025–26 demo model — verify final figures with
                  a Chartered Accountant before filing.
                </p>
              </Card>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Navigation Footer Bar */}
      <div className="flex items-center justify-between gap-4 pt-4 border-t border-[#E2E5E9]">
        <Button
          variant="outline"
          onClick={handleBack}
          disabled={step === 1 || isCalculating}
          leftIcon={<ArrowLeft className="w-4 h-4" />}
        >
          Back
        </Button>

        {step < 4 ? (
          <Button
            variant="primary"
            onClick={handleNext}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            {step === 3 ? 'Review Inputs' : 'Continue'}
          </Button>
        ) : (
          <Button
            variant="emerald"
            size="lg"
            isLoading={isCalculating}
            disabled={totalGrossIncome <= 0}
            rightIcon={<ArrowRight className="w-4 h-4" />}
            onClick={onCalculateAndShowResults}
          >
            Compare Old vs New Regime
          </Button>
        )}
      </div>
    </div>
  );
}
