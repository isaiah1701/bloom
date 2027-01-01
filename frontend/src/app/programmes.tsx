import React,{useState} from 'react';
import type {Frequency} from '../domain/models';
import {dateKey} from '../domain/dates';
import {useBloom,id} from '../services/state';
import {Button,Card,H3,Muted,Screen,TextBody} from '../components/ui';
const programmes:{cat:string;name:string;description:string;goals:[string,Frequency,number,string][]}[]=[
  {cat:'faith',name:'Faithful mornings',description:'Build a consistent morning practice.',goals:[['Morning Quran reflection','Daily',1,'sessions'],['Read an Islamic reminder','Daily',1,'sessions']]},
  {cat:'fitness',name:'Find your stride',description:'Make room for movement and recovery.',goals:[['Gentle movement','Weekly',2,'sessions'],['Stretch and recover','Weekly',2,'sessions']]},
  {cat:'personal',name:'A calmer life',description:'Pause and nurture your wellbeing.',goals:[['A quiet moment','Daily',1,'sessions'],['Weekly reflection','Weekly',1,'sessions']]},
  {cat:'finance',name:'A little more saved',description:'Build a manageable monthly savings routine.',goals:[['Review your budget','Monthly',1,'sessions'],['Savings contribution','Monthly',25,'£']]}
];
export default function Programmes(){
  const {state,update}=useBloom(),[added,setAdded]=useState<string[]>([]);
  return <Screen title="Guided journeys" subtitle="Add ready-made goals, then customise every target." back>{programmes.filter(p=>state.preferences.mode==='islamic'||p.cat!=='faith').map((p,i)=><Card tone={i%2?'pink':'sage'} key={p.name}><H3>{p.name}</H3><Muted>{p.description}</Muted>{p.goals.map(g=><TextBody key={g[0]}>{g[0]} · {g[1]}</TextBody>)}<Button label={added.includes(p.name)?'Journey added':'Add journey'} icon="add" disabled={added.includes(p.name)} onPress={()=>{update(s=>{const cat=s.categories.find(c=>c.id===p.cat);if(!cat)return s;
    return {...s,categories:s.categories.map(c=>c.id===p.cat?{...c,archived:false}:c),goals:[...s.goals,...p.goals.filter(g=>!s.goals.some(x=>x.name===g[0]&&!x.archived)).map(([name,frequency,target,unit])=>({id:id(),categoryId:p.cat,name,frequency,target,unit,start:dateKey(),icon:cat.icon}))]};});setAdded(a=>[...a,p.name]);}}/></Card>)}</Screen>;
}
