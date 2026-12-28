import { EvidenceReasons } from '../components/EvidenceReasons';
import { CueLine, CueSummary, SharePanel } from '../components/ReviewTools';
import { useInspections, reviewState, type RecordItem } from '../context/InspectionContext';
import { useState,useEffect,useRef } from 'react';
import { Link,useLocation,useSearchParams } from 'react-router-dom';
import { FileText, ClipboardCheck, Mic, Search, Printer, Plus, Square, RefreshCw, ArrowRight, Image as ImageIcon } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { localizeDateTime, localizeTerm } from '../i18n/translations';

import { requestApi, visionBase } from '../services/api/visionBase';

const api=visionBase+'/vision';
const card='bg-white rounded-card border border-line shadow-card p-5';
const field='w-full rounded-xl border border-line bg-white px-3 py-2 text-sm focus:outline-orange-400';
const muted='text-sm text-ink-secondary';
const short=(r:RecordItem)=>r.job_id.slice(0,8).toUpperCase();
const reviewed=(r:RecordItem)=>reviewState(r)==='completed';

function Entry({job,review,reload}:{job:RecordItem;review:boolean;reload:()=>void}){
  const {user}=useAuth();
  const {t,language}=useLanguage();
  const [checked,acknowledge]=useState(false);
  const verify=job.effort?.reasons.some(reason=>['repeat','quality','qwen'].includes(reason));
  const blocked=job.effort?.reasons.some(reason=>['photo','part','region','result','failed'].includes(reason));
  const [author,setAuthor]=useState(user?.name||'');
  const [text,setText]=useState('');
  const [decision,decide]=useState('follow_up');
  const [audio,setAudio]=useState<Blob|null>(null);
  const [url,setUrl]=useState('');
  const [recording,setRecording]=useState(false);
  const [working,setWorking]=useState(false);
  const [message,setMessage]=useState('');
  const recorder=useRef<MediaRecorder|null>(null);
  const alive=useRef(true);
  const timer=useRef<number>();
  function stop(){
    if(recorder.current?.state==='recording')recorder.current.stop();
    recorder.current?.stream.getTracks().forEach(tr=>tr.stop());
    window.clearTimeout(timer.current);
  }
  useEffect(()=>{alive.current=true;return ()=>{alive.current=false;stop()}},[]);
  useEffect(()=>{
    const path=audio?URL.createObjectURL(audio):'';
    setUrl(path);return ()=>{if(path)URL.revokeObjectURL(path)};
  },[audio]);
  async function record(){
    setWorking(true);setMessage('');
    let stream:MediaStream|undefined;
    try{
      stream=await navigator.mediaDevices.getUserMedia({audio:true});
      if(!alive.current){stream.getTracks().forEach(tr=>tr.stop());return}
      const rec=new MediaRecorder(stream);recorder.current=rec;
      const chunks:Blob[]=[];
      rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
      rec.onstop=()=>{
        rec.stream.getTracks().forEach(tr=>tr.stop());
        if(!alive.current)return;
        setRecording(false);
        const blob=new Blob(chunks,{type:rec.mimeType.split(';')[0]});
        if(blob.size&&blob.size<=4194304)setAudio(blob);else setMessage(t.msgShorterRecording);
      };
      rec.start();setRecording(true);timer.current=window.setTimeout(stop,60000);
    }catch{stream?.getTracks().forEach(tr=>tr.stop());setMessage(t.msgMicUnavailable)}
    finally{setWorking(false)}
  }
  async function save(){
    setWorking(true);setMessage('');
    try{
      const data=audio?await new Promise<string>((resolve,reject)=>{
        const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.onerror=reject;reader.readAsDataURL(audio);
      }):undefined;
      const res=await requestApi(api+'/notes',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({job_id:job.job_id,evidence_checked:!!(verify&&checked),author,text,kind:review?'review':'note',decision:review?decision:'',audio:data,mime:audio?.type})});
      if(!res.ok)throw Error();
      acknowledge(false);setAudio(null);setText('');setMessage(t.msgSavedLocally);reload();
    }catch{setMessage(t.msgCouldNotSave)}
    finally{setWorking(false)}
  }
  return <section className={card+' space-y-3 print:hidden'}>
    <h2 className="font-bold">{review?t.addReviewHeading:t.addFieldNoteHeading}</h2>
    <p className={muted}>{review?t.addReviewDesc:t.addFieldNoteDesc}</p>
    <label className="block text-sm font-medium">{t.yourNameLabel}<input className={field+' mt-1'} maxLength={80} value={author} readOnly={!user?.isDemo} onChange={e=>setAuthor(e.target.value)}/></label>
    {review?<label className="block text-sm font-medium">{t.reviewDecisionLabel}<select className={field+' mt-1'} value={decision} onChange={e=>decide(e.target.value)}><option value="follow_up">{t.decisionFollowUp}</option><option value="retake">{t.decisionRetake}</option><option value="reviewed" disabled={blocked}>{t.decisionReviewed}</option></select></label>:
    <div className="flex flex-wrap gap-2 items-center">
      {url?<><audio className="max-w-full" controls src={url}/><Button type="button" variant="outline" onClick={()=>setAudio(null)}>{t.discard}</Button></>:
      <Button type="button" variant={recording?'secondary':'soft'} disabled={working} onClick={recording?stop:record} leftIcon={recording?<Square size={15}/>:<Mic size={16}/>}>{recording?t.stopRecording:t.recordVoiceNote}</Button>}
    </div>}
    {review&&verify&&decision==='reviewed'&&<label className="flex gap-2 items-start text-sm">
      <input className="mt-1 accent-orange-600" type="checkbox" checked={checked} onChange={e=>acknowledge(e.target.checked)}/>
      {language==='hi'?'मैंने चिह्नित साक्ष्य जाँचे और कारण नीचे लिखा है।':'I checked the flagged evidence and explained my decision below.'}
    </label>}
    <textarea aria-label={t.observationsAria} className={field} rows={3} maxLength={2000} placeholder={review?t.reviewPlaceholder:t.notePlaceholder} value={text} onChange={e=>setText(e.target.value)}/>
    <Button type="button" isLoading={working} disabled={!!(review&&decision==='reviewed'&&(blocked||(verify&&!checked)))||recording||!author.trim()||(!text.trim()&&!audio)} onClick={save}>{review?t.saveReview:t.saveNote}</Button>
    <p role="status" className={muted}>{message}</p>
  </section>
}

function Detail({item,path,reload}:{item:RecordItem;path:string;reload:()=>void}){
  const {language,t}=useLanguage();
  const result=item.effort?.reasons.includes('result') ? null : item.result;
  const [overlay,show]=useState(true);
  const [loaded,ready]=useState(false);
  const [failed,fail]=useState(false);
  const review=path==='/expert-review';
  const editor=review||(!item.shared_with_me&&path==='/assistant');
  const links=[['/reports',t.tabReport,FileText],['/expert-review',t.tabReview,ClipboardCheck],['/assistant',t.tabNotes,Mic]] as const;
  return <div className="space-y-4 min-w-0" id="inspection-report">
    <article className={card+' space-y-4 print:shadow-none print:border-0 print:p-0'}>
      <div className="flex gap-3 flex-wrap justify-between items-center">
        <div><p className="uppercase tracking-widest text-xs text-ink-secondary font-bold">{item.mode==='synthetic'?t.recordsSampleTag:t.recordsLocalEvidenceTag} · #{short(item)}</p>
        <h2 className="mt-1 font-display font-bold text-xl">{localizeTerm(item.part,language)} {t.recordsInspectionSuffix}</h2><p className={muted}>{localizeDateTime(item.created,language)}</p></div>
        <Button type="button" variant="outline" className="print:hidden" leftIcon={<Printer size={16}/>} disabled={!loaded||!result} onClick={()=>window.print()}>{t.printSavePdf}</Button>
      </div>
      {item.effort?.flag&&<div className="rounded-xl bg-amber-50 p-4 text-amber-950 space-y-2">
        <Link className="font-semibold text-sm print:hidden" to="/effort">{language==='hi'?'प्रयास जाँच':'Effort Check'} ↗</Link>
        <EvidenceReasons item={item}/>
      </div>}
      {!result?<><p role="status">{item.error||localizeTerm(item.state,language)}</p>
        {item.effort?.flag&&<div className="space-y-3">
          {!item.effort.reasons.includes('photo')&&<img src={api+'/evidence/'+item.evidence_id} alt={t.savedEvidenceAlt} className="max-h-72 max-w-full"/>}
          <Link to="/inspections/new" className="text-brand font-semibold">{t.newInspection}</Link>
        </div>}</>:<>
      <div className="rounded-xl bg-brand-light p-4 text-orange-950 flex items-center justify-between gap-2 flex-wrap"><strong>{reviewed(item)?t.recordsReviewedTag:reviewState(item)==='retake_required'?t.statusNeedsRecapture:localizeTerm(result.status,language)}</strong><span className="text-sm">{localizeTerm(result.next_capture.action,language)} · {localizeTerm(result.next_capture.reason,language)}</span></div>
      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr] items-start">
        <div className="min-w-0">
          <div className="bg-canvas rounded-xl overflow-hidden flex justify-center">
            <div className="relative max-w-full">
              <img className="block max-w-full max-h-[390px] w-auto h-auto" src={api+'/evidence/'+item.evidence_id} alt={t.savedEvidenceAlt} onLoad={()=>ready(true)} onError={()=>fail(true)}/>
              {loaded&&result.observations.map((o,i)=>{const [l,top,r,b]=o.bbox_original_normalized;return <div key={o.finding_id} className={'absolute ring-2 ring-orange-600 border-2 border-white '+(!overlay?'hidden print:block':'')} style={{left:l*100+'%',top:top*100+'%',width:(r-l)*100+'%',height:(b-top)*100+'%'}}><span className="bg-orange-700 text-white text-xs font-bold px-1.5">{i+1}</span></div>})}
            </div>
          </div>
          {failed&&<p role="alert">{t.imageUnavailablePrintDisabled}</p>}
          {!!result.observations.length&&<label className="flex gap-2 mt-2 text-sm print:hidden"><input type="checkbox" checked={overlay} onChange={e=>show(e.target.checked)}/>{t.showCandidateBoxes}</label>}
        </div>
        <div className="space-y-3 text-sm">
          <div><h3 className="font-semibold">{t.visibilityLabel}</h3><p>{localizeTerm(result.observability,language)}</p><p className="text-ink-secondary">{result.quality_reasons.map(q=>localizeTerm(q,language)).join(' · ')}</p></div>
          <h3 className="font-semibold">{t.visualFindingsLabel}</h3>
          {!result.observations.length&&<p>{t.noLocalizedFinding}</p>}
          {result.observations.map((o,i)=><div key={o.finding_id}><b>{i+1}. {localizeTerm(o.label,language)}</b><CueLine value={o.qwen}/><p>{t.unconfirmedPrefix} · {o.finding_id}</p>{o.reference_ids.length>0&&<p className="break-words text-ink-secondary">{t.referencesLabel}: {o.reference_ids.join(', ')}</p>}</div>)}
        </div>
      </div>
      <div className="border-t border-line pt-3 text-xs leading-5 text-ink-secondary break-all">
        <p>{t.evidencePrefix} {item.evidence_id}</p><p>{t.jobLabel} {item.job_id}</p>
        <p>{item.pack} · {result.pipeline_version} · {result.reference_bank_version||t.noReferenceBank}</p>
        <CueSummary value={result.qwen}/><p>{t.reportDisclaimer}</p>
      </div>
      <div className="flex flex-wrap gap-2 print:hidden">{links.filter(([href])=>!item.shared_with_me||href!=='/assistant').map(([href,label,Icon])=><Link key={href} className={'inline-flex items-center gap-2 text-sm rounded-lg px-3 py-2 '+(href===path?'bg-ink text-white':'bg-canvas hover:bg-brand-light')} to={href+'?id='+item.job_id}><Icon size={16}/>{label}</Link>)}</div>
      <SharePanel item={item} reload={reload}/>
      </>}
    </article>
    {(result||(review&&item.effort?.flag))&&editor&&<Entry job={item} review={review} reload={reload}/>}
    <section className={card+' print:border-0 print:shadow-none print:p-0'}>
      <h2 className="font-semibold">{t.notesHistoryHeading}</h2>
      {!item.notes.length&&<p className={muted+' mt-2'}>{t.noNotesRecorded}</p>}
      {item.notes.map(n=><div key={n.id} className="border-t border-line mt-3 pt-3 break-words break-inside-avoid">
        <strong>{n.kind==='review'?localizeTerm(n.decision,language):t.fieldNoteLabel} · {n.author}{n.expert && (language==='hi'?' · विशेषज्ञ':' · Assigned expert')}</strong>
        <p className={muted}>{localizeDateTime(n.created,language)}</p>{n.evidence_checked&&<p className={muted}>{language==='hi'?'चिह्नित साक्ष्य जाँचे गए।':'Flagged evidence checked.'}</p>}<p className="whitespace-pre-wrap mt-2">{n.text}</p>
        {n.mime&&<><audio controls preload="none" className="mt-2 max-w-full print:hidden" src={api+'/audio/'+n.id}/><span className="hidden print:block">{t.localAudioAttachment} {n.id}</span></>}
      </div>)}
    </section>
  </div>
}

export function RecordsPage(){
  const {language,t}=useLanguage();
  const path=useLocation().pathname;
  const [params]=useSearchParams();
  const id=params.get('id');
  const {records,error,loading,reload}=useInspections();
  const [search,searchFor]=useState('');
  const [filter,setFilter]=useState('all');

  const tabNames:Record<string,string>={
    '/reports':t.recordsTitleReports,
    '/expert-review':t.recordsTitleReview,
    '/assistant':t.recordsTitleAssistant,
    '/history':t.recordsTitleHistory,
  };
  const list=records.filter(r=>(path==='/history'||r.state==='COMPLETED'||(path==='/expert-review'&&r.effort?.flag))&&
    (filter==='all'||(filter==='shared'?r.shared_with_me:filter==='reviewed'?reviewed(r):filter==='retake'?reviewState(r)==='retake_required':filter==='pending'?reviewState(r)==='pending_review':r.mode===filter))&&
    [r.job_id,r.evidence_id,r.inspector,localizeTerm(r.part,language),localizeTerm(r.result?.status||r.state,language),r.mode].join(' ').toLowerCase().includes(search.trim().toLowerCase()));
  const selected=list.find(r=>r.job_id===id)||(!id||search||filter!=='all'?list[0]:undefined);
  return <div className="space-y-5">
    <style>{'@media print { @page {margin:14mm;} body {background:white!important;print-color-adjust:exact;} body * {visibility:hidden;} #inspection-report,#inspection-report * {visibility:visible;} #inspection-report {position:absolute;top:0;left:0;width:100%;} #inspection-report img {max-height:270px;} aside,header,nav {display:none!important;} }'}</style>
    <div className="flex items-center justify-between flex-wrap gap-3 print:hidden">
      <div><h1 className="font-display text-2xl font-bold">{tabNames[path]}</h1><p className={muted}>{t.recordsSubtitle}</p></div>
      <Link to="/inspections/new" className="inline-flex gap-2 items-center bg-brand text-white rounded-xl px-4 py-3 text-sm font-medium"><Plus size={17}/>{t.newInspection}</Link>
    </div>
    {error&&<p role="alert" className="text-red-700">{t.recordsRefreshError}</p>}
    <div className="grid gap-5 xl:grid-cols-[310px_minmax(0,1fr)] items-start">
      <div className={card+' space-y-3 print:hidden'}>
        <div className="flex items-center justify-between"><strong>{t.recordsCountLabel(list.length)}</strong><button type="button" aria-label={t.refreshRecordsAria} onClick={reload}><RefreshCw size={16}/></button></div>
        <div className="flex items-center gap-2"><Search size={17}/><input className={field} placeholder={t.recordsSearchPlaceholder} value={search} onChange={e=>searchFor(e.target.value)}/></div>
        <select aria-label={t.filterRecordsAria} className={field} value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">{t.filterAll}</option><option value="pending">{t.filterPending}</option><option value="reviewed">{t.filterReviewed}</option><option value="retake">{t.statusNeedsRecapture}</option><option value="shared">{language==='hi'?'मेरे साथ साझा':'Shared with me'}</option><option value="real">{t.filterReal}</option></select>
        <div className="space-y-2 max-h-[54vh] overflow-y-auto">
          {list.map(r=><Link key={r.job_id} to={path+'?id='+r.job_id} className={'block rounded-xl border p-3 text-sm '+(selected===r?'border-brand bg-brand-light':'border-line hover:bg-canvas')}>
            <span className="flex items-center justify-between font-semibold">{localizeTerm(r.part,language)} · #{short(r)}{r.shared_with_me && (language==='hi'?' · साझा':' · Shared')}<ArrowRight size={15}/></span>
            <span className="text-xs text-ink-secondary">{localizeDateTime(r.created,language)} · {localizeTerm(r.mode,language)}</span>
            <p className="mt-2">{reviewed(r)?t.recordsReviewedTag:reviewState(r)==='retake_required'?t.statusNeedsRecapture:localizeTerm(r.result?.status||r.state,language)}</p>
          </Link>)}
        </div>
      </div>
      {selected?<Detail key={selected.job_id} item={selected} path={path} reload={reload}/>:<div className={card+' text-center py-16'}><ImageIcon className="mx-auto text-brand mb-3"/><strong>{loading?t.recordsLoading:id?t.recordsChooseSaved:t.recordsEmptyTitle}</strong><p className={muted+' mt-2'}>{t.recordsEmptyDesc}</p></div>}
    </div>
  </div>
}
