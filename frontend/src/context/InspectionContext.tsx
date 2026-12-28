import type { Cue, CueStatus } from '../components/ReviewTools';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { requestApi, visionBase } from '../services/api/visionBase';
import type { RecordStatus } from '../types/inspection';

type Box=[number,number,number,number];
type Note={evidence_checked?:boolean;expert?:boolean;id:string;author:string;created:string;kind:string;decision:string;text:string;mime:string|null};
type Finding={qwen?:Cue;finding_id:string;label:string;bbox_original_normalized:Box;reference_ids:string[]};
export type EffortStatus = 'processing'|'incomplete'|'retake'|'review'|'complete';
export type Effort = {status:EffortStatus;flag:boolean;reasons:string[];acknowledged?:string[]};
export type RecordItem={effort?:Effort|null;shared_with_me?:boolean;assigned_reviewer?:string|null;inspector?:string;job_id:string;evidence_id:string;part:string;pack:string;created:string;mode:string;state:string;error:string|null;notes:Note[];
 result:null|{qwen?:CueStatus;status:string;view:string;quality_reasons:string[];observability:string;pipeline_version:string;reference_bank_version:string|null;observations:Finding[];next_capture:{reason:string;action:string}}};

export function reviewState(item: RecordItem): RecordStatus {
  if (item.effort?.status==='retake') return 'retake_required';
  if (item.effort?.flag) return 'pending_review';
  if (!item.result) return 'draft';
  const reviews = item.notes.filter(note => note.kind === 'review');
  const latest = reviews[reviews.length - 1];
  if (latest?.decision === 'reviewed') return 'completed';
  if (latest?.decision === 'retake') return 'retake_required';
  return 'pending_review';
}

interface Archive {
  records: RecordItem[];
  loading: boolean;
  error: boolean;
  reload: () => Promise<void>;
}
const Context = createContext<Archive | null>(null);
export function useInspections() {
  const archive = useContext(Context);
  if (!archive) throw Error('Inspection archive unavailable');
  return archive;
}

export function InspectionProvider({children}: {children: ReactNode}) {
  const [records, setRecords] = useState<RecordItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const sequence = useRef(0);
  const location = useLocation();
  const reload = useCallback(async () => {
    const id = ++sequence.current;
    try {
      const response = await requestApi(visionBase + '/vision/inspections', {signal: AbortSignal.timeout(8000)});
      if (!response.ok) throw Error();
      const items: RecordItem[] = await response.json();
      if (id === sequence.current) {
        setRecords(items);
        setError(false);
      }
    } catch {
      if (id === sequence.current) setError(true);
    } finally {
      if (id === sequence.current) setLoading(false);
    }
  }, []);

  const active = records.some(r => r.state === 'RUNNING' || r.state === 'QUEUED');
  useEffect(() => {
    void reload();
    window.addEventListener('focus', reload);
    return () => { ++sequence.current; window.removeEventListener('focus', reload); };
  }, [location.key, reload]);
  useEffect(() => {

    const timer = window.setInterval(() => { if (!document.hidden) void reload(); }, active && !error ? 4000 : 15000);
    return () => window.clearInterval(timer);
  }, [active, error, reload]);
  return <Context.Provider value={{records, loading, error, reload}}>{children}</Context.Provider>;
}
