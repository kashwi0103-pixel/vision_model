import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Settings, HelpCircle, Globe } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { useLanguage } from '../context/LanguageContext';
import { cn } from '../lib/utils';

interface WorkspaceInfoPageProps {
  kind: 'settings' | 'help';
}

export const PlaceholderPage: React.FC<WorkspaceInfoPageProps> = ({ kind }) => {
  const navigate = useNavigate();
  const { language, setLanguage, t } = useLanguage();

  const isSettings = kind === 'settings';
  const Icon = isSettings ? Settings : HelpCircle;
  const title = isSettings ? t.settingsTitle : t.helpTitle;
  const description = isSettings ? t.settingsDescription : t.helpDescription;
  const sectionLabel = isSettings ? t.settingsSectionStatus : t.helpSectionGuide;
  const items = isSettings
    ? [t.settingsItem1, t.settingsItem2, t.settingsItem3]
    : [t.helpItem1, t.helpItem2, t.helpItem3];

  return (
    <Card padding="lg" className="max-w-2xl">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-[14px] bg-brand-light text-brand flex items-center justify-center shrink-0">
          <Icon className="w-6 h-6" />
        </div>
        <div className="min-w-0 flex-1">
          <Badge tone="orange" dot className="mb-3">
            {t.workspaceBadge}
          </Badge>
          <h2 className="font-display text-[22px] font-bold text-ink tracking-tight">
            {title}
          </h2>
          <p className="mt-2 text-[14.5px] text-ink-secondary leading-relaxed">
            {description}
          </p>

          {isSettings && (
            <div className="mt-5 p-4 rounded-[14px] bg-canvas border border-line flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-[10px] bg-brand-light text-brand flex items-center justify-center shrink-0">
                  <Globe className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[13.5px] font-semibold text-ink">
                    {t.settingsLanguageLabel}
                  </p>
                  <p className="text-[12px] text-ink-secondary">
                    {t.settingsLanguageDesc}
                  </p>
                </div>
              </div>
              <div
                className="inline-flex items-center p-1 rounded-[10px] bg-surface border border-line"
                role="group"
                aria-label={t.selectLanguageAria}
              >
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={cn(
                    'px-3 py-1.5 rounded-[7px] text-[12.5px] font-semibold transition-colors',
                    language === 'en'
                      ? 'bg-brand text-white'
                      : 'text-ink-secondary hover:text-ink'
                  )}
                >
                  {t.settingsLangEnglish}
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('hi')}
                  className={cn(
                    'px-3 py-1.5 rounded-[7px] text-[12.5px] font-semibold transition-colors',
                    language === 'hi'
                      ? 'bg-brand text-white'
                      : 'text-ink-secondary hover:text-ink'
                  )}
                >
                  {t.settingsLangHindi}
                </button>
              </div>
            </div>
          )}

          <div className="mt-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-3">
              {sectionLabel}
            </p>
            <ul className="space-y-2 text-[13.5px] text-ink">
              {items.map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-7">
            <Button
              type="button"
              variant="outline"
              leftIcon={<ArrowLeft className="w-4 h-4" />}
              onClick={() => navigate('/dashboard')}
            >
              {t.backToDashboard}
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
};
