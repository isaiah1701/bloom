import React from 'react';
import {Tabs} from 'expo-router';
import {C,Icon} from '../../components/ui';
export default function TabsLayout(){
  const tabs=[['index','Home','home-outline'],['goals','Goals','flag-outline'],['progress','Progress','bar-chart-outline'],['calendar','Calendar','calendar-outline'],['coach','Coach','chatbubble-outline']] as const;
  return <Tabs screenOptions={{headerShown:false,tabBarActiveTintColor:C.ink,tabBarInactiveTintColor:'#82917D',tabBarActiveBackgroundColor:C.sage,tabBarStyle:{backgroundColor:C.background,borderTopColor:C.line,paddingTop:5},tabBarLabelStyle:{fontSize:11,fontWeight:'700'}}}>{tabs.map(([name,title,icon])=><Tabs.Screen key={name} name={name} options={{title,tabBarIcon:({color})=><Icon name={icon} size={23} color={typeof color === "string" ? color : C.green}/>}}/>)}</Tabs>;
}
