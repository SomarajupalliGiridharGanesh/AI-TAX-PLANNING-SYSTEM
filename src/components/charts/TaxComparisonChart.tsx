import { formatINR } from '../../lib/format';
import type { TaxComparisonResult } from '../../types/tax';
export function TaxComparisonChart({result}: {result: TaxComparisonResult}) {
  const {oldRegime: o, newRegime: n} = result;
  const rows = [
    ['Deductions', n.standardDeduction + n.exemptionsAndDeductions, o.standardDeduction + o.exemptionsAndDeductions],
    ['Taxable income', n.totalTaxableIncome, o.totalTaxableIncome],
    ['Tax before rebate', n.taxBeforeRebateAndCess, o.taxBeforeRebateAndCess],
    ['Final tax', n.finalTaxLiability, o.finalTaxLiability]
  ] as const;
  const max = Math.max(1, ...rows.flatMap(r => [r[1], r[2]]));
  return <div className="space-y-4">{rows.map(([label, a, b]) => <div key={label}>
    <div className="mb-1 text-xs font-semibold text-slate-600">{label}</div>
    {[a,b].map((v,i) => <div key={i} className="mb-1 flex items-center gap-2">
      <div className="h-3 rounded" style={{width: (v / max * 65) + '%', background: i ? '#0b1f3a' : '#059669'}} />
      <span className="text-xs text-slate-600">{formatINR(v)}</span>
    </div>)}
  </div>)}<div className="flex gap-4 text-xs"><span className="text-emerald-700">● New Regime</span><span className="text-slate-800">● Old Regime</span></div></div>;
}
