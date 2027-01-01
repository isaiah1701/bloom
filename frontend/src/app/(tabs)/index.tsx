import React,{useEffect,useState} from 'react';
import {Pressable,Switch,Text,View} from 'react-native';
import {router} from 'expo-router';
import {useBloom} from '../../services/state';
import {activeGoals,activityAmount,goalProgress,quantity} from '../../domain/progress';
import {dateKey,formatDate,range,localDate} from '../../domain/dates';
import {prayerTimes} from '../../domain/prayers';
import type {Widget,Goal} from '../../domain/models';
import CalendarPanel from '../../components/CalendarPanel';
import GoalCard from '../../components/GoalCard';
import {Garden} from '../../components/Garden';
import {Bar,Button,C,Card,CheckRow,Field,H2,H3,Icon,Muted,Row,Screen,Section,TextBody,serif} from '../../components/ui';
const quotes={islamic:[['Indeed, with hardship comes ease.','Quran 94:6'],['My Lord, increase me in knowledge.','Quran 20:114'],['And He found you lost and guided you.','Quran 93:7']],general:[['Small steps still move you forward.','Daily inspiration'],['Make space for the things that matter.','Daily inspiration'],['You are allowed to begin again.','Daily inspiration']]};
export default function Home(){
  const b=useBloom(),{state,selected}=b,p=state.preferences,w=p.widgets, today=dateKey(), [mode,setMode]=useState<'Week'|'Month'>('Week');
  const [answers,setAnswers]=useState<string[]>(['','','']);
  useEffect(()=>{setAnswers(state.reflections.find(r=>r.date===selected)?.answers??['','','']);},[selected,state.reflections]);
  const hide=(k:Widget)=>()=>b.preferences({widgets:{...w,[k]:false}});
  const daily=activeGoals(state).filter(g=>g.id!=='journal'&&g.start<=selected&&(mode==='Week'?(g.frequency==='Daily'||g.frequency==='Once'&&(g.due??g.start)===selected):['Monthly','Every 2 months'].includes(g.frequency)));
  const goalDone=(g:Goal)=>{const [a,z]=mode==='Week'?[selected,selected]:range(g.frequency,localDate(selected));return activityAmount(state.activities,g,a,z)>=g.target;};
  const done=daily.filter(goalDone).length;
  const qmode=p.quoteMode==='auto'?p.mode:p.quoteMode;
  const quote=qmode==='custom'?[p.customQuote||'Make today meaningful.','Your personal reminder']:quotes[qmode][(localDate(selected).getDate()-1)%3];
  const weekly=activeGoals(state).filter(g=>g.frequency==='Weekly');
  const [weeklyStart,weeklyEnd]=range('Week',localDate(selected));
  return <Screen title={selected===today?'Make today meaningful.':formatDate(selected,{weekday:'long',day:'numeric',month:'long'})} subtitle={formatDate(selected,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}>
    <Row style={{justifyContent:'flex-end'}}><Button label="Customise" icon="options-outline" variant="outline" onPress={()=>router.push('/settings')}/></Row>
    {w.calendar&&<CalendarPanel mode={mode} setMode={setMode} hide={hide('calendar')}/>}
    {w.quote&&<Card tone="sage"><Section title="Daily inspiration" icon="sunny-outline" onHide={hide('quote')}/><Text style={{fontFamily:serif,fontStyle:'italic',fontSize:26,lineHeight:31,color:C.ink}}>“{quote[0]}”</Text><Muted>{quote[1]}</Muted></Card>}
    {p.mode==='islamic'&&mode==='Week'&&w.prayers&&<Card tone="pink"><Section title="Daily prayers" icon="moon-outline" onHide={hide('prayers')} extra={<Pressable onPress={()=>router.push('/settings')}><Muted>{p.city}</Muted></Pressable>}/><Row style={{gap:3,justifyContent:'space-between'}}>{prayerTimes(selected,p).map(prayer=>{const checked=state.prayerLogs[selected]?.includes(prayer.name);return <Pressable key={prayer.name} accessibilityRole="checkbox" accessibilityState={{checked:!!checked}} onPress={()=>b.togglePrayer(selected,prayer.name)} style={{flex:1,alignItems:'center',gap:6}}><Text style={{fontSize:12,color:C.rose}}>{prayer.name}</Text><Text style={{fontSize:13,fontWeight:'700',color:C.ink}}>{prayer.time}</Text><View style={{width:28,height:28,borderRadius:14,alignItems:'center',justifyContent:'center',backgroundColor:checked?C.green:C.surface}}><Icon name={checked?'checkmark':'add'} size={17} color={checked?'white':C.rose}/></View></Pressable>;})}</Row><Muted>Calculated estimates · verify with your local mosque.</Muted></Card>}
    {w.daily&&<Card><Section title={mode==='Week'?'Daily':'Monthly'} icon="calendar-outline" onHide={hide('daily')} extra={<Muted>{done}/{daily.length} done</Muted>}/>{daily.length?daily.map(g=><CheckRow key={g.id} label={g.name} checked={goalDone(g)} onPress={()=>{if(mode==='Week'&&g.target===1&&g.unit!=='£')b.toggleActivity(g,selected);else router.push({pathname:'/goal/[id]',params:{id:g.id}});}}/>):<Muted>No goals for this period yet.</Muted>}<Bar progress={daily.length?100*done/daily.length:0}/><Button label="Add goal" variant="outline" icon="add" onPress={()=>router.push({pathname:'/goal/[id]',params:{id:'new'}})}/></Card>}
    {w.weeklyGoals&&mode==='Week'&&weekly.length>0&&<View style={{gap:10}}><Row><View style={{flex:1}}><H2>This week</H2></View><Pressable accessibilityLabel="Hide weekly goals" onPress={hide('weeklyGoals')}><Icon name="eye-off-outline" size={18}/></Pressable></Row>{weekly.map(g=><GoalCard key={g.id} goal={g} p={goalProgress(g,state.activities,weeklyStart,weeklyEnd)}/>)}</View>}
    {p.mode==='islamic'&&mode==='Week'&&w.fasting&&<Card tone="pink"><Section title="Fasting" icon="moon-outline" onHide={hide('fasting')} extra={<Switch accessibilityLabel="Mark fasting day" value={state.fasts.includes(selected)} onValueChange={()=>b.toggleFast(selected)} trackColor={{true:C.green,false:'#D7B7C4'}}/>}/><Muted>{state.fasts.includes(selected)?'Fasting day recorded':'Mark your fasting day.'}</Muted></Card>}
    {w.wrapped&&<Card tone="sage"><Section title="Your week in bloom" icon="gift-outline" onHide={hide('wrapped')}/><H2>Look how far you've grown.</H2><Muted>Celebrate the wins and make a kind plan for next week.</Muted><Button label="Open weekly recap" icon="sparkles-outline" onPress={()=>router.push('/wrapped')}/></Card>}
    {w.journal&&mode==='Week'&&<Card><Section title="A moment for yourself" icon="journal-outline" onHide={hide('journal')} extra={<Pressable onPress={()=>router.push('/settings')}><Muted>Edit prompts</Muted></Pressable>}/>{p.questions.map((q,i)=><Field key={i} label={q} multiline placeholder="A little space to reflect…" maxLength={1000} value={answers[i]??''} onChangeText={v=>setAnswers(a=>a.map((x,j)=>j===i?v:x))}/>)}<Button label="Save reflection" icon="heart-outline" variant="soft" disabled={selected>today} onPress={()=>b.saveReflection(selected,answers)}/><Muted>Saved on this device. AI journal access is off by default.</Muted></Card>}
    {w.garden&&<Garden hide={hide('garden')}/>}
    {state.demo&&<Muted>Example activity is included in this demo. Clear it in Settings when you are ready.</Muted>}
  </Screen>;
}
