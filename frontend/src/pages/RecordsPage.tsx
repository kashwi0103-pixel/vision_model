import { useState,useEffect,useRef } from 'react';
import { Link,useLocation,useSearchParams } from 'react-router-dom';
import { FileText, ClipboardCheck, Mic, Search, Printer, Plus, Square, RefreshCw, ArrowRight, Image as ImageIcon } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

const api='http://127.0.0.1:8766/vision';
const card='bg-white rounded-card border border-line shadow-card p-5';
const field='w-full rounded-xl border border-line bg-white px-3 py-2 text-sm focus:outline-orange-400';
const muted='text-sm text-ink-secondary';
type Box=[number,number,number,number];
type Note={id:string;author:string;created:string;kind:string;decision:string;text:string;mime:string|null};
type Finding={finding_id:string;label:string;bbox_original_normalized:Box;reference_ids:string[]};
type RecordItem={job_id:string;evidence_id:string;part:string;pack:string;created:string;mode:string;state:string;error:string|null;notes:Note[];
 result:null|{status:string;view:string;quality_reasons:string[];observability:string;pipeline_version:string;reference_bank_version:string|null;observations:Finding[];next_capture:{reason:string;action:string}}};
const human=(s:string)=>s.toLowerCase().replace(/_/g,' ').replace(/^./,c=>c.toUpperCase());
const date=(s:string)=>new Date(s).toLocaleString('en-IN',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'});
const short=(r:RecordItem)=>r.job_id.slice(0,8).toUpperCase();
const reviewed=(r:RecordItem)=>r.notes.filter(n=>n.kind==='review').slice(-1)[0]?.decision==='reviewed';
const status=(r:RecordItem)=>human(r.result?.status||r.state);
const tabNames:Record<string,string>={'/reports':'Inspection reports','/expert-review':'Expert review','/assistant':'Voice & field notes','/history':'Inspection history'};

function Entry({job,review,reload}:{job:RecordItem;review:boolean;reload:()=>void}){
  const {user}=useAuth();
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
    recorder.current?.stream.getTracks().forEach(t=>t.stop());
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
      if(!alive.current){stream.getTracks().forEach(t=>t.stop());return}
      const rec=new MediaRecorder(stream);recorder.current=rec;
      const chunks:Blob[]=[];
      rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
      rec.onstop=()=>{
        rec.stream.getTracks().forEach(t=>t.stop());
        if(!alive.current)return;
        setRecording(false);
        const blob=new Blob(chunks,{type:rec.mimeType.split(';')[0]});
        if(blob.size&&blob.size<=4194304)setAudio(blob);else setMessage('Try a shorter recording.');
      };
      rec.start();setRecording(true);timer.current=window.setTimeout(stop,60000);
    }catch{stream?.getTracks().forEach(t=>t.stop());setMessage('Microphone unavailable. You can type your note below.')}
    finally{setWorking(false)}
  }
  async function save(){
    setWorking(true);setMessage('');
    try{
      const data=audio?await new Promise<string>((resolve,reject)=>{
        const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.onerror=reject;reader.readAsDataURL(audio);
      }):undefined;
      const res=await fetch(api+'/notes',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({job_id:job.job_id,author,text,kind:review?'review':'note',decision:review?decision:'',audio:data,mime:audio?.type})});
      if(!res.ok)throw Error();
      setAudio(null);setText('');setMessage('Saved locally. The original model result is unchanged.');reload();
    }catch{setMessage('Could not save. Check the local worker and recording format.')}
    finally{setWorking(false)}
  }
  return <section className={card+' space-y-3 print:hidden'}>
    <h2 className="font-bold">{review?'Add a review':'Add a field note'}</h2>
    <p className={muted}>{review?'Record your assessment separately from the model. Reviewer names are self-reported in this local demo.':'Record up to 60 seconds or type in your preferred language. Audio stays on this laptop. No automatic transcription.'}</p>
    <label className="block text-sm font-medium">Your name<input className={field+' mt-1'} maxLength={80} value={author} onChange={e=>setAuthor(e.target.value)}/></label>
    {review?<label className="block text-sm font-medium">Review decision<select className={field+' mt-1'} value={decision} onChange={e=>decide(e.target.value)}><option value="follow_up">Follow up</option><option value="retake">Request a retake</option><option value="reviewed">Mark reviewed</option></select></label>:
    <div className="flex flex-wrap gap-2 items-center">
      {url?<><audio className="max-w-full" controls src={url}/><Button variant="outline" onClick={()=>setAudio(null)}>Discard</Button></>:
      <Button variant={recording?'secondary':'soft'} disabled={working} onClick={recording?stop:record} leftIcon={recording?<Square size={15}/>:<Mic size={16}/>}>{recording?'Stop recording':'Record voice note'}</Button>}
    </div>}
    <textarea aria-label="Observations" className={field} rows={3} maxLength={2000} placeholder={review?'What did you observe? What should happen next?':'Add context about the photo or recording…'} value={text} onChange={e=>setText(e.target.value)}/>
    <Button isLoading={working} disabled={recording||!author.trim()||(!text.trim()&&!audio)} onClick={save}>{review?'Save review':'Save note'}</Button>
    <p role="status" className={muted}>{message}</p>
  </section>
}

function Detail({item,path,reload}:{item:RecordItem;path:string;reload:()=>void}){
  const result=item.result;
  const [overlay,show]=useState(true);
  const [loaded,ready]=useState(false);
  const [failed,fail]=useState(false);
  const review=path==='/expert-review';
  const editor=review||path==='/assistant';
  const links=[['/reports','Report',FileText],['/expert-review','Review',ClipboardCheck],['/assistant','Notes',Mic]] as const;
  return <div className="space-y-4 min-w-0" id="inspection-report">
    <article className={card+' space-y-4 print:shadow-none print:border-0 print:p-0'}>
      <div className="flex gap-3 flex-wrap justify-between items-center">
        <div><p className="uppercase tracking-widest text-xs text-ink-secondary font-bold">{item.mode==='synthetic'?'Synthetic example · Local AI':'Local evidence'} · #{short(item)}</p>
        <h2 className="mt-1 font-display font-bold text-xl">{human(item.part)} inspection</h2><p className={muted}>{date(item.created)}</p></div>
        <Button variant="outline" className="print:hidden" leftIcon={<Printer size={16}/>} disabled={!loaded||!result} onClick={()=>window.print()}>Print / Save PDF</Button>
      </div>
      {!result?<p role="status">{item.error||human(item.state)}</p>:<>
      <div className="rounded-xl bg-brand-light p-4 text-orange-950 flex items-center justify-between gap-2 flex-wrap"><strong>{status(item)}</strong><span className="text-sm">{human(result.next_capture.action)} · {human(result.next_capture.reason)}</span></div>
      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr] items-start">
        <div className="min-w-0">
          <div className="bg-canvas rounded-xl overflow-hidden flex justify-center">
            <div className="relative max-w-full">
              <img className="block max-w-full max-h-[390px] w-auto h-auto" src={api+'/evidence/'+item.evidence_id} alt="Saved inspection evidence" onLoad={()=>ready(true)} onError={()=>fail(true)}/>
              {loaded&&result.observations.map((o,i)=>{const [l,t,r,b]=o.bbox_original_normalized;return <div key={o.finding_id} className={'absolute ring-2 ring-orange-600 border-2 border-white '+(!overlay?'hidden print:block':'')} style={{left:l*100+'%',top:t*100+'%',width:(r-l)*100+'%',height:(b-t)*100+'%'}}><span className="bg-orange-700 text-white text-xs font-bold px-1.5">{i+1}</span></div>})}
            </div>
          </div>
          {failed&&<p role="alert">Image unavailable. Print disabled.</p>}
          {!!result.observations.length&&<label className="flex gap-2 mt-2 text-sm print:hidden"><input type="checkbox" checked={overlay} onChange={e=>show(e.target.checked)}/>Show candidate boxes</label>}
        </div>
        <div className="space-y-3 text-sm">
          <div><h3 className="font-semibold">Visibility</h3><p>{human(result.observability)}</p><p className="text-ink-secondary">{result.quality_reasons.map(human).join(' · ')}</p></div>
          <h3 className="font-semibold">Visual findings</h3>
          {!result.observations.length&&<p>No localized finding. Follow the requested action above.</p>}
          {result.observations.map((o,i)=><div key={o.finding_id}><b>{i+1}. {human(o.label)}</b><p>Unconfirmed · {o.finding_id}</p><p className="break-words text-ink-secondary">References: {o.reference_ids.join(', ')}</p></div>)}
        </div>
      </div>
      <div className="border-t border-line pt-3 text-xs leading-5 text-ink-secondary break-all">
        <p>Evidence {item.evidence_id}</p><p>Job {item.job_id}</p>
        <p>{item.pack} · {result.pipeline_version} · {result.reference_bank_version||'No reference bank'}</p>
        <p>Observations require human review. This report provides no safety or repair clearance.</p>
      </div>
      <div className="flex flex-wrap gap-2 print:hidden">{links.map(([href,label,Icon])=><Link key={href} className={'inline-flex items-center gap-2 text-sm rounded-lg px-3 py-2 '+(href===path?'bg-ink text-white':'bg-canvas hover:bg-brand-light')} to={href+'?id='+item.job_id}><Icon size={16}/>{label}</Link>)}</div>
      </>}
    </article>
    {result&&editor&&<Entry job={item} review={review} reload={reload}/>}
    <section className={card+' print:border-0 print:shadow-none print:p-0'}>
      <h2 className="font-semibold">Notes & review history</h2>
      {!item.notes.length&&<p className={muted+' mt-2'}>No notes or reviews recorded.</p>}
      {item.notes.map(n=><div key={n.id} className="border-t border-line mt-3 pt-3 break-words break-inside-avoid">
        <strong>{n.kind==='review'?human(n.decision):'Field note'} · {n.author}</strong>
        <p className={muted}>{date(n.created)}</p><p className="whitespace-pre-wrap mt-2">{n.text}</p>
        {n.mime&&<><audio controls preload="none" className="mt-2 max-w-full print:hidden" src={api+'/audio/'+n.id}/><span className="hidden print:block">Local audio attachment {n.id}</span></>}
      </div>)}
    </section>
  </div>
}

export function RecordsPage(){
  const path=useLocation().pathname;
  const [params]=useSearchParams();
  const id=params.get('id');
  const [records,setRecords]=useState<RecordItem[]>([]);
  const [search,searchFor]=useState('');
  const [filter,setFilter]=useState('all');
  const [error,setError]=useState(false);
  const [loading,setLoading]=useState(true);
  const reload=async()=>{
    try{
      const r=await fetch(api+'/inspections',{signal:AbortSignal.timeout(8000)});
      if(!r.ok)throw Error();
      setRecords(await r.json());setError(false);
    }catch{setError(true)}finally{setLoading(false)}
  };
  useEffect(()=>{void reload()},[]);
  const active=records.some(x=>['RUNNING','QUEUED'].includes(x.state));
  useEffect(()=>{if(active){const t=setInterval(reload,4000);return ()=>clearInterval(t)}},[active]);
  const list=records.filter(r=>(path==='/history'||r.state==='COMPLETED')&&
    (filter==='all'||(filter==='reviewed'?reviewed(r):filter==='pending'?!!r.result&&!reviewed(r):r.mode===filter))&&
    [r.job_id,r.evidence_id,human(r.part),status(r),r.mode].join(' ').toLowerCase().includes(search.trim().toLowerCase()));
  const selected=list.find(r=>r.job_id===id)||(!id||search||filter!=='all'?list[0]:undefined);
  return <div className="space-y-5">
    <style>{'@media print { @page {margin:14mm;} body {background:white!important;print-color-adjust:exact;} body * {visibility:hidden;} #inspection-report,#inspection-report * {visibility:visible;} #inspection-report {position:absolute;top:0;left:0;width:100%;} #inspection-report img {max-height:270px;} aside,header,nav {display:none!important;} }'}</style>
    <div className="flex items-center justify-between flex-wrap gap-3 print:hidden">
      <div><h1 className="font-display text-2xl font-bold">{tabNames[path]}</h1><p className={muted}>Saved on this laptop · Demo dashboard entries are separate.</p></div>
      <Link to="/inspections/new" className="inline-flex gap-2 items-center bg-brand text-white rounded-xl px-4 py-3 text-sm font-medium"><Plus size={17}/>New inspection</Link>
    </div>
    {error&&<p role="alert" className="text-red-700">Unable to refresh local records. Start the worker and try again.</p>}
    <div className="grid gap-5 xl:grid-cols-[310px_minmax(0,1fr)] items-start">
      <div className={card+' space-y-3 print:hidden'}>
        <div className="flex items-center justify-between"><strong>Inspections ({list.length})</strong><button aria-label="Refresh records" onClick={reload}><RefreshCw size={16}/></button></div>
        <div className="flex items-center gap-2"><Search size={17}/><input className={field} placeholder="Search ID, part or status" value={search} onChange={e=>searchFor(e.target.value)}/></div>
        <select aria-label="Filter inspections" className={field} value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All records</option><option value="pending">Awaiting review</option><option value="reviewed">Reviewed</option><option value="synthetic">Synthetic only</option><option value="real">Real photos only</option></select>
        <div className="space-y-2 max-h-[54vh] overflow-y-auto">
          {list.map(r=><Link key={r.job_id} to={path+'?id='+r.job_id} className={'block rounded-xl border p-3 text-sm '+(selected===r?'border-brand bg-brand-light':'border-line hover:bg-canvas')}>
            <span className="flex items-center justify-between font-semibold">{human(r.part)} · #{short(r)}<ArrowRight size={15}/></span>
            <span className="text-xs text-ink-secondary">{date(r.created)} · {human(r.mode)}</span>
            <p className="mt-2">{status(r)}{reviewed(r)?' · Reviewed':''}</p>
          </Link>)}
        </div>
      </div>
      {selected?<Detail key={selected.job_id} item={selected} path={path} reload={reload}/>:<div className={card+' text-center py-16'}><ImageIcon className="mx-auto text-brand mb-3"/><strong>{loading?'Loading…':id?'Choose a saved inspection':'No matching inspections'}</strong><p className={muted+' mt-2'}>Run a sample from New Inspection to create a local record.</p></div>}
    </div>
  </div>
}
