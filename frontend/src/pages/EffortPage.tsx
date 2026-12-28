import { useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight, ArrowUpDown, BookOpen, CalendarDays, Camera, CheckCircle2,
  ChevronDown, ChevronLeft, ChevronRight, ClipboardList, ImageOff, ListFilter,
  Plus, RefreshCw, Search, ShieldAlert, X,
} from 'lucide-react';
import { useInspections, type RecordItem, type EffortStatus } from '../context/InspectionContext';
import { useLanguage } from '../context/LanguageContext';
import { localizeDateTime, localizeTerm } from '../i18n/translations';
import { visionBase } from '../services/api/visionBase';
import { EvidenceReasons } from '../components/EvidenceReasons';

const statuses = {
  incomplete: ['Incomplete', 'अधूरा', 'bg-rose-50 text-rose-800'],
  review: ['Needs review', 'समीक्षा बाकी', 'bg-amber-50 text-amber-900'],
  retake: ['Retake', 'नई फोटो', 'bg-orange-50 text-orange-800'],
  processing: ['Processing', 'जारी है', 'bg-blue-50 text-blue-800'],
  complete: ['Complete', 'पूरा', 'bg-emerald-50 text-emerald-800'],
} as const;
const priority = Object.keys(statuses) as EffortStatus[];
const pageSize = 10;
const control = 'inline-flex items-center gap-2 rounded-xl border border-line bg-white text-[13px] font-medium text-zinc-700 hover:border-zinc-300 focus-within:ring-2 focus-within:ring-orange-200';

function Illustration(){
  return <svg aria-hidden="true" viewBox="0 0 176 116" className="mx-auto w-32 mb-3" fill="none">
    <ellipse cx="87" cy="105" rx="64" ry="6" fill="#F3F4F6"/>
    <circle cx="85" cy="57" r="52" fill="#FFF3EA"/>
    <g stroke="#FF9C62" strokeWidth="2" strokeLinecap="round">
      <path d="M27 42h10m-5-5v10m106-25h8m-4-4v8M24 84h5m-2.5-2.5v5"/>
      <circle cx="150" cy="66" r="2"/>
    </g>
    <rect x="46" y="24" width="65" height="77" rx="8" transform="rotate(-8 46 24)" fill="#FFD5BA" stroke="#FBA36D"/>
    <rect x="56" y="16" width="65" height="85" rx="8" fill="white" stroke="#36383F" strokeWidth="2"/>
    <rect x="75" y="11" width="27" height="11" rx="4" fill="#FF6517" stroke="#36383F" strokeWidth="2"/>
    <path stroke="#B9BFC7" strokeWidth="3" strokeLinecap="round" d="M83 40h25M83 56h21M83 72h10"/>
    <path d="m66 39 4 4 7-8m-11 20 4 4 7-8" stroke="#F5671B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
    <rect x="66" y="68" width="9" height="9" rx="2" stroke="#CCD0D6" strokeWidth="2"/>
    <path d="m124 87 15 14" stroke="#30343A" strokeWidth="8" strokeLinecap="round"/>
    <circle cx="114" cy="76" r="18" fill="#FFF4ED" stroke="#30343A" strokeWidth="2.5"/>
    <circle cx="114" cy="76" r="13" fill="#FF6D21"/>
    <path d="m108 76 4 4 8-9" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>;
}

function Preview({row}:{row:RecordItem}){
  const [failed,setFailed]=useState(false);
  if(failed || row.effort?.reasons.includes('photo')) return <span className="grid place-items-center w-12 h-12 shrink-0 rounded-lg bg-canvas text-zinc-400"><ImageOff size={18}/></span>;
  return <img loading="lazy" className="w-12 h-12 shrink-0 rounded-lg object-cover border border-line" alt=""
    onError={()=>setFailed(true)} src={visionBase+'/vision/evidence/'+row.evidence_id}/>;
}

export function EffortPage(){
  const {records,error,loading,reload}=useInspections();
  const {language,t}=useLanguage();
  const hi=language==='hi', i=hi?1:0;
  const [params,setParams]=useSearchParams();
  const rules=useRef<HTMLDialogElement>(null);
  const [search,setSearch]=useState('');
  const [refreshing,setRefreshing]=useState(false);
  const filter=params.get('status') || 'all';
  const range=params.get('range') || 'all';
  const sort=params.get('sort') || 'priority';
  const part=params.get('part') || 'all';
  function update(key:string,value:string){
    const next=new URLSearchParams(params);
    next.delete('page');
    if(value==='all'||value==='priority') next.delete(key);
    else next.set(key,value);
    setParams(next,{replace:true});
  }
  function clear(){ setSearch(''); setParams({}, {replace:true}); }
  const start=new Date();
  start.setHours(0,0,0,0);
  start.setDate(start.getDate()-Number(range)+1);
  const cases=records.filter(r=>r.effort && (range==='all'||Date.parse(r.created)>=start.getTime()));
  const count=(s:EffortStatus)=>cases.filter(r=>r.effort?.status===s).length;
  const total=cases.length-count('processing'), done=count('complete');
  const flagged=cases.filter(r=>r.effort?.flag).length;
  const percent=total?Math.round(100*done/total):null;
  const shared=hi?'साझा कार्यक्षेत्र':'Shared workspace';
  const author=(r:RecordItem)=>r.inspector==='Demo Inspector'?shared:r.inspector;
  const query=search.trim().toLowerCase().replace(/^#/,'');
  const visible=cases.filter(r=>(filter==='all'||(filter==='flag'?r.effort?.flag:r.effort?.status===filter))
    && (part==='all'||r.part===part)
    && [r.job_id,author(r),r.part,localizeTerm(r.part,language),r.assigned_reviewer].join(' ').toLowerCase().includes(query))
    .sort((a,b)=>{
      const diff=Date.parse(b.created)-Date.parse(a.created);
      if(sort!=='priority') return sort==='oldest'?-diff:diff;
      return priority.indexOf(a.effort!.status)-priority.indexOf(b.effort!.status)||diff;
    });
  const pages=Math.max(1,Math.ceil(visible.length/pageSize));
  const page=Math.max(1, Math.min(pages,parseInt(params.get('page')||'1',10)||1));
  const offset=(page-1)*pageSize;
  const metrics=[
    {key:'all',name:hi?'कुल निरीक्षण':'Total inspections',value:cases.length,icon:ClipboardList,tone:'bg-slate-100 text-slate-600',detail:hi?'सभी रिकॉर्ड':'All records'},
    {key:'flag',name:hi?'चिह्नित मामले':'Flagged cases',value:flagged,icon:ShieldAlert,tone:'bg-orange-50 text-orange-700',detail:hi?'नई फोटो सहित':'Includes retakes'},
    {key:'retake',name:hi?'नई फोटो ज़रूरी':'Retakes needed',value:count('retake'),icon:Camera,tone:'bg-rose-50 text-rose-700',detail:hi?'समीक्षक का अनुरोध':'Photo requested'},
    {key:'complete',name:hi?'साक्ष्य पूरे':'Evidence complete',value:done,icon:CheckCircle2,tone:'bg-emerald-50 text-emerald-700',detail:percent===null?(hi?'दर उपलब्ध नहीं':'No rate yet'):percent+'% '+(hi?'पूर्णता दर':'completion rate')},
  ];
  const empty=!records.length && !error && !loading;
  const unavailable=records.some(r=>r.mode==='real'&&!r.effort);
  const selectStyle='appearance-none min-w-0 bg-transparent h-10 rounded-xl pl-8 sm:pl-9 pr-6 sm:pr-8 text-xs sm:text-[13px] w-full cursor-pointer truncate';
  const iconStyle='absolute left-3 text-zinc-500 pointer-events-none';
  const chevron=<ChevronDown size={14} className="absolute right-2.5 pointer-events-none"/>;
  const grid='xl:grid xl:grid-cols-[minmax(190px,1.35fr)_1fr_minmax(116px,.82fr)_1.65fr_88px] xl:gap-4 xl:items-center';
  return <div className="space-y-5 text-ink">
    <section className="flex flex-wrap justify-between items-center gap-4">
      <div>
        <h2 className="text-[24px] sm:text-[27px] font-bold tracking-tight">{hi?'निरीक्षण साक्ष्य':'Inspection evidence'}</h2>
        <p className="text-sm text-ink-secondary mt-1">{hi?'अधूरे रिकॉर्ड जाँचें और तय करें कि किन मामलों को समीक्षा चाहिए।':'Check for missing evidence, repeated photos and outstanding reviews.'}</p>
      </div>
      <div className="flex gap-2 flex-wrap">
        <button className={control+' px-3.5 h-10'} onClick={()=>rules.current?.showModal()}><BookOpen size={16}/>{hi?'जाँच के नियम':'Review criteria'}</button>
        <label className={control+' relative'}><CalendarDays size={16} className={iconStyle}/>
          <select aria-label={hi?'समय अवधि':'Date range'} className={selectStyle} value={range} onChange={e=>update('range',e.target.value)}>
            <option value="all">{hi?'सभी तारीखें':'All time'}</option><option value="1">{hi?'आज':'Today'}</option>
            <option value="7">{hi?'पिछले 7 दिन':'Last 7 days'}</option><option value="30">{hi?'पिछले 30 दिन':'Last 30 days'}</option>
          </select>{chevron}
        </label>
      </div>
    </section>
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
      {metrics.map(({key,name,value,icon:Icon,tone,detail})=>
        <button key={key} aria-pressed={filter===key} onClick={()=>update('status',filter===key?'all':key)}
          className={'relative flex flex-col items-start bg-white p-3.5 sm:p-5 border text-left rounded-card shadow-card transition hover:border-brand-muted '+(filter===key?'border-brand ring-1 ring-brand/10':'border-line')}>
          <div className="flex items-center gap-2.5"><span className={'grid place-items-center rounded-xl w-9 h-9 shrink-0 '+tone}><Icon size={19}/></span>
            <span className="text-xs sm:text-sm font-medium text-zinc-700">{name}</span>
          </div>
          <div className="mt-3 sm:mt-4 flex flex-col sm:flex-row flex-wrap gap-x-3 gap-y-1 sm:items-baseline">
            <span className="text-3xl font-bold tracking-tight tabular-nums">{loading||unavailable||(error&&!records.length)?'—':value}</span>
            <span className="text-xs text-ink-secondary">{detail}</span>
          </div>
        </button>)}
    </div>
    <section className="rounded-card bg-white border border-line shadow-card overflow-hidden">
      <div className="px-4 sm:px-6 pt-5 pb-4">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold tracking-tight">{hi?'समीक्षा सूची':'Review queue'}</h3>
            <span aria-live="polite" className="rounded-full bg-zinc-100 text-zinc-600 font-semibold px-2 py-0.5 text-xs">{loading?'…':visible.length}</span>
          </div>
          <button aria-label={t.refreshRecordsAria} title={t.refreshRecordsAria} disabled={refreshing}
            onClick={async()=>{setRefreshing(true);try{await reload()}finally{setRefreshing(false)}}}
            className="flex gap-2 items-center text-sm font-medium text-zinc-600 hover:text-brand py-1">
            <RefreshCw size={15} className={refreshing?'animate-spin':''}/><span className="hidden sm:block">{hi?'रीफ़्रेश':'Refresh'}</span>
          </button>
        </div>
        <div className="grid grid-cols-2 sm:flex items-center sm:flex-wrap gap-2.5">
          <label className={control+' relative col-span-2 grow w-full md:w-auto md:min-w-[200px]'}>
            <Search size={16} className={iconStyle}/><input type="search" value={search}
              onChange={e=>{setSearch(e.target.value);update('page','1')}}
              aria-label={t.searchInspectionsAria} placeholder={hi?'आईडी, भाग या निरीक्षक खोजें':'Search ID, part or inspector'}
              className="h-10 pl-9 pr-3 font-normal rounded-xl w-full bg-transparent outline-none"/>
          </label>
          <label className={control+' relative min-w-0 sm:grow-0'}><ListFilter size={16} className={iconStyle}/>
            <select className={selectStyle} aria-label={hi?'स्थिति':'Status'} value={filter} onChange={e=>update('status',e.target.value)}>
              <option value="all">{hi?'सभी स्थितियाँ':'All statuses'}</option><option value="flag">{hi?'चिह्नित मामले':'All flagged'}</option>
              {priority.map(s=><option value={s} key={s}>{statuses[s][i]}</option>)}
            </select>{chevron}
          </label>
          <label className={control+' relative min-w-0 sm:grow-0'}>
            <select className={selectStyle+' !pl-3'} aria-label={hi?'भाग':'Vehicle part'} value={part} onChange={e=>update('part',e.target.value)}>
              <option value="all">{hi?'सभी भाग':'All parts'}</option>
              {['side_panel','front_mudguard'].map(p=><option key={p} value={p}>{localizeTerm(p,language)}</option>)}
            </select>{chevron}
          </label>
          <label className={control+' relative min-w-0 sm:grow-0'}><ArrowUpDown size={15} className={iconStyle}/>
            <select className={selectStyle} aria-label={hi?'क्रम':'Sort by'} value={sort} onChange={e=>update('sort',e.target.value)}>
              <option value="priority">{hi?'प्राथमिकता':'Priority'}</option><option value="newest">{hi?'सबसे नए':'Newest first'}</option>
              <option value="oldest">{hi?'सबसे पुराने':'Oldest first'}</option>
            </select>{chevron}
          </label>
          {(query||filter!=='all'||range!=='all'||part!=='all')&&<button onClick={clear} className="text-sm px-2 text-orange-700 font-medium hover:underline">{hi?'हटाएँ':'Clear filters'}</button>}
        </div>
      </div>
      {(error||unavailable)&&<p role="alert" className="mx-5 mb-4 bg-rose-50 rounded-xl p-4 text-rose-800 text-sm">
        {error?t.recordsRefreshError:(hi?'साक्ष्य जाँच उपलब्ध नहीं है।':'Some records are missing evidence checks.')}
      </p>}
      <div className={grid+' hidden bg-canvas border-y border-line text-[11px] uppercase tracking-wider font-semibold text-zinc-500 px-6 py-3'}>
        {[hi?'निरीक्षण':'Inspection',hi?'निरीक्षक':'Inspector',hi?'स्थिति':'Status',hi?'साक्ष्य विवरण':'Evidence details',hi?'कार्रवाई':'Action'].map(h=><span key={h}>{h}</span>)}
      </div>
      {loading?<div role="status" className="text-center py-16 text-sm text-ink-secondary">{t.recordsLoading}</div>:
      !visible.length&&!error&&!unavailable?<div className="text-center px-5 py-7 sm:py-8">
        {empty?<Illustration/>:<Search className="mx-auto mb-3 text-ink-muted" size={28}/>}
        <h4 className="font-semibold text-lg">{empty?(hi?'अभी कोई निरीक्षण नहीं है':'No inspections yet'):(hi?'कोई मिलान नहीं मिला':'No matching inspections')}</h4>
        <p className="text-sm text-ink-secondary max-w-md mx-auto mt-1.5 mb-5 leading-6">
          {empty?(hi?'पहली फोटो जमा करें। यहाँ साक्ष्य की स्थिति और अगला कदम दिखेगा।':'Submit a vehicle photo to see its evidence status and any checks that need attention.'):(hi?'खोज या फ़िल्टर बदलें।':'Try another search or clear your filters.')}
        </p>
        {empty?<Link to="/inspections/new" className="inline-flex gap-2 items-center rounded-xl px-5 py-3 text-sm bg-brand hover:bg-brand-hover text-white font-semibold shadow-brand-sm"><Plus size={17}/>{t.newInspection}</Link>:
          <button className={control+' px-4 py-2'} onClick={clear}>{hi?'फ़िल्टर हटाएँ':'Clear filters'}</button>}
      </div>:null}
      <div className="divide-y divide-line">
        {visible.slice(offset,offset+pageSize).map(row=>{
          const e=row.effort!, label=statuses[e.status];
          const href=e.status==='processing'?'/history':e.flag?'/expert-review':'/reports';
          return <article key={row.job_id} className={grid+' space-y-3 xl:space-y-0 p-4 sm:px-6 hover:bg-canvas/60 text-sm'}>
            <div className="flex items-center gap-3"><Preview row={row}/>
              <div><h4 className="font-semibold">{localizeTerm(row.part,language)}</h4>
                <div className="text-xs mt-1 text-zinc-500 font-mono">#{row.job_id.slice(0,8).toUpperCase()}</div>
              </div>
            </div>
            <div className="break-words"><div className="font-medium">{author(row)||'—'}</div>
              <time dateTime={row.created} className="text-xs text-ink-secondary">{localizeDateTime(row.created,language)}</time>
            </div>
            <span className={'inline-flex gap-1.5 items-center w-fit rounded-full px-2.5 py-1.5 text-xs font-semibold '+label[2]}>
              <span className="w-1.5 h-1.5 rounded-full bg-current"/>{label[i]}
            </span>
            <div className="text-zinc-600"><EvidenceReasons item={row}/></div>
            <Link className="inline-flex gap-1.5 items-center font-semibold text-orange-700 hover:underline py-1" to={href+'?id='+row.job_id}>
              {e.flag?t.tabReview:e.status==='processing'?t.history:t.tabReport}<ArrowRight size={15}/>
            </Link>
          </article>;
        })}
      </div>
      {pages>1&&<footer className="border-t border-line p-4 flex justify-between items-center text-sm">
        <span>{offset+1}–{Math.min(visible.length,offset+pageSize)} / {visible.length}</span>
        <div className="flex gap-2 items-center">
          <button aria-label={hi?'पिछला':'Previous'} className={control+' p-2 disabled:opacity-40'} disabled={page===1} onClick={()=>update('page',String(page-1))}><ChevronLeft size={16}/></button>
          {page} / {pages}
          <button aria-label={hi?'अगला':'Next'} className={control+' p-2 disabled:opacity-40'} disabled={page>=pages} onClick={()=>update('page',String(page+1))}><ChevronRight size={16}/></button>
        </div>
      </footer>}
    </section>
    <dialog ref={rules} aria-labelledby="criteria-title" className="m-auto w-[92%] max-w-lg rounded-2xl p-6 backdrop:bg-black/40 shadow-elevated text-ink">
      <div className="flex items-center justify-between">
        <h3 id="criteria-title" className="text-xl font-semibold">{hi?'जाँच के नियम':'Review criteria'}</h3>
        <button aria-label={hi?'बंद करें':'Close'} onClick={()=>rules.current?.close()} className="p-2 hover:bg-canvas rounded-lg"><X size={18}/></button>
      </div>
      <p className="text-sm text-zinc-600 mt-2">{hi?'हर रिकॉर्ड एक भाग का है। साक्ष्य में कमी से किसी की नीयत तय नहीं होती।':'Each inspection covers one part. Flags identify gaps in the record and cannot establish intent.'}</p>
      <dl className="divide-y divide-line text-sm leading-6 mt-2">
        {[
          [hi?'फोटो और क्षेत्र':'Photo and region',hi?'फोटो खुलनी चाहिए। भाग और क्षेत्र मान्य हों। न्यूनतम 32 × 32 पिक्सेल और अधिकतम अनुपात 4:1।':'The photo must open and the selected part must be supported. The region must be at least 32 × 32 pixels with an aspect ratio up to 4:1.'],
          [hi?'चिह्नित मामले':'Flagged cases',hi?'अधूरे रिकॉर्ड, लंबित समीक्षा और नई फोटो के अनुरोध शामिल हैं। मॉडल के तीनों स्थान क्षेत्र के अंदर होने चाहिए।':'Flags include incomplete records, pending reviews and retakes. All three model locations must fall inside the selected region.'],
          [hi?'समीक्षा':'Written review',hi?'एक ही भाग और क्षेत्र की दोहराई फोटो, गुणवत्ता चेतावनी या विफल Qwen जाँच की पुष्टि करें। नवीनतम लिखित निर्णय लागू होता है।':'Check exact photo repeats for the same part and region, quality warnings and failed Qwen checks. The latest written decision applies. A field note alone cannot close a case.'],
          [hi?'पूर्णता दर':'Completion rate',hi?'पूरे रिकॉर्ड ÷ चुनी तारीखों के सभी समाप्त निरीक्षण। विफल जाँच शामिल हैं। जारी जाँच बाहर हैं।':'Complete records divided by finished submissions in the selected date range. Failed analyses count. Processing records are excluded. Search and queue filters only narrow the list.'],
        ].map(([name,body])=><div key={name} className="py-3"><dt className="font-semibold">{name}</dt><dd className="text-zinc-600">{body}</dd></div>)}
      </dl>
    </dialog>
  </div>;
}
