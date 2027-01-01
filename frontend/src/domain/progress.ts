import type {Activity,BloomState,Category,DateKey,Goal,GoalProgress,Status} from './models.ts';
import {addDays,dateKey,datesBetween,dayDiff,localDate,range} from './dates.ts';
export const activeCategories=(s:BloomState):Category[]=>s.categories.filter(c=>!c.archived&&(s.preferences.mode==='islamic'||c.id!=='faith'));
export const activeGoals=(s:BloomState):Goal[]=>s.goals.filter(g=>!g.archived&&activeCategories(s).some(c=>c.id===g.categoryId));
export const activityAmount=(entries:Activity[],g:Goal,from:DateKey,to:DateKey)=>entries.filter(a=>a.goalId===g.id&&a.date>=from&&a.date<=to&&a.date>=g.start).reduce((n,a)=>n+a.amount,0);
export const allTime=(entries:Activity[],g:Goal,today=dateKey())=>activityAmount(entries,g,g.start,today);
function rawTarget(g:Goal,from:DateKey,to:DateKey):number {
  if(to<from||to<g.start)return 0;
  const start=from<g.start?g.start:from;
  if(g.frequency==='Once'){
    const due=g.due??g.start;
    return due>=start&&due<=to?g.target:0;
  }
  return datesBetween(start,to).reduce((acc,d)=>{
    if(g.frequency==='Daily')return acc+g.target;
    const [a,b]=range(g.frequency,localDate(d));
    return acc+g.target/(dayDiff(localDate(b),localDate(a))+1);
  },0);
}
export function goalProgress(g:Goal,entries:Activity[],start:DateKey,end:DateKey,today=dateKey()):GoalProgress{
  if(g.frequency==='Once'){
    const due=g.due??g.start;
    if(due<start||due>end)return {actual:0,target:0,expected:0,percentage:0,status:'not_due'};
    const actual=activityAmount(entries,g,g.start,today);
    const expected=today>=due?g.target:0;
    return {actual,target:g.target,expected,percentage:Math.min(100,100*actual/g.target),
      status:actual>=g.target?'on_track':expected===0?'not_due':actual>=expected*.5?'behind':'reset'};
  }
  const targetExact=rawTarget(g,start,end);
  const expectedExact=rawTarget(g,start,today<end?today:end);
  const target=g.unit==='£'?Math.round(targetExact*100)/100:Math.round(targetExact*100)/100;
  // Discrete habits do not count as behind before one action is due.
  const expected=g.unit==='£'?Math.round(expectedExact*100)/100:Math.floor(expectedExact+1e-8);
  const actual=activityAmount(entries,g,start,today<end?today:end);
  const ratio=expected>0?actual/expected:0;
  const status:Status=target<=0?'not_due':actual+1e-8>=target?'on_track':expected<=0?'not_due':ratio>=.9?'on_track':ratio>=.5?'behind':'reset';
  return {actual,target,expected,percentage:target>0?Math.min(100,actual/target*100):0,status};
}
export function dailyStreak(g:Goal,entries:Activity[],today=dateKey()):number{
  if(g.frequency!=='Daily')return 0;
  let day=today,count=0;
  if(activityAmount(entries,g,day,day)<g.target)day=dateKey(addDays(localDate(day),-1));
  while(day>=g.start&&activityAmount(entries,g,day,day)>=g.target){count++;day=dateKey(addDays(localDate(day),-1));}
  return count;
}
export const statusLabel:Record<Status,string>={on_track:'On track',behind:'Falling behind',reset:'Needs a reset',not_due:'Not due yet'};
export const money=(n:number)=>'£'+n.toLocaleString('en-GB',{maximumFractionDigits:2});
export const quantity=(n:number,unit:string)=>unit==='£'?money(n):Number(n.toFixed(2)).toLocaleString('en-GB');
export function yearlyTarget(g:Goal):number {
  return g.target*({Daily:365,Weekly:52,Monthly:12,'Every 2 months':6,Once:1}[g.frequency]);
}
export function milestones(g:Goal):{label:string;target:number}[]{
  const values:Record<Goal['frequency'],[string,number][]>={
    Daily:[['First day',1],['One week',7],['30 days',30],['Three months',90],['Six months',182],['One year',365]],
    Weekly:[['First week',1],['Four weeks',4],['Three months',13],['Six months',26],['One year',52]],
    Monthly:[['One month',1],['Three months',3],['Six months',6],['One year',12]],
    'Every 2 months':[['Two months',1],['Six months',3],['One year',6]],Once:[['Finish your goal',1]]
  };
  return values[g.frequency].map(([label,n])=>({label,target:g.target*n}));
}
