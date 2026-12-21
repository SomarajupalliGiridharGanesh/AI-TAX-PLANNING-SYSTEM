import TinctureSlosh from '../ui/TinctureSlosh';
import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  Calculator,
  FileText,
  LogIn,
  LogOut,
  Menu,
  MessageSquareText,
  SlidersHorizontal,
  User,
  X,
} from 'lucide-react';
import type { AppRoute, DemoUser } from '../../types/tax';


interface AppShellProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  user: DemoUser | null;
  onSignOut: () => void;
  pageTitle: string;
  pageSubtitle?: string;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
}

const navItems: { route: AppRoute; label: string; icon: React.FC<{ className?: string }> }[] = [
  { route: 'calculator', label: 'Tax Calculator', icon: Calculator },
  { route: 'dashboard', label: 'Results Dashboard', icon: BarChart3 },
  { route: 'optimisation', label: 'Optimisation', icon: SlidersHorizontal },
  { route: 'advisor', label: 'Gani', icon: MessageSquareText },
  { route: 'reports', label: 'Saved Reports', icon: FileText },
];

export function AppShell({
  activeRoute,
  onNavigate,
  user,
  onSignOut,
  pageTitle,
  pageSubtitle,
  headerAction,
  children,
}: AppShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col sidebar-light bg-white text-[#18304e]">
      <div className="flex h-16 items-center justify-between px-5 border-b border-[#dce6f2]">
        <button
          type="button"
          onClick={() => {
            setDrawerOpen(false);
            onNavigate('landing');
          }}
          className="flex items-center gap-2.5 text-left cursor-pointer"
        >
          <img src="/fia-logo.png" alt="FIA logo" className="w-9 h-7 shrink-0 rounded object-contain" />
          <span className="font-[var(--font-display)] text-sm font-semibold tracking-tight text-[#18304e] leading-tight">
            FIA - Financial intelligence agency
          </span>
        </button>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label="Close sidebar"
          className="lg:hidden p-1.5 rounded-lg text-[#526b87] hover:text-[#173455] hover:bg-[#e6effb] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="px-5 py-3.5 border-b border-[#dce6f2] text-xs text-[#526b87]">
        <p className="font-medium text-[#396baa]">FY 2025–26 · AY 2026–27</p>
        <p className="mt-0.5 text-[#607894]">Illustrative demo workspace</p>
      </div>

      <nav aria-label="Workspace navigation" className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeRoute === item.route;
          return (
            <div key={item.route} className="sidebar-nav-item">
              <div className="sidebar-slosh" aria-hidden="true"
                onClick={() => { setDrawerOpen(false); onNavigate(item.route); }}>
                <TinctureSlosh label={item.label} hideLabel background="#ffffff" textColor="#183b64"
                  buttonWidth={4000} buttonHeight={640} radius={170}
                  colors={{mode: 'mono', base: isActive ? '#dceaff' : '#f0f5fc', dye: '#397cff'}}
                  fade={1.5} advanced={{detail: 60, gloss: 65, refraction: 65}}
                  style={{width: '100%', height: '100%', aspectRatio: 'auto'}} />
              </div>
              <button type="button" aria-current={isActive ? 'page' : undefined}
                onClick={() => { setDrawerOpen(false); onNavigate(item.route); }}
                className={`sidebar-nav-button ${isActive ? 'is-active' : ''}`}>
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" /><span>{item.label}</span>
              </button>
            </div>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#dce6f2] space-y-3">
        {user ? (
          <>
            <div className="flex items-center gap-3 px-1">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e6effb] text-[#396baa] shrink-0">
                <User className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-[#18304e]">{user.name}</p>
                <p className="truncate text-xs text-[#607894]">Simulated session</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#cbdcf0] px-3 py-2 text-xs font-medium text-[#24466e] hover:bg-[#e6effb] transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => {
              setDrawerOpen(false);
              onNavigate('signin');
            }}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#e6effb] px-3 py-2.5 text-xs font-medium text-[#24466e] hover:bg-[#d5e6fc] transition-colors cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sign In (Demo Flow)</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            setDrawerOpen(false);
            onNavigate('landing');
          }}
          className="block w-full text-center text-xs text-[#607894] hover:text-[#24466e] transition-colors cursor-pointer py-1"
        >
          Back to Home
        </button>
      </div>
    </div>
  );

  return (
    <div className="workspace-shell min-h-screen flex">
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block lg:w-[252px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile slide-over drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 bg-[#071529]/55"
              onClick={() => setDrawerOpen(false)}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-[272px] max-w-[85vw] h-full shadow-2xl"
            >
              {renderSidebarContent()}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main viewport column */}
      <div className="workspace-content flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-[#E2E5E9] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open workspace navigation"
              className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D4D8DF] text-[#0B1F3A] shrink-0 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-base sm:text-lg font-semibold text-[#0B1F3A]">
                {pageTitle}
              </h1>
              {pageSubtitle && (
                <p className="hidden sm:block truncate text-xs text-[#64748B]">{pageSubtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden md:inline text-xs text-[#64748B] whitespace-nowrap">
              FY 2025–26 · Demo estimate
            </span>
            {headerAction}
          </div>
        </header>

        <main className={activeRoute === 'advisor' ? 'advisor-main flex-1 w-full' : 'flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8'}>
          {children}
        </main>
      </div>
    </div>
  );
}
