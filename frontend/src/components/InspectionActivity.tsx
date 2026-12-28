import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useLanguage } from '../context/LanguageContext';
import { reviewState, type RecordItem } from '../context/InspectionContext';

export default function InspectionActivity({rows}: {rows: RecordItem[]}) {
  const {language, t} = useLanguage();
  const hi = language === 'hi';
  const [days, setDays] = useState(7);
  const series = [
    { key: 'completed', label: t.statusCompleted, color: '#059669' },
    { key: 'pending_review', label: hi ? 'समीक्षा बाकी' : 'Pending review', color: '#f97316' },
    { key: 'retake_required', label: hi ? 'नई फोटो' : 'Retakes', color: '#e05269' },
    { key: 'draft', label: hi ? 'अन्य' : 'Other', color: '#94a3b8' },
  ];
  const today = new Date();
  const data = Array.from({length: days}, (_, i) => {
    const date = new Date(today);
    date.setDate(today.getDate() - days + i + 1);
    return {
      day: date.toLocaleDateString(hi ? 'hi-IN' : 'en-IN', {month:'short', day:'numeric'}),
      key: date.toDateString(),
      completed: 0, pending_review: 0, retake_required: 0, draft: 0,
    };
  });
  const byDate = new Map(data.map(day => [day.key, day]));
  let total = 0;
  for (const item of rows) {
    const day = byDate.get(new Date(item.created).toDateString());
    if (day) {
      day[reviewState(item)]++;
      total++;
    }
  }
  return <div className="px-5 py-4 space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="text-sm font-semibold">{hi ? 'कुल निरीक्षण' : 'Total inspections'} · {total}</span>
      <select className="rounded-lg border border-line bg-white text-xs p-2" aria-label={hi ? 'समय अवधि' : 'Date range'}
        value={days} onChange={event => setDays(Number(event.target.value))}>
        <option value={7}>{hi ? 'पिछले 7 दिन' : 'Last 7 days'}</option>
        <option value={30}>{hi ? 'पिछले 30 दिन' : 'Last 30 days'}</option>
      </select>
    </div>
    {!total ? <p className="text-sm text-center text-zinc-500 py-12">{hi ? 'इस अवधि में कोई निरीक्षण नहीं हुआ।' : 'No inspections in this period.'}</p> :
      <>
        <ResponsiveContainer width="100%" height={188}>
          <BarChart accessibilityLayer data={data} margin={{top: 6, right: 12, bottom: 0, left: 0}}>
            <CartesianGrid stroke="#ededef" vertical={false}/>
            <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fontSize:11}} minTickGap={12}/>
            <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{fontSize:11}} width={32}/>
            <Tooltip cursor={{fill:'#fafafa'}} contentStyle={{borderRadius:12, fontSize:12}}/>
            {series.map(({key, label, color}) => <Bar key={key} stackId="jobs" dataKey={key} name={label} fill={color} maxBarSize={28} isAnimationActive={false}/>)}
          </BarChart>
        </ResponsiveContainer>
        <div className="flex flex-wrap gap-3 text-xs text-zinc-600">
          {series.map(({key, label, color}) => <span key={key} className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full" style={{backgroundColor:color}}/>{label}
          </span>)}
        </div>
      </>}
  </div>;
}
