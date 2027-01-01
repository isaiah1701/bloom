import React from 'react';
import {Pressable,Text,View} from 'react-native';
import {router} from 'expo-router';
import type {Goal,GoalProgress} from '../domain/models';
import {quantity} from '../domain/progress';
import {C,Card,GoalBar,H3,Icon,Muted,Row,serif} from './ui';
export default function GoalCard({goal,p}:{goal:Goal;p:GoalProgress}){
  return <Pressable accessibilityRole="button" accessibilityLabel={'Open '+goal.name} onPress={()=>router.push({pathname:'/goal/[id]',params:{id:goal.id}})}>
    <Card><Row><View style={{padding:10,backgroundColor:C.sage,borderRadius:13}}><Icon name={goal.icon||'flag-outline'}/></View><View style={{flex:1,gap:3}}><H3>{goal.name}</H3><Muted>{goal.frequency} · {quantity(goal.target,goal.unit)} {goal.unit==='£'?'':goal.unit}</Muted></View><Icon name="chevron-forward" size={17}/></Row>
      <Row style={{alignItems:'baseline'}}><Text style={{fontFamily:serif,fontSize:33,color:C.ink}}>{quantity(p.actual,goal.unit)}</Text><Muted>/ {quantity(p.target,goal.unit)} {goal.unit==='£'?'':goal.unit}</Muted></Row><GoalBar p={p}/></Card>
  </Pressable>;
}
