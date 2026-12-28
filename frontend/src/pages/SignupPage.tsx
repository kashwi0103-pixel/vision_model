import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, ShieldCheck, Globe } from 'lucide-react';
import { Logo } from '../components/brand/Logo';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../components/ui/Toast';
import { cn } from '../lib/utils';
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
  const { signup, options } = useAuth();
  const [invite,setInvite]=useState('');
  const { language, setLanguage, t } = useLanguage();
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
      next.name = t.authErrName;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      next.email = t.authErrEmail;
    }
    if (password.length < 8) {
      next.password = t.authErrPassword8;
    }
    if (confirmPassword !== password) {
      next.confirmPassword = t.authErrPasswordMatch;
    }
    if (!acceptTerms) {
      next.terms = t.authErrTerms;
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const [busy, setBusy] = useState(false);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || !validate()) return;
    if (!options.registration || (options.invite && !invite)) {
      showToast(language==='hi'?'पंजीकरण कोड आवश्यक है।':'Registration requires an invitation.', 'error');
      return;
    }
    setBusy(true);
    try {
      await signup(name.trim(), email.trim(), role, password, invite);
      showToast(t.toastAccountCreated, 'success');
      navigate('/dashboard', {replace:true});
    } catch (err) {
      if(err instanceof Error && err.message==='403'){
        showToast(language==='hi'?'पंजीकरण कोड जाँचें।':'Check your registration code.', 'error');
        return;
      }
      const taken = err instanceof Error && err.message === '409';
      showToast(taken
        ? (language === 'hi' ? 'यह ईमेल पहले से पंजीकृत है।' : 'This email already has a local account.')
        : (language === 'hi' ? 'जानकारी और स्थानीय सर्वर जाँचें।' : 'Check your details and local server.'), 'error');
    } finally { setBusy(false); }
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
            {t.authBadgeOnboarding}
          </span>
        </div>

        <div className="relative z-10 my-8">
          <div className="relative rounded-[20px] overflow-hidden border border-white/25 shadow-elevated aspect-[4/3] max-w-[520px]">
            <img
              src={authTechnicianImg}
              alt={t.authTechImgAlt}
              className="w-full h-full object-cover object-[center_18%]"
            />
            <div className="absolute bottom-4 left-4 right-4 bg-white/95 text-ink rounded-[14px] px-4 py-3 flex items-center gap-3 shadow-elevated">
              <div className="w-9 h-9 rounded-[10px] bg-brand-light text-brand flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[13px] font-semibold">{t.authSignupCardTitle}</p>
                <p className="text-[11.5px] text-ink-secondary truncate">{t.authSignupCardDesc}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 max-w-md">
          <h2 className="font-display text-[32px] xl:text-[36px] font-bold leading-tight tracking-tight">
            {t.authHeadlineLine1}
            <br />
            {t.authHeadlineLine2}
          </h2>
          <p className="mt-3 text-[14.5px] text-white/85 leading-relaxed">
            {t.authSignupDesc}
          </p>
        </div>
      </section>

      {/* Right 50% Registration Form */}
      <section className="relative flex flex-col items-center justify-center px-6 py-10 sm:px-10 lg:px-14 bg-surface">
        <div
          className="absolute top-5 right-5 inline-flex items-center h-9 px-1 rounded-[10px] bg-canvas border border-line"
          role="group"
          aria-label={t.selectLanguageAria}
        >
          <Globe className="w-3.5 h-3.5 text-ink-secondary ml-1.5 mr-1" />
          <button
            type="button"
            onClick={() => setLanguage('en')}
            className={cn(
              'px-2 h-7 rounded-[7px] text-[12px] font-semibold transition-colors',
              language === 'en'
                ? 'bg-surface text-brand shadow-sm border border-line/60'
                : 'text-ink-secondary hover:text-ink'
            )}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => setLanguage('hi')}
            className={cn(
              'px-2 h-7 rounded-[7px] text-[12px] font-semibold transition-colors',
              language === 'hi'
                ? 'bg-surface text-brand shadow-sm border border-line/60'
                : 'text-ink-secondary hover:text-ink'
            )}
          >
            हिं
          </button>
        </div>

        <div className="w-full max-w-[440px]">
          <div className="lg:hidden mb-7">
            <Logo size="md" showSubtext />
          </div>

          <div className="mb-6">
            <h1 className="font-display text-[30px] font-bold text-ink tracking-tight">
              {t.authCreateAccount}
            </h1>
            <p className="mt-1.5 text-[14px] text-ink-secondary">
              {options.invite ? (language==='hi'?'पंजीकरण के लिए आमंत्रण कोड दर्ज करें।':'Use the registration code from your workspace administrator.') : t.authSignupSubtitle}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
            {options.invite && <label className="block text-sm">{language==='hi'?'पंजीकरण कोड':'Registration code'}
              <input type="password" autoComplete="off" className="mt-1 w-full border border-line rounded-xl p-3" maxLength={256} value={invite} onChange={e=>setInvite(e.target.value)}/>
            </label>}
            <div>
              <label htmlFor="signup-name" className="block text-[13px] font-medium text-ink mb-1.5">
                {t.authFullName}
              </label>
              <input
                id="signup-name" maxLength={80}
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setErrors((p) => ({ ...p, name: undefined }));
                }}
                placeholder={t.authNamePlaceholder}
                className="w-full h-11 px-3.5 rounded-[12px] border border-line text-[14px] focus:border-brand focus:ring-2 focus:ring-brand/15 outline-none transition"
              />
              {errors.name && <p className="mt-1 text-[12px] text-status-error">{errors.name}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="signup-email" className="block text-[13px] font-medium text-ink mb-1.5">
                  {t.authWorkEmail}
                </label>
                <input
                  id="signup-email" maxLength={254}
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrors((p) => ({ ...p, email: undefined }));
                  }}
                  placeholder={t.authEmailPlaceholder}
                  className="w-full h-11 px-3.5 rounded-[12px] border border-line text-[14px] focus:border-brand focus:ring-2 focus:ring-brand/15 outline-none transition"
                />
                {errors.email && <p className="mt-1 text-[12px] text-status-error">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="signup-role" className="block text-[13px] font-medium text-ink mb-1.5">
                  {t.authWorkspaceRole}
                </label>
                <select
                  id="signup-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full h-11 px-3 rounded-[12px] border border-line bg-surface text-[14px] focus:border-brand focus:ring-2 focus:ring-brand/15 outline-none transition"
                >
                  <option value="Field Inspector">{t.authRoleInspector}</option>
                  <option value="Expert Reviewer">{t.authRoleReviewer}</option>
                  <option value="Hub Supervisor">{t.authRoleSupervisor}</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="signup-password" className="block text-[13px] font-medium text-ink mb-1.5">
                {t.authPassword}
              </label>
              <div className="relative">
                <input
                  id="signup-password" maxLength={256} autoComplete="new-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrors((p) => ({ ...p, password: undefined }));
                  }}
                  placeholder={t.authMinCharsPlaceholder}
                  className="w-full h-11 pl-3.5 pr-11 rounded-[12px] border border-line text-[14px] focus:border-brand focus:ring-2 focus:ring-brand/15 outline-none transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? t.authHidePassword : t.authShowPassword}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-secondary hover:text-ink p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-[12px] text-status-error">{errors.password}</p>}
            </div>

            <div>
              <label htmlFor="signup-confirm" className="block text-[13px] font-medium text-ink mb-1.5">
                {t.authConfirmPassword}
              </label>
              <input
                id="signup-confirm" maxLength={256} autoComplete="new-password"
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setErrors((p) => ({ ...p, confirmPassword: undefined }));
                }}
                placeholder={t.authReenterPasswordPlaceholder}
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
                <span>{t.authTermsText}</span>
              </label>
              {errors.terms && <p className="mt-1 text-[12px] text-status-error">{errors.terms}</p>}
            </div>

            <div className="pt-2">
              <Button
                type="submit" isLoading={busy}
                fullWidth
                size="lg"
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                {t.authCreateAccount}
              </Button>
            </div>
          </form>

          <p className="mt-6 text-center text-[14px] text-ink-secondary">
            {t.authAlreadyRegistered}{' '}
            <Link
              to="/login"
              className="font-semibold text-brand hover:text-brand-hover transition-colors"
            >
              {t.authSignIn}
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
};
