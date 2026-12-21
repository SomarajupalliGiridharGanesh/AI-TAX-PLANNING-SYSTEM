import { HairlineLoader } from '../components/ui/HairlineLoader';
import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronDown,
  Download,
  FileText,
  MessageSquareText,
  Pencil,
  Save,
  SlidersHorizontal,
} from 'lucide-react';
import { IncomeBreakdownChart } from '../components/charts/IncomeBreakdownChart';
import { TaxComparisonChart } from '../components/charts/TaxComparisonChart';
import { AnimatedNumber } from '../components/ui/AnimatedNumber';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import { DashboardSkeleton } from '../components/ui/Skeleton';
import { TextField } from '../components/ui/InputField';
import { formatINR } from '../lib/format';
import { identifyOptimisationOpportunities } from '../lib/taxEngine';
import type { AppRoute, SavedReport, TaxComparisonResult, TaxFormState } from '../types/tax';

interface DashboardPageProps {
  form: TaxFormState;
  result: TaxComparisonResult;
  isCalculating: boolean;
  isUsingSampleData: boolean;
  onNavigate: (route: AppRoute) => void;
  onSaveReport: (title: string, notes: string) => Promise<SavedReport | null>;
  onDownloadSummary: () => void;
  onDownloadJson: () => void;
}

export function DashboardPage({
  form,
  result,
  isCalculating,
  isUsingSampleData,
  onNavigate,
  onSaveReport,
  onDownloadSummary,
  onDownloadJson,
}: DashboardPageProps) {
  const [showSlabs, setShowSlabs] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [reportTitle, setReportTitle] = useState(`FY 2025–26 Tax Comparison`);
  const [reportNotes, setReportNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const opportunities = useMemo(
    () => identifyOptimisationOpportunities(form, result).slice(0, 3),
    [form, result]
  );

  if (isCalculating) {
    return <div className="space-y-4" aria-busy="true"><HairlineLoader variant="panel" label="Calculating your results" /><DashboardSkeleton /></div>;
  }

  const { newRegime, oldRegime, recommendedRegime, taxDifference, savingsPercent } = result;
  const recommendedResult = recommendedRegime === 'new' ? newRegime : oldRegime;
  const recommendedLabel = recommendedRegime === 'new' ? 'New Regime (Sec 115BAC)' : 'Old Regime';

  const handleSave = async () => {
    setIsSaving(true);
    const saved = await onSaveReport(reportTitle, reportNotes);
    setIsSaving(false);
    if (saved) {
      setExportModalOpen(false);
      setReportNotes('');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6"
    >
      {/* Clear Demo-Data Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E9D8B4] bg-[#FBF6EC] px-4 py-3 text-xs text-[#5C4112]">
        <p>
          <span className="font-semibold">
            {isUsingSampleData ? 'Illustrative demo profile · ' : 'Live preview calculation · '}
          </span>
          FY 2025–26 (AY 2026–27). Verify final figures with a Chartered Accountant or the official
          Income Tax utility before filing.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('calculator')}
          className="inline-flex items-center gap-1 font-semibold text-[#5C4112] underline underline-offset-2 hover:text-[#3D2B0B] cursor-pointer whitespace-nowrap"
        >
          <Pencil className="w-3 h-3" /> Edit Inputs
        </button>
      </div>

      {/* Primary Verdict Strip */}
      <Card padding="lg" tone="navy">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-[#b9d6ff]">
              FY 2025–26 Comparison Summary · Lower estimated liability
            </p>
            <h2 className="font-[var(--font-display)] text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {taxDifference > 0
                ? `${recommendedLabel} is lower by ${formatINR(taxDifference)}`
                : 'Both regimes yield the same estimated tax liability'}
            </h2>
            <p className="text-sm leading-relaxed text-white/75">
              {taxDifference > 0
                ? `Estimated ${savingsPercent}% reduction versus the alternative regime, with an effective tax rate of ${recommendedResult.effectiveTaxRatePercent}% on gross income of ${formatINR(recommendedResult.grossIncome)}.`
                : `Estimated final tax liability is ${formatINR(recommendedResult.finalTaxLiability)} under both options for FY 2025–26.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button
              variant="emerald"
              leftIcon={<SlidersHorizontal className="w-4 h-4" />}
              onClick={() => onNavigate('optimisation')}
            >
              Explore Scenarios
            </Button>
            <Button
              variant="outline"
              className="bg-white/10 text-white border-white/20 hover:bg-white/18 hover:text-white"
              leftIcon={<MessageSquareText className="w-4 h-4" />}
              onClick={() => onNavigate('advisor')}
            >
              Ask Gani
            </Button>
            <Button
              variant="outline"
              className="bg-white text-[#0B1F3A] border-white hover:bg-[#F7F6F2]"
              leftIcon={<Download className="w-4 h-4" />}
              onClick={() => setExportModalOpen(true)}
            >
              Save / Export
            </Button>
          </div>
        </div>
      </Card>

      {/* Top KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card padding="md">
          <p className="text-xs text-[#64748B]">Gross Annual Income</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#0B1F3A]">
            <AnimatedNumber value={newRegime.grossIncome} />
          </p>
          <p className="mt-1 text-xs text-[#64748B]">Same across both regimes</p>
        </Card>

        <Card padding="md" className={recommendedRegime === 'new' ? 'ring-1 ring-[#2863a5]/40' : ''}>
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-[#64748B]">New Regime Final Tax</p>
            {recommendedRegime === 'new' && (
              <span className="text-[11px] font-semibold text-[#24558c]">Lower</span>
            )}
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-[#2863a5]">
            <AnimatedNumber value={newRegime.finalTaxLiability} />
          </p>
          <p className="mt-1 text-xs text-[#64748B] tabular-nums">
            Effective {newRegime.effectiveTaxRatePercent}% · Est. {formatINR(newRegime.monthlyTaxEstimate)}/mo
          </p>
        </Card>

        <Card padding="md" className={recommendedRegime === 'old' ? 'ring-1 ring-[#2863a5]/40' : ''}>
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-[#64748B]">Old Regime Final Tax</p>
            {recommendedRegime === 'old' && (
              <span className="text-[11px] font-semibold text-[#24558c]">Lower</span>
            )}
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-[#0B1F3A]">
            <AnimatedNumber value={oldRegime.finalTaxLiability} />
          </p>
          <p className="mt-1 text-xs text-[#64748B] tabular-nums">
            Effective {oldRegime.effectiveTaxRatePercent}% · Est. {formatINR(oldRegime.monthlyTaxEstimate)}/mo
          </p>
        </Card>

        <Card padding="md">
          <p className="text-xs text-[#64748B]">Estimated Difference</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#24558c]">
            <AnimatedNumber value={taxDifference} />
          </p>
          <p className="mt-1 text-xs text-[#64748B] tabular-nums">
            {taxDifference > 0 ? `${savingsPercent}% lower in ${recommendedRegime === 'new' ? 'New' : 'Old'}` : 'Even outcome'}
          </p>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card padding="lg" className="lg:col-span-7">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-[#0B1F3A]">
              Old vs New Regime Comparison
            </h3>
            <p className="text-xs text-[#64748B]">
              Side-by-side breakdown of deductions, taxable income, and tax liability (FY 2025–26)
            </p>
          </div>
          <TaxComparisonChart result={result} />
        </Card>

        <Card padding="lg" className="lg:col-span-5">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-[#0B1F3A]">Income Breakdown</h3>
            <p className="text-xs text-[#64748B]">Share of gross income by category</p>
          </div>
          <IncomeBreakdownChart
            incomeBreakdown={result.incomeBreakdown}
            totalGross={newRegime.grossIncome}
          />
        </Card>
      </div>

      {/* Reconciled Comparison Table */}
      <Card padding="none" className="overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E5E9] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-[#0B1F3A]">
              Complete Tax Reconciliation Table
            </h3>
            <p className="text-xs text-[#64748B]">
              Every line item reconciles from gross income to final tax liability (rounded u/s 288A).
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowSlabs((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0B1F3A] hover:text-[#2863a5] cursor-pointer"
          >
            <span>{showSlabs ? 'Hide slab breakdown' : 'Show slab breakdown'}</span>
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-200 ${showSlabs ? 'rotate-180' : ''}`}
            />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#F7F6F2] border-b border-[#E2E5E9] text-left text-xs text-[#64748B]">
                <th className="py-3 px-6 font-medium">Component</th>
                <th className="py-3 px-4 font-medium text-right">New Regime (Sec 115BAC)</th>
                <th className="py-3 px-6 font-medium text-right">Old Regime</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF0F3]">
              <tr>
                <td className="py-3 px-6 text-[#1E293B]">Gross income</td>
                <td className="py-3 px-4 text-right font-mono tabular-nums">
                  {formatINR(newRegime.grossIncome)}
                </td>
                <td className="py-3 px-6 text-right font-mono tabular-nums">
                  {formatINR(oldRegime.grossIncome)}
                </td>
              </tr>
              <tr>
                <td className="py-3 px-6 text-[#334155]">Less: Standard deduction</td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-[#24558c]">
                  -{formatINR(newRegime.standardDeduction)}
                </td>
                <td className="py-3 px-6 text-right font-mono tabular-nums text-[#24558c]">
                  -{formatINR(oldRegime.standardDeduction)}
                </td>
              </tr>
              <tr>
                <td className="py-3 px-6 text-[#334155]">Less: Eligible exemptions & deductions</td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-[#24558c]">
                  -{formatINR(newRegime.exemptionsAndDeductions)}
                </td>
                <td className="py-3 px-6 text-right font-mono tabular-nums text-[#24558c]">
                  -{formatINR(oldRegime.exemptionsAndDeductions)}
                </td>
              </tr>
              <tr className="bg-[#FAF9F6] font-medium text-[#0B1F3A]">
                <td className="py-3 px-6">Total taxable income</td>
                <td className="py-3 px-4 text-right font-mono tabular-nums">
                  {formatINR(newRegime.totalTaxableIncome)}
                </td>
                <td className="py-3 px-6 text-right font-mono tabular-nums">
                  {formatINR(oldRegime.totalTaxableIncome)}
                </td>
              </tr>
              <tr>
                <td className="py-3 px-6 text-[#334155]">Tax before rebate & cess (incl. capital gains)</td>
                <td className="py-3 px-4 text-right font-mono tabular-nums">
                  {formatINR(newRegime.taxBeforeRebateAndCess)}
                </td>
                <td className="py-3 px-6 text-right font-mono tabular-nums">
                  {formatINR(oldRegime.taxBeforeRebateAndCess)}
                </td>
              </tr>
              <tr>
                <td className="py-3 px-6 text-[#334155]">Less: Rebate u/s 87A & marginal relief</td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-[#24558c]">
                  -{formatINR(newRegime.rebate87A + newRegime.marginalRelief)}
                </td>
                <td className="py-3 px-6 text-right font-mono tabular-nums text-[#24558c]">
                  -{formatINR(oldRegime.rebate87A + oldRegime.marginalRelief)}
                </td>
              </tr>
              <tr>
                <td className="py-3 px-6 text-[#334155]">Add: Applicable surcharge</td>
                <td className="py-3 px-4 text-right font-mono tabular-nums">
                  {formatINR(newRegime.surcharge)}
                </td>
                <td className="py-3 px-6 text-right font-mono tabular-nums">
                  {formatINR(oldRegime.surcharge)}
                </td>
              </tr>
              <tr>
                <td className="py-3 px-6 text-[#334155]">Add: Health & Education Cess (4%)</td>
                <td className="py-3 px-4 text-right font-mono tabular-nums">
                  {formatINR(newRegime.healthAndEducationCess)}
                </td>
                <td className="py-3 px-6 text-right font-mono tabular-nums">
                  {formatINR(oldRegime.healthAndEducationCess)}
                </td>
              </tr>
              <tr className="bg-[#0B1F3A] text-white font-semibold">
                <td className="py-3.5 px-6">Final tax liability</td>
                <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                  {formatINR(newRegime.finalTaxLiability)}
                </td>
                <td className="py-3.5 px-6 text-right font-mono tabular-nums">
                  {formatINR(oldRegime.finalTaxLiability)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Optional expandable slab breakdown */}
        {showSlabs && (
          <div className="p-6 border-t border-[#E2E5E9] bg-[#FCFBF9] grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[newRegime, oldRegime].map((reg) => (
              <div key={reg.regime}>
                <h4 className="text-sm font-semibold text-[#0B1F3A] mb-3">
                  {reg.regimeLabel} — Slab Calculation
                </h4>
                <div className="overflow-x-auto rounded-lg border border-[#E2E5E9] bg-white">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-[#F7F6F2] text-[#64748B] border-b border-[#E2E5E9]">
                        <th className="py-2 px-3 text-left font-medium">Slab</th>
                        <th className="py-2 px-2 text-right font-medium">Rate</th>
                        <th className="py-2 px-2 text-right font-medium">Income</th>
                        <th className="py-2 px-3 text-right font-medium">Tax</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEF0F3]">
                      {reg.slabBreakdown.map((row) => (
                        <tr key={row.rangeLabel}>
                          <td className="py-2 px-3 text-[#334155] whitespace-nowrap">{row.rangeLabel}</td>
                          <td className="py-2 px-2 text-right tabular-nums">{row.ratePercent}%</td>
                          <td className="py-2 px-2 text-right font-mono tabular-nums">
                            {formatINR(row.taxableAmount)}
                          </td>
                          <td className="py-2 px-3 text-right font-mono tabular-nums font-medium">
                            {formatINR(row.taxAmount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Potential Optimisation Opportunities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card padding="lg" className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-[#0B1F3A]">
                Potential Optimisation Opportunities
              </h3>
              <p className="text-xs text-[#64748B]">
                Unverified headroom estimates — not guaranteed savings
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
              onClick={() => onNavigate('optimisation')}
            >
              Open Scenario Builder
            </Button>
          </div>

          {opportunities.length === 0 ? (
            <p className="text-sm text-[#64748B] py-4">
              You have already filled the primary capped deductions tracked in this prototype. You
              can still explore hypothetical adjustments inside the Optimisation workspace.
            </p>
          ) : (
            <div className="divide-y divide-[#E2E5E9]">
              {opportunities.map((opp) => (
                <div key={opp.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#0B1F3A]">{opp.title}</p>
                    <p className="mt-0.5 text-xs text-[#64748B]">
                      {opp.section} · {opp.regimeScope === 'both' ? 'Both Regimes' : 'Old Regime only'}
                      {opp.remainingHeadroom !== null &&
                        ` · Up to ${formatINR(opp.remainingHeadroom)} headroom`}
                    </p>
                  </div>
                  <p className="text-xs font-semibold text-[#24558c] shrink-0 whitespace-nowrap">
                    {opp.estimatedImpactLabel}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card padding="lg" tone="muted" className="lg:col-span-4 space-y-3">
          <h3 className="text-sm font-semibold text-[#0B1F3A]">Key Calculation Assumptions</h3>
          <ul className="space-y-2 text-xs leading-relaxed text-[#475569] list-disc pl-4">
            {result.assumptions.slice(0, 4).map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Save / Export Modal */}
      <Modal
        open={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        title="Save or Export FY 2025–26 Report"
        subtitle="Store locally in your browser or download a copy."
        footer={
          <>
            <Button variant="ghost" onClick={() => setExportModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              isLoading={isSaving}
              leftIcon={<Save className="w-4 h-4" />}
              onClick={handleSave}
            >
              Save to Reports
            </Button>
          </>
        }
      >
        <div className="space-y-5">
          <TextField
            label="Report title"
            value={reportTitle}
            onChange={(e) => setReportTitle(e.target.value)}
            placeholder="e.g., FY 2025–26 Baseline Comparison"
          />
          <div className="space-y-1.5">
            <label htmlFor="report-notes" className="block text-sm font-medium text-[#1E293B]">
              Notes (optional)
            </label>
            <textarea
              id="report-notes"
              rows={3}
              value={reportNotes}
              onChange={(e) => setReportNotes(e.target.value)}
              placeholder="Add context such as expected bonus or rent change…"
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0B1F3A]"
            />
          </div>
          <div className="pt-3 border-t border-[#E2E5E9] space-y-2.5">
            <p className="text-xs font-medium text-[#475569]">Direct download (no save required)</p>
            <div className="flex flex-wrap gap-2.5">
              <Button
                variant="outline"
                size="sm"
                leftIcon={<FileText className="w-3.5 h-3.5" />}
                onClick={() => {
                  onDownloadSummary();
                  setExportModalOpen(false);
                }}
              >
                Download Text Summary
              </Button>
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Download className="w-3.5 h-3.5" />}
                onClick={() => {
                  onDownloadJson();
                  setExportModalOpen(false);
                }}
              >
                Download JSON Data
              </Button>
            </div>
          </div>
        </div>
      </Modal>
    </motion.div>
  );
}
