import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, ShieldCheck, CheckCircle2, Globe } from 'lucide-react';
import { motion } from 'framer-motion';
import { Logo } from '../components/brand/Logo';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../components/ui/Toast';
import { cn } from '../lib/utils';
import authTechnicianImg from '../assets/auth-technician.jpg';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { loginWithEmail, loginDemo, options } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [busy, setBusy] = useState(false);
  const from = useLocation().state?.from;
  const target = typeof from === 'string' && /^\/[a-z-]/.test(from) ? from : '/dashboard';

  const validate = () => {
    const next: { email?: string; password?: string } = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      next.email = t.authErrEmail;
    }
    if (!password || password.length < 8) {
      next.password = t.authErrPassword8;
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  async function signIn(demo: boolean) {
    if (busy || (!demo && !validate())) return;
    setBusy(true);
    try {
      if (demo) await loginDemo();
      else await loginWithEmail(email.trim(), password, remember);
      showToast(demo ? t.toastQuickSignedIn : t.toastSignedIn, 'success');
      navigate(target, {replace:true});
    } catch (err) {
      const invalid = err instanceof Error && err.message === '401';
      showToast(invalid
        ? (language === 'hi' ? 'ईमेल या पासवर्ड गलत है।' : 'Incorrect email or password.')
        : (language === 'hi' ? 'स्थानीय सर्वर की जाँच करें।' : 'Check the local server and try again.'), 'error');
    } finally { setBusy(false); }
  }

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-2 bg-surface">
      {/* Left 50% Branded Visual Panel */}
      <section className="relative hidden lg:flex flex-col justify-between bg-brand p-10 xl:p-14 overflow-hidden text-white">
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
            {t.authBadgePlatform}
          </span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 my-8"
        >
          <div className="relative rounded-[20px] overflow-hidden border border-white/25 shadow-elevated bg-white/10 aspect-[4/3] max-w-[520px]">
            <img
              src={authTechnicianImg}
              alt={t.authTechImgAlt}
              className="w-full h-full object-cover object-[center_18%]"
            />
            <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-sm text-ink rounded-[14px] px-4 py-3 flex items-center gap-3 shadow-elevated">
              <div className="w-9 h-9 rounded-[10px] bg-brand-light text-brand flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[13px] font-semibold truncate">{t.authCardTitle}</p>
                <p className="text-[11.5px] text-ink-secondary truncate">{t.authCardDesc}</p>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="relative z-10 max-w-md">
          <h2 className="font-display text-[32px] xl:text-[36px] font-bold leading-tight tracking-tight">
            {t.authHeadlineLine1}
            <br />
            {t.authHeadlineLine2}
          </h2>
          <p className="mt-3 text-[14.5px] text-white/85 leading-relaxed">
            {t.authLoginDesc}
          </p>
          <div className="mt-5 flex flex-wrap gap-4 text-[12.5px] text-white/90 font-medium">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> {t.authFeatureCapture}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> {t.authFeatureVoice}
            </span>
          </div>
        </div>
      </section>

      {/* Right 50% Authentication Form Panel */}
      <section className="relative flex flex-col items-center justify-center px-6 py-12 sm:px-10 lg:px-14 bg-surface">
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

        <div className="w-full max-w-[420px]">
          <div className="lg:hidden mb-8">
            <Logo size="md" showSubtext />
          </div>

          <div className="mb-7">
            <h1 className="font-display text-[30px] font-bold text-ink tracking-tight">
              {t.authWelcomeBack}
            </h1>
            <p className="mt-1.5 text-[14.5px] text-ink-secondary">
              {options.demo ? t.authSignInDesc : (language==='hi'?'अपने खाते से लॉग इन करें।':'Sign in to your inspection workspace.')}
            </p>
          </div>

            <form onSubmit={e => { e.preventDefault(); void signIn(false); }} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-[13px] font-medium text-ink mb-1.5"
                >
                  {t.authWorkEmail}
                </label>
                <input
                  id="login-email" autoComplete="username" maxLength={254}
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  placeholder={t.authEmailPlaceholder}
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
                  {t.authPassword}
                </label>
                <div className="relative">
                  <input
                    id="login-password" autoComplete="current-password" maxLength={256}
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setErrors((prev) => ({ ...prev, password: undefined }));
                    }}
                    placeholder={t.authPasswordPlaceholder}
                    className="w-full h-11 pl-3.5 pr-11 rounded-[12px] border border-line bg-surface text-[14px] text-ink placeholder:text-ink-muted focus:border-brand focus:ring-2 focus:ring-brand/15 outline-none transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? t.authHidePassword : t.authShowPassword}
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
                  {t.authRememberMe}
                </label>
              </div>

              <div className="pt-2 space-y-3">
                <Button
                  type="submit" disabled={busy}
                  fullWidth
                  size="lg"
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  {t.authLogIn}
                </Button>

                {options.demo && <><div className="relative py-1">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-line" />
                  </div>
                  <div className="relative flex justify-center text-[12px]">
                    <span className="px-3 bg-surface text-ink-muted">{t.authOrQuickAccess}</span>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="soft"
                  fullWidth
                  size="md"
                  disabled={busy} onClick={() => void signIn(true)}
                >
                  {t.authQuickSignIn}
                </Button></>}
              </div>
            </form>
          {options.registration && <p className="mt-7 text-center text-[14px] text-ink-secondary">
            {t.authNoAccount}{' '}
            <Link
              to="/signup"
              className="font-semibold text-brand hover:text-brand-hover transition-colors"
            >
              {t.authCreateAccount}
            </Link>
          </p>}

          <p className="mt-6 text-center text-[12px] text-ink-muted leading-relaxed">
            {t.authFooterNote}
          </p>
        </div>
      </section>
    </div>
  );
};
