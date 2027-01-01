import type {BloomState,ChatMessage,DateKey} from '../domain/models';
import {activeGoals,goalProgress} from '../domain/progress';
import {dateKey,range,localDate} from '../domain/dates';
const base=process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/,'')??'';
const token=process.env.EXPO_PUBLIC_DEV_TOKEN??'';
export const aiConfigured=Boolean(base&&token);
export type AIResponse={text:string;model:string;source:'openai'};
export function coachingContext(state:BloomState,start:DateKey,end:DateKey){
  const p=state.preferences;
  if(!p.aiConsent)throw new Error('Enable AI data sharing in Customise first.');
  const goals=activeGoals(state).filter(g=>(g.categoryId!=='finance'&&g.unit!=='£'||p.shareFinance)&&(g.categoryId!=='faith'||p.shareFaith)).slice(0,20).map(g=>{
    const x=goalProgress(g,state.activities,start,end);
    return {name:g.name,category:state.categories.find(c=>c.id===g.categoryId)?.name??'Personal',actual:x.actual,planned:x.target,expected:x.expected,unit:g.unit,status:x.status};
  });
  const journal=p.shareJournal?state.reflections.filter(r=>r.date>=start&&r.date<=end).slice(-7).map(r=>r.answers.join('\n').slice(0,1000)):[];
  return {mode:p.mode,tone:p.tone,goals,journal};
}
async function request(path:string,body:object):Promise<AIResponse>{
  if(!aiConfigured)throw new Error('AI is not connected yet. Set the development API URL and token, then restart the app.');
  const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),35000);
  try{
    const response=await fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(body),signal:controller.signal});
    if(!response.ok){
      const data=await response.json().catch(()=>({}));
      throw new Error(typeof data.detail==='string'?data.detail:'AI request failed. Please try again.');
    }
    const data=await response.json();
    if(data.source!=='openai'||typeof data.text!=='string'||!data.text.trim())throw new Error('Unexpected AI response.');
    return data as AIResponse;
  }finally{clearTimeout(timeout);}
}
export function coachMessage(state:BloomState,message:string,history:ChatMessage[]){
  const [start,end]=range('Week',localDate(dateKey()));
  return request('/v1/coach',{message:message.slice(0,1500),history:history.slice(-6).map(m=>({...m,text:m.text.slice(0,1500)})),context:coachingContext(state,start,end)});
}
export function weeklyAI(state:BloomState,start:DateKey,end:DateKey,periodLabel:string){
  return request('/v1/recap',{period_label:periodLabel,context:coachingContext(state,start,end)});
}
