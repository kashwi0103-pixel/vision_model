import type { RecordItem } from '../context/InspectionContext';
import { useLanguage } from '../context/LanguageContext';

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
