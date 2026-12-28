import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ClipboardList, RefreshCw, Search, ShieldAlert } from 'lucide-react';
import { useInspections, type RecordItem, type EffortStatus } from '../context/InspectionContext';
import { useLanguage } from '../context/LanguageContext';
import { localizeDateTime, localizeTerm } from '../i18n/translations';

const messages:Record<string,[string,string]> = {
  photo:['Saved photo missing or unreadable. Restore it or request a retake.','फोटो गायब है या खुल नहीं रही। फोटो बहाल करें या दोबारा लें।'],
  part:['Missing or unsupported part. Check the part selection.','चुना गया भाग गायब है या समर्थित नहीं है।'],
  region:['The selected area fails the capture rules. Confirm a new region.','चुना क्षेत्र मान्य नहीं है। नया क्षेत्र चुनें।'],
  result:['Model output is missing or inconsistent with the part or region. Run again.','मॉडल परिणाम गायब है या चुने क्षेत्र से मेल नहीं खाता। फिर जाँचें।'],
  failed:['Analysis failed or was interrupted. Check the photo and retry.','विश्लेषण विफल हुआ या रुक गया। फोटो जाँचकर फिर प्रयास करें।'],
  repeat:['Same photo, part and region used earlier. Verify the reason for resubmission.','यही फोटो, भाग और क्षेत्र पहले उपयोग हुए हैं। दोबारा भेजने का कारण जाँचें।'],
  quality:['Image quality needs review. Check visibility.','फोटो की गुणवत्ता और दृश्यता जाँचें।'],
  qwen:['Requested Qwen check did not finish. Inspect the highlighted areas manually.','Qwen जाँच पूरी नहीं हुई। चिह्नित स्थान स्वयं जाँचें।'],
  review:['A written review with a reviewer name is pending.','नाम सहित लिखित समीक्षा बाकी है।'],
  follow_up:['The latest reviewer requested follow-up.','समीक्षक ने आगे जाँच करने को कहा है।'],
  retake:['The latest reviewer requested a new photo.','समीक्षक ने नई फोटो मांगी है।'],
  processing:['Analysis in progress. Excluded from completion rate.','विश्लेषण जारी है। पूर्णता दर से बाहर है।'],
};
const statuses:Record<EffortStatus,[string,string,string]>={
  incomplete:['Incomplete','अधूरा','bg-red-50 text-red-800'],
  review:['Needs review','समीक्षा बाकी','bg-amber-50 text-amber-900'],
  retake:['Retake','नई फोटो','bg-orange-50 text-orange-800'],
  complete:['Evidence complete','साक्ष्य पूरे','bg-emerald-50 text-emerald-800'],
  processing:['Processing','जारी है','bg-slate-100 text-slate-700'],
};
const order=Object.keys(statuses) as EffortStatus[];

export function EvidenceReasons({item}:{item:RecordItem}) {
  const {language}=useLanguage();
  const hi=language==='hi';
  const e=item.effort;
  if(!e) return null;
  return <div className="space-y-1 text-sm leading-5">
    {e.reasons.map(code=><p key={code}>{messages[code]?.[hi?1:0] || code}</p>)}
    {!e.flag && e.status==='complete' && <p>{hi?'फोटो, क्षेत्र, परिणाम और समीक्षा दर्ज हैं।':'Photo, region, result and written review recorded.'}</p>}
    {!!e.acknowledged?.length && <p className="text-xs text-ink-secondary">{hi?'समीक्षक ने अतिरिक्त जाँच की।':'Additional checks acknowledged in review.'}</p>}
  </div>;
}

export function EffortPage(){
  const {records,error,loading,reload}=useInspections();
  const {language,t}=useLanguage();
  const hi=language==='hi', i=hi?1:0;
  const [filter,choose]=useState<EffortStatus|'all'|'flag'>('all');
  const [search,setSearch]=useState('');
  const cases=records.filter(r=>r.effort);
  const count=(s:EffortStatus)=>cases.filter(r=>r.effort?.status===s).length;
  const total=cases.length-count('processing'), done=count('complete');
  const flagged=cases.filter(r=>r.effort?.flag).length;
  const pct=total?Math.round(100*done/total):0;
  const visible=cases.filter(r=>(filter==='all'||(filter==='flag'?r.effort?.flag:r.effort?.status===filter))&&
    [r.job_id,r.inspector,r.part,localizeTerm(r.part,language)].join(' ').toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a,b)=>order.indexOf(a.effort!.status)-order.indexOf(b.effort!.status));
  const chips:[typeof filter,string,number][]=[['all',hi?'सभी':'All',cases.length],['flag',hi?'चिह्नित':'Flagged',flagged],
    ...order.map((s):[EffortStatus,string,number]=>[s,statuses[s][i],count(s)])];
  return <div className="space-y-5 text-ink">
    <section className="rounded-card bg-white border border-line shadow-card p-6 flex flex-wrap gap-6 items-center justify-between">
      <div className="max-w-2xl space-y-2">
        <div className="flex gap-2 items-center text-brand text-xs font-semibold uppercase tracking-widest"><ClipboardList size={16}/>{hi?'निरीक्षण साक्ष्य':'Inspection evidence'}</div>
        <h2 className="font-display text-2xl font-bold">{hi?'घोस्ट बनाम वास्तविक प्रयास':'Ghost effort vs real effort'}</h2>
        <p className="text-sm text-ink-secondary leading-6">{hi?'हर रिकॉर्ड एक भाग का है। जाँच में साक्ष्य की कमी दिखती है। इससे किसी की मेहनत या नीयत तय नहीं होती।':'Each record covers one part. Flags highlight gaps in the evidence. They cannot establish effort or intent.'}</p>
        <details key={cases.length ? "active" : "empty"} open={!loading&&!cases.length} className="text-sm"><summary className="cursor-pointer font-medium text-brand"> {hi?'नियम और गणना':'Rules and calculation'}</summary>
          <ol className="list-decimal pl-5 space-y-2 pt-3 text-ink-secondary">
            <li>{hi?'फोटो खुलनी चाहिए। भाग और क्षेत्र मान्य हों। न्यूनतम 32 × 32 पिक्सेल, अधिकतम अनुपात 4:1।':'Check that the photo opens and the selected part and region are valid. Minimum 32 × 32 pixels, maximum aspect ratio 4:1.'}</li>
            <li>{hi?'मॉडल की तीनों जगहें क्षेत्र के अंदर हों। दोबारा भेजी फोटो, गुणवत्ता की समस्या या अधूरी Qwen जाँच की पुष्टि करें।':'Check all three model locations against the region. Verify exact repeats for the same part and region, quality warnings and requested Qwen checks that failed.'}</li>
            <li>{hi?'सबसे हाल की लिखित समीक्षा लागू होती है। नई फोटो की माँग पहले, फिर अधूरे साक्ष्य, फिर लंबित समीक्षा।':'Use the latest written review. Retake takes priority, then missing evidence, then unresolved review. A field note alone cannot close a case.'}</li>
            <li>{hi?'पूर्णता दर = पूरे रिकॉर्ड ÷ सभी वास्तविक रिकॉर्ड जिनका प्रसंस्करण समाप्त हुआ। विफल मामले शामिल हैं।':'Completion rate = complete records ÷ real submissions no longer processing, including failed analyses. This is a pilot checklist.'}</li>
          </ol>
        </details>
      </div>
      <div className="flex gap-4 items-center">
        <div className="w-20 h-20 rounded-full grid place-items-center" style={{background:'conic-gradient(#059669 '+pct+'%, #edf1f3 0)'}}>
          <div className="rounded-full bg-white w-16 h-16 grid place-items-center font-bold text-lg">{total?pct+'%':'—'}</div>
        </div>
        <div><p className="font-semibold">{hi?'साक्ष्य पूरे':'Evidence complete'}</p><p className="text-sm text-ink-secondary">{done} / {total} {hi?'रिकॉर्ड':'records'}</p></div>
      </div>
    </section>
    <section className="rounded-card bg-white border border-line shadow-card overflow-hidden">
      <div className="p-5 space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <h3 className="flex gap-2 items-center text-lg font-semibold"><ShieldAlert size={20} className="text-brand"/>{hi?'मानव समीक्षा':'Human review'} · {flagged}</h3>
          <div className="flex gap-2 items-center"><label className="flex gap-2 items-center rounded-xl border border-line px-3 py-2"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} className="w-44 text-sm outline-none" aria-label={t.searchInspectionsAria} placeholder={hi?'आईडी, भाग या निरीक्षक':'ID, part or inspector'}/></label>
            <button className="p-2 rounded-xl hover:bg-canvas" onClick={reload} aria-label={t.refreshRecordsAria}><RefreshCw size={17}/></button>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">{chips.map(([key,label,n])=><button key={key} aria-pressed={filter===key} onClick={()=>choose(key)} className={'rounded-full text-xs font-semibold px-3 py-2 '+(filter===key?'bg-ink text-white':'bg-canvas hover:bg-brand-light')}>{label} · {n}</button>)}</div>
      </div>
      {error&&<p role="alert" className="px-5 pb-4 text-red-700">{t.recordsRefreshError}</p>}
      {records.some(r=>r.mode==='real'&&!r.effort)&&<p role="alert" className="p-5">{hi?'साक्ष्य जाँच के लिए सर्वर अपडेट करें।':'Evidence checks unavailable. Update the server.'}</p>}
      {!visible.length&&!error&&<div className="p-10 text-center border-t border-line">
        <p className="font-semibold">{loading?t.recordsLoading:cases.length?(hi?'कोई मेल नहीं मिला।':'No matching records.'):t.recordsEmptyTitle}</p>
        {!loading&&!cases.length&&<><p className="text-sm text-ink-secondary my-2">{t.recordsEmptyDesc}</p><Link className="inline-flex rounded-xl bg-brand px-4 py-2 mt-2 text-white text-sm font-semibold" to="/inspections/new">{t.newInspection}</Link></>}
      </div>}
      {visible.map(row=>{
        const e=row.effort!, label=statuses[e.status];
        const href=e.status==='processing'?'/history':e.flag?'/expert-review':'/reports';
        return <article key={row.job_id} className="grid gap-4 lg:grid-cols-[1.15fr_1fr_2fr_auto] lg:items-center border-t border-line p-5">
          <div><h4 className="text-sm font-semibold">{localizeTerm(row.part,language)} · #{row.job_id.slice(0,8).toUpperCase()}</h4><p className="text-xs text-ink-secondary mt-1 break-words">{row.inspector} · {localizeDateTime(row.created,language)}</p></div>
          <span className={'w-fit rounded-lg px-3 py-1.5 font-semibold text-xs '+label[2]}>{label[i]}</span>
          <EvidenceReasons item={row}/>
          <Link className="inline-flex items-center gap-2 text-sm font-medium text-brand" to={href+'?id='+row.job_id}>{e.flag?t.tabReview:e.status==='processing'?t.history:t.tabReport}{e.flag?<ArrowRight size={16}/>:<CheckCircle2 size={16}/>}</Link>
        </article>;
      })}
    </section>
  </div>
}
