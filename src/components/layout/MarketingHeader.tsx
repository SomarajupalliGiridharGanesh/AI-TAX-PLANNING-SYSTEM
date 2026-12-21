import ScribbleLoopNav from '../ui/ScribbleLoopNav';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import type { AppRoute, DemoUser } from '../../types/tax';
import { Button } from '../ui/Button';

interface MarketingHeaderProps {
  onNavigate: (route: AppRoute) => void;
  user: DemoUser | null;
}

export function MarketingHeader({ onNavigate, user }: MarketingHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const scrollToSection = (id: string) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="fia-header sticky top-0 z-40 border-b border-[#E2E5E9]/90 bg-[#F7F6F2]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand mark & single-line name */}
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
            onNavigate('landing');
          }}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer"
        >
          <img src="/fia-logo.png" alt="FIA logo" className="fia-logo" />
          <span className="font-[var(--font-display)] text-[17px] font-bold tracking-tight text-[#0B1F3A] whitespace-nowrap">
            FIA - Financial intelligence agency
          </span>
        </button>

        {/* Zone 2: Clean single-line text nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#334155]"
        >
          <ScribbleLoopNav items={['Features', 'How It Works', 'Tax Calculator', 'Gani']}
            size={14} gap={26} strokeWidth={2} strokeColor="#a76050" textColor="#334155"
            background="transparent" demo={false} leave="hide" active={1}
            font={{fontFamily: 'system-ui, sans-serif', fontWeight: 500}}
            style={{width: 390, height: 58, overflow: 'visible'}}
            onSelect={(index: number) => {
              if (index === 0) scrollToSection('features');
              if (index === 1) scrollToSection('how-it-works');
              if (index === 2) onNavigate('calculator');
              if (index === 3) onNavigate('advisor');
            }} />
        </nav>

        {/* Zone 3: Sign In + Get Started */}
        <div className="hidden lg:flex items-center gap-4 shrink-0">
          {user ? (
            <Button variant="primary" size="md" onClick={() => onNavigate('dashboard')}>
              Open Workspace
            </Button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onNavigate('signin')}
                className="text-sm font-medium text-[#334155] hover:text-[#0B1F3A] transition-colors whitespace-nowrap shrink-0 cursor-pointer px-2 py-1"
              >
                Sign In
              </button>
              <Button variant="primary" size="md" onClick={() => onNavigate('signup')}>
                Get Started
              </Button>
            </>
          )}
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#D4D8DF] bg-white text-[#0B1F3A] cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden overflow-hidden border-t border-[#E2E5E9] bg-white"
          >
            <nav className="px-4 py-4 space-y-1">
              <button
                type="button"
                onClick={() => scrollToSection('features')}
                className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#1E293B] hover:bg-[#F7F6F2] cursor-pointer"
              >
                Features
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('how-it-works')}
                className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#1E293B] hover:bg-[#F7F6F2] cursor-pointer"
              >
                How It Works
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onNavigate('calculator');
                }}
                className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#1E293B] hover:bg-[#F7F6F2] cursor-pointer"
              >
                Tax Calculator
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onNavigate('advisor');
                }}
                className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#1E293B] hover:bg-[#F7F6F2] cursor-pointer"
              >
                Gani
              </button>
              <div className="pt-3 mt-2 border-t border-[#E2E5E9] flex flex-col gap-2">
                {user ? (
                  <Button
                    variant="primary"
                    fullWidth
                    onClick={() => {
                      setMobileOpen(false);
                      onNavigate('dashboard');
                    }}
                  >
                    Open Workspace
                  </Button>
                ) : (
                  <>
                    <Button
                      variant="outline"
                      fullWidth
                      onClick={() => {
                        setMobileOpen(false);
                        onNavigate('signin');
                      }}
                    >
                      Sign In
                    </Button>
                    <Button
                      variant="primary"
                      fullWidth
                      onClick={() => {
                        setMobileOpen(false);
                        onNavigate('signup');
                      }}
                    >
                      Get Started
                    </Button>
                  </>
                )}
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
