import type {BloomState,Goal,Preferences,Widget} from './models.ts';
import {addDays,dateKey} from './dates.ts';
export const questions=['What am I grateful for today?','What went well today?','What could I do differently tomorrow?'];
export const widgetNames:Record<Widget,string>={calendar:'Calendar',quote:'Daily inspiration',prayers:'Prayer times',daily:'Daily & monthly checklist',weeklyGoals:'Weekly goals',fasting:'Fasting',wrapped:'Weekly Bloom',journal:'Daily reflections',garden:'My garden'};
export const defaultPreferences:Preferences={
  widgets:{calendar:true,quote:true,prayers:true,daily:true,weeklyGoals:true,fasting:true,wrapped:true,journal:true,garden:true},
  mode:'islamic',quoteMode:'auto',customQuote:'',city:'London',asr:1,method:'MWL',questions,
  aiConsent:false,shareJournal:false,shareFaith:false,shareFinance:false,tone:'gentle',plusPreview:false
};
export function initialState(now=new Date(),demo=true):BloomState {
  const today=dateKey(now),start=dateKey(addDays(now,-35));
  const defs:Omit<Goal,'start'>[]=[
    {id:'quran',categoryId:'faith',name:'Read one page of Quran',target:1,unit:'pages',frequency:'Daily',icon:'book-outline'},
    {id:'morning',categoryId:'faith',name:'Morning adhkar',target:1,unit:'sessions',frequency:'Daily',icon:'sunny-outline'},
    {id:'evening',categoryId:'faith',name:'Evening adhkar',target:1,unit:'sessions',frequency:'Daily',icon:'moon-outline'},
    {id:'run',categoryId:'fitness',name:'Running',target:2,unit:'runs',frequency:'Weekly',icon:'walk-outline'},
    {id:'save',categoryId:'finance',name:'Savings',target:500,unit:'£',frequency:'Monthly',icon:'wallet-outline'},
    {id:'invest',categoryId:'finance',name:'Investments',target:200,unit:'£',frequency:'Monthly',icon:'trending-up-outline'},
    {id:'read',categoryId:'personal',name:'Read a book',target:1,unit:'books',frequency:'Monthly',icon:'book-outline'},
    {id:'journal',categoryId:'personal',name:'Daily reflection',target:1,unit:'days',frequency:'Daily',icon:'journal-outline'}
  ];
  const s:BloomState={version:1,demo,categories:[
    {id:'faith',name:'Faith',icon:'moon-outline',description:'Quran, adhkar & fasting'},
    {id:'fitness',name:'Fitness',icon:'walk-outline',description:'Movement & health'},
    {id:'finance',name:'Finance',icon:'wallet-outline',description:'Savings & investments'},
    {id:'personal',name:'Personal',icon:'flower-outline',description:'Growth & wellbeing'}
  ],goals:defs.map(g=>({...g,start:demo?start:today})),activities:[],fasts:[],prayerLogs:{},reflections:[],
  preferences:{...defaultPreferences,widgets:{...defaultPreferences.widgets},questions:[...questions]},
  messages:[{role:'assistant',text:'Hey ♡ I’m here to help you reflect, reset and make small, meaningful changes. What would you like to work on?'}]};
  if(!demo)return s;
  let i=0;const add=(goalId:string,date:string,amount=1)=>s.activities.push({id:'seed-'+(++i),goalId,date,amount});
  for(let n=1;n<=29;n++){
    const d=dateKey(addDays(now,-n));
    if(n%9!==0)add('quran',d);if(n%5!==0)add('morning',d);if(n%3===0)add('evening',d);
    if(n%7===2||n%7===5)add('run',d);if(n%4===0)add('journal',d);
  }
  add('quran',today);add('save',dateKey(addDays(now,-1)),110);add('invest',dateKey(addDays(now,-2)),20);
  add('save',dateKey(addDays(now,-12)),150);add('invest',dateKey(addDays(now,-14)),50);
  s.fasts=[dateKey(addDays(now,-3)),dateKey(addDays(now,-6))];
  return s;
}
