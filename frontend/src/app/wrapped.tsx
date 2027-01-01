import React,{useState} from 'react';
import {Text,View} from 'react-native';
import {router,useLocalSearchParams} from 'expo-router';
import {useBloom} from '../services/state';
import {dateKey,localDate,range,labelRange} from '../domain/dates';
import {activeGoals,goalProgress,quantity} from '../domain/progress';
import type {Period} from '../domain/models';
import {weeklyAI,aiConfigured} from '../services/ai';
import {Bar,Button,C,Card,H2,H3,Icon,Muted,Row,Screen,TextBody,serif} from '../components/ui';
export default function Wrapped(){
  const {state}=useBloom(),params=useLocalSearchParams<{period?:string}>(),period:Period=params.period==='Month'||params.period==='Year'?params.period:'Week';
  const [a,z]=range(period,localDate(dateKey())),label=labelRange(a,z),[step,setStep]=useState(0),[advice,setAdvice]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
  const stats=activeGoals(state).map(g=>({g,p:goalProgress(g,state.activities,a,z)})),due=stats.filter(x=>x.p.expected>0),done=due.filter(x=>x.p.status==='on_track'),weak=due.filter(x=>x.p.status==='behind'||x.p.status==='reset').sort((x,y)=>(x.p.actual/x.p.expected)-(y.p.actual/y.p.expected))[0],best=stats.filter(x=>x.p.actual>0).sort((x,y)=>y.p.percentage-x.p.percentage)[0];
  const q=stats.find(x=>x.g.id==='quran'),run=stats.find(x=>x.g.id==='run'),save=stats.find(x=>x.g.id==='save'),fasts=state.fasts.filter(f=>f>=a&&f<=z).length;
  const slides=[
    {icon:'gift-outline',title:'Look how far you’ve grown!',metric:due.length?Math.round(done.length/due.length*100)+'%':'♡',desc:done.length+' of '+due.length+' goals on track for this period.'},
    {icon:state.preferences.mode==='islamic'?'moon-outline':'heart-outline',title:state.preferences.mode==='islamic'?'You made time for your faith.':'You made space for yourself.',metric:state.preferences.mode==='islamic'?String(q?.p.actual??0):String(done.length),desc:state.preferences.mode==='islamic'?(q?.p.actual??0)+' pages of Quran · '+fasts+' fasting days':'Goals on track so far.'},
    {icon:'walk-outline',title:'You showed up for yourself.',metric:String(run?.p.actual??0),desc:'Runs completed. Every step moves you closer.'},
    {icon:'wallet-outline',title:'Your future is growing.',metric:quantity(save?.p.actual??0,'£'),desc:'Savings contributions recorded.'},
    {icon:'leaf-outline',title:'A little room to grow.',metric:'♡',desc:weak?'Your '+weak.g.name.toLowerCase()+' goal is behind the planned pace. Choose one realistic action and make it easy to start.':'Keep the routines that are working, and leave room for rest.'},
    {icon:'flower-outline',title:'Let’s make next time beautiful.',metric:'',desc:(best?'Keep showing up for '+best.g.name.toLowerCase()+'. ':'')+'Choose one achievable focus and celebrate your wins. Progress takes time.'}
  ];
  const slide=slides[step];const getAI=async()=>{setBusy(true);setError('');try{const r=await weeklyAI(state,a,z,label);setAdvice(r.text);}catch(e){setError(e instanceof Error?e.message:'Could not get a recap.');}finally{setBusy(false);}};
  return <Screen title={period==='Week'?'Bloom Wrapped':period+' in bloom'} subtitle={label} back>
    <Row style={{gap:4}}>{slides.map((_,i)=><View key={i} style={{flex:1,height:5,borderRadius:5,backgroundColor:i<=step?C.green:C.line}}/>)}</Row>
    <Card tone={step%2?'pink':'sage'} style={{minHeight:315,alignItems:'center',justifyContent:'center',padding:25,gap:20}}><Icon name={slide.icon} size={42}/><Text style={{fontFamily:serif,fontSize:32,textAlign:'center',color:C.ink}}>{slide.title}</Text>{slide.metric!==''&&<Text style={{fontFamily:serif,fontSize:65,color:C.ink}}>{slide.metric}</Text>}<Text style={{fontSize:15,textAlign:'center',color:C.ink,lineHeight:22}}>{slide.desc}</Text></Card>
    <Row style={{justifyContent:'space-between'}}><Button label="Back" disabled={step===0} variant="outline" onPress={()=>setStep(s=>s-1)}/><Muted>{step+1} / {slides.length}</Muted><Button label={step===slides.length-1?'Replay':'Next'} onPress={()=>setStep(s=>(s+1)%slides.length)}/></Row>
    <Card><H3>Highlights</H3>{stats.map(({g,p})=><View key={g.id} style={{gap:5}}><Row style={{justifyContent:'space-between'}}><View style={{flex:1}}><TextBody>{g.name}</TextBody></View><Muted>{quantity(p.actual,g.unit)} / {quantity(p.target,g.unit)}</Muted></Row><Bar progress={p.percentage} status={p.status}/></View>)}</Card>
    <Card tone="sage"><Row><Icon name="sparkles-outline"/><H3>Personalised AI reflection</H3></Row><Muted>Celebrate real achievements and find small, practical ways to improve next week.</Muted>{!state.preferences.aiConsent?<Button label="Review AI privacy settings" variant="outline" onPress={()=>router.push('/settings')}/>:<Button label="Generate my reflection" busy={busy} disabled={!aiConfigured} onPress={getAI}/>}
      {!aiConfigured&&<Muted>Connect the Python backend to generate real reflections.</Muted>}
      {advice!==''&&<TextBody>{advice}</TextBody>}{error!==''&&<Muted>{error}</Muted>}
    </Card>
    <Muted>Recap calculations are based on your logged activity; the AI interpretation is optional.</Muted>
  </Screen>;
}
