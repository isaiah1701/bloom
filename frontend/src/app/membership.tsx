import React from 'react';
import {router} from 'expo-router';
import {useBloom} from '../services/state';
import {Button,C,Card,H2,H3,Icon,Muted,Row,Screen,TextBody} from '../components/ui';
const free=['Custom goals and categories','Customisable Home and calendar','Faith or general inspiration','Prayer times and fasting tracker','Journaling and basic milestones','Traffic-light progress and basic recap'];
const plus=['Everything in Bloom Free','Personalised Bloom Wrapped','On-demand AI companion','Weekly suggestions and reflections','Future-self projections','Monthly and annual life reviews','Guided growth programmes','Premium themes and widgets (planned)'];
export default function Membership(){
  const {state,preferences}=useBloom(),active=state.preferences.plusPreview;
  return <Screen title="Choose your Bloom" subtitle="Two simple memberships for every stage of your journey." back>
    <Card><H3>Bloom Free</H3><H2>£0</H2><Muted>Build meaningful daily habits.</Muted>{free.map(f=><Row key={f}><Icon name="checkmark-circle-outline" size={19}/><TextBody>{f}</TextBody></Row>)}<Button label={active?'Use Free preview':'Current preview'} variant="outline" onPress={()=>{preferences({plusPreview:false});router.back();}}/></Card>
    <Card tone="sage"><Row><Icon name="sparkles-outline" color={C.rose}/><H3>Bloom Plus</H3></Row><H2>£5.99 / month</H2><Muted>Or £39.99 per year · proposed launch price</Muted>{plus.map(f=><Row key={f}><Icon name="checkmark-circle-outline" size={19}/><TextBody>{f}</TextBody></Row>)}<Button label={active?'Plus preview active':'Preview Bloom Plus'} onPress={()=>{preferences({plusPreview:true});router.back();}}/></Card>
    <Muted>Preview only. No payments or subscriptions are processed. Production billing and entitlement checks need to be implemented before release.</Muted>
  </Screen>;
}
