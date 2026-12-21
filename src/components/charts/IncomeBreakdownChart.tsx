
import { formatINR } from '../../lib/format';
import type { TaxComparisonResult } from '../../types/tax';

interface IncomeBreakdownChartProps {
  incomeBreakdown: TaxComparisonResult['incomeBreakdown'];
  totalGross: number;
}

const PALETTE = ['#111111', '#424242', '#737373', '#a3a3a3', '#cccccc'];

export function IncomeBreakdownChart({ incomeBreakdown, totalGross }: IncomeBreakdownChartProps) {
  if (incomeBreakdown.length === 0 || totalGross <= 0) {
    return (
      <div className="h-[240px] flex items-center justify-center text-sm text-[#64748B]">
        Enter income figures in the calculator to view your income mix.
      </div>
    );
  }

  return (
    <div className="income-chart-ink flex flex-col sm:flex-row items-center gap-6">
      <div
        className="relative h-[220px] w-[220px] shrink-0"
        role="img"
        aria-label={`Income breakdown chart totaling ${formatINR(totalGross)} across ${incomeBreakdown.length} categories`}
      >
        <div className="absolute inset-3 rounded-full" style={{background: `conic-gradient(${(() => {
          let angle = 0;
          return incomeBreakdown.map((item, idx) => {
            const start = angle;
            angle += item.value / totalGross * 100;
            return `${PALETTE[idx % PALETTE.length]} ${start}% ${angle}%`;
          }).join(', ');
        })()})`}} />
        <div className="absolute inset-[35px] rounded-full bg-white" />
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[11px] text-[#64748B]">Gross Income</span>
          <span className="mt-0.5 font-mono text-sm font-semibold text-[#0B1F3A] tabular-nums">
            {formatINR(totalGross)}
          </span>
        </div>
      </div>

      <ul className="w-full space-y-3">
        {incomeBreakdown.map((item, idx) => {
          const share = totalGross > 0 ? ((item.value / totalGross) * 100).toFixed(1) : '0.0';
          return (
            <li key={item.name} className="flex items-center justify-between gap-3 text-sm">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="h-2.5 w-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: PALETTE[idx % PALETTE.length] }}
                  aria-hidden="true"
                />
                <span className="truncate text-[#334155]">{item.name}</span>
              </div>
              <div className="text-right shrink-0">
                <span className="font-mono text-sm font-medium text-[#0F172A] tabular-nums">
                  {formatINR(item.value)}
                </span>
                <span className="ml-2 text-xs text-[#64748B] tabular-nums">{share}%</span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
