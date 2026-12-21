import { HairlineLoader } from '../components/ui/HairlineLoader';
import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Download, ExternalLink, FileText, Search, Trash2 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { SkeletonBlock } from '../components/ui/Skeleton';
import { formatDateReadable, formatINR } from '../lib/format';
import { reportsService } from '../services/api';
import type { SavedReport } from '../types/tax';

interface ReportsPageProps {
  reports: SavedReport[];
  isLoading: boolean;
  onOpenReport: (report: SavedReport) => void;
  onDeleteReport: (id: string) => Promise<void>;
  onGoToCalculator: () => void;
}

export function ReportsPage({
  reports,
  isLoading,
  onOpenReport,
  onDeleteReport,
  onGoToCalculator,
}: ReportsPageProps) {
  const [query, setQuery] = useState('');
  const [selectedReport, setSelectedReport] = useState<SavedReport | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return reports;
    return reports.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.financialYear.toLowerCase().includes(q) ||
        (r.notes?.toLowerCase().includes(q) ?? false)
    );
  }, [reports, query]);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    await onDeleteReport(id);
    setDeletingId(null);
    if (selectedReport?.id === id) setSelectedReport(null);
  };

  if (isLoading) {
    return (
      <div className="space-y-4" aria-busy="true">
        <HairlineLoader variant="panel" label="Loading saved reports" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {[1, 2].map((i) => (
          <Card key={i} padding="lg" className="space-y-4">
            <SkeletonBlock className="h-5 w-48" />
            <SkeletonBlock className="h-3.5 w-32" />
            <SkeletonBlock className="h-16 w-full" />
            <SkeletonBlock className="h-9 w-full" />
          </Card>
        ))}
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6"
    >
      {/* Top toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search saved reports…"
            aria-label="Search saved reports"
            className="w-full h-10 rounded-lg border border-[#CBD5E1] bg-white pl-9 pr-3 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0B1F3A]"
          />
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-[#64748B]">
            Stored on local server · {reports.length}{' '}
            {reports.length === 1 ? 'report' : 'reports'}
          </span>
          <Button variant="primary" size="sm" onClick={onGoToCalculator}>
            New Calculation
          </Button>
        </div>
      </div>

      {reports.length === 0 ? (
        <EmptyState
          icon={<FileText className="w-6 h-6" />}
          title="No saved tax reports yet"
          description="Complete a FY 2025–26 regime comparison and save a snapshot from the Results Dashboard to keep it here for future review or export."
          actionLabel="Start Tax Calculator"
          onAction={onGoToCalculator}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Search className="w-6 h-6" />}
          title="No matching reports"
          description={`No saved reports matched "${query}". Clear your search filter to view all saved comparisons.`}
          actionLabel="Clear Search"
          onAction={() => setQuery('')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((report) => {
            const res = report.resultSnapshot;
            const recLabel = res.recommendedRegime === 'new' ? 'New Regime' : 'Old Regime';
            return (
              <Card key={report.id} padding="lg" className="flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-base font-semibold text-[#0B1F3A] truncate">
                        {report.title}
                      </h2>
                      <p className="mt-0.5 text-xs text-[#64748B]">
                        {report.financialYear} ({report.assessmentYear}) ·{' '}
                        {formatDateReadable(report.createdAt)}
                        {report.isIllustrativeDemo ? ' · Demo' : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={deletingId === report.id}
                      onClick={() => void handleDelete(report.id)}
                      aria-label={`Delete ${report.title}`}
                      className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {report.notes && (
                    <p className="text-xs leading-relaxed text-[#475569]">{report.notes}</p>
                  )}

                  <div className="grid grid-cols-3 gap-3 pt-3 border-t border-[#E2E5E9]">
                    <div>
                      <p className="text-[11px] text-[#64748B]">New Regime</p>
                      <p className="mt-0.5 font-mono text-sm font-semibold text-[#2863a5] tabular-nums">
                        {formatINR(res.newRegime.finalTaxLiability)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#64748B]">Old Regime</p>
                      <p className="mt-0.5 font-mono text-sm font-semibold text-[#0B1F3A] tabular-nums">
                        {formatINR(res.oldRegime.finalTaxLiability)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#64748B]">Lower Option</p>
                      <p className="mt-0.5 text-xs font-semibold text-[#24558c]">
                        {recLabel}
                      </p>
                      <p className="font-mono text-[11px] text-[#64748B] tabular-nums">
                        -{formatINR(res.taxDifference)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E2E5E9] flex flex-wrap items-center justify-between gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    leftIcon={<ExternalLink className="w-3.5 h-3.5" />}
                    onClick={() => onOpenReport(report)}
                  >
                    Open in Dashboard
                  </Button>
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedReport(report)}
                    >
                      Summary
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<Download className="w-3.5 h-3.5" />}
                      onClick={() => reportsService.downloadReportSummaryTxt(report)}
                    >
                      Export
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Report Detail Modal */}
      <Modal
        open={Boolean(selectedReport)}
        onClose={() => setSelectedReport(null)}
        title={selectedReport?.title ?? 'Report Summary'}
        subtitle={
          selectedReport
            ? `${selectedReport.financialYear} (${selectedReport.assessmentYear}) · Saved ${formatDateReadable(selectedReport.createdAt)}`
            : undefined
        }
        footer={
          selectedReport && (
            <>
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Download className="w-3.5 h-3.5" />}
                onClick={() => reportsService.downloadReportAsJson(selectedReport)}
              >
                JSON
              </Button>
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Download className="w-3.5 h-3.5" />}
                onClick={() => reportsService.downloadReportSummaryTxt(selectedReport)}
              >
                Text Summary
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  const target = selectedReport;
                  setSelectedReport(null);
                  onOpenReport(target);
                }}
              >
                Open in Dashboard
              </Button>
            </>
          )
        }
      >
        {selectedReport && (
          <div className="space-y-4 text-sm">
            <div className="rounded-lg border border-[#E9D8B4] bg-[#FBF6EC] p-3 text-xs text-[#5C4112]">
              Illustrative demo snapshot. Verify final tax returns against official FY 2025–26
              Income Tax Department rules.
            </div>
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-[#E2E5E9] text-[#64748B]">
                  <th className="py-2 text-left font-medium">Metric</th>
                  <th className="py-2 text-right font-medium">New Regime</th>
                  <th className="py-2 text-right font-medium">Old Regime</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF0F3]">
                <tr>
                  <td className="py-2">Gross Income</td>
                  <td className="py-2 text-right font-mono tabular-nums">
                    {formatINR(selectedReport.resultSnapshot.newRegime.grossIncome)}
                  </td>
                  <td className="py-2 text-right font-mono tabular-nums">
                    {formatINR(selectedReport.resultSnapshot.oldRegime.grossIncome)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2">Total Deductions</td>
                  <td className="py-2 text-right font-mono tabular-nums">
                    {formatINR(
                      selectedReport.resultSnapshot.newRegime.standardDeduction +
                        selectedReport.resultSnapshot.newRegime.exemptionsAndDeductions
                    )}
                  </td>
                  <td className="py-2 text-right font-mono tabular-nums">
                    {formatINR(
                      selectedReport.resultSnapshot.oldRegime.standardDeduction +
                        selectedReport.resultSnapshot.oldRegime.exemptionsAndDeductions
                    )}
                  </td>
                </tr>
                <tr>
                  <td className="py-2">Taxable Income</td>
                  <td className="py-2 text-right font-mono tabular-nums">
                    {formatINR(selectedReport.resultSnapshot.newRegime.totalTaxableIncome)}
                  </td>
                  <td className="py-2 text-right font-mono tabular-nums">
                    {formatINR(selectedReport.resultSnapshot.oldRegime.totalTaxableIncome)}
                  </td>
                </tr>
                <tr className="font-semibold text-[#0B1F3A]">
                  <td className="py-2.5">Final Tax Liability</td>
                  <td className="py-2.5 text-right font-mono tabular-nums text-[#2863a5]">
                    {formatINR(selectedReport.resultSnapshot.newRegime.finalTaxLiability)}
                  </td>
                  <td className="py-2.5 text-right font-mono tabular-nums">
                    {formatINR(selectedReport.resultSnapshot.oldRegime.finalTaxLiability)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </Modal>
    </motion.div>
  );
}
