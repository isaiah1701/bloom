import React,{useState} from 'react';
import {Pressable,Text,View} from 'react-native';
import {router} from 'expo-router';
import {useBloom} from '../../services/state';
import {activeCategories,activeGoals,allTime,goalProgress,money} from '../../domain/progress';
import {dateKey,localDate,range} from '../../domain/dates';
import GoalCard from '../../components/GoalCard';
import {Button,C,Card,H2,H3,Icon,Muted,Row,Screen,TextBody,serif} from '../../components/ui';
export default function Goals(){
  const {state}=useBloom(),[category,setCategory]=useState<string>(''),categories=activeCategories(state),goals=activeGoals(state);
  const current=categories.find(c=>c.id===category),filtered=current?goals.filter(g=>g.categoryId===current.id):goals;
  return <Screen title={current?current.name:'My goals'} subtitle={current?.description??'Make space for what matters to you.'}>
    <Row style={{flexWrap:'wrap',justifyContent:'space-between'}}>{current?<Button label="All categories" icon="chevron-back" variant="outline" onPress={()=>setCategory('')}/>:<Button label="Edit categories" icon="options-outline" variant="outline" onPress={()=>router.push('/categories')}/>}<Button label="Add goal" icon="add" onPress={()=>router.push({pathname:'/goal/[id]',params:{id:'new',category:current?.id??''}})}/></Row>
    {!current&&<View style={{flexDirection:'row',flexWrap:'wrap',gap:10}}>{categories.map((c,i)=><Pressable key={c.id} style={{flexBasis:'47.5%',flexGrow:1,maxWidth:'49%'}} onPress={()=>setCategory(c.id)}><Card tone={i%2?'pink':'sage'} style={{minHeight:142}}><Icon name={c.icon} size={28}/><H3>{c.name}</H3><Muted>{c.description}</Muted><Text style={{color:C.green,fontWeight:'600',fontSize:13}}>{goals.filter(g=>g.categoryId===c.id).length} goals</Text></Card></Pressable>)}<Pressable style={{flexBasis:'47.5%',flexGrow:1,maxWidth:'49%'}} onPress={()=>router.push('/categories')}><Card style={{minHeight:142,alignItems:'center',justifyContent:'center',borderStyle:'dashed'}}><Icon name="add-circle-outline" size={28}/><Muted>Add category</Muted></Card></Pressable></View>}
    {current?.id==='finance'&&<Row style={{alignItems:'stretch'}}>{filtered.filter(g=>g.id==='save'||g.id==='invest').map((g,i)=><Card key={g.id} tone={i?'pink':'sage'} style={{flex:1}}><Muted>{g.id==='save'?'Total saved':'Total invested'}</Muted><Text style={{fontFamily:serif,fontSize:29,color:C.ink}}>{money(allTime(state.activities,g))}</Text><Muted>Contributions recorded</Muted></Card>)}</Row>}
    <H2>{current?'Goals':'All my goals'}</H2>
    {filtered.length?filtered.map(g=>{const [a,z]=range(g.frequency==='Once'?'Month':g.frequency,localDate(dateKey()));return <GoalCard key={g.id} goal={g} p={goalProgress(g,state.activities,a,z)}/>;}):<Card><Muted>No goals yet. Add something meaningful to work towards.</Muted></Card>}
    {current?.id==='personal'&&<><H2>My journal</H2>{state.reflections.length?state.reflections.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(r=><Card key={r.date}><H3>{r.date}</H3>{r.answers.map((a,i)=>a.trim()?<View key={i}><Muted>{state.preferences.questions[i]}</Muted><TextBody>{a}</TextBody></View>:null)}</Card>):<Card><Muted>Your reflections will appear here as you write them.</Muted></Card>}</>}
    {current?.id==='faith'&&<Card tone="pink"><H3>Fasting journal</H3><TextBody>{state.fasts.length} fasting days recorded.</TextBody><Button label="Open calendar" variant="outline" onPress={()=>router.push('/calendar')}/></Card>}
    {!current&&<Card tone="sage"><H3>Guided journeys</H3><Muted>Ready-made collections of small, meaningful goals.</Muted><Button label="Explore journeys" icon="leaf-outline" variant="outline" onPress={()=>router.push('/programmes')}/></Card>}
  </Screen>;
}
