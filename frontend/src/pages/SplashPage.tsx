import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Logo } from '../components/brand/Logo';
import { useLanguage } from '../context/LanguageContext';

export const SPLASH_SEEN_KEY = 'autocheck_pro_splash_seen';

export const SplashPage: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  useEffect(() => {
    const alreadySeen = window.sessionStorage.getItem(SPLASH_SEEN_KEY) === 'true';
    if (alreadySeen) {
      navigate('/login', { replace: true });
      return;
    }

    const timer = window.setTimeout(() => {
      window.sessionStorage.setItem(SPLASH_SEEN_KEY, 'true');
      navigate('/login', { replace: true });
    }, 2200);

    return () => window.clearTimeout(timer);
  }, [navigate]);

  const handleSkip = () => {
    window.sessionStorage.setItem(SPLASH_SEEN_KEY, 'true');
    navigate('/login', { replace: true });
  };

  return (
    <main className="relative min-h-screen w-full bg-brand flex flex-col items-center justify-center overflow-hidden px-6">
      {/* Subtle geometric brand watermark arcs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 -right-40 w-[520px] h-[520px] rounded-full border-[56px] border-white/[0.06]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 -left-44 w-[580px] h-[580px] rounded-full border-[64px] border-white/[0.06]"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex flex-col items-center text-center"
      >
        <Logo variant="white" size="xl" showWordmark={false} className="mb-6" />

        <h1 className="font-display text-[40px] md:text-[48px] font-bold tracking-tight text-white leading-tight">
          AutoCheck Pro
        </h1>
        <p className="mt-2.5 text-[15px] md:text-[16px] text-white/85 font-medium tracking-wide">
          {t.splashSubtitle}
        </p>

        {/* Minimal loading bar */}
        <div className="mt-10 w-48 h-1.5 rounded-full bg-white/25 overflow-hidden">
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '0%' }}
            transition={{ duration: 2.0, ease: [0.4, 0, 0.2, 1] }}
            className="h-full w-full rounded-full bg-white"
          />
        </div>

        <p className="mt-4 text-[12px] text-white/75 tracking-wider uppercase font-medium">
          {t.splashTagline}
        </p>
      </motion.div>

      <button
        type="button"
        onClick={handleSkip}
        className="absolute bottom-8 right-8 text-[13px] font-medium text-white/80 hover:text-white transition-colors px-3 py-1.5 rounded-[10px] hover:bg-white/10"
      >
        {t.skipIntro}
      </button>
    </main>
  );
};
