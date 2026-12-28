import { useInspections } from '../../context/InspectionContext';
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  ClipboardPlus,
  Mic,
  History,
  FileText,
  UserCheck,
  Settings,
  HelpCircle,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import { Logo } from '../brand/Logo';
import { useToast } from '../ui/Toast';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { cn } from '../../lib/utils';

interface SidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  mobileOpen,
  onToggleCollapse,
  onCloseMobile,
}) => {
  const { logout, user, autoDemo } = useAuth();
  const { t, language } = useLanguage();
  const {showToast} = useToast();
  const navigate = useNavigate();

  const { records } = useInspections();
  const flags = records.filter(r=>r.effort?.flag).length;
  const primaryNav = [
    { to: '/dashboard', label: t.dashboard, icon: LayoutDashboard },
    { to: '/inspections/new', label: t.newInspection, icon: ClipboardPlus },
    { to: '/effort', label: language==='hi'?'प्रयास जाँच':'Effort Check', icon: ClipboardList, badge: flags ? String(flags) : undefined },
    { to: '/assistant', label: t.aiAssistant, icon: Mic },
    { to: '/history', label: t.history, icon: History },
    { to: '/reports', label: t.reports, icon: FileText },
    { to: '/expert-review', label: t.expertReview, icon: UserCheck, badge: '' },
  ];

  const utilityNav = [
    { to: '/settings', label: t.settings, icon: Settings },
    { to: '/help', label: t.helpSupport, icon: HelpCircle },
  ];

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login', {replace:true});
    } catch {
      showToast(language === 'hi' ? 'लॉग आउट नहीं हुआ। सर्वर जाँचें।' : 'Sign out failed. Check the local server.', 'error');
    }
  };

  const navContent = (isCompact: boolean) => (
    <div className="flex flex-col h-full bg-surface border-r border-line select-none">
      {/* Brand header */}
      <div
        className={cn(
          'h-[72px] shrink-0 flex items-center border-b border-line-subtle px-4',
          isCompact ? 'justify-center' : 'justify-between'
        )}
      >
        <NavLink
          to="/dashboard"
          className="flex items-center min-w-0 focus:outline-none"
          onClick={onCloseMobile}
        >
          <Logo size="sm" showWordmark={!isCompact} showSubtext={false} />
        </NavLink>

        {/* Close button for mobile drawer */}
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label={t.closeNavAria}
          className="lg:hidden p-1.5 rounded-[8px] text-ink-secondary hover:bg-canvas"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Collapse toggle on desktop when expanded */}
        {!isCompact && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={t.collapseSidebarAria}
            title={t.collapseSidebarAria}
            className="hidden lg:inline-flex p-1.5 rounded-[8px] text-ink-muted hover:text-ink hover:bg-canvas transition-colors"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Expand button when collapsed */}
      {isCompact && (
        <div className="hidden lg:flex justify-center pt-3">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={t.expandSidebarAria}
            title={t.expandSidebarAria}
            className="p-2 rounded-[10px] text-ink-secondary hover:text-brand hover:bg-brand-light transition-colors"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Primary navigation */}
      <nav aria-label={t.workspaceSection} className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {!isCompact && (
          <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            {t.workspaceSection}
          </p>
        )}

        {primaryNav.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onCloseMobile}
              title={isCompact ? item.label : undefined}
              className={({ isActive }) =>
                cn(
                  'group flex items-center gap-3 rounded-[12px] text-[14px] font-medium transition-all duration-150',
                  isCompact ? 'justify-center p-2.5' : 'px-3 py-2.5',
                  isActive
                    ? 'bg-brand-light text-brand'
                    : 'text-ink-secondary hover:text-ink hover:bg-canvas'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={cn(
                      'w-[19px] h-[19px] shrink-0 transition-colors',
                      isActive ? 'text-brand' : 'text-ink-secondary group-hover:text-ink'
                    )}
                    strokeWidth={isActive ? 2.2 : 1.85}
                  />
                  {!isCompact && (
                    <span className="truncate flex-1">{item.label}</span>
                  )}
                  {!isCompact && item.badge && (
                    <span
                      className={cn(
                        'px-2 py-0.5 text-[11px] font-semibold rounded-pill leading-none',
                        isActive
                          ? 'bg-brand text-white'
                          : 'bg-brand-light text-brand'
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}

        <div className="pt-5 mt-5 border-t border-line-subtle space-y-1">
          {!isCompact && (
            <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              {t.systemSection}
            </p>
          )}
          {utilityNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onCloseMobile}
                title={isCompact ? item.label : undefined}
                className={({ isActive }) =>
                  cn(
                    'group flex items-center gap-3 rounded-[12px] text-[14px] font-medium transition-all duration-150',
                    isCompact ? 'justify-center p-2.5' : 'px-3 py-2.5',
                    isActive
                      ? 'bg-brand-light text-brand'
                      : 'text-ink-secondary hover:text-ink hover:bg-canvas'
                  )
                }
              >
                <Icon className="w-[19px] h-[19px] shrink-0" strokeWidth={1.85} />
                {!isCompact && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </div>
      </nav>

      {!(autoDemo && user?.isDemo) && <div className="p-3 border-t border-line-subtle shrink-0">
        <button
          type="button"
          onClick={handleLogout}
          title={isCompact ? t.logout : undefined}
          className={cn(
            'w-full flex items-center gap-3 rounded-[12px] text-[14px] font-medium text-ink-secondary hover:text-status-error hover:bg-status-errorBg transition-colors',
            isCompact ? 'justify-center p-2.5' : 'px-3 py-2.5'
          )}
        >
          <LogOut className="w-[19px] h-[19px] shrink-0" strokeWidth={1.85} />
          {!isCompact && <span>{t.logout}</span>}
        </button>
      </div>}
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside
        className={cn(
          'hidden lg:block shrink-0 transition-[width] duration-200 ease-out h-screen sticky top-0 z-30',
          collapsed ? 'w-[76px]' : 'w-[240px]'
        )}
      >
        {navContent(collapsed)}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-ink/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[260px] max-w-[82vw] h-full shadow-elevated">
            {navContent(false)}
          </aside>
        </div>
      )}
    </>
  );
};
