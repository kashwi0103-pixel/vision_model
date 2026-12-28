import { useAuth } from '../context/AuthContext';
import { useInspections } from '../context/InspectionContext';
import { visionBase as api } from '../services/api/visionBase';
import { Link } from 'react-router-dom';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Aperture, ArrowLeft, ArrowRight, Check, ImagePlus, Scan, RotateCcw, FlaskConical } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useLanguage } from '../context/LanguageContext';
import { localizeTerm } from '../i18n/translations';

type Box = [number,number,number,number];
type Step = 1 | 2 | 3;
type Health = {family:string|null; pack:string|null; localizer?:string; sample?:boolean};
type Job = {job_id:string; evidence_id:string; mode:string; state:string; stage:string; error:string|null; result:null|{
  status:string; pipeline_version?:string; quality_reasons:string[]; next_capture:{action:string;reason:string};
  observations:{finding_id:string;label:string;bbox_original_normalized:Box;reference_ids:string[]}[]
}};

const rect=([l,t,r,b]:Box)=>({left:l*100+'%',top:t*100+'%',width:(r-l)*100+'%',height:(b-t)*100+'%'});
const panel='rounded-card border border-line bg-white shadow-card p-6';
const small='text-xs font-semibold uppercase tracking-wider text-ink-secondary';

export function InspectionPage(){
  const { language, t } = useLanguage();
  const {user}=useAuth();
  const {reload}=useInspections();
  const [step,setStep]=useState<Step>(1);
  const [health,setHealth]=useState<Health|null>(null);
  const [image,setImage]=useState('');
  const [fileName,setFileName]=useState('');
  const [part,setPart]=useState('side_panel');
  const [roi,setRoi]=useState<Box|null>(null);
  const [confirmed,confirm]=useState(false);
  const [job,setJob]=useState<Job|null>(null);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const start=useRef<[number,number]|null>(null);
  const file=useRef<HTMLInputElement>(null);
  const headingRef=useRef<HTMLHeadingElement>(null);
  const didMount=useRef(false);
  const mounted=useRef(true);
  const sample=image===api+'/sample.png';
  const result=job?.result;
  const locked=busy||!!result;
  const ready=!!health && (sample ? health.sample!==false : !!(health.localizer || (health.family && health.pack)));
  const validRoi=!!roi&&roi[2]>roi[0]&&roi[3]>roi[1];
  const canVisit=(target:Step)=>{
    if(busy)return false;
    if(result)return target===3;
    if(target===1)return true;
    if(target===2)return !!image;
    return !!image&&confirmed;
  };
  const check=()=>fetch(api+'/health',{signal:AbortSignal.timeout(5000)}).then(async r=>{if(!r.ok)throw Error();return r.json()}).then(h=>setHealth(h.status==='ok'?h:null)).catch(()=>setHealth(null));
  useEffect(()=>{mounted.current=true;void check();return ()=>{mounted.current=false}},[]);
  useEffect(()=>{
    if(!didMount.current){didMount.current=true;return}
    headingRef.current?.focus();
  },[step]);
  function goTo(target:Step){
    if(!canVisit(target))return;
    setError('');
    setStep(target);
  }
  function reset(){
    setStep(1); setJob(null); setImage(''); setFileName(''); setRoi(null); confirm(false); setError(''); start.current=null;
  }
  function upload(f:File){
    reset();
    if(!['image/png','image/jpeg'].includes(f.type)||f.size>10485760){setError(t.errFileTypeOrSize);return}
    const reader=new FileReader();
    reader.onerror=()=>{if(mounted.current)setError(t.errFileOpen)};
    reader.onload=()=>{
      const dataUrl=String(reader.result);
      const probe=new Image();
      probe.onerror=()=>{if(mounted.current)setError(t.errImageLoad)};
      probe.onload=()=>{
        if(!mounted.current)return;
        if(probe.naturalWidth*probe.naturalHeight>20000000){
          setError(t.errImageTooLarge);
          return;
        }
        setImage(dataUrl);
        setFileName(f.name);
        setStep(2);
      };
      probe.src=dataUrl;
    };
    reader.readAsDataURL(f);
  }
  function loadSample(){
    reset();
    setPart('side_panel');
    setImage(api+'/sample.png');
    setFileName(t.step1SampleLoaded);
    setRoi([.1,.1,.9,.9]);
    confirm(true);
    setStep(2);
  }
  function point(e:PointerEvent<HTMLDivElement>):[number,number]{
    const bounds=e.currentTarget.getBoundingClientRect();
    const clamp=(x:number)=>Math.max(0,Math.min(1,x));
    return [clamp((e.clientX-bounds.left)/bounds.width),clamp((e.clientY-bounds.top)/bounds.height)];
  }
  function drag(e:PointerEvent<HTMLDivElement>){
    if(!start.current)return;
    const [a,b]=start.current,[x,y]=point(e);
    setRoi([Math.min(a,x),Math.min(b,y),Math.max(a,x),Math.max(b,y)]);
  }
  async function analyze(){
    if(!ready||busy||!confirmed||!roi||!image)return;
    setBusy(true);setJob(null);setError('');
    try{
      const body=sample?{mode:'synthetic'}:{mode:'real',inspector:user?.name.slice(0,100),save:true,part,roi,confirmed,image:image.split(',')[1],...(health?.localizer ? {localizer:health.localizer} : {family:health?.family,pack:health?.pack})};
      const response=await fetch(api+'/vision/jobs',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(30000)});
      let current:Job=await response.json();
      if(!response.ok)throw Error(current.error||t.errUploadFailed);
      void reload();
      const until=Date.now()+600000;
      while(mounted.current){
        if(current.mode!==body.mode)throw Error(t.errUnexpectedMode);
        setJob(current);
        if(current.state==='COMPLETED'&&current.result){void reload();return;}
        if(current.state==='FAILED')throw Error(current.error||t.errAnalysisFailed);
        if(Date.now()>until)throw Error(t.errWorkerTimeout);
        await new Promise(resolve=>setTimeout(resolve,1500));
        const r=await fetch(api+'/vision/jobs/'+current.job_id,{signal:AbortSignal.timeout(12000)});
        if(!r.ok)throw Error(t.errJobUnavailable);
        current=await r.json();
      }
    }catch(e){setError(e instanceof Error?e.message:t.errWorkerUnreachable)}
    finally{setBusy(false)}
  }
  const steps:{id:Step;label:string;done:boolean}[]=[
    {id:1,label:t.step1Label,done:step>1||!!result},
    {id:2,label:t.step2Label,done:step>2||!!result},
    {id:3,label:result?t.step3ReviewLabel:t.step3Label,done:!!result},
  ];
  return <div className="max-w-3xl mx-auto space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><p className={small}>{t.inspEyebrow}</p><h1 className="font-display text-2xl font-bold mt-1">{t.inspTitle}</h1></div>
      <button type="button" onClick={check} className="rounded-full bg-white border border-line px-4 py-2 text-sm flex gap-2 items-center"><span aria-hidden="true" className={'w-2 h-2 rounded-full '+(health?'bg-emerald-500':'bg-amber-500')}/>{health?[t.workerOnline,health.localizer].filter(Boolean).join(' · '):t.workerReconnect}</button>
    </div>

    <nav aria-label={t.progressAria}>
      <ol className="flex items-center gap-2 sm:gap-3">
        {steps.map((s,idx)=>{
          const active=step===s.id;
          const clickable=canVisit(s.id)&&!active;
          return <li key={s.id} className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
            <button
              type="button"
              disabled={!clickable}
              aria-current={active?'step':undefined}
              onClick={()=>goTo(s.id)}
              className={'flex items-center gap-2.5 w-full rounded-xl border px-3 py-2.5 text-left text-sm transition-colors '
                +(active?'border-brand bg-brand-light text-ink font-semibold'
                  :s.done?'border-line bg-white text-ink hover:border-brand/50'
                  :'border-line/70 bg-white/60 text-ink-muted cursor-not-allowed')}
            >
              <span aria-hidden="true" className={'flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold '
                +(active?'bg-brand text-white'
                  :s.done?'bg-status-successBg text-status-success'
                  :'bg-canvas text-ink-muted border border-line')}>
                {s.done&&!active?<Check size={14}/>:s.id}
              </span>
              <span className="truncate">{s.label}</span>
            </button>
            {idx<steps.length-1&&<span aria-hidden="true" className={'hidden sm:block h-px w-4 shrink-0 '+(s.done?'bg-brand':'bg-line')}/>}
          </li>;
        })}
      </ol>
    </nav>

    <input ref={file} hidden type="file" accept="image/png,image/jpeg" onChange={e=>{const f=e.target.files?.[0];if(f)upload(f);e.target.value=''}}/>

    {step===1&&<section className={panel+' space-y-5'}>
      <div>
        <p className={small}>{t.stepOf(1,3)}</p>
        <h2 ref={headingRef} tabIndex={-1} className="font-display text-xl font-bold mt-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded">{t.step1Heading}</h2>
      </div>
      <fieldset disabled={locked||sample} className="grid gap-3 sm:grid-cols-2">
        <legend className="text-sm font-medium text-ink mb-2">{t.step1Legend}</legend>
        {['side_panel','front_mudguard'].map(p=><button
          key={p}
          type="button"
          aria-pressed={part===p}
          onClick={()=>{setPart(p);setRoi(null);confirm(false)}}
          className={'flex items-center justify-between w-full text-left p-4 text-sm rounded-xl border transition-colors '+(part===p?'bg-brand-light border-brand font-semibold text-ink':'border-line bg-white hover:bg-canvas text-ink')}
        >{localizeTerm(p,language)}{part===p&&<Check size={16} aria-hidden="true" className="text-brand"/>}</button>)}
      </fieldset>
      <p className="text-sm text-ink-secondary">{health?.localizer?t.localReviewHint:health?.family?`${t.step1AuthorizedPrefix} ${health.family}.`:t.step1NoPackInfo}</p>

      {image&&<div className="flex items-center gap-3 rounded-xl border border-line bg-canvas p-3">
        <img src={image} alt={t.step1PhotoSelectedAlt} className="h-14 w-14 rounded-lg object-cover border border-line shrink-0"/>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold truncate">{sample?t.step1SampleLoaded:(fileName||t.step1UploadedPhoto)}</p>
          <p className="text-xs text-ink-secondary">{sample?t.sampleBadge:t.step1PhotoReady}</p>
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={reset}>{t.step1Remove}</Button>
      </div>}

      {error&&<p role="alert" className="text-red-700 text-sm break-words">{error}</p>}

      <div className="flex flex-wrap gap-3 pt-1">
        <Button type="button" variant={image?'outline':'primary'} disabled={busy} onClick={()=>file.current?.click()} leftIcon={<ImagePlus size={17}/>}>{image?t.step1ChangePhoto:t.step1UploadPhoto}</Button>
        {health && health.sample!==false && <Button type="button" variant="soft" className="text-orange-800" disabled={!health||busy} onClick={loadSample} leftIcon={<FlaskConical size={16}/>}>{t.step1LoadSample}</Button>}
        {image&&<Button type="button" className="ml-auto" onClick={()=>goTo(2)} rightIcon={<ArrowRight size={16}/>}>{t.step1ContinueToRegion}</Button>}
      </div>
    </section>}

    {step===2&&<section className={panel+' space-y-4 min-w-0'}>
      <div className="flex justify-between items-start gap-3 flex-wrap">
        <div>
          <p className={small}>{t.stepOf(2,3)} · {localizeTerm(part,language)}</p>
          <h2 ref={headingRef} tabIndex={-1} className="font-display text-xl font-bold mt-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded">{t.step2Heading}</h2>
        </div>
        {sample&&<span className="text-xs font-semibold px-3 py-1 rounded-full bg-brand-light text-orange-800">{t.sampleBadge}</span>}
      </div>
      <div className="min-h-[320px] flex items-center justify-center rounded-xl border border-dashed border-neutral-300 bg-canvas overflow-hidden">
        <div className="relative select-none touch-none max-w-full" style={{cursor:locked||sample?'default':'crosshair'}}
          onPointerDown={e=>{if(locked||sample||e.button!==0)return;e.currentTarget.setPointerCapture(e.pointerId);start.current=point(e);confirm(false);setRoi(null)}}
          onPointerMove={drag} onPointerUp={e=>{drag(e);start.current=null}} onPointerCancel={()=>{start.current=null}}>
          <img src={image} alt={t.inspEvidenceAlt} draggable={false} className="block max-w-full max-h-[55vh] w-auto h-auto" onError={()=>{reset();setError(t.errImageLoad)}} onLoad={e=>{if(e.currentTarget.naturalWidth*e.currentTarget.naturalHeight>20000000){reset();setError(t.errImageTooLarge)}}}/>
          {roi&&<div className="absolute border-2 border-brand pointer-events-none" style={{...rect(roi),boxShadow:'0 0 0 2000px #1114'}}/>}
        </div>
      </div>
      <p className="text-sm text-ink-secondary">{sample?t.step2SampleHint:t.step2DragHint}</p>
      {error&&<p role="alert" className="text-red-700 text-sm break-words">{error}</p>}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-line-subtle">
        <Button type="button" variant="outline" disabled={busy} onClick={()=>goTo(1)} leftIcon={<ArrowLeft size={16}/>}>{t.back}</Button>
        <div className="flex flex-wrap gap-2">
          {!sample&&!locked&&<Button type="button" variant="outline" onClick={()=>{setRoi([0,0,1,1]);confirm(false)}}>{t.fullImage}</Button>}
          {sample
            ?<Button type="button" onClick={()=>{confirm(true);setError('');setStep(3)}} rightIcon={<ArrowRight size={16}/>}>{t.continueToAnalysis}</Button>
            :<Button type="button" disabled={!validRoi} onClick={()=>{confirm(true);setError('');setStep(3)}} rightIcon={<ArrowRight size={16}/>}>{confirmed?t.continueToAnalysis:t.confirmRegion}</Button>}
        </div>
      </div>
    </section>}

    {step===3&&<section className={panel+' space-y-5'}>
      <div className="flex justify-between items-start gap-3 flex-wrap">
        <div>
          <p className={small}>{t.stepOf(3,3)} · {localizeTerm(part,language)}</p>
          <h2 ref={headingRef} tabIndex={-1} className="font-display text-xl font-bold mt-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded">{result?t.step3ReviewHeading:t.step3Heading}</h2>
        </div>
        {sample&&<span className="text-xs font-semibold px-3 py-1 rounded-full bg-brand-light text-orange-800">{t.sampleBadge}</span>}
      </div>

      {image&&<div className="flex items-center justify-center rounded-xl border border-line bg-canvas overflow-hidden">
        <div className="relative max-w-full">
          <img src={image} alt={result?t.step3AnalyzedAlt:t.step3SelectedPreviewAlt} className={result?'block max-w-full max-h-[50vh] w-auto h-auto':'block max-w-full max-h-[36vh] w-auto h-auto'}/>
          {!result&&roi&&<div className="absolute border-2 border-brand pointer-events-none" style={{...rect(roi),boxShadow:'0 0 0 2000px #1114'}}/>}
          {result?.observations.map((o,i)=><div key={o.finding_id} style={rect(o.bbox_original_normalized)} className="absolute border-[3px] border-white ring-2 ring-orange-600 pointer-events-none"><span className="bg-orange-700 px-2 text-white text-xs font-bold">{i+1}</span></div>)}
        </div>
      </div>}

      {!result&&<div className="flex items-start gap-3 rounded-xl bg-canvas border border-line-subtle p-4">
        <Scan className="text-brand shrink-0 mt-0.5" size={24} aria-hidden="true"/>
        <div className="space-y-1">
          <p className="text-sm font-medium text-ink">{busy?(job?.stage?localizeTerm(job.stage,language):t.step3Submitting):sample?t.step3SamplePrompt:!health?t.step3NoWorker:!ready?t.step3NoPack:t.step3Ready}</p>
          {busy&&<p role="status" className="text-xs text-ink-secondary">{t.step3KeepOpen}</p>}
        </div>
      </div>}

      {error&&<p role="alert" className="text-red-700 text-sm break-words">{error}</p>}

      {result&&<div className="space-y-4">
        <div className="rounded-xl bg-brand-light p-4 text-orange-900"><strong>{localizeTerm(result.status,language)}</strong><p className="text-sm mt-1">{localizeTerm(result.next_capture.action,language)} · {localizeTerm(result.next_capture.reason,language)}</p></div>
        <div className="space-y-3">
          {result.observations.map((o,i)=><div key={o.finding_id} className="text-sm border-b border-line pb-3 last:border-b-0 last:pb-0"><strong>{i+1}. {localizeTerm(o.label,language)}</strong><p className="text-ink-secondary">{t.unconfirmedExpertReview}</p>{o.reference_ids.length>0&&<p className="text-xs mt-1 break-words">{t.referencesLabel}: {o.reference_ids.join(', ')}</p>}</div>)}
        </div>
        <p className="text-xs break-all text-ink-secondary">{result.pipeline_version && result.pipeline_version+' · '}{t.evidencePrefix} {job?.evidence_id}</p>
      </div>}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-line-subtle">
        {!result
          ?<Button type="button" variant="outline" disabled={busy} onClick={()=>goTo(2)} leftIcon={<ArrowLeft size={16}/>}>{t.back}</Button>
          :<Button type="button" variant="outline" onClick={reset} leftIcon={<RotateCcw size={15}/>}>{t.startOver}</Button>}
        <div className="flex flex-wrap gap-2">
          {!result&&<Button type="button" variant="ghost" disabled={busy} onClick={reset} leftIcon={<RotateCcw size={15}/>}>{t.startOver}</Button>}
          {!result
            ?<Button type="button" disabled={!ready||!confirmed||!image} isLoading={busy} onClick={analyze} rightIcon={<ArrowRight size={16}/>}>{busy?t.analyzing:sample?t.analyzeSample:t.saveAndAnalyze}</Button>
            :job&&<Link className="inline-flex items-center justify-center rounded-[12px] bg-brand hover:bg-brand-hover text-white font-medium text-[14px] h-11 px-5 shadow-brand-sm transition-colors" to={'/history?id='+job.job_id}>{t.openSavedInspection}</Link>}
        </div>
      </div>

      <div className="flex gap-2 text-xs leading-relaxed text-ink-secondary"><Aperture aria-hidden="true" className="shrink-0 mt-0.5" size={15}/>{t.inspFooterNote}</div>
    </section>}
  </div>
}
