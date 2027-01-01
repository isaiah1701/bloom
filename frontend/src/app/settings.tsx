import React,{useState} from 'react';
import {Alert,Switch,Text,View} from 'react-native';
import {router} from 'expo-router';
import {C,Button,Card,Field,H2,H3,Muted,Row,Screen,Segment,TextBody} from '../components/ui';
import {useBloom} from '../services/state';
import {widgetNames} from '../domain/seed';
import {cities} from '../domain/prayers';
import type {Mode,QuoteMode,Tone,Widget} from '../domain/models';
const widgets=Object.keys(widgetNames) as Widget[];
export default function Settings(){
  const {state,preferences,resetActivity,update}=useBloom(),p=state.preferences;
  const [prompts,setPrompts]=useState([...p.questions]),[custom,setCustom]=useState(p.customQuote),[confirm,setConfirm]=useState(false);
  const preset=(full:boolean)=>preferences({widgets:Object.fromEntries(widgets.map(k=>[k,full||['calendar','daily','wrapped'].includes(k)])) as typeof p.widgets});
  const toggle=(k:Widget)=>preferences({widgets:{...p.widgets,[k]:!p.widgets[k]}});
  const line=(label:string,detail:string,value:boolean,onChange:()=>void)=><Row><View style={{flex:1,gap:4}}><H3>{label}</H3><Muted>{detail}</Muted></View><Switch accessibilityLabel={label} value={value} onValueChange={onChange} trackColor={{true:C.green,false:'#CFD8CC'}}/></Row>;
  return <Screen title="Make Bloom yours" subtitle="Choose what matters, and hide the rest." back>
    <Card><H3>Inspiration & faith mode</H3><Segment options={['islamic','general'] as Mode[]} value={p.mode} onChange={mode=>preferences({mode})}/><Muted>Islamic mode enables prayer times, fasting and faith-specific goals. General mode hides those features without deleting them.</Muted>
      <H3>Daily inspiration</H3><Row style={{flexWrap:'wrap'}}>{(['auto','islamic','general','custom'] as QuoteMode[]).map(mode=><Button key={mode} label={mode[0].toUpperCase()+mode.slice(1)} variant={p.quoteMode===mode?'soft':'outline'} onPress={()=>preferences({quoteMode:mode})}/>)}</Row>
      {p.quoteMode==='custom'&&<><Field label="Your personal reminder" value={custom} onChangeText={setCustom} maxLength={250}/><Button label="Save quote" onPress={()=>preferences({customQuote:custom})}/></>}
    </Card>
    <Card><Row style={{justifyContent:'space-between',flexWrap:'wrap'}}><H3>Home widgets</H3><Row><Button label="Minimal" variant="outline" onPress={()=>preset(false)}/><Button label="Show all" variant="outline" onPress={()=>preset(true)}/></Row></Row>{widgets.map(k=><View key={k}>{line(widgetNames[k],'Show on your Home page',p.widgets[k],()=>toggle(k))}</View>)}</Card>
    {p.mode==='islamic'&&<Card><H3>Prayer preferences</H3><Muted>Calculated estimates, not a mosque-specific timetable.</Muted><H3>Location</H3><Row style={{flexWrap:'wrap'}}>{Object.keys(cities).map(city=><Button key={city} label={city} variant={p.city===city?'soft':'outline'} onPress={()=>preferences({city})}/>)}</Row><H3>Calculation method</H3><Row style={{flexWrap:'wrap'}}>{(['MWL','ISNA','Egyptian'] as const).map(method=><Button key={method} label={method} variant={p.method===method?'soft':'outline'} onPress={()=>preferences({method})}/>)}</Row><H3>Asr convention</H3><Row><Button label="Standard" variant={p.asr===1?'soft':'outline'} onPress={()=>preferences({asr:1})}/><Button label="Hanafi" variant={p.asr===2?'soft':'outline'} onPress={()=>preferences({asr:2})}/></Row><Muted>Unavailable twilight times are displayed as —. Verify the local timetable before relying on times for worship.</Muted></Card>}
    <Card><H3>Daily reflection prompts</H3>{prompts.map((q,i)=><Field key={i} label={'Question '+(i+1)} value={q} onChangeText={v=>setPrompts(old=>old.map((x,j)=>j===i?v:x))} maxLength={150}/>)}<Button label="Save questions" disabled={prompts.some(q=>!q.trim())} onPress={()=>preferences({questions:prompts.map(q=>q.trim())})}/></Card>
    <Card><H3>AI companion & privacy</H3><Muted>When enabled, goal data and your latest chat messages are sent to the configured Python server and OpenAI only to answer your request. The app’s local device storage is not encrypted by Bloom.</Muted>{line('Allow AI coaching','Consent to share permitted goal context',p.aiConsent,()=>preferences({aiConsent:!p.aiConsent}))}{line('Include faith goals','Optional religious activity context',p.shareFaith,()=>preferences({shareFaith:!p.shareFaith}))}{line('Include financial goals','Optional savings and investment contributions',p.shareFinance,()=>preferences({shareFinance:!p.shareFinance}))}{line('Include journal entries','Optional private reflection text',p.shareJournal,()=>preferences({shareJournal:!p.shareJournal}))}<H3>Coaching personality</H3><Row style={{flexWrap:'wrap'}}>{(['gentle','balanced','direct'] as Tone[]).map(tone=><Button key={tone} label={tone[0].toUpperCase()+tone.slice(1)} variant={p.tone===tone?'soft':'outline'} onPress={()=>preferences({tone})}/>)}</Row></Card>
    <Card><H3>Membership</H3><Muted>Free or Plus preview</Muted><Button label="View memberships" variant="outline" onPress={()=>router.push('/membership')}/></Card>
    <Card tone="pink"><H3>Device data</H3><Muted>Remove all local activity while keeping goals and preferences.</Muted>{confirm?<><TextBody>This will delete recorded activity and reflections from this device.</TextBody><Button label="Confirm clear activity" onPress={()=>{resetActivity();setConfirm(false);}}/><Button label="Cancel" variant="outline" onPress={()=>setConfirm(false)}/></>:<Button label="Clear local activity" variant="outline" onPress={()=>setConfirm(true)}/>}<Button label="Clear chat history" variant="outline" onPress={()=>update(s=>({...s,messages:[]}))}/></Card>
  </Screen>;
}
