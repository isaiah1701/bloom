import React,{useState} from 'react';
import {TextInput,View} from 'react-native';
import {router} from 'expo-router';
import {useBloom} from '../../services/state';
import {aiConfigured,coachMessage} from '../../services/ai';
import {Button,C,Card,H3,Icon,Muted,Row,Screen,styles,TextBody} from '../../components/ui';
export default function Coach(){
  const {state,addMessages}=useBloom(),[message,setMessage]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
  const send=async(text:string)=>{if(busy||!text.trim())return;setError('');
    if(!state.preferences.aiConsent){setError('Enable AI data sharing in Settings before sending a message.');return;}
    if(!aiConfigured){setError('Connect the Python backend in the development environment to enable the real AI companion.');return;}
    setBusy(true);const user={role:'user' as const,text:text.trim()};addMessages([user]);setMessage('');
    try{const response=await coachMessage(state,user.text,state.messages);addMessages([{role:'assistant',text:response.text}]);}
    catch(e){setError(e instanceof Error?e.message:'Could not reach the AI companion.');}
    finally{setBusy(false);}
  };
  return <Screen title="Bloom companion" subtitle="Make a little room for growth.">
    <Card tone="sage"><Row><Icon name="flower-outline" size={31}/><View style={{flex:1,gap:3}}><H3>Here when you need me.</H3><Muted>Practical advice that relates to your actual goals.</Muted></View></Row></Card>
    {!state.preferences.plusPreview&&<Card tone="pink"><H3>Bloom Plus</H3><Muted>Coaching and AI reflections are premium experiences. Membership switching is a demo, not a purchase.</Muted><Button label="View memberships" onPress={()=>router.push('/membership')}/></Card>}
    {!state.preferences.aiConsent&&<Card><Muted>Before connecting the assistant, choose which goal data it may use. Private journals are excluded by default.</Muted><Button label="Privacy settings" variant="outline" onPress={()=>router.push('/settings')}/></Card>}
    {state.messages.map((m,i)=><View key={i} style={{maxWidth:'88%',alignSelf:m.role==='user'?'flex-end':'flex-start',backgroundColor:m.role==='user'?C.pink:C.sage,borderRadius:17,padding:14}}><TextBody>{m.text}</TextBody></View>)}
    {error&&<Card tone="pink"><TextBody>{error}</TextBody></Card>}
    <Row style={{flexWrap:'wrap'}}>{['Help me get back on track','How can I be more consistent?','Plan next week','Celebrate my wins'].map(q=><Button key={q} label={q} variant="outline" disabled={busy} onPress={()=>send(q)}/>)}</Row>
    <Row><TextInput style={[styles.input,{flex:1}]} value={message} onChangeText={setMessage} placeholder="Ask your companion…" maxLength={1500} accessibilityLabel="Message your companion"/><Button label="Send" icon="send-outline" onPress={()=>send(message)} busy={busy} disabled={!message.trim()}/></Row>
    <Muted>{aiConfigured?'Connected to your configured backend. AI can make mistakes.':'AI backend not yet configured. No message data has been sent.'}</Muted>
  </Screen>;
}
