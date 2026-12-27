import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, ShieldCheck, CheckCircle2, Info } from 'lucide-react';
import { motion } from 'framer-motion';
import { Logo } from '../components/brand/Logo';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';
import authTechnicianImg from '../assets/auth-technician.jpg';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { loginWithEmail, loginDemo } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('rohan.sharma@autocheck.demo');
  const [password, setPassword] = useState('demo1234');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [showForgot, setShowForgot] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);

  const validate = () => {
    const next: { email?: string; password?: string } = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      next.email = 'Please enter a valid work email address.';
    }
    if (!password || password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    loginWithEmail(email.trim(), remember);
    showToast('Signed in using local demo authentication.', 'success');
    navigate('/dashboard');
  };

  const handleDemoAccess = () => {
    loginDemo();
    showToast('Entered Demonstration Mode as Rohan Sharma (Field Inspector).', 'info');
    navigate('/dashboard');
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErrors({ email: 'Enter your registered email to preview reset flow.' });
      return;
    }
    setForgotSent(true);
    showToast('Demo password reset preview sent (no live email dispatched).', 'info');
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-2 bg-surface">
      {/* Left 50% Branded Visual Panel */}
      <section className="relative hidden lg:flex flex-col justify-between bg-brand p-10 xl:p-14 overflow-hidden text-white">
        {/* Subtle geometric shapes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -right-28 w-[380px] h-[380px] rounded-full border-[42px] border-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-12 -left-24 w-[280px] h-[280px] rounded-full bg-white/[0.06]"
        />

        <div className="relative z-10 flex items-center justify-between">
          <Logo variant="white" size="md" showSubtext />
          <span className="text-[12px] font-medium px-3 py-1.5 rounded-pill bg-white/15 border border-white/20">
            EY Techathon 7.0
          </span>
        </div>

        {/* Center editorial image card */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 my-8"
        >
          <div className="relative rounded-[20px] overflow-hidden border border-white/25 shadow-elevated bg-white/10 aspect-[4/3] max-w-[520px]">
            <img
              src={authTechnicianImg}
              alt="Field technician inspecting a modern electric scooter with a digital tablet"
              className="w-full h-full object-cover object-[center_18%]"
            />
            <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-sm text-ink rounded-[14px] px-4 py-3 flex items-center gap-3 shadow-elevated">
              <div className="w-9 h-9 rounded-[10px] bg-brand-light text-brand flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[13px] font-semibold truncate">
                  Evidence-First AI Workflow
                </p>
                <p className="text-[11.5px] text-ink-secondary truncate">
                  DINOv2 visual comparison · Human-in-the-loop review
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Bottom brand headline */}
        <div className="relative z-10 max-w-md">
          <h2 className="font-display text-[32px] xl:text-[36px] font-bold leading-tight tracking-tight">
            Smarter Inspections.
            <br />
            Better Decisions.
          </h2>
          <p className="mt-3 text-[14.5px] text-white/85 leading-relaxed">
            AutoCheck Pro helps field workers capture clean vehicle evidence,
            highlight unconfirmed visual anomalies, and prepare review-ready
            service reports faster.
          </p>
          <div className="mt-5 flex flex-wrap gap-4 text-[12.5px] text-white/90 font-medium">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Guided Part Capture
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> EN / HI Voice Copilot
            </span>
          </div>
        </div>
      </section>

      {/* Right 50% Authentication Form Panel */}
      <section className="flex flex-col items-center justify-center px-6 py-12 sm:px-10 lg:px-14 bg-surface">
        <div className="w-full max-w-[420px]">
          <div className="lg:hidden mb-8">
            <Logo size="md" showSubtext />
          </div>

          <div className="mb-7">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-pill bg-brand-light text-brand text-[12px] font-medium mb-4">
              <Info className="w-3.5 h-3.5" />
              Demo Authentication · No backend connected
            </div>
            <h1 className="font-display text-[30px] font-bold text-ink tracking-tight">
              {showForgot ? 'Reset Password' : 'Welcome Back'}
            </h1>
            <p className="mt-1.5 text-[14.5px] text-ink-secondary">
              {showForgot
                ? 'Enter your email address to preview the password reset workflow.'
                : 'Sign in to access your AutoCheck Pro inspection workspace.'}
            </p>
          </div>

          {!showForgot ? (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-[13px] font-medium text-ink mb-1.5"
                >
                  Work Email
                </label>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  placeholder="name@company.com"
                  className="w-full h-11 px-3.5 rounded-[12px] border border-line bg-surface text-[14px] text-ink placeholder:text-ink-muted focus:border-brand focus:ring-2 focus:ring-brand/15 outline-none transition"
                />
                {errors.email && (
                  <p className="mt-1.5 text-[12.5px] text-status-error">{errors.email}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-[13px] font-medium text-ink mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setErrors((prev) => ({ ...prev, password: undefined }));
                    }}
                    placeholder="Enter your password"
                    className="w-full h-11 pl-3.5 pr-11 rounded-[12px] border border-line bg-surface text-[14px] text-ink placeholder:text-ink-muted focus:border-brand focus:ring-2 focus:ring-brand/15 outline-none transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-secondary hover:text-ink p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1.5 text-[12.5px] text-status-error">{errors.password}</p>
                )}
              </div>

              <div className="flex items-center justify-between pt-0.5">
                <label className="inline-flex items-center gap-2 text-[13.5px] text-ink-secondary cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#FF5C00] border-line"
                  />
                  Remember me
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setShowForgot(true);
                    setForgotSent(false);
                  }}
                  className="text-[13.5px] font-medium text-brand hover:text-brand-hover transition-colors"
                >
                  Forgot password?
                </button>
              </div>

              <div className="pt-2 space-y-3">
                <Button
                  type="submit"
                  fullWidth
                  size="lg"
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Log In
                </Button>

                <div className="relative py-1">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-line" />
                  </div>
                  <div className="relative flex justify-center text-[12px]">
                    <span className="px-3 bg-surface text-ink-muted">or quick preview</span>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="soft"
                  fullWidth
                  size="md"
                  onClick={handleDemoAccess}
                >
                  Continue with Demo Access
                </Button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="forgot-email"
                  className="block text-[13px] font-medium text-ink mb-1.5"
                >
                  Work Email
                </label>
                <input
                  id="forgot-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrors({});
                  }}
                  placeholder="name@company.com"
                  className="w-full h-11 px-3.5 rounded-[12px] border border-line bg-surface text-[14px] text-ink focus:border-brand focus:ring-2 focus:ring-brand/15 outline-none transition"
                />
                {errors.email && (
                  <p className="mt-1.5 text-[12.5px] text-status-error">{errors.email}</p>
                )}
              </div>

              {forgotSent && (
                <div className="p-3.5 rounded-[12px] bg-status-successBg border border-emerald-200 text-[13px] text-emerald-800">
                  Demo reset preview confirmed for <strong>{email}</strong>. Connect a backend
                  auth service to send real reset links.
                </div>
              )}

              <Button type="submit" fullWidth size="lg">
                Send Reset Link
              </Button>
              <Button
                type="button"
                variant="ghost"
                fullWidth
                onClick={() => setShowForgot(false)}
              >
                Back to Sign In
              </Button>
            </form>
          )}

          <p className="mt-7 text-center text-[14px] text-ink-secondary">
            Don&apos;t have an account?{' '}
            <Link
              to="/signup"
              className="font-semibold text-brand hover:text-brand-hover transition-colors"
            >
              Create Account
            </Link>
          </p>

          <p className="mt-6 text-center text-[12px] text-ink-muted leading-relaxed">
            Local demo session only — no inspection images or credentials leave
            your browser in demonstration mode.
          </p>
        </div>
      </section>
    </div>
  );
};
