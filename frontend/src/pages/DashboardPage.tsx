import React, { useMemo } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import {
  ClipboardCheck,
  ClipboardList,
  Clock,
  RotateCcw,
  Camera,
  Mic,
  FileText,
  ArrowRight,
  ChevronRight,
  Upload,
  AlertTriangle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { motion } from 'framer-motion';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge, type BadgeTone } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { useLanguage } from '../context/LanguageContext';
import { localizeDateTime, localizeTerm } from '../i18n/translations';
import { reviewState, useInspections } from '../context/InspectionContext';
import { visionBase } from '../services/api/visionBase';
import heroScooterImg from '../assets/hero-scooter.jpg';
import type { LayoutOutletContext } from '../components/layout/AppLayout';
import type { RecordStatus } from '../types/inspection';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { language, t } = useLanguage();
  const { searchQuery } = useOutletContext<LayoutOutletContext>();

  const recordBadgeMeta: Record<RecordStatus, { label: string; tone: BadgeTone }> = {
    completed: { label: t.statusCompleted, tone: 'success' },
    pending_review: { label: t.statusReviewRequired, tone: 'orange' },
    retake_required: { label: t.statusNeedsRecapture, tone: 'warning' },
    draft: { label: t.statusDraft, tone: 'neutral' },
  };

  const {records, loading, error, reload} = useInspections();
  const rows = useMemo(() => records.filter(item => item.mode === 'real').map(item => ({
    id: item.job_id,
    code: item.job_id.slice(0,8).toUpperCase(),
    partLabel: localizeTerm(item.part, language),
    model: item.result?.pipeline_version || localizeTerm(item.state, language),
    assignedWorker: item.inspector || '—',
    dateTime: item.created,
    state: item.state,
    thumbnail: visionBase + '/vision/evidence/' + item.evidence_id,
    recordStatus: reviewState(item),
  })), [records, language]);
  const pending = rows.filter(row => row.recordStatus === 'pending_review');
  const filteredInspections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rows.filter(item => [item.id,item.partLabel,item.model,item.assignedWorker]
      .some(field => field.toLowerCase().includes(q))).slice(0, q ? undefined : 6);
  }, [rows,searchQuery]);
  const activityData = useMemo(() => Array.from({length:7}, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - 6 + i);
    const daily = rows.filter(r => new Date(r.dateTime).toDateString()===date.toDateString());
    return {
      day: date.toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-IN', {weekday:'short'}),
      completed: daily.filter(r => r.recordStatus==='completed').length,
      pendingReview: daily.filter(r => r.recordStatus==='pending_review').length,
      retakes: daily.filter(r => r.recordStatus==='retake_required').length,
    };
  }), [rows, language]);

  const kpiCards = [
    {
      label: t.kpiTotal,
      value: rows.length,
      meta: t.kpiTotalMeta,
      icon: ClipboardList,
      iconBg: 'bg-brand-light text-brand',
    },
    {
      label: t.kpiCompleted,
      value: rows.filter(r => r.recordStatus==='completed').length,
      meta: t.kpiCompletedMeta,
      icon: ClipboardCheck,
      iconBg: 'bg-status-successBg text-status-success',
    },
    {
      label: t.kpiPending,
      value: pending.length,
      meta: t.kpiPendingMeta,
      icon: Clock,
      iconBg: 'bg-status-warningBg text-amber-600',
    },
    {
      label: t.kpiRetakes,
      value: rows.filter(r => r.recordStatus==='retake_required').length,
      meta: t.kpiRetakesMeta,
      icon: RotateCcw,
      iconBg: 'bg-status-errorBg text-status-error',
    },
  ];

  const quickActions = [
    {
      title: t.startInspection,
      description: t.startInspectionDesc,
      icon: Camera,
      to: '/inspections/new',
      accent: 'bg-brand text-white shadow-brand-sm',
    },
    {
      title: t.uploadEvidence,
      description: t.uploadEvidenceDesc,
      icon: Upload,
      to: '/inspections/new',
      accent: 'bg-brand-light text-brand',
    },
    {
      title: t.voiceAssistant,
      description: t.voiceAssistantDesc,
      icon: Mic,
      to: '/assistant',
      accent: 'bg-brand-light text-brand',
    },
    {
      title: t.viewReports,
      description: t.viewReportsDesc,
      icon: FileText,
      to: '/reports',
      accent: 'bg-brand-light text-brand',
    },
  ];

  return (
    <div className="space-y-6">
      {error && <button type="button" role="alert" onClick={reload} className="text-red-700 text-sm">{t.recordsRefreshError} · {t.refreshRecordsAria}</button>}
      {/* Hero Banner */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-[20px] bg-surface border border-line shadow-card"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center min-h-[250px] xl:min-h-[272px]">
          <div className="lg:col-span-6 p-7 xl:p-10 relative z-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill bg-brand-light text-brand text-[12px] font-semibold mb-4">
              {t.heroEyebrow}
            </span>
            <h2 className="font-display text-[28px] xl:text-[34px] font-bold text-ink leading-[1.15] tracking-tight">
              {t.heroTitle}
            </h2>
            <p className="mt-3 text-[14.5px] xl:text-[15.5px] text-ink-secondary max-w-[490px] leading-relaxed">
              {t.heroDesc}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button
                size="lg"
                onClick={() => navigate('/inspections/new')}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                {t.heroCta}
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => navigate('/inspections/new')}
              >
                {t.heroSecondary}
              </Button>
            </div>
          </div>

          <div className="lg:col-span-6 relative h-[220px] sm:h-[260px] lg:h-full min-h-[250px] xl:min-h-[272px] bg-[#FFF8F4] flex items-center justify-center overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 w-[280px] h-[280px] rounded-full bg-brand/[0.08]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -bottom-32 w-[250px] h-[250px] rounded-full border-[30px] border-brand/[0.10]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-surface to-transparent z-10 hidden lg:block"
            />
            <img
              src={heroScooterImg}
              alt={t.heroImgAlt}
              className="relative z-[5] w-full h-full object-contain object-center px-6 py-2 scale-[1.04] mix-blend-multiply"
            />
          </div>
        </div>
      </motion.section>

      {/* Four KPI Summary Cards */}
      <section aria-label={t.kpiSectionAria} className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label} padding="md" hoverable className="flex flex-col justify-between">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-ink-secondary truncate">
                    {kpi.label}
                  </p>
                  <p className="mt-2 font-display text-[32px] font-bold text-ink leading-none tabular-nums">
                    {loading || error ? '—' : kpi.value}
                  </p>
                </div>
                <div
                  className={`w-11 h-11 rounded-[12px] flex items-center justify-center shrink-0 ${kpi.iconBg}`}
                >
                  <Icon className="w-5 h-5" strokeWidth={2} />
                </div>
              </div>
              <p className="mt-4 pt-3 border-t border-line-subtle text-[12px] text-ink-muted font-medium">
                {kpi.meta}
              </p>
            </Card>
          );
        })}
      </section>

      {/* Quick Actions */}
      <section aria-label={t.quickActions}>
        <div className="flex items-center justify-between mb-3.5">
          <h3 className="font-display text-[17px] font-semibold text-ink">
            {t.quickActions}
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.title}
                type="button"
                onClick={() => navigate(action.to)}
                className="group text-left bg-surface border border-line rounded-[16px] p-4 shadow-card hover:border-brand-muted hover:shadow-elevated transition-all duration-150 flex items-center gap-3.5"
              >
                <div
                  className={`w-11 h-11 rounded-[12px] flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105 ${action.accent}`}
                >
                  <Icon className="w-5 h-5" strokeWidth={2} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-semibold text-ink group-hover:text-brand transition-colors truncate">
                    {action.title}
                  </p>
                  <p className="text-[12.5px] text-ink-secondary truncate mt-0.5">
                    {action.description}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-ink-muted group-hover:text-brand group-hover:translate-x-0.5 transition-all shrink-0" />
              </button>
            );
          })}
        </div>
      </section>

      {/* 12-Column Analytics + Pending Review Panel */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <Card padding="lg" className="xl:col-span-8 flex flex-col">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
            <div>
              <h3 className="font-display text-[17px] font-semibold text-ink">
                {t.activityTitle}
              </h3>
              <p className="text-[13px] text-ink-secondary mt-0.5">
                {t.activitySubtitle}
              </p>
            </div>
            <div className="flex items-center gap-4 text-[12px] font-medium text-ink-secondary">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-[3px] bg-brand" />
                {t.legendCompleted}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-[3px] bg-amber-400" />
                {t.legendPendingReview}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-[3px] bg-neutral-300" />
                {t.legendRetakes}
              </span>
            </div>
          </div>

          <div className="w-full h-[270px] mt-auto">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={activityData}
                margin={{ top: 6, right: 8, left: -18, bottom: 0 }}
                barGap={4}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#EFEFEF"
                />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#707070', fontSize: 12.5 }}
                  dy={6}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#9CA3AF', fontSize: 12 }}
                />
                <Tooltip
                  cursor={{ fill: '#FFF2EA', opacity: 0.45 }}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E8E8E8',
                    boxShadow: '0 8px 24px rgba(16,24,40,0.08)',
                    fontSize: '12.5px',
                  }}
                />
                <Bar dataKey="completed" name={t.legendCompleted} fill="#FF5C00" radius={[6, 6, 0, 0]} maxBarSize={22} />
                <Bar dataKey="pendingReview" name={t.legendPendingReview} fill="#FBBF24" radius={[6, 6, 0, 0]} maxBarSize={22} />
                <Bar dataKey="retakes" name={t.legendRetakes} fill="#D1D5DB" radius={[6, 6, 0, 0]} maxBarSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card padding="md" className="xl:col-span-4 flex flex-col">
          <div className="flex items-start justify-between gap-2 mb-4">
            <div>
              <h3 className="font-display text-[17px] font-semibold text-ink">
                {t.pendingPanelTitle}
              </h3>
              <p className="text-[12.5px] text-ink-secondary mt-0.5">
                {t.pendingPanelSubtitle}
              </p>
            </div>
            <Badge tone="orange">{pending.length}</Badge>
          </div>

          <div className="space-y-3 flex-1">
            {!pending.length && <p className="text-sm text-ink-secondary">{loading ? t.recordsLoading : error ? t.recordsRefreshError : t.noPending}</p>}
            {pending.slice(0,3).map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-[14px] border border-line bg-canvas/50 hover:bg-surface hover:border-brand-muted transition-all"
              >
                <div className="flex items-start gap-3">
                  <img
                    src={item.thumbnail}
                    alt={item.partLabel}
                    className="w-12 h-10 rounded-[8px] object-cover bg-neutral-100 border border-line shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-semibold text-ink truncate">
                        {item.partLabel}
                      </span>
                      <span className="text-[11px] text-ink-muted whitespace-nowrap">
                        {localizeDateTime(item.dateTime, language)}
                      </span>
                    </div>
                    <p className="text-[12px] text-ink-secondary mt-0.5 leading-snug line-clamp-2">
                      #{item.code} · {item.assignedWorker}
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                      <Badge tone="orange" dot>
                        {t.statusReviewRequired}
                      </Badge>
                      <button
                        type="button"
                        onClick={() => navigate('/expert-review?id='+item.id)}
                        className="text-[12.5px] font-semibold text-brand hover:text-brand-hover whitespace-nowrap"
                      >
                        {t.reviewNow} →
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-3 border-t border-line-subtle flex items-center gap-2 text-[11.5px] text-ink-secondary">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span>{t.aiReviewWarning}</span>
          </div>
        </Card>
      </section>

      {/* Recent Inspections Table */}
      <Card padding="none" className="overflow-hidden">
        <div className="px-6 py-5 border-b border-line flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-[17px] font-semibold text-ink">
              {t.recentInspections}
            </h3>
            <p className="text-[13px] text-ink-secondary mt-0.5">
              {t.recentSubtitle}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/history')}
            rightIcon={<ChevronRight className="w-4 h-4" />}
          >
            {t.viewAll}
          </Button>
        </div>

        {filteredInspections.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title={loading ? t.recordsLoading : error ? t.recordsRefreshError : t.noMatchingInspections}
              description={searchQuery ? t.noMatchingInspectionsDesc(searchQuery) : t.recordsEmptyDesc}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-canvas/70 border-b border-line text-[12px] font-semibold text-ink-secondary uppercase tracking-wider">
                  <th className="py-3.5 px-6">{t.tableVehicle}</th>
                  <th className="py-3.5 px-4">{t.tableInspectionId}</th>
                  <th className="py-3.5 px-4">{t.tableDateTime}</th>
                  <th className="py-3.5 px-4">{t.tableWorker}</th>
                  <th className="py-3.5 px-4">{t.tableStatus}</th>
                  <th className="py-3.5 px-6 text-right">{t.tableAction}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-subtle text-[13.5px]">
                {filteredInspections.map((row) => {
                  const badge = recordBadgeMeta[row.recordStatus];
                  return (
                    <tr
                      key={row.id}
                      className="hover:bg-canvas/60 transition-colors"
                    >
                      <td className="py-3.5 px-6">
                        <div className="flex items-center gap-3.5">
                          <img
                            src={row.thumbnail}
                            alt={row.partLabel}
                            className="w-14 h-10 rounded-[10px] object-cover bg-neutral-100 border border-line shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-semibold text-ink truncate">
                              {row.partLabel}
                            </p>
                            <p className="text-[12px] text-ink-secondary truncate">
                              {row.model}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[13px] font-medium text-ink whitespace-nowrap">
                        #{row.code}
                      </td>
                      <td className="py-3.5 px-4 text-ink-secondary whitespace-nowrap">
                        {localizeDateTime(row.dateTime, language)}
                      </td>
                      <td className="py-3.5 px-4 text-ink whitespace-nowrap">
                        {row.assignedWorker}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <Badge tone={badge.tone} dot>
                          {row.recordStatus==='draft' ? localizeTerm(row.state,language) : badge.label}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-6 text-right whitespace-nowrap">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => navigate(`/history?id=${row.id}`)}
                        >
                          {t.viewDetails}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};
