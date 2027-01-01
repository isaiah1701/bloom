import React from 'react';
import {Text,View} from 'react-native';
import {useBloom} from '../services/state';
import {activeCategories,activeGoals,goalProgress} from '../domain/progress';
import {dateKey,range,localDate} from '../domain/dates';
import {Card,C,Muted,Row,Section} from './ui';
export function Garden({hide}:{hide?:()=>void}){
  const {state}=useBloom(),[start,end]=range('Week',localDate(dateKey()));
  return <Card tone="sage"><Section title="My little garden" icon="leaf-outline" onHide={hide}/><Row style={{alignItems:'flex-end',justifyContent:'space-evenly',flexWrap:'wrap',gap:13,minHeight:115}}>{activeCategories(state).slice(0,8).map((cat,i)=>{
    const goals=activeGoals(state).filter(g=>g.categoryId===cat.id);const p=goals.length?goals.filter(g=>goalProgress(g,state.activities,start,end).status==='on_track').length/goals.length:0;
    return <View key={cat.id} style={{alignItems:'center',gap:4,minWidth:53}}><View style={{height:86,justifyContent:'flex-end',alignItems:'center'}}><Text style={{fontSize:25+Math.round(12*p)}}>{p>=.7?['🌷','🌼','🌸','🌻'][i%4]:p>=.3?'🌱':'🍃'}</Text><View style={{height:15+Math.round(22*p),width:4,backgroundColor:C.green,borderRadius:5}}/><View style={{width:29,height:22,borderRadius:6,backgroundColor:'#BC9C88'}}/></View><Muted>{cat.name}</Muted></View>;
  })}</Row><Muted>Every little step nurtures your garden.</Muted></Card>;
}
