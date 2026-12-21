/**
 * API Service Layer — Prepared for future Flask backend integration.
 *
 * Currently operates strictly in client-side prototype mode so no external API
 * calls or secrets are required to run this frontend build. Each method mirrors
 * the contract a Flask REST API (e.g., `/api/v1/*`) will expose.
 */
import { formatINR } from '../lib/format';
import {
  applyOptimisationScenario,
  compareTaxRegimes,
  identifyOptimisationOpportunities,
} from '../lib/taxEngine';
import { createInitialDemoReports } from '../lib/sampleData';
import type {
  AdvisorMessage,
  DemoUser,
  OptimisationAdjustments,
  SavedReport,
  TaxComparisonResult,
  TaxFormState,
} from '../types/tax';

const STORAGE_KEYS = {
  reports: 'tax_assistant_demo_reports_v1',
  user: 'tax_assistant_demo_user_v1',
};

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export interface ApiResponse<T> {
  data: T;
  isSimulated: boolean;
  source: 'demo_local' | 'flask_api' | 'local_backend';
}

async function requestBackend<T>(operation: string, method: string, body?: unknown): Promise<ApiResponse<T>> {
  const response = await fetch('/api/' + operation, {
    method,
    headers: body === undefined ? undefined : {'Content-Type': 'application/json'},
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: 'no-store',
  });
  if (!response.ok) throw new Error('The FIA backend could not complete this request.');
  return response.json() as Promise<ApiResponse<T>>;
}

/* -------------------------------------------------------------------------- */
/* 1. Authentication API Contract (Simulated Demo Flow)                       */
/* -------------------------------------------------------------------------- */

export interface SignInPayload {
  email: string;
  password: string;
}

export interface SignUpPayload {
  name: string;
  email: string;
  password: string;
}

export const authService = {
  getStoredSession(): DemoUser | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.user);
      return raw ? (JSON.parse(raw) as DemoUser) : null;
    } catch {
      return null;
    }
  },

  async signIn(payload: SignInPayload): Promise<ApiResponse<DemoUser>> {
    // Future Flask integration: POST /api/v1/auth/signin
    await delay(650);
    if (!payload.email.includes('@') || payload.password.length < 6) {
      throw new Error('Please enter a valid email address and a password of at least 6 characters.');
    }
    const inferredName = payload.email.split('@')[0].replace(/[._-]+/g, ' ');
    const displayName = inferredName
      .split(' ')
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');

    const user: DemoUser = {
      id: `demo-user-${Date.now()}`,
      name: displayName || 'Demo Taxpayer',
      email: payload.email.trim().toLowerCase(),
      isSimulatedSession: true,
      signedInAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
    return { data: user, isSimulated: true, source: 'demo_local' };
  },

  async signUp(payload: SignUpPayload): Promise<ApiResponse<DemoUser>> {
    // Future Flask integration: POST /api/v1/auth/signup
    await delay(750);
    if (payload.name.trim().length < 2) {
      throw new Error('Please enter your full name (minimum 2 characters).');
    }
    if (!payload.email.includes('@') || payload.password.length < 8) {
      throw new Error('Use a valid email and a password of at least 8 characters.');
    }
    const user: DemoUser = {
      id: `demo-user-${Date.now()}`,
      name: payload.name.trim(),
      email: payload.email.trim().toLowerCase(),
      isSimulatedSession: true,
      signedInAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
    return { data: user, isSimulated: true, source: 'demo_local' };
  },

  async signOut(): Promise<void> {
    // Future Flask integration: POST /api/v1/auth/signout
    await delay(200);
    localStorage.removeItem(STORAGE_KEYS.user);
  },
};

/* -------------------------------------------------------------------------- */
/* 2. Tax Calculation & Comparison API Contract                               */
/* -------------------------------------------------------------------------- */

export const taxService = {
  async calculateComparison(form: TaxFormState): Promise<ApiResponse<TaxComparisonResult>> {
    return requestBackend<TaxComparisonResult>('calculate', 'POST', { form });
  },

  calculateComparisonSync(form: TaxFormState): TaxComparisonResult {
    return compareTaxRegimes(form);
  },
};

/* -------------------------------------------------------------------------- */
/* 3. Optimisation Scenarios API Contract                                     */
/* -------------------------------------------------------------------------- */

export const optimisationService = {
  async evaluateScenario(
    baseForm: TaxFormState,
    adjustments: OptimisationAdjustments
  ): Promise<ApiResponse<{ updatedForm: TaxFormState; result: TaxComparisonResult }>> {
    return requestBackend<{ updatedForm: TaxFormState; result: TaxComparisonResult }>(
      'optimise', 'POST', { form: baseForm, adjustments }
    );
  },

  getOpportunities(form: TaxFormState, comparison: TaxComparisonResult) {
    return identifyOptimisationOpportunities(form, comparison);
  },
};

/* -------------------------------------------------------------------------- */
/* 4. AI Advisor API Contract (Simulated Prototype Explanations)              */
/* -------------------------------------------------------------------------- */

export const advisorService = {
  async sendMessage(
    question: string,
    form: TaxFormState,
    comparison: TaxComparisonResult,
    options?: { simulateError?: boolean }
  ): Promise<ApiResponse<AdvisorMessage>> {
    if (options?.simulateError) {
      throw new Error('Could not reach the advisor service. Please retry your question.');
    }

    return requestBackend<AdvisorMessage>('advisor', 'POST', { question, form });
  },
};

/* -------------------------------------------------------------------------- */
/* 5. Reports Persistence API Contract (localStorage prototype adapter)       */
/* -------------------------------------------------------------------------- */

export const reportsService = {
  async listReports(): Promise<ApiResponse<SavedReport[]>> {
    return requestBackend<SavedReport[]>('reports', 'GET');
  },

  async saveReport(
    title: string, form: TaxFormState, result: TaxComparisonResult, notes?: string
  ): Promise<ApiResponse<SavedReport>> {
    return requestBackend<SavedReport>('reports', 'POST', { title, form, notes });
  },

  async deleteReport(id: string): Promise<ApiResponse<SavedReport[]>> {
    return requestBackend<SavedReport[]>('reports?id=' + encodeURIComponent(id), 'DELETE');
  },

  downloadReportAsJson(report: SavedReport): void {
    const payload = {
      exportedBy: 'FIA - Financial intelligence agency (Academic Prototype)',
      disclaimer:
        'Illustrative FY 2025-26 demo calculation. Verify final tax liability with a Chartered Accountant or the official Income Tax portal.',
      report,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${report.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-fy2526.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  },

  downloadReportSummaryTxt(report: SavedReport): void {
    const r = report.resultSnapshot;
    const lines = [
      'FIA - FINANCIAL INTELLIGENCE AGENCY — FY 2025–26 (AY 2026–27)',
      'ILLUSTRATIVE DEMO REPORT (NOT A VERIFIED TAX FILING)',
      '------------------------------------------------------------',
      `Report Title:       ${report.title}`,
      `Financial Year:     ${report.financialYear} (${report.assessmentYear})`,
      `Created:            ${new Date(report.createdAt).toLocaleString('en-IN')}`,
      '',
      'COMPARISON SUMMARY',
      `Recommended Regime: ${r.recommendedRegime === 'new' ? 'New Regime (Sec 115BAC)' : 'Old Regime'}`,
      `Estimated Difference: ${formatINR(r.taxDifference)} (${r.savingsPercent}%)`,
      '',
      'NEW REGIME (Sec 115BAC)',
      `  Gross Income:               ${formatINR(r.newRegime.grossIncome)}`,
      `  Standard Deduction:         ${formatINR(r.newRegime.standardDeduction)}`,
      `  Other Deductions:           ${formatINR(r.newRegime.exemptionsAndDeductions)}`,
      `  Taxable Income:             ${formatINR(r.newRegime.totalTaxableIncome)}`,
      `  Tax Before Rebate & Cess:   ${formatINR(r.newRegime.taxBeforeRebateAndCess)}`,
      `  Rebate u/s 87A & Relief:    ${formatINR(r.newRegime.rebate87A + r.newRegime.marginalRelief)}`,
      `  Surcharge + 4% Cess:        ${formatINR(r.newRegime.surcharge + r.newRegime.healthAndEducationCess)}`,
      `  Final Tax Liability:        ${formatINR(r.newRegime.finalTaxLiability)}`,
      '',
      'OLD REGIME',
      `  Gross Income:               ${formatINR(r.oldRegime.grossIncome)}`,
      `  Standard Deduction:         ${formatINR(r.oldRegime.standardDeduction)}`,
      `  Exemptions & Deductions:    ${formatINR(r.oldRegime.exemptionsAndDeductions)}`,
      `  Taxable Income:             ${formatINR(r.oldRegime.totalTaxableIncome)}`,
      `  Tax Before Rebate & Cess:   ${formatINR(r.oldRegime.taxBeforeRebateAndCess)}`,
      `  Rebate u/s 87A:             ${formatINR(r.oldRegime.rebate87A)}`,
      `  Surcharge + 4% Cess:        ${formatINR(r.oldRegime.surcharge + r.oldRegime.healthAndEducationCess)}`,
      `  Final Tax Liability:        ${formatINR(r.oldRegime.finalTaxLiability)}`,
      '',
      'ASSUMPTIONS & DISCLAIMER',
      ...r.assumptions.map((a) => `- ${a}`),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${report.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-summary-fy2526.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  },
};
