import WakeSlider from '../components/ui/WakeSlider';
import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Info, RotateCcw } from 'lucide-react';
import { AnimatedNumber } from '../components/ui/AnimatedNumber';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { formatINR } from '../lib/format';
import {
  applyOptimisationScenario,
  compareTaxRegimes,
} from '../lib/taxEngine';
import type { OptimisationAdjustments, TaxComparisonResult, TaxFormState } from '../types/tax';

interface OptimisationPageProps {
  form: TaxFormState;
  baseResult: TaxComparisonResult;
  onApplyScenarioToForm: (updatedForm: TaxFormState) => void;
  onOpenAdvisor: () => void;
}

const ZERO_ADJ: OptimisationAdjustments = {
  additional80C: 0,
  additional80CCD1B: 0,
  additional80DSelf: 0,
  additional80DParents: 0,
  additionalEmployerNps: 0,
  additionalRentPaid: 0,
};

export function OptimisationPage({
  form,
  baseResult,
  onApplyScenarioToForm,
  onOpenAdvisor,
}: OptimisationPageProps) {
  const [adj, setAdj] = useState<OptimisationAdjustments>(ZERO_ADJ);

  const hasChanges = Object.values(adj).some((val) => val > 0);

  const scenarioForm = useMemo(() => applyOptimisationScenario(form, adj), [form, adj]);
  const scenarioResult = useMemo(() => compareTaxRegimes(scenarioForm), [scenarioForm]);
  const baseBestTax = Math.min(
    baseResult.newRegime.finalTaxLiability,
    baseResult.oldRegime.finalTaxLiability
  );
  const scenarioBestTax = Math.min(
    scenarioResult.newRegime.finalTaxLiability,
    scenarioResult.oldRegime.finalTaxLiability
  );
  const overallEstimatedDiff = Math.max(0, baseBestTax - scenarioBestTax);
  const oldDiff = scenarioResult.oldRegime.finalTaxLiability - baseResult.oldRegime.finalTaxLiability;
  const newDiff = scenarioResult.newRegime.finalTaxLiability - baseResult.newRegime.finalTaxLiability;

  const maxAdd80C = Math.max(0, 150000 - form.deductions.section80C);
  const maxAdd80CCD1B = Math.max(0, 50000 - form.deductions.section80CCD1B);
  const self80DCap = form.profile.ageBracket === 'below_60' ? 25000 : 50000;
  const maxAdd80DSelf = Math.max(0, self80DCap - form.deductions.section80DSelf);
  const parents80DCap = form.deductions.parentsAreSenior ? 50000 : 25000;
  const maxAdd80DParents = Math.max(0, parents80DCap - form.deductions.section80DParents);
  const maxAddEmployerNps =
    form.profile.employmentType === 'salaried'
      ? Math.max(0, Math.round(form.income.basicSalaryAndDA * 0.14) - form.deductions.employerNps80CCD2)
      : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6"
    >
      {/* Honest Demo Notice */}
      <div className="rounded-xl border border-[#E9D8B4] bg-[#FBF6EC] px-4 py-3 text-xs text-[#5C4112] flex items-start gap-2.5">
        <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
        <p>
          <span className="font-semibold">Hypothetical demo scenarios (FY 2025–26):</span>{' '}
          Adjusting sliders below updates an illustrative before-and-after estimate locally.
          Hypothetical reductions are not guaranteed tax savings and require genuine eligible
          expenses or investments.
        </p>
      </div>

      {/* Before vs After Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card padding="md">
          <p className="text-xs text-[#64748B]">Confirmed Baseline (Best Regime)</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#0B1F3A] tabular-nums">
            {formatINR(baseBestTax)}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            {baseResult.recommendedRegime === 'new' ? 'New Regime' : 'Old Regime'} · Current inputs
          </p>
        </Card>

        <Card padding="md" tone="emerald">
          <p className="text-xs text-[#214b7b]">Hypothetical Scenario (Best Regime)</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#183c65]">
            <AnimatedNumber value={scenarioBestTax} />
          </p>
          <p className="mt-1 text-xs text-[#214b7b]">
            {scenarioResult.recommendedRegime === 'new' ? 'New Regime' : 'Old Regime'} · Unverified
            what-if
          </p>
        </Card>

        <Card padding="md" tone="navy">
          <p className="text-xs text-[#b9d6ff]">Estimated Tax Difference</p>
          <p className="mt-2 font-mono text-2xl font-bold text-white">
            <AnimatedNumber value={overallEstimatedDiff} />
          </p>
          <p className="mt-1 text-xs text-white/70 tabular-nums">
            New change {newDiff < 0 ? "−" : "+"}{formatINR(Math.abs(newDiff))} · Old change {oldDiff < 0 ? "−" : "+"}{formatINR(Math.abs(oldDiff))}
          </p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive Sliders */}
        <Card padding="lg" className="lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between gap-4 border-b border-[#E2E5E9] pb-4">
            <div>
              <h2 className="text-base font-semibold text-[#0B1F3A]">
                Hypothetical Deduction Controls
              </h2>
              <p className="text-xs text-[#64748B]">
                Only remaining statutory headroom above your confirmed inputs is shown.
              </p>
            </div>
            <Button
              className="optimisation-reset"
              variant="ghost"
              size="sm"
              disabled={!hasChanges}
              leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
              onClick={() => setAdj(ZERO_ADJ)}
            >
              Reset
            </Button>
          </div>

          <div className="space-y-6">
            {maxAddEmployerNps > 0 && (
              <div className="space-y-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <label htmlFor="slider-emp-nps" className="text-sm font-medium text-[#0F172A]">
                    Additional Employer NPS (Sec 80CCD(2))
                  </label>
                  <span className="font-mono text-sm font-semibold text-[#2863a5] tabular-nums">
                    +{formatINR(adj.additionalEmployerNps)}
                  </span>
                </div>
                <WakeSlider id="slider-emp-nps" label="Additional EmployerNps" min={0} max={maxAddEmployerNps}
                  step={1000} value={adj.additionalEmployerNps} disabled={maxAddEmployerNps === 0}
                  onChange={(value: number) => setAdj((prev) => ({ ...prev, additionalEmployerNps: value }))}
                  showValue={false} bars={39} scale={100} wake={56} background="transparent"
                  activeColor="#397cff" inactiveColor="#dce5f3" textColor="#0b1f3a"
                  font={{fontFamily: 'system-ui'}} />
                <div className="flex justify-between text-[11px] text-[#64748B]">
                  <span>Eligible in BOTH regimes (14% New / 10% Old cap)</span>
                  <span className="tabular-nums">Max headroom: {formatINR(maxAddEmployerNps)}</span>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <label htmlFor="slider-80c" className="text-sm font-medium text-[#0F172A]">
                  Additional Section 80C Investments
                </label>
                <span className="font-mono text-sm font-semibold text-[#0B1F3A] tabular-nums">
                  +{formatINR(adj.additional80C)}
                </span>
              </div>
              <WakeSlider id="slider-80c" label="Additional 80C" min={0} max={maxAdd80C}
                  step={1000} value={adj.additional80C} disabled={maxAdd80C === 0}
                  onChange={(value: number) => setAdj((prev) => ({ ...prev, additional80C: value }))}
                  showValue={false} bars={39} scale={100} wake={56} background="transparent"
                  activeColor="#397cff" inactiveColor="#dce5f3" textColor="#0b1f3a"
                  font={{fontFamily: 'system-ui'}} />
              <div className="flex justify-between text-[11px] text-[#64748B]">
                <span>Old Regime only · Confirmed: {formatINR(form.deductions.section80C)}</span>
                <span className="tabular-nums">
                  {maxAdd80C > 0 ? `Max headroom: ${formatINR(maxAdd80C)}` : 'Cap reached'}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <label htmlFor="slider-nps" className="text-sm font-medium text-[#0F172A]">
                  Additional NPS Tier-1 (Sec 80CCD(1B))
                </label>
                <span className="font-mono text-sm font-semibold text-[#0B1F3A] tabular-nums">
                  +{formatINR(adj.additional80CCD1B)}
                </span>
              </div>
              <WakeSlider id="slider-nps" label="Additional 80CCD1B" min={0} max={maxAdd80CCD1B}
                  step={1000} value={adj.additional80CCD1B} disabled={maxAdd80CCD1B === 0}
                  onChange={(value: number) => setAdj((prev) => ({ ...prev, additional80CCD1B: value }))}
                  showValue={false} bars={39} scale={100} wake={56} background="transparent"
                  activeColor="#397cff" inactiveColor="#dce5f3" textColor="#0b1f3a"
                  font={{fontFamily: 'system-ui'}} />
              <div className="flex justify-between text-[11px] text-[#64748B]">
                <span>Old Regime only · Confirmed: {formatINR(form.deductions.section80CCD1B)}</span>
                <span className="tabular-nums">
                  {maxAdd80CCD1B > 0 ? `Max headroom: ${formatINR(maxAdd80CCD1B)}` : 'Cap reached'}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <label htmlFor="slider-80d-self" className="text-sm font-medium text-[#0F172A]">
                  Additional Health Insurance — Self & Family (Sec 80D)
                </label>
                <span className="font-mono text-sm font-semibold text-[#0B1F3A] tabular-nums">
                  +{formatINR(adj.additional80DSelf)}
                </span>
              </div>
              <WakeSlider id="slider-80d-self" label="Additional 80DSelf" min={0} max={maxAdd80DSelf}
                  step={500} value={adj.additional80DSelf} disabled={maxAdd80DSelf === 0}
                  onChange={(value: number) => setAdj((prev) => ({ ...prev, additional80DSelf: value }))}
                  showValue={false} bars={39} scale={100} wake={56} background="transparent"
                  activeColor="#397cff" inactiveColor="#dce5f3" textColor="#0b1f3a"
                  font={{fontFamily: 'system-ui'}} />
              <div className="flex justify-between text-[11px] text-[#64748B]">
                <span>Old Regime only · Confirmed: {formatINR(form.deductions.section80DSelf)}</span>
                <span className="tabular-nums">
                  {maxAdd80DSelf > 0 ? `Max headroom: ${formatINR(maxAdd80DSelf)}` : 'Cap reached'}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <label htmlFor="slider-80d-parents" className="text-sm font-medium text-[#0F172A]">
                  Additional Health Insurance — Parents (Sec 80D)
                </label>
                <span className="font-mono text-sm font-semibold text-[#0B1F3A] tabular-nums">
                  +{formatINR(adj.additional80DParents)}
                </span>
              </div>
              <WakeSlider id="slider-80d-parents" label="Additional 80DParents" min={0} max={maxAdd80DParents}
                  step={500} value={adj.additional80DParents} disabled={maxAdd80DParents === 0}
                  onChange={(value: number) => setAdj((prev) => ({ ...prev, additional80DParents: value }))}
                  showValue={false} bars={39} scale={100} wake={56} background="transparent"
                  activeColor="#397cff" inactiveColor="#dce5f3" textColor="#0b1f3a"
                  font={{fontFamily: 'system-ui'}} />
              <div className="flex justify-between text-[11px] text-[#64748B]">
                <span>Old Regime only · Confirmed: {formatINR(form.deductions.section80DParents)}</span>
                <span className="tabular-nums">
                  {maxAdd80DParents > 0
                    ? `Max headroom: ${formatINR(maxAdd80DParents)}`
                    : 'Cap reached'}
                </span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <label htmlFor="slider-rent" className="text-sm font-medium text-[#0F172A]">Additional annual rent</label>
                <span className="font-mono text-sm font-semibold text-[#2357aa]">+{formatINR(adj.additionalRentPaid)}</span>
              </div>
              <WakeSlider id="slider-rent" label="Additional annual rent" min={0} max={120000} step={1000}
                value={adj.additionalRentPaid} onChange={(value: number) => setAdj(prev => ({...prev, additionalRentPaid: value}))}
                showValue={false} bars={39} scale={100} wake={56} background="transparent"
                activeColor="#397cff" inactiveColor="#dce5f3" font={{fontFamily: 'system-ui'}} />
              <p className="text-[11px] text-[#64748B]">What-if rent increase · HRA depends on your salary and eligibility.</p>
            </div>
          </div>

          <div className="optimisation-actions pt-4 border-t border-[#E2E5E9] flex flex-wrap items-center justify-between gap-3">
            <Button
              variant="outline"
              onClick={onOpenAdvisor}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Explain in Gani
            </Button>
            <Button
              variant="emerald"
              disabled={!hasChanges}
              leftIcon={<CheckCircle2 className="w-4 h-4" />}
              onClick={() => {
                onApplyScenarioToForm(scenarioForm);
                setAdj(ZERO_ADJ);
              }}
            >
              Apply to My Inputs
            </Button>
          </div>
        </Card>

        {/* Right Side: Eligibility Notes & Confirmed vs Unverified Comparison */}
        <div className="lg:col-span-5 space-y-5">
          <Card padding="md" className="space-y-4">
            <h3 className="text-sm font-semibold text-[#0B1F3A]">Live Old vs New Regime</h3>
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-[#E2E5E9] text-[#64748B]">
                  <th className="py-2 text-left font-medium">Regime</th>
                  <th className="py-2 text-right font-medium">Baseline</th>
                  <th className="py-2 text-right font-medium">Scenario</th>
                  <th className="py-2 text-right font-medium">Change</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF0F3]">
                <tr>
                  <td className="py-2.5 text-[#334155]">New Regime</td>
                  <td className="py-2.5 text-right font-mono tabular-nums">
                    {formatINR(baseResult.newRegime.finalTaxLiability)}
                  </td>
                  <td className="py-2.5 text-right font-mono tabular-nums font-medium">
                    {formatINR(scenarioResult.newRegime.finalTaxLiability)}
                  </td>
                  <td className="py-2.5 text-right font-mono tabular-nums text-[#24558c]">
                    {newDiff !== 0 ? `${newDiff > 0 ? '+' : '−'}${formatINR(Math.abs(newDiff))}` : '—'}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 text-[#334155]">Old Regime</td>
                  <td className="py-2.5 text-right font-mono tabular-nums">
                    {formatINR(baseResult.oldRegime.finalTaxLiability)}
                  </td>
                  <td className="py-2.5 text-right font-mono tabular-nums font-medium">
                    {formatINR(scenarioResult.oldRegime.finalTaxLiability)}
                  </td>
                  <td className="py-2.5 text-right font-mono tabular-nums text-[#24558c]">
                    {oldDiff !== 0 ? `${oldDiff > 0 ? '+' : '−'}${formatINR(Math.abs(oldDiff))}` : '—'}
                  </td>
                </tr>
              </tbody>
            </table>
          </Card>

          <Card padding="md" className="space-y-3 calculation-context">
            <h3 className="text-sm font-semibold">What-if Conditions</h3>
            <p className="text-xs">Try a sample adjustment, then fine-tune it with the sliders.</p>
            <div className="flex flex-wrap gap-2">
              {[
                {label: '80C headroom', values: {...ZERO_ADJ, additional80C: maxAdd80C}},
                {label: 'Health cover', values: {...ZERO_ADJ, additional80DSelf: maxAdd80DSelf, additional80DParents: maxAdd80DParents}},
                {label: 'Rent + ₹12,000', values: {...ZERO_ADJ, additionalRentPaid: 12000}},
              ].map(item => <button key={item.label} type="button" className="what-if-button workspace-action"
                onClick={() => setAdj(item.values)}>{item.label}</button>)}
              <button type="button" className="what-if-button workspace-action" onClick={() => setAdj(ZERO_ADJ)}>Clear</button>
            </div>
          </Card>

          <Card padding="md" className="space-y-3 calculation-context">
            <h3 className="text-sm font-semibold text-[#483b59]">Current Calculation Context</h3>
            <p className="text-xs text-[#675b74]">Live hypothetical scenario · FY 2025–26</p>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-2"><dt>Gross income</dt>
                <dd className="font-mono">{formatINR(scenarioResult.newRegime.grossIncome)}</dd></div>
              <div className="flex justify-between gap-2"><dt>New regime tax</dt>
                <dd className="font-mono">{formatINR(scenarioResult.newRegime.finalTaxLiability)}</dd></div>
              <div className="flex justify-between gap-2"><dt>Old regime tax</dt>
                <dd className="font-mono">{formatINR(scenarioResult.oldRegime.finalTaxLiability)}</dd></div>
              <div className="flex justify-between gap-2 border-t border-[#ded4e8] pt-2 font-semibold">
                <dt>Lower estimate</dt><dd>{scenarioResult.recommendedRegime === 'new' ? 'New' : 'Old'} regime</dd>
              </div>
            </dl>
          </Card>
        </div>
      </div>
    </motion.div>
  );
}
