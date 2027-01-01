import React,{createContext,useContext,useEffect,useRef,useState,type ReactNode} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type {Activity,BloomState,Category,ChatMessage,DateKey,Goal,Prayer,Preferences} from '../domain/models';
import {dateKey} from '../domain/dates';
import {initialState} from '../domain/seed';
const STORAGE_KEY='bloom.mobile.v1';
export const id=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);
type BloomContextType={
  state:BloomState;ready:boolean;storageError:string;selected:DateKey;setSelected:(date:DateKey)=>void;
  update:(fn:(s:BloomState)=>BloomState)=>void; preferences:(patch:Partial<Preferences>)=>void;
  saveGoal:(goal:Goal)=>void;saveCategory:(category:Category)=>void;toggleActivity:(goal:Goal,date:DateKey)=>void;
  addActivity:(goalId:string,date:DateKey,amount:number)=>void;removeActivity:(id:string)=>void;
  toggleFast:(date:DateKey)=>void;togglePrayer:(date:DateKey,prayer:Prayer)=>void;
  saveReflection:(date:DateKey,answers:string[])=>void;addMessages:(messages:ChatMessage[])=>void;resetActivity:()=>void;
};
const Context=createContext<BloomContextType|null>(null);
export function BloomProvider({children}:{children:ReactNode}){
  const [state,setState]=useState(()=>initialState());
  const [ready,setReady]=useState(false),[storageError,setStorageError]=useState('');
  const [selected,setSelected]=useState(dateKey());
  const queue=useRef(Promise.resolve());
  useEffect(()=>{let mounted=true;AsyncStorage.getItem(STORAGE_KEY).then(raw=>{
    if(!mounted||!raw)return;const parsed=JSON.parse(raw);
    if(parsed.version===1&&Array.isArray(parsed.goals)&&Array.isArray(parsed.activities)&&parsed.preferences)setState(parsed as BloomState);
    else setStorageError('Saved data could not be loaded. Your existing storage was not overwritten.');
  }).catch(()=>{if(mounted)setStorageError('Saved data could not be loaded. Your existing storage was not overwritten.');}).finally(()=>{if(mounted)setReady(true);});return()=>{mounted=false;};},[]);
  useEffect(()=>{if(!ready||storageError)return;const serialized=JSON.stringify(state);
    queue.current=queue.current.then(()=>AsyncStorage.setItem(STORAGE_KEY,serialized)).catch(()=>setStorageError('Changes could not be saved on this device.'));
  },[state,ready,storageError]);
  const update=(fn:(s:BloomState)=>BloomState)=>setState(fn);
  const preferences=(patch:Partial<Preferences>)=>update(s=>({...s,preferences:{...s.preferences,...patch}}));
  const saveGoal=(g:Goal)=>update(s=>({...s,goals:s.goals.some(x=>x.id===g.id)?s.goals.map(x=>x.id===g.id?g:x):[...s.goals,g]}));
  const saveCategory=(c:Category)=>update(s=>({...s,categories:s.categories.some(x=>x.id===c.id)?s.categories.map(x=>x.id===c.id?c:x):[...s.categories,c]}));
  const addActivity=(goalId:string,date:DateKey,amount:number)=>{if(date>dateKey()||!Number.isFinite(amount)||amount<=0)return;
    update(s=>{const goal=s.goals.find(g=>g.id===goalId);if(!goal||date<goal.start)return s;
      return {...s,activities:[...s.activities,{id:id(),goalId,date,amount}]};});};
  const removeActivity=(activityId:string)=>update(s=>({...s,activities:s.activities.filter(a=>a.id!==activityId)}));
  const toggleActivity=(g:Goal,date:DateKey)=>{if(date>dateKey()||date<g.start)return;update(s=>{
    const existing=s.activities.filter(a=>a.goalId===g.id&&a.date===date),sum=existing.reduce((n,a)=>n+a.amount,0);
    const rest=s.activities.filter(a=>!(a.goalId===g.id&&a.date===date));
    const activities:Activity[]=sum>=g.target?rest:[...rest,{id:id(),goalId:g.id,date,amount:g.target}];
    return {...s,activities};
  });};
  const toggleFast=(date:DateKey)=>{if(date>dateKey())return;update(s=>({...s,fasts:s.fasts.includes(date)?s.fasts.filter(d=>d!==date):[...s.fasts,date]}));};
  const togglePrayer=(date:DateKey,prayer:Prayer)=>{if(date>dateKey())return;update(s=>{const prev=s.prayerLogs[date]??[];return {...s,prayerLogs:{...s.prayerLogs,[date]:prev.includes(prayer)?prev.filter(p=>p!==prayer):[...prev,prayer]}};});};
  const saveReflection=(date:DateKey,answers:string[])=>{if(date>dateKey())return;update(s=>{
    const has=answers.some(a=>a.trim()),g=s.goals.find(g=>g.id==='journal');
    const reflections=s.reflections.filter(r=>r.date!==date);
    const activities=s.activities.filter(a=>!(a.goalId==='journal'&&a.date===date));
    return {...s,reflections:has?[...reflections,{date,answers}]:reflections,activities:has&&g&&date>=g.start?[...activities,{id:id(),date,goalId:'journal',amount:1}]:activities};
  });};
  const addMessages=(messages:ChatMessage[])=>update(s=>({...s,messages:[...s.messages,...messages].slice(-100)}));
  const resetActivity=()=>update(s=>({...s,demo:false,activities:[],fasts:[],prayerLogs:{},reflections:[]}));
  return <Context.Provider value={{state,ready,storageError,selected,setSelected,update,preferences,saveGoal,saveCategory,toggleActivity,addActivity,removeActivity,toggleFast,togglePrayer,saveReflection,addMessages,resetActivity}}>{children}</Context.Provider>;
}
export function useBloom(){const context=useContext(Context);if(!context)throw new Error('BloomProvider missing');return context;}
