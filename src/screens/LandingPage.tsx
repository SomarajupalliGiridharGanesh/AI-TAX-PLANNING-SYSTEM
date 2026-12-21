import DotCursor from '../components/ui/DotCursor';
import NightSceneBacklit from '../components/ui/NightSceneBacklit';
import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  Calculator,
  FileDown,
  Lock,
  MessageSquareText,
  Scale,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { HeroPreviewChart } from '../components/charts/HeroPreviewChart';
import { Footer } from '../components/layout/Footer';
import { MarketingHeader } from '../components/layout/MarketingHeader';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { formatINR } from '../lib/format';
import { ILLUSTRATIVE_DEMO_FORM } from '../lib/sampleData';
import { compareTaxRegimes } from '../lib/taxEngine';
import type { AppRoute, DemoUser } from '../types/tax';

interface LandingPageProps {
  onNavigate: (route: AppRoute) => void;
  user: DemoUser | null;
}

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0 },
};

export function LandingPage({ onNavigate, user }: LandingPageProps) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('button-arrived');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });
    document.querySelectorAll('.landing-page main > section:not(.landing-hero) button, .landing-page footer button')
      .forEach((button) => observer.observe(button));
    return () => observer.disconnect();
  }, []);

  const [previewCase, setPreviewCase] = useState<'baseline' | 'deductions'>('baseline');

  const demoBaseline = useMemo(() => compareTaxRegimes(ILLUSTRATIVE_DEMO_FORM), []);

  const demoHighDeduction = useMemo(
    () =>
      compareTaxRegimes({
        ...ILLUSTRATIVE_DEMO_FORM,
        income: {
          ...ILLUSTRATIVE_DEMO_FORM.income,
          basicSalaryAndDA: 1050000,
          hraReceived: 420000,
          specialAllowanceAndBonus: 630000,
          otherAllowances: 50000,
          selfOccupiedHomeLoanInterest: 200000,
        },
        deductions: {
          ...ILLUSTRATIVE_DEMO_FORM.deductions,
          annualRentPaid: 420000,
          section80C: 150000,
          section80CCD1B: 50000,
          section80DSelf: 25000,
          section80DParents: 50000,
          employerNps80CCD2: 60000,
          ltaExemption: 25000,
        },
      }),
    []
  );

  const activePreview = previewCase === 'baseline' ? demoBaseline : demoHighDeduction;

  const scrollToFeatures = () => {
    const el = document.getElementById('features');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="landing-page min-h-screen flex flex-col text-[#0F172A]">
          <div className="hero-art" aria-hidden="true">
            <NightSceneBacklit background="#071326" blossomColor="#69a2ff" direction="left" glow={85}
              petals={55} wind={24} speed={65} scale={90}
              advanced={{ flowers: 5500, grain: 2, hazeColor: '#101f38', petalColor: '#82adff' }} />
          </div>
          <div className="hero-shade" aria-hidden="true" />

      <DotCursor label={false} size={18} headColor="#83b5ff" trailColor="#37a1cb"
        style={{position: 'fixed', inset: 0, width: '100vw', height: '100vh', zIndex: 9999}} />
      <MarketingHeader onNavigate={onNavigate} user={user} />

      <main className="flex-1">
        <section className="landing-hero relative overflow-hidden">
          <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 py-16 lg:py-24">
            <div className="hero-content flex flex-col gap-8">
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="max-w-xl">
                <p className="hero-eyebrow">INDIA / FY 2025-26</p>
                <h1 className="hero-title">Find your tax savings.</h1>
                <p className="mt-5 max-w-md text-base sm:text-lg leading-relaxed text-[#c2cee2]">
                  Compare tax regimes and explore deductions in one clear workspace.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Button variant="primary" size="lg" rightIcon={<ArrowRight className="w-4 h-4" />}
                    onClick={() => onNavigate('calculator')}>Calculate My Tax</Button>
                  <button className="hero-secondary" onClick={scrollToFeatures}>Explore Features</button>
                </div>
                <p className="mt-5 text-xs text-[#a8b8d0]">Local calculations / Illustrative prototype</p>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }} className="hero-chart w-full max-w-xl rounded-3xl border border-white/30 bg-white p-5 sm:p-7 shadow-2xl">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div><p className="text-lg font-semibold text-[#0b1f3a]">Tax comparison</p>
                    <p className="text-xs text-[#64748b]">Illustrative salaried profile</p></div>
                  <span className="rounded-full bg-[#e8f0ff] px-3 py-1 text-xs font-semibold text-[#2357aa]">
                    {demoBaseline.recommendedRegime === 'new' ? 'New' : 'Old'} regime lower
                  </span>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3 border-y border-[#e2e8f0] py-4">
                  <div><p className="text-xs text-[#64748b]">Gross income</p>
                    <p className="mt-1 font-semibold text-[#0b1f3a]">{formatINR(demoBaseline.newRegime.grossIncome)}</p></div>
                  <div><p className="text-xs text-[#64748b]">Tax difference</p>
                    <p className="mt-1 font-semibold text-[#2357aa]">{formatINR(demoBaseline.taxDifference)}</p></div>
                </div>
                <div className="py-3"><HeroPreviewChart newTax={demoBaseline.newRegime.finalTaxLiability}
                  oldTax={demoBaseline.oldRegime.finalTaxLiability} /></div>
                <button className="text-sm font-semibold text-[#2357aa] hover:underline"
                  onClick={() => onNavigate('dashboard')}>View full report</button>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Feature Highlights (Asymmetric Bento Grid) */}
        <section id="features" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#047857]">Core capabilities</p>
            <h2 className="mt-2 font-[var(--font-display)] text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1F3A]">
              Clarity at every step of your annual tax review
            </h2>
            <p className="mt-3 text-base text-[#475569] leading-relaxed">
              Every module focuses on plain-language explanations, FY 2025–26 rule transparency, and
              consistent arithmetic across regimes.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-12 gap-5">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={fadeUp}
              transition={{ duration: 0.45 }}
              className="md:col-span-7"
            >
              <Card padding="lg" className="h-full flex flex-col justify-between">
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0B1F3A] text-white">
                    <Scale className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 text-xl font-semibold text-[#0B1F3A]">
                    Side-by-side Old and New Regime comparison
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569] max-w-xl">
                    Review gross income, standard deduction, eligible Chapter VI-A deductions, slab
                    calculations, Section 87A rebate, marginal relief, surcharge, and 4% Health &
                    Education Cess in one reconciled view for FY 2025–26.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-[#E2E5E9] flex items-center justify-between text-xs text-[#64748B]">
                  <span>Covers salary, rental property, business income, capital gains, and interest</span>
                  <button
                    type="button"
                    onClick={() => onNavigate('calculator')}
                    className="font-medium text-[#0B1F3A] hover:text-[#059669] whitespace-nowrap cursor-pointer ml-4"
                  >
                    Open Calculator →
                  </button>
                </div>
              </Card>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={fadeUp}
              transition={{ duration: 0.45, delay: 0.06 }}
              className="md:col-span-5"
            >
              <Card padding="lg" tone="navy" className="h-full flex flex-col justify-between">
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/12 text-[#A7F3D0]">
                    <SlidersHorizontal className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 text-xl font-semibold text-white">
                    Interactive scenario optimisation
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/75">
                    Test hypothetical adjustments across 80C, 80D, 80CCD(1B), Corporate NPS, and rent
                    paid with immediate before-and-after tax deltas and explicit assumptions.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('optimisation')}
                  className="mt-6 self-start text-xs font-medium text-[#A7F3D0] hover:text-white cursor-pointer"
                >
                  Explore scenarios →
                </button>
              </Card>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={fadeUp}
              transition={{ duration: 0.45, delay: 0.04 }}
              className="md:col-span-4"
            >
              <Card padding="md" className="h-full">
                <Calculator className="w-5 h-5 text-[#059669]" aria-hidden="true" />
                <h3 className="mt-4 text-base font-semibold text-[#0B1F3A]">
                  Guided multi-step intake
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                  Avoid overwhelming forms. Expand only the income heads that apply to you, with
                  regime eligibility hints beside every deduction.
                </p>
              </Card>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={fadeUp}
              transition={{ duration: 0.45, delay: 0.08 }}
              className="md:col-span-4"
            >
              <Card padding="md" className="h-full">
                <MessageSquareText className="w-5 h-5 text-[#059669]" aria-hidden="true" />
                <h3 className="mt-4 text-base font-semibold text-[#0B1F3A]">
                  Context-aware Gani
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                  Ask plain-language questions about your exact comparison. Prototype responses are
                  clearly marked as simulated explanations.
                </p>
              </Card>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={fadeUp}
              transition={{ duration: 0.45, delay: 0.12 }}
              className="md:col-span-4"
            >
              <Card padding="md" className="h-full">
                <FileDown className="w-5 h-5 text-[#B4842B]" aria-hidden="true" />
                <h3 className="mt-4 text-base font-semibold text-[#0B1F3A]">
                  Save and export reports
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                  Store comparison snapshots locally and download readable summary files or
                  structured JSON ready for future backend archival.
                </p>
              </Card>
            </motion.div>
          </div>
        </section>

        {/* Three-Step Workflow */}
        <section
          id="how-it-works"
          className="border-y border-[#E2E5E9] bg-white py-20 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-xl">
                <p className="text-xs font-medium text-[#047857]">How it works</p>
                <h2 className="mt-2 font-[var(--font-display)] text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1F3A]">
                  From raw salary figures to a clear decision in three steps
                </h2>
              </div>
              <Button variant="outline" onClick={() => onNavigate('calculator')}>
                Start Guided Calculator
              </Button>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  num: '01.',
                  title: 'Enter profile, income, and deductions',
                  desc: 'Select your FY 2025–26 taxpayer profile, enter applicable income sources in collapsible sections, and add eligible Old or New Regime deductions.',
                },
                {
                  num: '02.',
                  title: 'Review reconciled comparison results',
                  desc: 'Verify every input on the review screen, then view your side-by-side breakdown across taxable income, slabs, rebate, surcharge, and cess.',
                },
                {
                  num: '03.',
                  title: 'Test scenarios and export your report',
                  desc: 'Simulate hypothetical deductions in the Optimisation workspace, ask the advisor for plain-language context, and save or export your report.',
                },
              ].map((step, idx) => (
                <motion.div
                  key={step.num}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.2 }}
                  variants={fadeUp}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                  className="pt-6 border-t border-[#CBD5E1]"
                >
                  <p className="font-mono text-sm font-semibold text-[#059669]">{step.num}</p>
                  <h3 className="mt-3 text-lg font-semibold text-[#0B1F3A]">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">{step.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive Tax Comparison Preview */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-medium text-[#047857]">Tax comparison preview</p>
              <h2 className="font-[var(--font-display)] text-3xl font-bold tracking-tight text-[#0B1F3A]">
                See when Old Regime deductions outweigh New Regime slabs
              </h2>
              <p className="text-sm leading-relaxed text-[#475569]">
                Switch between two illustrative FY 2025–26 profiles to observe how higher eligible
                deductions shift the comparison. All figures below are computed by the same
                tax engine used in the dashboard.
              </p>

              <div className="inline-flex rounded-lg bg-[#EAE7E0] p-1">
                <button
                  type="button"
                  onClick={() => setPreviewCase('baseline')}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    previewCase === 'baseline'
                      ? 'bg-white text-[#0B1F3A] shadow-sm'
                      : 'text-[#475569] hover:text-[#0B1F3A]'
                  }`}
                >
                  Moderate Deductions
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewCase('deductions')}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    previewCase === 'deductions'
                      ? 'bg-white text-[#0B1F3A] shadow-sm'
                      : 'text-[#475569] hover:text-[#0B1F3A]'
                  }`}
                >
                  Home Loan + Full 80C/80D
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <Card padding="none" className="overflow-hidden">
                <div className="px-6 py-4 bg-[#F7F6F2] border-b border-[#E2E5E9] flex items-center justify-between gap-4">
                  <span className="text-xs font-medium text-[#475569]">
                    Illustrative demo comparison · FY 2025–26
                  </span>
                  <span className="text-xs font-semibold text-[#047857]">
                    Lower: {activePreview.recommendedRegime === 'new' ? 'New Regime' : 'Old Regime'} by{' '}
                    <span className="font-mono tabular-nums">
                      {formatINR(activePreview.taxDifference)}
                    </span>
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-[#E2E5E9] text-left text-xs text-[#64748B]">
                        <th className="py-3 px-6 font-medium">Component</th>
                        <th className="py-3 px-4 font-medium text-right">New Regime</th>
                        <th className="py-3 px-6 font-medium text-right">Old Regime</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEF0F3]">
                      <tr>
                        <td className="py-3 px-6 text-[#334155]">Gross income</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">
                          {formatINR(activePreview.newRegime.grossIncome)}
                        </td>
                        <td className="py-3 px-6 text-right font-mono tabular-nums">
                          {formatINR(activePreview.oldRegime.grossIncome)}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 px-6 text-[#334155]">Total deductions & exemptions</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-[#047857]">
                          -{formatINR(
                            activePreview.newRegime.standardDeduction +
                              activePreview.newRegime.exemptionsAndDeductions
                          )}
                        </td>
                        <td className="py-3 px-6 text-right font-mono tabular-nums text-[#047857]">
                          -{formatINR(
                            activePreview.oldRegime.standardDeduction +
                              activePreview.oldRegime.exemptionsAndDeductions
                          )}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 px-6 text-[#334155]">Taxable income</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">
                          {formatINR(activePreview.newRegime.totalTaxableIncome)}
                        </td>
                        <td className="py-3 px-6 text-right font-mono tabular-nums">
                          {formatINR(activePreview.oldRegime.totalTaxableIncome)}
                        </td>
                      </tr>
                      <tr className="bg-[#F7F6F2]/70 font-semibold text-[#0B1F3A]">
                        <td className="py-3.5 px-6">Final estimated tax (incl. 4% cess)</td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                          {formatINR(activePreview.newRegime.finalTaxLiability)}
                        </td>
                        <td className="py-3.5 px-6 text-right font-mono tabular-nums">
                          {formatINR(activePreview.oldRegime.finalTaxLiability)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          </div>
        </section>

        {/* Gani Preview */}
        <section className="border-t border-[#E2E5E9] bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6 order-2 lg:order-1">
                <Card padding="lg" tone="muted" className="space-y-4">
                  <div className="flex justify-end">
                    <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-[#0B1F3A] px-4 py-3 text-sm text-white">
                      Why is the New Regime lower for my demo salary?
                    </div>
                  </div>
                  <div className="flex justify-start">
                    <div className="max-w-[90%] rounded-2xl rounded-tl-sm border border-[#E2E5E9] bg-white px-4 py-3.5 text-sm leading-relaxed text-[#334155]">
                      <p>
                        Under FY 2025–26, the New Regime includes a ₹75,000 standard deduction and
                        wider slab rates up to ₹24,00,000. Unless your Old Regime deductions (such
                        as HRA, 80C, 80D, and home loan interest) reduce taxable income below the
                        break-even point, the New Regime produces a lower final liability.
                      </p>
                      <p className="mt-2 text-xs text-[#64748B]">
                        Simulated prototype explanation · Not certified tax advice
                      </p>
                    </div>
                  </div>
                </Card>
              </div>
              <div className="lg:col-span-6 order-1 lg:order-2 space-y-5">
                <p className="text-xs font-medium text-[#047857]">Gani preview</p>
                <h2 className="font-[var(--font-display)] text-3xl font-bold tracking-tight text-[#0B1F3A]">
                  Plain-language explanations tied to your actual numbers
                </h2>
                <p className="text-sm sm:text-base leading-relaxed text-[#475569]">
                  Ask follow-up questions about slabs, Section 87A rebate, marginal relief, or
                  deduction eligibility. The advisor interface clearly separates calculated figures
                  from explanatory commentary.
                </p>
                <Button
                  variant="primary"
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                  onClick={() => onNavigate('advisor')}
                >
                  Open Gani
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Privacy, Architecture & Responsible Use */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card padding="md">
              <Lock className="w-5 h-5 text-[#0B1F3A]" aria-hidden="true" />
              <h3 className="mt-3.5 text-base font-semibold text-[#0B1F3A]">
                Local data storage
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                Calculations and saved reports use the local FIA server.
              </p>
            </Card>
            <Card padding="md">
              <BarChart3 className="w-5 h-5 text-[#0B1F3A]" aria-hidden="true" />
              <h3 className="mt-3.5 text-base font-semibold text-[#0B1F3A]">
                Local backend
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                The FIA server handles calculations, report storage, and simulated advisor replies.
              </p>
            </Card>
            <Card padding="md">
              <ShieldCheck className="w-5 h-5 text-[#059669]" aria-hidden="true" />
              <h3 className="mt-3.5 text-base font-semibold text-[#0B1F3A]">
                Transparent disclaimers
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                Demo calculations, simulated sign-in, and illustrative advisor explanations are
                explicitly labelled and never presented as guaranteed tax savings.
              </p>
            </Card>
          </div>

          <Card padding="md" tone="gold" className="mt-8">
            <p className="text-sm font-semibold text-[#5C4112]">Responsible-use disclaimer</p>
            <p className="mt-1.5 text-sm leading-relaxed text-[#6B4D18]">
              FIA - Financial intelligence agency is an academic prototype built for NASSCOM targeting FY
              2025–26 (AY 2026–27). Outputs generated in this prototype are illustrative estimates
              and do not replace official Income Tax Department calculators, statutory tax filings,
              or personalised advice from a qualified Chartered Accountant.
            </p>
          </Card>
        </section>
      </main>

      <Footer onNavigate={onNavigate} />
    </div>
  );
}
