import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  ArrowRight, ArrowUpRight, Camera, Check, ChevronRight, CircleCheck, ClipboardList,
  ClipboardCheck, Clock3, FileText, FolderOpen, Mic, RefreshCw, Search, X,
} from 'lucide-react';
import { EvidenceReasons } from '../components/EvidenceReasons';
import type { LayoutOutletContext } from '../components/layout/AppLayout';
import { useLanguage } from '../context/LanguageContext';
import { reviewState, useInspections, type RecordItem } from '../context/InspectionContext';
import { localizeDateTime, localizeTerm } from '../i18n/translations';
import { requestApi, visionBase } from '../services/api/visionBase';
import type { RecordStatus } from '../types/inspection';
import scooter from '../assets/hero-scooter.jpg';

const Activity = lazy(() => import('../components/InspectionActivity'));
const card = 'rounded-card bg-white border border-line shadow-card';
const parts = ['side_panel', 'front_mudguard'] as const;
type Part = typeof parts[number];

function InspectionLauncher() {
  const { language } = useLanguage();
  const hi = language === 'hi';
  const [part, setPart] = useState<Part>('side_panel');
  const [online, setOnline] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    async function check() {
      if (document.hidden) return;
      try {
        const response = await requestApi(visionBase + '/health', { signal: AbortSignal.timeout(5000), cache: 'no-store' });
        const data = response.ok && await response.json();
        if (active) setOnline(data.status === 'ok' && !!data.localizer);
      } catch {
        if (active) setOnline(false);
      }
    }
    void check();
    const timer = window.setInterval(check, 30000);
    document.addEventListener('visibilitychange', check);
    return () => {
      active = false;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, []);

  return <section className="relative isolate overflow-hidden rounded-[20px] border border-[#eddfd5] bg-gradient-to-br from-white via-[#fff9f3] to-[#ffe3ca] shadow-card md:flex md:items-center">
    <div aria-hidden="true" className="absolute -z-10 inset-0 opacity-40"
      style={{ backgroundImage: 'radial-gradient(#ca8a5a 0.75px, transparent 0.85px)', backgroundSize: '16px 16px', maskImage: 'linear-gradient(100deg, transparent 30%, black)' }} />
    <div className="relative z-10 px-5 pt-5 sm:px-8 md:py-7 md:pr-0 md:w-[45%] xl:pl-10">
      <div role="status" className="flex gap-2.5 items-center text-xs text-zinc-600 font-medium">
        <span className={'w-2 h-2 rounded-full ring-4 ' + (online === null ? 'bg-zinc-400 ring-zinc-100' : online ? 'bg-emerald-500 ring-emerald-100' : 'bg-amber-500 ring-amber-100')} />
        {online === null ? (hi ? 'सेवा की जाँच जारी है' : 'Checking service') : online ? (hi ? 'निरीक्षण सेवा ऑनलाइन है' : 'Inspection service online') : (hi ? 'निरीक्षण सेवा उपलब्ध नहीं है' : 'Inspection service unavailable')}
      </div>
      <h2 className="mt-3 text-[26px] sm:text-[30px] xl:text-[34px] font-bold tracking-[-0.035em] leading-tight">{hi ? 'वाहन निरीक्षण' : 'Vehicle inspection'}</h2>
      <p className="mt-1.5 text-sm text-zinc-600">{hi ? 'भाग चुनें और उसकी साफ़ फोटो अपलोड करें।' : 'Select a part, then upload a clear photo.'}</p>
      <div className="mt-5 flex flex-wrap gap-1.5 sm:gap-2" role="group" aria-label={hi ? 'वाहन का भाग' : 'Vehicle part'}>
        {parts.map(key => <button key={key} aria-pressed={part === key} onClick={() => setPart(key)}
          className={'inline-flex items-center gap-2 min-h-9 px-2 sm:px-3 rounded-[10px] text-xs sm:text-[13px] font-medium border transition ' +
            (key === part ? 'border-brand bg-brand-light text-orange-800' : 'border-black/10 bg-white text-zinc-700 hover:border-brand-muted')}>
          <span className={'grid place-items-center w-4 h-4 rounded-full ' + (key === part ? 'bg-brand text-white' : 'border border-zinc-300')}>
            {key === part && <Check size={12} strokeWidth={3} />}
          </span>
          {localizeTerm(key, language)}
        </button>)}
      </div>
      <Link to={'/inspections/new?part=' + part}
        className="group flex w-full sm:w-fit justify-center gap-4 items-center mt-4 bg-brand text-white font-semibold rounded-xl h-11 px-5 text-sm hover:bg-brand-hover shadow-brand-sm transition">
        {hi ? 'निरीक्षण शुरू करें' : 'Start inspection'} <ArrowRight size={17} className="transition-transform group-hover:translate-x-0.5"/>
      </Link>
    </div>
    <div className="md:absolute md:inset-y-0 md:right-0 md:w-[55%] flex justify-center items-center">
      <div className="relative aspect-video w-full max-w-[520px] [container-type:inline-size]">
        <div aria-hidden="true" className="absolute w-[62%] aspect-square rounded-full bg-white/25 border border-white/80 left-[19%] top-1/2 -translate-y-1/2 ring-[28px] ring-white/20"/>
        <img src={scooter} alt="" className="absolute inset-0 w-full mix-blend-multiply"
          style={{maskImage: 'radial-gradient(ellipse 47% 64%, black 68%, transparent 100%)'}} />
        <svg viewBox="0 0 100 56.25" aria-hidden="true" className="absolute inset-0 w-full" fill="none" strokeWidth=".28">
          <path d="M34 34.3 L24 21 H15" stroke={part === 'front_mudguard' ? '#f65e0b' : '#8a776c'} />
          <path d="M64 30 L76 14 H84" stroke={part === 'side_panel' ? '#f65e0b' : '#8a776c'} />
        </svg>
        {parts.map(key => {
          const side = key === 'side_panel';
          return <button key={key} tabIndex={-1} aria-pressed={key === part} onClick={() => setPart(key)}
            aria-label={(hi ? 'चित्र पर चुनें ' : 'Select on scooter · ') + localizeTerm(key, language)}
            className={'group absolute grid place-items-center w-10 h-10 -translate-x-1/2 -translate-y-1/2 rounded-full ' +
              (side ? 'left-[64%] top-[53.33%]' : 'left-[34%] top-[61%]')}>
            <span className={'absolute pointer-events-auto -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-[10px] sm:text-xs font-semibold shadow-sm px-2 sm:px-3 py-1.5 rounded-lg border bg-white ' +
              (side ? 'left-[calc(50%+20cqw)] top-[calc(50%-16cqw)] ' : 'left-[calc(50%-18cqw)] top-[calc(50%-13.5cqw)] ') +
              (key === part ? 'text-orange-700 border-orange-300' : 'border-stone-200 text-zinc-700 group-hover:border-orange-300')}>
              {localizeTerm(key, language)}
            </span>
            <span className={'w-4 h-4 border-[3px] border-white shadow-md rounded-full transition-transform group-hover:scale-125 ' +
                (key === part ? 'bg-brand ring-[6px] ring-brand/30' : 'bg-zinc-600 ring-4 ring-black/15')} />
          </button>;
        })}
      </div>
    </div>
  </section>;
}

function RecordLink({ item }: {item: RecordItem}) {
  const { language, t } = useLanguage();
  const hi = language === 'hi';
  const status = reviewState(item);
  const route = status === 'draft' ? '/history' : status === 'completed' ? '/reports' : '/expert-review';
  const presentation = {
    completed: [t.statusCompleted, 'bg-emerald-50 text-emerald-800'],
    pending_review: [hi ? 'समीक्षा बाकी' : 'Needs review', 'bg-amber-50 text-amber-800'],
    retake_required: [hi ? 'नई फोटो' : 'Retake', 'bg-rose-50 text-rose-700'],
    draft: [localizeTerm(item.state, language), 'bg-slate-100 text-slate-600'],
  }[status];
  return <Link to={route + '?id=' + encodeURIComponent(item.job_id)}
    className="flex items-center gap-3 p-4 sm:px-5 hover:bg-canvas transition-colors">
    <div className="relative grid place-items-center rounded-xl w-11 h-11 overflow-hidden bg-zinc-100 shrink-0">
      <Camera size={17} className="text-zinc-400"/>
      {item.evidence_id && <img loading="lazy" alt="" className="absolute inset-0 h-full w-full object-cover" onError={e => e.currentTarget.style.display = 'none'}
        src={visionBase + '/vision/evidence/' + encodeURIComponent(item.evidence_id)} />}
    </div>
    <div className="min-w-0 flex-1">
      <div className="flex flex-wrap gap-x-2 items-baseline">
        <span className="font-semibold text-sm">{localizeTerm(item.part, language)}</span>
        <span className="text-xs text-zinc-500">#{item.job_id.slice(0, 8).toUpperCase()}</span>
      </div>
      <span className="block mt-0.5 text-xs text-zinc-500">{localizeDateTime(item.created, language)}</span>
    </div>
    <span className={'px-2.5 py-1 rounded-full text-xs font-medium ' + presentation[1]}>{presentation[0]}</span>
    <ChevronRight className="text-zinc-400 hidden sm:block" size={16}/>
  </Link>;
}

function WorkspaceLinks({ queue }: {queue: RecordItem[]}) {
  const { language, t } = useLanguage();
  const hi = language === 'hi';
  const links = [
    { to: '/effort', label: hi ? 'प्रयास जाँच' : 'Effort Check', text: hi ? 'अधूरे साक्ष्य देखें' : 'Check for missing evidence', icon: ClipboardCheck },
    { to: '/assistant', label: hi ? 'फ़ील्ड नोट्स' : 'Field Notes', text: hi ? 'आवाज़ या लिखित नोट जोड़ें' : 'Add a voice or text note', icon: Mic },
    { to: '/reports', label: t.reports, text: hi ? 'निरीक्षण रिपोर्ट देखें' : 'View inspection reports', icon: FileText },
  ];
  return <aside className={card + ' overflow-hidden'}>
    <div className="px-5 min-h-14 flex items-center justify-between border-b border-line">
      <h3 className="font-semibold tracking-tight">{queue.length ? (hi ? 'कार्रवाई ज़रूरी' : 'Needs attention') : (hi ? 'त्वरित कार्य' : 'Quick actions')}</h3>
      {queue.length > 0 && <Link className="text-xs text-orange-700 font-semibold hover:underline" to="/effort?status=flag">
        {hi ? 'सभी देखें' : 'View all'} ({queue.length})
      </Link>}
    </div>
    {queue.length > 0 ? <div className="divide-y divide-line">
      {queue.slice(0, 3).map(item => <Link key={item.job_id} to={'/expert-review?id=' + encodeURIComponent(item.job_id)} className="block px-5 py-4 hover:bg-canvas">
        <div className="flex items-center gap-2 text-sm font-semibold">
          {localizeTerm(item.part, language)} <span className="text-xs font-normal text-zinc-500">#{item.job_id.slice(0, 8).toUpperCase()}</span>
          <ArrowUpRight size={16} className="ml-auto text-orange-700" />
        </div>
        <div className="mt-1 text-zinc-600">{item.effort?.reasons.length ? <EvidenceReasons item={item}/> :
          reviewState(item) === 'retake_required' ? t.statusNeedsRecapture : t.statusReviewRequired}</div>
      </Link>)}
    </div> : <div className="py-2">
      {links.map(({ to, label, text, icon: Icon }) => <Link key={to} to={to} className="flex items-center px-5 gap-3 py-3 group hover:bg-canvas">
        <span className="w-10 h-10 shrink-0 grid place-items-center rounded-xl bg-zinc-100 group-hover:bg-brand-light text-zinc-700 group-hover:text-orange-700"><Icon size={19}/></span>
        <div className="flex-1"><span className="text-sm font-semibold">{label}</span><p className="text-xs text-zinc-500 mt-0.5">{text}</p></div>
        <ChevronRight size={16} className="text-zinc-400 group-hover:text-orange-700"/>
      </Link>)}
    </div>}
  </aside>;
}

export function DashboardPage() {
  const { language, t } = useLanguage();
  const hi = language === 'hi';
  const { searchQuery, setSearchQuery } = useOutletContext<LayoutOutletContext>();
  const { records, loading, error, reload } = useInspections();
  const [filter, setFilter] = useState<RecordStatus | 'all'>('all');
  const [activity, setActivity] = useState(false);
  const query = searchQuery.trim().toLowerCase().replace(/^#/, '');
  const rows = records.filter(item => item.mode === 'real').sort((a, b) => Date.parse(b.created) - Date.parse(a.created));
  const pending = rows.filter(item => reviewState(item) === 'pending_review');
  const retakes = rows.filter(item => reviewState(item) === 'retake_required');
  const metrics = [
    { key: 'all', label: hi ? 'कुल निरीक्षण' : 'Total inspections', value: rows.length, icon: ClipboardList, color: 'bg-slate-100 text-slate-600' },
    { key: 'completed', label: t.statusCompleted, value: rows.filter(item => reviewState(item) === 'completed').length, icon: CircleCheck, color: 'bg-emerald-50 text-emerald-700' },
    { key: 'pending_review', label: hi ? 'समीक्षा बाकी' : 'Pending review', value: pending.length, icon: Clock3, color: 'bg-orange-50 text-orange-700' },
    { key: 'retake_required', label: hi ? 'नई फोटो ज़रूरी' : 'Retakes needed', value: retakes.length, icon: Camera, color: 'bg-rose-50 text-rose-700' },
  ] as const;
  const results = rows.filter(item => {
    if (query) {
      const inspector = item.inspector === 'Demo Inspector' ? (hi ? 'साझा कार्यक्षेत्र' : 'Shared workspace') : item.inspector;
      return [item.job_id, item.evidence_id, inspector, item.assigned_reviewer, item.part, localizeTerm(item.part, language),
        item.result?.pipeline_version, item.state].join(' ').toLowerCase().includes(query);
    }
    return filter === 'all' || reviewState(item) === filter;
  });
  const filtered = !!query || filter !== 'all';
  const showActivity = !query && activity;
  const waiting = <p role="status" className="p-8 text-sm text-zinc-500">{hi ? 'लोड हो रहा है…' : 'Loading…'}</p>;
  const tab = (active: boolean) => 'py-4 border-b-2 text-sm font-semibold ' +
    (active ? 'border-brand text-ink' : 'border-transparent text-zinc-500 hover:text-ink');

  return <div className="flex flex-col gap-5">
    <div className="md:hidden relative">
      <Search size={17} className="absolute left-3 top-3 text-zinc-400"/>
      <input type="search" aria-label={t.searchInspectionsAria} placeholder={t.searchPlaceholder} value={searchQuery}
        onChange={e => setSearchQuery(e.target.value)} className="bg-white border border-line rounded-xl pl-10 pr-3 w-full text-sm h-10"/>
    </div>
    <div hidden={!!query}><InspectionLauncher /></div>
    {error && <div className="flex gap-3 items-center p-4 rounded-xl bg-amber-50 text-amber-900 text-sm" role="alert">
      {t.recordsRefreshError}
      <button onClick={reload} className="ml-auto inline-flex items-center gap-2 font-semibold shrink-0"><RefreshCw size={15}/>{hi ? 'फिर कोशिश करें' : 'Retry'}</button>
    </div>}
    {!query && <section className={card + ' grid grid-cols-2 md:grid-cols-4 overflow-hidden'} aria-label={t.kpiSectionAria}>
      {metrics.map(({ key, label, value, icon: Icon, color }, i) => {
        const selected = filter === key && !activity;
        return <button key={key} aria-pressed={selected} aria-controls="dashboard-inspections"
          onClick={() => { setFilter(selected ? 'all' : key); setActivity(false); }}
          className={'flex items-center gap-2.5 sm:gap-4 md:gap-2.5 xl:gap-4 px-3 sm:px-6 md:px-4 xl:px-6 py-4 md:py-5 text-left transition focus-visible:-outline-offset-2 ' +
            (selected && key !== 'all' ? 'bg-orange-50 ' : 'hover:bg-canvas ') +
            (i ? 'md:border-l border-line ' : '') + (i % 2 ? 'border-l ' : '') + (i > 1 ? 'border-t md:border-t-0 border-line ' : '')}>
          <span className={'grid place-items-center rounded-xl w-9 h-9 xl:w-11 xl:h-11 shrink-0 ' + color}><Icon size={21}/></span>
          <span className="flex flex-col gap-1">
            <span className="text-xs xl:text-[13px] text-zinc-600 font-medium">
              {key === 'all' ? <><span className="hidden sm:inline">{label}</span><span className="sm:hidden">{hi ? 'कुल' : 'Total'}</span></> : label}
            </span>
            <span className="font-display text-2xl xl:text-[26px] font-semibold tracking-tight leading-7 tabular-nums">{loading || (error && !rows.length) ? '—' : value}</span>
          </span>
        </button>;
      })}
    </section>}
    <div className="grid md:grid-cols-[minmax(0,1.85fr)_minmax(280px,1fr)] gap-5 items-start">
      <section id="dashboard-inspections" className={card + ' overflow-hidden min-w-0'}>
        <div className="flex gap-x-4 sm:gap-x-6 items-center px-4 sm:px-5 min-h-14 border-b border-line">
          {query ? <h3 aria-live="polite" className="font-semibold text-sm">{hi ? 'खोज परिणाम' : 'Search results'} ({results.length})</h3> :
            <>
              <button className={tab(!showActivity)} aria-pressed={!showActivity} onClick={() => setActivity(false)}>{hi ? 'निरीक्षण' : 'Inspections'}</button>
              <button className={tab(showActivity)} aria-pressed={showActivity} onClick={() => {setActivity(true); setFilter('all');}}>{hi ? 'गतिविधि' : 'Activity'}</button>
            </>}
          <Link to="/history" className="inline-flex items-center gap-1 ml-auto text-orange-700 text-xs font-semibold hover:underline">
            {hi ? 'इतिहास' : 'History'} <ArrowUpRight size={15}/>
          </Link>
        </div>
        {filtered && <div className="px-4 py-2 border-b border-line">
          <button onClick={() => { setFilter('all'); setSearchQuery(''); setActivity(false); }}
            className="inline-flex max-w-full items-center gap-2 rounded-lg bg-brand-light text-orange-800 text-xs font-medium py-2 px-3">
            <span className="truncate">{query ? searchQuery : metrics.find(m => m.key === filter)?.label}</span>
            <X size={14} className="shrink-0"/><span className="sr-only">{hi ? 'हटाएँ' : 'Clear filter'}</span>
          </button>
        </div>}
        {loading ? waiting : error && !rows.length ?
          <p className="p-8 text-sm text-zinc-600">{hi ? 'निरीक्षण डेटा उपलब्ध नहीं है।' : 'Inspection data unavailable.'}</p> :
          showActivity ? <Suspense fallback={waiting}><Activity rows={rows}/></Suspense> :
          results.length ? <div className="divide-y divide-line max-h-[490px] overflow-y-auto">
            {(filtered ? results : results.slice(0, 6)).map(item => <RecordLink key={item.job_id} item={item}/>)}
          </div> : <div role="status" className="min-h-[214px] px-5 py-6 flex flex-col items-center justify-center text-center">
            <span className="grid place-items-center rounded-2xl w-14 h-14 mb-3 bg-brand-light text-brand-hover">
              {query ? <Search size={24}/> : <FolderOpen size={26} strokeWidth={1.7}/>}
            </span>
            <h3 className="text-[15px] font-semibold">{filtered ? (hi ? 'कोई निरीक्षण नहीं मिला' : 'No matching inspections') : (hi ? 'अभी कोई निरीक्षण नहीं है' : 'No inspections yet')}</h3>
            <p className="mt-1 text-[13px] text-zinc-500">{filtered ? (hi ? 'सभी निरीक्षण देखने के लिए फ़िल्टर हटाएँ।' : 'Clear the filter to see all inspections.') :
              (hi ? 'फोटो जमा करने पर यहाँ उसकी स्थिति दिखेगी।' : 'Submit a photo to track its progress here.')}</p>
          </div>}
      </section>
      <WorkspaceLinks queue={[...retakes, ...pending]} />
    </div>
  </div>;
}
