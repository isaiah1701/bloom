import React,{useState} from 'react';
import {Switch,View} from 'react-native';
import {useBloom} from '../../services/state';
import {activeGoals,activityAmount} from '../../domain/progress';
import {formatDate} from '../../domain/dates';
import {C,Card,CheckRow,H2,Muted,Row,Screen,Section,TextBody} from '../../components/ui';
import CalendarPanel from '../../components/CalendarPanel';
export default function Calendar(){
  const {state,selected,toggleActivity,toggleFast}=useBloom(),[mode,setMode]=useState<'Week'|'Month'>('Month');
  const goals=activeGoals(state).filter(g=>g.frequency==='Daily'&&g.start<=selected&&g.id!=='journal'),reflection=state.reflections.find(r=>r.date===selected);
  return <Screen title="My calendar" subtitle="Your days, your journey."><CalendarPanel mode={mode} setMode={setMode}/><H2>{formatDate(selected,{weekday:'long',day:'numeric',month:'long'})}</H2>
  <Card><Section title="Daily activity" icon="checkmark-circle-outline"/>{goals.map(g=><CheckRow key={g.id} label={g.name} checked={activityAmount(state.activities,g,selected,selected)>=g.target} onPress={()=>toggleActivity(g,selected)}/>)}{!goals.length&&<Muted>No daily goals scheduled.</Muted>}</Card>
  {state.preferences.mode==='islamic'&&<Card tone="pink"><Section title="Fasting history" icon="moon-outline" extra={<Switch value={state.fasts.includes(selected)} onValueChange={()=>toggleFast(selected)} trackColor={{true:C.green}}/>}/><H2>{state.fasts.filter(d=>d.slice(0,7)===selected.slice(0,7)).length} days this month</H2><Muted>{state.fasts.length} days recorded in total.</Muted></Card>}
  {reflection&&<Card><Section title="My reflection" icon="journal-outline"/>{reflection.answers.map((answer,i)=>answer.trim()?<View key={i}><Muted>{state.preferences.questions[i]}</Muted><TextBody>{answer}</TextBody></View>:null)}</Card>}
  </Screen>;
}
