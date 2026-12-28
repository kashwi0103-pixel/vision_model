import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import type { RecordItem } from '../context/InspectionContext';
import { requestApi, visionBase } from '../services/api/visionBase';
import { Button } from './ui/Button';

export type Cue = { cue: string; visibility: string };
export type CueStatus = { model: string; state: 'completed'|'failed'|'unavailable' };

const names: Record<string, [string,string]> = {
  scratch: ['Possible scratch','खरोंच की संभावना'],
  dent: ['Possible dent','डेंट की संभावना'],
  brown_discoloration: ['Brown discoloration','भूरा धब्बा'],
  clean_surface: ['No obvious mark in this spot','इस स्थान पर स्पष्ट निशान नहीं दिखा'],
  unclear: ['Inconclusive','अनिश्चित'],
  trim_or_glare: ['Possible trim or glare','किनारा या चमक संभव'],
  weak: ['faint','हल्का'], distinct: ['distinct','स्पष्ट'], obscured: ['obscured','ढका हुआ'],
};

export function CueLine({value}: {value?:Cue}) {
  const {language}=useLanguage();
  if (!value) return null;
  const i = language==='hi' ? 1 : 0;
  return <p className="mt-1 text-sm font-medium text-ink">Qwen · {names[value.cue]?.[i]} · {names[value.visibility]?.[i]}</p>;
}

export function CueSummary({value}: {value?:CueStatus}) {
  const {language}=useLanguage();
  if (!value) return null;
  const hi = language==='hi';
  return <p className="text-xs text-ink-secondary leading-relaxed">{value.model} · {value.state==='completed'
    ? (hi?'ये दृश्य संकेत हैं। विशेषज्ञ से पुष्टि कराएँ।':'Visual suggestions only. Verify each location.')
    : (hi?'विश्लेषण पूरा नहीं हुआ। केवल DINOv2 स्थान दिख रहे हैं।':'Analysis unavailable. Only DINOv2 locations are shown.')}</p>;
}

export function ReviewerCode() {
  const {user}=useAuth();
  const {language}=useLanguage();
  const hi=language==='hi';
  if (user?.role!=='Expert Reviewer') return null;
  return <section className="my-4 p-4 bg-brand-light rounded-xl">
    <label className="font-medium text-sm">{hi?'आपका समीक्षक कोड':'Your reviewer code'}
      <input className="block w-full mt-2 p-2 bg-white rounded-lg font-mono text-sm" readOnly value={user.id} onFocus={e=>e.target.select()}/>
    </label>
    <p className="mt-2 text-xs">{hi?'निरीक्षक को यह कोड दें। साझा रिकॉर्ड विशेषज्ञ समीक्षा में दिखेंगे।':'Give this code to the inspector. Assigned inspections appear under Expert Review.'}</p>
  </section>;
}

export function SharePanel({item,reload}: {item:RecordItem;reload:()=>void}) {
  const {user}=useAuth();
  const {language}=useLanguage();
  const hi=language==='hi';
  const [code,setCode]=useState('');
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');
  if (!user || user.isDemo) return null;
  if (item.shared_with_me) return <p className="text-sm font-medium text-brand">
    {hi?'आपके साथ साझा किया गया':'Shared with you by'} · {item.inspector}
  </p>;
  const current=item.assigned_reviewer;
  async function save() {
    setBusy(true);
    setMessage('');
    try {
      const res=await requestApi(visionBase+'/vision/jobs/'+item.job_id+'/reviewer',{
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({reviewer_id:current?null:code.trim()}), signal:AbortSignal.timeout(10000),
      });
      if (!res.ok) throw Error();
      setCode('');
      setMessage(current ? (hi?'पहुँच हटा दी।':'Access revoked.') : (hi?'निरीक्षण साझा हुआ।':'Inspection shared.'));
      reload();
    } catch {
      setMessage(hi?'समीक्षक का कोड और कनेक्शन जाँचें।':'Check the reviewer code and connection, then refresh.');
    } finally { setBusy(false); }
  }
  return <section className="space-y-3 print:hidden border-t border-line pt-4">
    <h3 className="font-semibold">{hi?'विशेषज्ञ समीक्षा':'Expert access'}</h3>
    <p className="text-sm text-ink-secondary">{current
      ? (hi?'समीक्षक':'Assigned reviewer')+' · '+current
      : (hi?'विशेषज्ञ से सेटिंग्स में दिया कोड लें। इससे वे इस निरीक्षण की फोटो, नोट्स और ऑडियो देख सकेंगे और समीक्षा लिख सकेंगे।':'Ask the expert for their code from Settings. They can view this photo, notes and audio, and add a written review.')}</p>
    <div className="flex flex-wrap items-center gap-2">
      {!current && <input type="text" aria-label={hi?'समीक्षक कोड':'Reviewer code'} value={code}
        onChange={e=>setCode(e.target.value)} maxLength={32} placeholder={hi?'समीक्षक कोड':'Reviewer code'}
        className="min-w-0 flex-1 border rounded-xl border-line p-3 font-mono text-sm"/>}
      <Button variant={current?'outline':'primary'} isLoading={busy}
        disabled={!current&&!/^[0-9a-f]{32}$/.test(code.trim())} onClick={save}>
        {current ? (hi?'पहुँच हटाएँ':'Revoke access') : (hi?'साझा करें':'Share inspection')}
      </Button>
    </div>
    <p role="status" className="text-xs">{message}</p>
  </section>;
}
