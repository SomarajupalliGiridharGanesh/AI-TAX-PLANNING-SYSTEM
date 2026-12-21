import type { AppRoute } from '../../types/tax';


interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-[#E2E5E9] bg-[#0B1F3A] text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <img src="/fia-logo.png" alt="FIA logo" className="w-10 h-8 rounded object-contain" />
              <span className="font-[var(--font-display)] text-lg font-bold tracking-tight">
                FIA - Financial intelligence agency
              </span>
            </div>
            <p className="text-sm leading-relaxed text-white/70 max-w-md">
              An academic fintech prototype developed for NASSCOM to help Indian taxpayers compare
              the Old and New Income Tax Regimes for FY 2025–26 (AY 2026–27) and explore
              potential deductions clearly.
            </p>
            <p className="text-xs text-white/55">
              Prototype notice: All calculations and advisor explanations in this build run locally
              in the browser using illustrative demo logic.
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-white">Product</h3>
            <ul className="space-y-2.5 text-sm text-white/70">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('calculator')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Tax Calculator
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Results Dashboard
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('optimisation')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Optimisation Workspace
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('advisor')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Gani
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="text-sm font-semibold text-white">Account & Reports</h3>
            <ul className="space-y-2.5 text-sm text-white/70">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('reports')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Saved Reports
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('signin')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Sign In (Demo)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('signup')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Create Account (Demo)
                </button>
              </li>
            </ul>
            <p className="pt-2 text-xs leading-relaxed text-white/55">
              Disclaimer: Does not constitute certified financial or legal tax advice. Consult a
              qualified Chartered Accountant before filing returns.
            </p>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-white/55">
          <p>FIA - Financial intelligence agency · Academic Prototype for NASSCOM</p>
          <p>Tax rules reference: FY 2025–26 (AY 2026–27)</p>
        </div>
      </div>
    </footer>
  );
}
