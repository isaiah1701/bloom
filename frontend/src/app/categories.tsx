import React,{useState} from 'react';
import {View} from 'react-native';
import {useBloom,id} from '../services/state';
import {Button,C,Card,Field,H3,Icon,Muted,Row,Screen} from '../components/ui';
const choices=['flower-outline','heart-outline','home-outline','book-outline','walk-outline','wallet-outline','moon-outline','leaf-outline','flag-outline'];
export default function Categories(){
  const {state,saveCategory}=useBloom(),[name,setName]=useState(''),[description,setDescription]=useState(''),[icon,setIcon]=useState(choices[0]);
  return <Screen title="Your categories" subtitle="Archive a category without losing its goals or history." back>
    {state.categories.map(c=><Card key={c.id}><Row><View style={{backgroundColor:C.sage,padding:10,borderRadius:13}}><Icon name={c.icon}/></View><View style={{flex:1,gap:4}}><H3>{c.name}</H3><Muted>{c.archived?'Archived':state.goals.filter(g=>g.categoryId===c.id&&!g.archived).length+' active goals'}</Muted></View><Button label={c.archived?'Restore':'Archive'} variant="outline" onPress={()=>saveCategory({...c,archived:!c.archived})}/></Row></Card>)}
    <Card><H3>Add a category</H3><Field label="Category name" placeholder="e.g. Relationships" maxLength={35} value={name} onChangeText={setName}/><Field label="Description" placeholder="What matters to you?" maxLength={60} value={description} onChangeText={setDescription}/><Row style={{flexWrap:'wrap'}}>{choices.map(i=><Button key={i} label={i.replace('-outline','')} icon={i} variant={i===icon?'soft':'outline'} onPress={()=>setIcon(i)}/>)}</Row><Button label="Add category" icon="add" disabled={!name.trim()||state.categories.some(c=>c.name.toLowerCase()===name.trim().toLowerCase())} onPress={()=>{saveCategory({id:id(),name:name.trim(),icon,description:description.trim()||'Your personal goals'});setName('');setDescription('');}}/></Card>
  </Screen>;
}
