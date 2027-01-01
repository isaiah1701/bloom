import type {DateKey,Prayer,Preferences} from './models.ts';
import {dayDiff,localDate} from './dates.ts';
export const PRAYERS:Prayer[]=['Fajr','Dhuhr','Asr','Maghrib','Isha'];
export const cities:Record<string,[number,number,string]>={London:[51.5074,-.1278,'Europe/London'],Makkah:[21.3891,39.8579,'Asia/Riyadh'],Dubai:[25.2048,55.2708,'Asia/Dubai'],'New York':[40.7128,-74.006,'America/New_York'],Toronto:[43.6532,-79.3832,'America/Toronto'],Manchester:[53.4808,-2.2426,'Europe/London'],Birmingham:[52.4862,-1.8904,'Europe/London']};
const methods={MWL:[18,17],ISNA:[15,15],Egyptian:[19.5,17.5]};
export function prayerTimes(date:DateKey,settings:Pick<Preferences,'city'|'asr'|'method'>):{name:Prayer;time:string}[]{
  const d=localDate(date),[lat,lon,tz]=cities[settings.city]??cities.London,[fajr,isha]=methods[settings.method],r=Math.PI/180;
  const n=dayDiff(d,new Date(d.getFullYear(),0,1,12))+1,g=2*Math.PI/365*(n-1);
  const eq=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g));
  const decl=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g);
  const utc=new Date(date+'T12:00:00Z');
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:tz,year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(utc).map(x=>[x.type,x.value]));
  const offset=(Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute)-utc.getTime())/60000,noon=720-4*lon-eq+offset;
  const ha=(alt:number)=>{const c=(Math.sin(alt*r)-Math.sin(lat*r)*Math.sin(decl))/(Math.cos(lat*r)*Math.cos(decl));return Math.abs(c)>1?NaN:Math.acos(c)/r*4;};
  const asrAlt=Math.atan(1/(settings.asr+Math.tan(Math.abs(lat*r-decl))))/r;
  const times=[noon-ha(-fajr),noon+2,noon+ha(asrAlt),noon+ha(-.833),noon+ha(-isha)];
  return times.map((x,i)=>{const m=((Math.round(x)%1440)+1440)%1440;return {name:PRAYERS[i],time:Number.isFinite(x)?String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'):'—'};});
}
