import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, ArrowLeft, CheckCircle2, Eye, EyeOff, Info } from 'lucide-react';
import NightSceneBacklit from '../components/ui/NightSceneBacklit';
import { Button } from '../components/ui/Button';
import { TextField } from '../components/ui/InputField';
import { authService } from '../services/api';
import type { AppRoute, DemoUser } from '../types/tax';

interface AuthPageProps {
  mode: 'signin' | 'signup';
  onNavigate: (route: AppRoute) => void;
  onAuthenticated: (user: DemoUser) => void;
}

export function AuthPage({ mode, onNavigate, onAuthenticated }: AuthPageProps) {
  const isSignUp = mode === 'signup';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
  }>({});
  const [formError, setFormError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const validate = () => {
    const errors: { name?: string; email?: string; password?: string } = {};
    if (isSignUp && name.trim().length < 2) {
      errors.name = 'Please enter your full name (at least 2 characters).';
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      errors.email = 'Enter a valid email address (for example, name@example.com).';
    }
    const minLen = isSignUp ? 8 : 6;
    if (password.length < minLen) {
      errors.password = `Password must be at least ${minLen} characters.`;
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSuccessMsg('');
    if (!validate()) return;

    setIsLoading(true);
    try {
      const response = isSignUp
        ? await authService.signUp({ name, email, password })
        : await authService.signIn({ email, password });

      setSuccessMsg(
        isSignUp
          ? 'Simulated demo account created. Redirecting to your tax workspace…'
          : 'Signed in to your simulated demo session. Redirecting…'
      );
      setTimeout(() => {
        onAuthenticated(response.data);
      }, 650);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to complete demo sign-in.');
    } finally {
      setIsLoading(false);
    }
  };

  const fillDemoCredentials = () => {
    setFormError('');
    setFieldErrors({});
    if (isSignUp) setName('Ananya Rao');
    setEmail('ananya.demo@example.com');
    setPassword('DemoPass2026');
  };

  return (
    <div className="auth-page min-h-screen flex flex-col">
      <div className="auth-art" aria-hidden="true">
        <NightSceneBacklit background="#071326" blossomColor="#69a2ff" direction="left" glow={75}
          petals={40} wind={20} speed={55} scale={90} advanced={{flowers: 4000, grain: 2}} />
      </div>
      <header className="px-4 sm:px-8 h-16 flex items-center justify-between border-b border-[#E2E5E9] bg-[#0b1f3a]/85 text-white relative z-10">
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#c2cee2] hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>
        <div className="flex items-center gap-2">
          <img src="/fia-logo.png" alt="FIA logo" className="w-10 h-8 rounded object-contain" />
          <span className="font-[var(--font-display)] text-sm font-bold text-white">
            FIA - Financial intelligence agency
          </span>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center p-4 sm:p-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 rounded-2xl border border-[#DCE1E8] bg-white overflow-hidden shadow-[0_18px_45px_-26px_rgba(11,31,58,0.2)]"
        >
          {/* Left informational panel */}
          <div className="lg:col-span-5 bg-[#0B1F3A] text-white p-7 sm:p-9 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-[#A7F3D0]">FY 2025–26 Workspace</p>
              <h1 className="mt-3 font-[var(--font-display)] text-2xl font-bold tracking-tight">
                {isSignUp
                  ? 'Create your FIA workspace'
                  : 'Welcome back to FIA'}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-white/75">
                Compare tax regimes, explore deductions, and return to your saved reports whenever you need them.
              </p>
            </div>

            <div className="mt-8 rounded-xl border border-white/15 bg-white/6 p-4 text-xs leading-relaxed text-white/80">
              <div className="flex items-start gap-2.5">
                <Info className="w-4 h-4 text-[#A7F3D0] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-white">About this demo</p>
                  <p className="mt-1 text-white/70">
                    Your demo profile stays in this browser. Please use sample details and avoid a real password.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-7 p-7 sm:p-10">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-xl font-semibold text-[#0B1F3A]">
                {isSignUp ? 'Sign Up' : 'Sign In'}
              </h2>
              <button
                type="button"
                onClick={fillDemoCredentials}
                className="text-xs font-medium text-[#047857] hover:text-[#065F46] cursor-pointer"
              >
                Use sample details
              </button>
            </div>
            <p className="mt-1 text-sm text-[#64748B]">
              {isSignUp
                ? 'Try the full workflow with a local simulated profile.'
                : 'Enter any valid email and 6+ character password for the demo flow.'}
            </p>

            {formError && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-3 text-sm text-[#991B1B]"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            {successMsg && (
              <div
                role="status"
                className="mt-5 flex items-start gap-2.5 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-3 text-sm text-[#065F46]"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              {isSignUp && (
                <TextField
                  label="Full name"
                  type="text"
                  autoComplete="name"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: undefined }));
                  }}
                  error={fieldErrors.name}
                />
              )}

              <TextField
                label="Email address"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
                }}
                error={fieldErrors.email}
              />

              <TextField
                label="Password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={isSignUp ? 'new-password' : 'current-password'}
                placeholder={isSignUp ? 'Minimum 8 characters' : 'Minimum 6 characters'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: undefined }));
                }}
                error={fieldErrors.password}
                rightAdornment={
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="p-2 text-[#64748B] hover:text-[#0B1F3A] rounded-md cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                }
              />

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  fullWidth
                  isLoading={isLoading}
                >
                  {isSignUp ? 'Create Demo Account' : 'Sign In to Workspace'}
                </Button>
              </div>
            </form>

            <div className="mt-6 pt-5 border-t border-[#E2E5E9] flex flex-wrap items-center justify-between gap-3 text-sm">
              <p className="text-[#64748B]">
                {isSignUp ? 'Already have a demo profile?' : 'New to FIA - Financial intelligence agency?'}{' '}
                <button
                  type="button"
                  onClick={() => {
                    setFieldErrors({});
                    setFormError('');
                    setSuccessMsg('');
                    onNavigate(isSignUp ? 'signin' : 'signup');
                  }}
                  className="font-semibold text-[#0B1F3A] hover:text-[#059669] cursor-pointer"
                >
                  {isSignUp ? 'Sign In' : 'Sign Up'}
                </button>
              </p>
              <button
                type="button"
                onClick={() => onNavigate('calculator')}
                className="text-xs font-medium text-[#475569] hover:text-[#0B1F3A] cursor-pointer"
              >
                Continue without signing in →
              </button>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
