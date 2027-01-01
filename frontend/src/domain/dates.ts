import type { DateKey, Frequency, Period } from './models.ts';
export const dateKey = (date = new Date()): DateKey =>
  [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
export const localDate = (key: DateKey): Date => new Date(key+'T12:00:00');
export const addDays = (d: Date, n: number): Date => {const x=new Date(d);x.setDate(x.getDate()+n);return x;};
export const dayDiff = (a: Date,b: Date): number =>
  Math.round((Date.UTC(a.getFullYear(),a.getMonth(),a.getDate())-Date.UTC(b.getFullYear(),b.getMonth(),b.getDate()))/86400000);
export const monthStart=(d: Date): Date=>new Date(d.getFullYear(),d.getMonth(),1,12);
export const weekStart=(d: Date): Date=>addDays(d,-((d.getDay()+6)%7));
export function range(period:Period|Frequency, d:Date):[DateKey,DateKey]{
  if(period==='Week'||period==='Weekly')return [dateKey(weekStart(d)),dateKey(addDays(weekStart(d),6))];
  if(period==='Month'||period==='Monthly')return [dateKey(monthStart(d)),dateKey(new Date(d.getFullYear(),d.getMonth()+1,0,12))];
  if(period==='Every 2 months'){const m=d.getMonth()-d.getMonth()%2;return [dateKey(new Date(d.getFullYear(),m,1,12)),dateKey(new Date(d.getFullYear(),m+2,0,12))];}
  if(period==='Year')return [dateKey(new Date(d.getFullYear(),0,1,12)),dateKey(new Date(d.getFullYear(),11,31,12))];
  return [dateKey(d),dateKey(d)];
}
export function datesBetween(start:DateKey,end:DateKey):DateKey[]{
  if(end<start)return [];
  const n=dayDiff(localDate(end),localDate(start))+1;
  if(n>3660)throw new Error('Date range is too long');
  return Array.from({length:n},(_,i)=>dateKey(addDays(localDate(start),i)));
}
export const formatDate=(key:DateKey,options:Intl.DateTimeFormatOptions={day:'numeric',month:'short'})=>localDate(key).toLocaleDateString('en-GB',options);
export const labelRange=(start:DateKey,end:DateKey)=>formatDate(start)+' – '+formatDate(end);
export function isDateKey(key:string):boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(key)&&!Number.isNaN(localDate(key).getTime())&&dateKey(localDate(key))===key;
}
