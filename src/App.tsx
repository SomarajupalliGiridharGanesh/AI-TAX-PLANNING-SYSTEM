import { RadialRevealEffects } from './components/ui/RadialRevealEffects';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { AppShell } from './components/layout/AppShell';
import { Button } from './components/ui/Button';
import { ToastViewport, type ToastItem } from './components/ui/Toast';
import { ILLUSTRATIVE_DEMO_FORM } from './lib/sampleData';
import { AdvisorPage } from './screens/AdvisorPage';
import { AuthPage } from './screens/AuthPage';
import { CalculatorPage } from './screens/CalculatorPage';
import { DashboardPage } from './screens/DashboardPage';
import { LandingPage } from './screens/LandingPage';
import { OptimisationPage } from './screens/OptimisationPage';
import { ReportsPage } from './screens/ReportsPage';
import { authService, reportsService, taxService } from './services/api';
import type {
  AppRoute,
  DemoUser,
  SavedReport,
  TaxComparisonResult,
  TaxFormState,
} from './types/tax';

const PAGE_META: Record<
  Exclude<AppRoute, 'landing' | 'signin' | 'signup'>,
  { title: string; subtitle: string }
> = {
  calculator: {
    title: 'Tax Calculator',
    subtitle: 'Guided FY 2025–26 intake for profile, income, and deductions',
  },
  dashboard: {
    title: 'Results Dashboard',
    subtitle: 'Reconciled Old vs New Income Tax Regime comparison for FY 2025–26',
  },
  optimisation: {
    title: 'Optimisation Workspace',
    subtitle: 'Explore hypothetical deduction adjustments and before/after estimates',
  },
  advisor: {
    title: 'Gani',
    subtitle: 'Plain-language explanations grounded in your current comparison',
  },
  reports: {
    title: 'Saved Reports',
    subtitle: 'Review, reopen, and export FY 2025–26 tax comparison snapshots',
  },
};

export default function App() {
  const [route, setRoute] = useState<AppRoute>('landing');
  const [user, setUser] = useState<DemoUser | null>(() => authService.getStoredSession());
  const [form, setForm] = useState<TaxFormState>(ILLUSTRATIVE_DEMO_FORM);
  const [isUsingSampleData, setIsUsingSampleData] = useState(true);
  const [result, setResult] = useState<TaxComparisonResult>(() =>
    taxService.calculateComparisonSync(ILLUSTRATIVE_DEMO_FORM)
  );
  const [isCalculating, setIsCalculating] = useState(false);

  const [reports, setReports] = useState<SavedReport[]>([]);
  const [reportsLoading, setReportsLoading] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback(
    (tone: ToastItem['tone'], title: string, description?: string) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, tone, title, description }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const loadReports = useCallback(async () => {
    setReportsLoading(true);
    try {
      const response = await reportsService.listReports();
      setReports(response.data);
    } catch {
      pushToast('error', 'Could not load saved reports', 'Please refresh and try again.');
    } finally {
      setReportsLoading(false);
    }
  }, [pushToast]);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  const navigate = useCallback((nextRoute: AppRoute) => {
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleFormChange = useCallback((nextForm: TaxFormState) => {
    setForm(nextForm);
    setIsUsingSampleData(nextForm === ILLUSTRATIVE_DEMO_FORM);
    setResult(taxService.calculateComparisonSync(nextForm));
  }, []);

  const handleCalculateAndShowResults = useCallback(async () => {
    setIsCalculating(true);
    setRoute('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    try {
      const response = await taxService.calculateComparison(form);
      setResult(response.data);
      pushToast(
        'success',
        'FY 2025–26 comparison updated',
        'Showing illustrative demo calculations based on your inputs.'
      );
    } catch {
      pushToast('error', 'Calculation failed', 'Check your entered values and retry.');
    } finally {
      setIsCalculating(false);
    }
  }, [form, pushToast]);

  const handleAuthenticated = useCallback(
    (authenticatedUser: DemoUser) => {
      setUser(authenticatedUser);
      pushToast(
        'success',
        `Welcome, ${authenticatedUser.name}`,
        'Simulated demo session active inside your browser.'
      );
      navigate('dashboard');
    },
    [navigate, pushToast]
  );

  const handleSignOut = useCallback(async () => {
    await authService.signOut();
    setUser(null);
    pushToast('info', 'Signed out of demo session');
    navigate('landing');
  }, [navigate, pushToast]);

  const handleSaveReport = useCallback(
    async (title: string, notes: string): Promise<SavedReport | null> => {
      try {
        const res = await reportsService.saveReport(title, form, result, notes);
        setReports((prev) => [res.data, ...prev]);
        pushToast(
          'success',
          'Report saved to backend',
          'Find it anytime in the Saved Reports library.'
        );
        return res.data;
      } catch {
        pushToast('error', 'Could not save report');
        return null;
      }
    },
    [form, result, pushToast]
  );

  const handleDeleteReport = useCallback(
    async (id: string) => {
      try {
        const res = await reportsService.deleteReport(id);
        setReports(res.data);
        pushToast('info', 'Report removed');
      } catch {
        pushToast('error', 'Could not delete report');
      }
    },
    [pushToast]
  );

  const handleOpenReport = useCallback(
    (report: SavedReport) => {
      setForm(report.formSnapshot);
      setResult(report.resultSnapshot);
      setIsUsingSampleData(report.isIllustrativeDemo);
      pushToast('info', `Loaded "${report.title}"`, `${report.financialYear} snapshot opened.`);
      navigate('dashboard');
    },
    [navigate, pushToast]
  );

  const handleApplyScenarioToForm = useCallback(
    (updatedForm: TaxFormState) => {
      setForm(updatedForm);
      setIsUsingSampleData(false);
      setResult(taxService.calculateComparisonSync(updatedForm));
      pushToast(
        'success',
        'Scenario applied to your calculator inputs',
        'Updated FY 2025–26 results are ready on the dashboard.'
      );
      navigate('dashboard');
    },
    [navigate, pushToast]
  );

  const currentExportSnapshot: SavedReport = useMemo(
    () => ({
      id: 'current-export',
      title: 'FY 2025-26 Tax Comparison',
      financialYear: result.financialYear,
      assessmentYear: result.assessmentYear,
      createdAt: new Date().toISOString(),
      isIllustrativeDemo: true,
      formSnapshot: form,
      resultSnapshot: result,
    }),
    [form, result]
  );

  const renderMainContent = () => {
    if (route === 'landing') {
      return <LandingPage onNavigate={navigate} user={user} />;
    }

    if (route === 'signin' || route === 'signup') {
      return (
        <AuthPage
          mode={route}
          onNavigate={navigate}
          onAuthenticated={handleAuthenticated}
        />
      );
    }

    const meta = PAGE_META[route];
    const headerAction =
      route === 'dashboard' ? (
        <Button variant="primary" size="sm" onClick={() => navigate('calculator')}>
          Recalculate
        </Button>
      ) : route === 'calculator' ? (
        <Button variant="outline" size="sm" onClick={() => navigate('dashboard')}>
          View Results
        </Button>
      ) : undefined;

    return (
      <AppShell
        activeRoute={route}
        onNavigate={navigate}
        user={user}
        onSignOut={() => void handleSignOut()}
        pageTitle={meta.title}
        pageSubtitle={meta.subtitle}
        headerAction={headerAction}
      >
        {route === 'calculator' && (
          <CalculatorPage
            form={form}
            onChangeForm={handleFormChange}
            onCalculateAndShowResults={handleCalculateAndShowResults}
            isCalculating={isCalculating}
            onNotify={pushToast}
          />
        )}

        {route === 'dashboard' && (
          <DashboardPage
            form={form}
            result={result}
            isCalculating={isCalculating}
            isUsingSampleData={isUsingSampleData}
            onNavigate={navigate}
            onSaveReport={handleSaveReport}
            onDownloadSummary={() => {
              reportsService.downloadReportSummaryTxt(currentExportSnapshot);
              pushToast('success', 'Downloaded text summary report');
            }}
            onDownloadJson={() => {
              reportsService.downloadReportAsJson(currentExportSnapshot);
              pushToast('success', 'Downloaded JSON report data');
            }}
          />
        )}

        {route === 'optimisation' && (
          <OptimisationPage
            form={form}
            baseResult={result}
            onApplyScenarioToForm={handleApplyScenarioToForm}
            onOpenAdvisor={() => navigate('advisor')}
          />
        )}

        {route === 'advisor' && (
          <AdvisorPage form={form} result={result} user={user} onNavigate={navigate} />
        )}

        {route === 'reports' && (
          <ReportsPage
            reports={reports}
            isLoading={reportsLoading}
            onOpenReport={handleOpenReport}
            onDeleteReport={handleDeleteReport}
            onGoToCalculator={() => navigate('calculator')}
          />
        )}
      </AppShell>
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <RadialRevealEffects />
      {renderMainContent()}
      <ToastViewport toasts={toasts} onDismiss={dismissToast} />
    </MotionConfig>
  );
}
