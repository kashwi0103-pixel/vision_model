import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, ShieldCheck, Info } from 'lucide-react';
import { Logo } from '../components/brand/Logo';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';
import authTechnicianImg from '../assets/auth-technician.jpg';

interface FormErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  terms?: string;
}

export const SignupPage: React.FC = () => {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Field Inspector');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const validate = () => {
    const next: FormErrors = {};
    if (name.trim().length < 2) {
      next.name = 'Please enter your full name.';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      next.email = 'Please enter a valid work email address.';
    }
    if (password.length < 8) {
      next.password = 'Use at least 8 characters.';
    }
    if (confirmPassword !== password) {
      next.confirmPassword = 'Passwords do not match.';
    }
    if (!acceptTerms) {
      next.terms = 'Please acknowledge the demonstration workspace notice.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    signup(name, email.trim(), role);
    showToast('Demo account created locally. Welcome to AutoCheck Pro!', 'success');
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-2 bg-surface">
      {/* Left 50% Branded Visual Panel */}
      <section className="relative hidden lg:flex flex-col justify-between bg-brand p-10 xl:p-14 overflow-hidden text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -right-28 w-[380px] h-[380px] rounded-full border-[42px] border-white/10"
        />
        <div className="relative z-10 flex items-center justify-between">
          <Logo variant="white" size="md" showSubtext />
          <span className="text-[12px] font-medium px-3 py-1.5 rounded-pill bg-white/15 border border-white/20">
            Field Worker Onboarding
          </span>
        </div>

        <div className="relative z-10 my-8">
          <div className="relative rounded-[20px] overflow-hidden border border-white/25 shadow-elevated aspect-[4/3] max-w-[520px]">
            <img
              src={authTechnicianImg}
              alt="Field inspector evaluating a modern scooter with tablet software"
              className="w-full h-full object-cover object-[center_18%]"
            />
            <div className="absolute bottom-4 left-4 right-4 bg-white/95 text-ink rounded-[14px] px-4 py-3 flex items-center gap-3 shadow-elevated">
              <div className="w-9 h-9 rounded-[10px] bg-brand-light text-brand flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[13px] font-semibold">Built for Every Field Worker</p>
                <p className="text-[11.5px] text-ink-secondary truncate">
                  Clear guided capture checklists &amp; multilingual support
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 max-w-md">
          <h2 className="font-display text-[32px] xl:text-[36px] font-bold leading-tight tracking-tight">
            Smarter Inspections.
            <br />
            Better Decisions.
          </h2>
          <p className="mt-3 text-[14.5px] text-white/85 leading-relaxed">
            Set up your local inspector profile to explore guided evidence
            capture, ROI selection, and review-ready report generation.
          </p>
        </div>
      </section>

      {/* Right 50% Registration Form */}
      <section className="flex flex-col items-center justify-center px-6 py-10 sm:px-10 lg:px-14 bg-surface">
        <div className="w-full max-w-[440px]">
          <div className="lg:hidden mb-7">
            <Logo size="md" showSubtext />
          </div>

          <div className="mb-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-pill bg-brand-light text-brand text-[12px] font-medium mb-3.5">
              <Info className="w-3.5 h-3.5" />
              Demo Registration · Stored locally in browser
            </div>
            <h1 className="font-display text-[30px] font-bold text-ink tracking-tight">
              Create Account
            </h1>
            <p className="mt-1.5 text-[14px] text-ink-secondary">
              Register your inspector profile for the AutoCheck Pro workspace.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
            <div>
              <label htmlFor="signup-name" className="block text-[13px] font-medium text-ink mb-1.5">
                Full Name
              </label>
              <input
                id="signup-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setErrors((p) => ({ ...p, name: undefined }));
                }}
                placeholder="e.g. Priya Verma"
                className="w-full h-11 px-3.5 rounded-[12px] border border-line text-[14px] focus:border-brand focus:ring-2 focus:ring-brand/15 outline-none transition"
              />
              {errors.name && <p className="mt-1 text-[12px] text-status-error">{errors.name}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="signup-email" className="block text-[13px] font-medium text-ink mb-1.5">
                  Work Email
                </label>
                <input
                  id="signup-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrors((p) => ({ ...p, email: undefined }));
                  }}
                  placeholder="name@hub.com"
                  className="w-full h-11 px-3.5 rounded-[12px] border border-line text-[14px] focus:border-brand focus:ring-2 focus:ring-brand/15 outline-none transition"
                />
                {errors.email && <p className="mt-1 text-[12px] text-status-error">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="signup-role" className="block text-[13px] font-medium text-ink mb-1.5">
                  Workspace Role
                </label>
                <select
                  id="signup-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full h-11 px-3 rounded-[12px] border border-line bg-surface text-[14px] focus:border-brand focus:ring-2 focus:ring-brand/15 outline-none transition"
                >
                  <option>Field Inspector</option>
                  <option>Expert Reviewer</option>
                  <option>Hub Supervisor</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="signup-password" className="block text-[13px] font-medium text-ink mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrors((p) => ({ ...p, password: undefined }));
                  }}
                  placeholder="Minimum 8 characters"
                  className="w-full h-11 pl-3.5 pr-11 rounded-[12px] border border-line text-[14px] focus:border-brand focus:ring-2 focus:ring-brand/15 outline-none transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-secondary hover:text-ink p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-[12px] text-status-error">{errors.password}</p>}
            </div>

            <div>
              <label htmlFor="signup-confirm" className="block text-[13px] font-medium text-ink mb-1.5">
                Confirm Password
              </label>
              <input
                id="signup-confirm"
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setErrors((p) => ({ ...p, confirmPassword: undefined }));
                }}
                placeholder="Re-enter password"
                className="w-full h-11 px-3.5 rounded-[12px] border border-line text-[14px] focus:border-brand focus:ring-2 focus:ring-brand/15 outline-none transition"
              />
              {errors.confirmPassword && (
                <p className="mt-1 text-[12px] text-status-error">{errors.confirmPassword}</p>
              )}
            </div>

            <div className="pt-1">
              <label className="inline-flex items-start gap-2.5 text-[13px] text-ink-secondary cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={acceptTerms}
                  onChange={(e) => {
                    setAcceptTerms(e.target.checked);
                    setErrors((p) => ({ ...p, terms: undefined }));
                  }}
                  className="mt-0.5 w-4 h-4 rounded accent-[#FF5C00]"
                />
                <span>
                  I understand this account operates in local demonstration mode
                  until connected to a backend authentication server.
                </span>
              </label>
              {errors.terms && <p className="mt-1 text-[12px] text-status-error">{errors.terms}</p>}
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                fullWidth
                size="lg"
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Create Demo Account
              </Button>
            </div>
          </form>

          <p className="mt-6 text-center text-[14px] text-ink-secondary">
            Already registered?{' '}
            <Link
              to="/login"
              className="font-semibold text-brand hover:text-brand-hover transition-colors"
            >
              Sign In
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
};
