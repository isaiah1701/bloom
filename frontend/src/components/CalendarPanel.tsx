import React from 'react';
import {Pressable,Text,View} from 'react-native';
import {useBloom} from '../services/state';
import {addDays,dateKey,formatDate,localDate,monthStart,weekStart,labelRange} from '../domain/dates';
import {Card,C,IconButton,Muted,Row,Segment} from './ui';
type ViewMode='Week'|'Month';
export default function CalendarPanel({mode,setMode,hide}:{mode:ViewMode;setMode:(m:ViewMode)=>void;hide?:()=>void}){
  const {state,selected,setSelected}=useBloom();
  const date=localDate(selected),first=mode==='Week'?weekStart(date):weekStart(monthStart(date));
  const days=Array.from({length:mode==='Week'?7:42},(_,i)=>addDays(first,i));
  const shift=(n:number)=>setSelected(dateKey(mode==='Week'?addDays(date,n*7):new Date(date.getFullYear(),date.getMonth()+n,1,12)));
  return <Card>
    <Row><IconButton icon="chevron-back" label="Previous period" onPress={()=>shift(-1)}/><View style={{flex:1}}><Text style={{fontWeight:'700',color:C.ink,fontSize:14}}>{mode==='Week'?labelRange(dateKey(first),dateKey(addDays(first,6))):formatDate(selected,{month:'long',year:'numeric'})}</Text></View><IconButton icon="chevron-forward" label="Next period" onPress={()=>shift(1)}/>{hide&&<IconButton icon="eye-off-outline" label="Hide calendar" onPress={hide}/>}</Row>
    <Row style={{justifyContent:'space-between'}}><Segment options={['Week','Month']} value={mode} onChange={setMode}/><Pressable onPress={()=>setSelected(dateKey())}><Text style={{fontWeight:'700',color:C.green}}>Today</Text></Pressable></Row>
    {mode==='Month'&&<Row style={{gap:2}}>{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=><Text key={d} style={{flex:1,fontSize:11,textAlign:'center',color:C.muted}}>{d}</Text>)}</Row>}
    {Array.from({length:days.length/7},(_,r)=><Row key={r} style={{gap:3}}>{days.slice(r*7,r*7+7).map(d=>{
      const k=dateKey(d),isSelected=k===selected,fast=state.fasts.includes(k)&&state.preferences.mode==='islamic',today=k===dateKey(),outside=mode==='Month'&&d.getMonth()!==date.getMonth();
      return <Pressable key={k} accessibilityRole="button" accessibilityLabel={formatDate(k,{weekday:'long',day:'numeric',month:'long'})} accessibilityState={{selected:isSelected}} onPress={()=>setSelected(k)} style={{flex:1,minHeight:mode==='Week'?62:38,borderRadius:12,alignItems:'center',justifyContent:'center',gap:3,backgroundColor:isSelected?'#CFE1C8':fast?C.pink:mode==='Week'?'#F1F3EA':'transparent',borderWidth:today?1:0,borderColor:C.green}}>
        {mode==='Week'&&<Text style={{fontSize:11,color:C.muted}}>{formatDate(k,{weekday:'short'})}</Text>}<Text style={{fontSize:mode==='Week'?18:14,fontWeight:isSelected?'700':'500',color:outside?'#A7B0A5':C.ink}}>{d.getDate()}</Text>{mode==='Week'&&<View style={{width:5,height:5,borderRadius:4,backgroundColor:fast?C.rose:today?C.green:'transparent'}}/>}
      </Pressable>;
    })}</Row>)}
    {state.preferences.mode==='islamic'&&<Muted>Pink dates mark fasting days.</Muted>}
  </Card>;
}
