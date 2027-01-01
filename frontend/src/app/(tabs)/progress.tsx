import React,{useState} from 'react';
import {Text,View} from 'react-native';
import {router} from 'expo-router';
import {useBloom} from '../../services/state';
import {dateKey,localDate,range,labelRange} from '../../domain/dates';
import type {Period} from '../../domain/models';
import {activeGoals,goalProgress,yearlyTarget,quantity,allTime} from '../../domain/progress';
import GoalCard from '../../components/GoalCard';
import {Garden} from '../../components/Garden';
import {Bar,Button,Card,C,H2,H3,Icon,Muted,Row,Screen,Segment,StatusChip,serif,TextBody} from '../../components/ui';
export default function Progress(){
  const {state}=useBloom(),[period,setPeriod]=useState<Period>('Week'),[years,setYears]=useState<'1'|'3'|'5'>('1');
  const [start,end]=range(period,localDate(dateKey()));const goals=activeGoals(state),rows=goals.map(g=>({g,p:goalProgress(g,state.activities,start,end)}));
  const due=rows.filter(x=>x.p.status!=='not_due'),on=due.filter(x=>x.p.status==='on_track').length;
  const pct=due.length?Math.round(on/due.length*100):0;
  return <Screen title="My progress" subtitle="A little better, every day.">
    <Segment options={['Week','Month','Year']} value={period} onChange={setPeriod}/>
    <Card tone="sage"><Row><View style={{width:100,height:100,borderRadius:50,borderWidth:10,borderColor:C.green,justifyContent:'center',alignItems:'center'}}><Text style={{fontSize:26,fontFamily:serif,color:C.ink}}>{pct}%</Text></View><View style={{flex:1,gap:6}}><Muted>Goals on track · {labelRange(start,end)}</Muted><H2>{on} of {due.length}</H2><Muted>Based on the time elapsed.</Muted></View></Row><Bar progress={pct}/></Card>
    <Card tone="pink"><Row><Icon name="gift-outline" size={25}/><H3>Your Bloom Wrapped</H3></Row><Muted>Celebrate the wins. Make a plan for the week ahead.</Muted><Button label="View weekly recap" icon="sparkles-outline" onPress={()=>router.push('/wrapped')}/></Card>
    <H2>Goal tracking</H2><Row style={{flexWrap:'wrap',gap:10}}><StatusChip status="on_track"/><StatusChip status="behind"/><StatusChip status="reset"/></Row>
    {rows.map(({g,p})=><GoalCard key={g.id} goal={g} p={p}/>)}
    <Muted>Colours compare progress with the expected pace, not your personal worth.</Muted>
    <Row style={{justifyContent:'space-between'}}><H2>Your future self</H2><Segment options={['1','3','5']} value={years} onChange={setYears}/></Row><Muted>Projected cumulative targets in {years} year{years==='1'?'':'s'} — not predictions.</Muted>
    <View style={{flexDirection:'row',flexWrap:'wrap',gap:10}}>{goals.filter(g=>g.frequency!=='Once').map((g,i)=><Card key={g.id} tone={i%2?'pink':'sage'} style={{flexBasis:'47.5%',flexGrow:1,maxWidth:'49%'}}><Icon name={g.icon}/><Muted>{g.name}</Muted><Text style={{fontFamily:serif,fontSize:29,color:C.ink}}>{quantity(yearlyTarget(g)*Number(years),g.unit)}</Text><Muted>{g.unit==='£'?'Contributed, excluding returns':g.unit+' planned'}</Muted></Card>)}</View>
    <H2>My life story</H2><Row>{(['Month','Year'] as const).map(p=><View key={p} style={{flex:1}}><Button label={p+' in bloom'} variant="outline" onPress={()=>router.push({pathname:'/wrapped',params:{period:p}})}/></View>)}</Row>
    <Garden/>
  </Screen>;
}
