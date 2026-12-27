import { Link } from 'react-router-dom';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Aperture, ArrowRight, Check, ImagePlus, Scan, RotateCcw, FlaskConical } from 'lucide-react';
import { Button } from '../components/ui/Button';

type Box = [number,number,number,number];
type Health = {family:string|null; pack:string|null};
type Job = {job_id:string; evidence_id:string; mode:string; state:string; stage:string; error:string|null; result:null|{
  status:string; quality_reasons:string[]; next_capture:{action:string;reason:string};
  observations:{finding_id:string;label:string;bbox_original_normalized:Box;reference_ids:string[]}[]
}};
const api='http://127.0.0.1:8766';
const named=(value:string)=>value.toLowerCase().replace(/_/g,' ').replace(/^./,s=>s.toUpperCase());
const rect=([l,t,r,b]:Box)=>({left:l*100+'%',top:t*100+'%',width:(r-l)*100+'%',height:(b-t)*100+'%'});
const panel='rounded-card border border-line bg-white shadow-card p-5';
const small='text-xs font-semibold uppercase tracking-wider text-ink-secondary';

export function InspectionPage(){
  const [health,setHealth]=useState<Health|null>(null);
  const [image,setImage]=useState('');
  const [part,setPart]=useState('side_panel');
  const [roi,setRoi]=useState<Box|null>(null);
  const [confirmed,confirm]=useState(false);
  const [job,setJob]=useState<Job|null>(null);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const start=useRef<[number,number]|null>(null);
  const file=useRef<HTMLInputElement>(null);
  const mounted=useRef(true);
  const sample=image===api+'/sample.png';
  const result=job?.result;
  const locked=busy||!!result;
  const ready=!!health&&(sample||!!(health.family&&health.pack));
  const check=()=>fetch(api+'/health',{signal:AbortSignal.timeout(5000)}).then(r=>r.json()).then(setHealth).catch(()=>setHealth(null));
  useEffect(()=>{mounted.current=true;void check();return ()=>{mounted.current=false}},[]);
  function reset(){
    setJob(null); setImage('');setRoi(null);confirm(false);setError('');start.current=null;
  }
  function upload(f:File){
    reset();
    if(!['image/png','image/jpeg'].includes(f.type)||f.size>10485760){setError('Choose a PNG or JPEG up to 10 MB.');return}
    const reader=new FileReader();
    reader.onerror=()=>setError('Could not open this file.');
    reader.onload=()=>setImage(String(reader.result));
    reader.readAsDataURL(f);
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
      const body=sample?{mode:'synthetic'}:{mode:'real',save:true,part,roi,confirmed,image:image.split(',')[1],...health};
      const response=await fetch(api+'/vision/jobs',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(30000)});
      let current:Job=await response.json();
      if(!response.ok)throw Error(current.error||'Upload failed.');
      const until=Date.now()+600000;
      while(mounted.current){
        if(current.mode!==body.mode)throw Error('Unexpected analysis mode.');
        setJob(current);
        if(current.state==='COMPLETED'&&current.result)return;
        if(current.state==='FAILED')throw Error(current.error||'Analysis failed.');
        if(Date.now()>until)throw Error('Timed out waiting for the worker.');
        await new Promise(resolve=>setTimeout(resolve,1500));
        const r=await fetch(api+'/vision/jobs/'+current.job_id,{signal:AbortSignal.timeout(12000)});
        if(!r.ok)throw Error('Job unavailable. Check the local worker.');
        current=await r.json();
      }
    }catch(e){setError(e instanceof Error?e.message:'Unable to reach the local worker.')}
    finally{setBusy(false)}
  }
  return <div className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><p className={small}>Inspection workspace</p><h1 className="font-display text-2xl font-bold mt-1">Inspect a vehicle part</h1></div>
      <button onClick={check} className="rounded-full bg-white border border-line px-4 py-2 text-sm flex gap-2 items-center"><span className={'w-2 h-2 rounded-full '+(health?'bg-emerald-500':'bg-amber-500')}/>{health?'Local worker online':'Reconnect local worker'}</button>
    </div>
    <div className="grid gap-5 xl:grid-cols-[220px_minmax(0,1fr)_300px] items-start">
      <section className={panel}>
        <h2 className="font-bold mb-4">1. Select part</h2>
        {['side_panel','front_mudguard'].map(p=><button key={p} disabled={locked||sample} onClick={()=>{setPart(p);setRoi(null);confirm(false)}} className={'flex items-center justify-between w-full text-left p-3 text-sm rounded-xl mb-2 border '+(part===p?'bg-brand-light border-brand font-semibold':'border-line')}>{named(p)}{part===p&&<Check size={16} className="text-brand"/>}</button>)}
        <p className="text-sm text-ink-secondary mt-5">{health?.family?'Use only authorized photos of '+health.family+'.':'No approved task pack loaded. You can preview your own photo or run the synthetic example.'}</p>
        <input ref={file} hidden type="file" accept="image/png,image/jpeg" onChange={e=>{const f=e.target.files?.[0];if(f)upload(f);e.target.value=''}}/>
        <Button fullWidth variant="outline" className="mt-5" disabled={busy} onClick={()=>file.current?.click()} leftIcon={<ImagePlus size={17}/>}>Upload photo</Button>
        <Button fullWidth variant="soft" className="mt-2 text-orange-800" disabled={!health||busy} onClick={()=>{reset();setPart('side_panel');setImage(api+'/sample.png');setRoi([.1,.1,.9,.9]);confirm(true)}} leftIcon={<FlaskConical size={16}/>}>Load sample</Button>
      </section>
      <section className={panel+' min-w-0'}>
        <div className="flex justify-between items-center gap-2 flex-wrap mb-4"><h2 className="font-bold">2. Confirm region</h2>{sample&&<span className="text-xs font-semibold px-3 py-1 rounded-full bg-brand-light text-orange-800">Synthetic input · Local AI</span>}</div>
        <div className="min-h-[320px] flex items-center justify-center rounded-xl border border-dashed border-neutral-300 bg-canvas overflow-hidden">
        {!image?<button className="w-full p-8 text-center" onClick={()=>file.current?.click()}><ImagePlus className="mx-auto text-brand mb-3" size={36}/><b>Choose a close-up photo</b><span className="block mt-2 text-sm text-ink-secondary">JPEG or PNG · Up to 10 MB and 20 MP</span></button>:
        <div className="relative select-none touch-none max-w-full" style={{cursor:locked||sample?'default':'crosshair'}}
          onPointerDown={e=>{if(locked||sample||e.button!==0)return;e.currentTarget.setPointerCapture(e.pointerId);start.current=point(e);confirm(false);setRoi(null)}}
          onPointerMove={drag} onPointerUp={e=>{drag(e);start.current=null}} onPointerCancel={()=>{start.current=null}}>
          <img src={image} alt="Inspection evidence" draggable={false} className="block max-w-full max-h-[55vh] w-auto h-auto" onError={()=>{reset();setError('Image could not be loaded.')}} onLoad={e=>{if(e.currentTarget.naturalWidth*e.currentTarget.naturalHeight>20000000){reset();setError('Image exceeds 20 megapixels.')}}}/>
          {roi&&<div className="absolute border-2 border-brand pointer-events-none" style={{...rect(roi),boxShadow:'0 0 0 2000px #1114'}}/>}
          {result?.observations.map((o,i)=><div key={o.finding_id} style={rect(o.bbox_original_normalized)} className="absolute border-[3px] border-white ring-2 ring-orange-600 pointer-events-none"><span className="bg-orange-700 px-2 text-white text-xs font-bold">{i+1}</span></div>)}
        </div>}
        </div>
        <p className="mt-4 text-sm text-ink-secondary">{sample?'Fixed test region. This generated pattern contains no vehicle.':'Drag on the photo to outline the entire part. Drag again to redraw.'}</p>
        {image&&!sample&&!locked&&<div className="flex flex-wrap gap-2 mt-3"><Button variant="outline" onClick={()=>{setRoi([0,0,1,1]);confirm(false)}}>Full image</Button><Button disabled={!roi||roi[2]<=roi[0]||roi[3]<=roi[1]||confirmed} onClick={()=>confirm(true)}>{confirmed?'Confirmed':'Confirm region'}</Button></div>}
      </section>
      <section className={panel+' space-y-4'}>
        <h2 className="font-bold">3. {result?'Review evidence':'Run analysis'}</h2>
        {!result&&<><Scan className="text-brand" size={32}/><p className="text-sm">{busy?(job?.stage||'Submitting image…'):sample?'Run DINOv2 and Qwen on the generated test image.':!health?'Start the local app and reconnect.':!ready?'Photo analysis awaits the approved task pack. Choose Load sample to try the models.':confirmed?'Ready for local processing.':'Upload a photo and confirm the region.'}</p>
        <Button fullWidth disabled={!ready||!confirmed||!image} isLoading={busy} onClick={analyze} rightIcon={<ArrowRight size={16}/>}>{busy?'Analyzing…':sample?'Analyze sample':'Save & analyze'}</Button>
        {busy&&<p role="status" className="text-sm text-ink-secondary">Keep this page open. Loading the models can take several minutes.</p>}</>}
        {error&&<p role="alert" className="text-red-700 text-sm break-words">{error}</p>}
        {result&&<><div className="rounded-xl bg-brand-light p-4 text-orange-900"><strong>{named(result.status)}</strong><p className="text-sm mt-1">{named(result.next_capture.action)} · {named(result.next_capture.reason)}</p></div>
        {result.observations.map((o,i)=><div key={o.finding_id} className="text-sm border-b border-line pb-3"><strong>{i+1}. {named(o.label)}</strong><p className="text-ink-secondary">Unconfirmed · Expert review</p><p className="text-xs mt-1 break-words">References: {o.reference_ids.join(', ')}</p></div>)}
        <p className="text-xs break-all text-ink-secondary">Evidence {job?.evidence_id}</p></>}
        {result&&job&&<Link className="block text-center rounded-xl bg-brand hover:bg-brand-hover text-white font-semibold text-sm p-3" to={'/history?id='+job.job_id}>Open saved inspection</Link>}
        {image&&<Button fullWidth disabled={busy} variant="outline" onClick={reset} leftIcon={<RotateCcw size={15}/>}>Start over</Button>}
        <div className="flex gap-2 text-xs leading-relaxed text-ink-secondary"><Aperture className="shrink-0" size={15}/>Submitted evidence and results are saved on this laptop. Use authorized photos only. All findings require human review.</div>
      </section>
    </div>
  </div>
}

