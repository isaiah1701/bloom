import React,{type ReactNode} from 'react';
import {ActivityIndicator,Platform,Pressable,ScrollView,StyleSheet,Text,TextInput,View,type StyleProp,type ViewStyle,type TextInputProps} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {router} from 'expo-router';
import type {GoalProgress,Status} from '../domain/models';
import {statusLabel} from '../domain/progress';
import {useBloom} from '../services/state';

export const C={background:'#FAF8F2',surface:'#FFFEFA',ink:'#284A3C',muted:'#6D796B',line:'#DCE3D7',sage:'#E3ECDC',pink:'#F4E0E5',green:'#64896B',orange:'#D79B48',red:'#C87582',rose:'#9B687D',neutral:'#97A294'};
export const serif=Platform.OS==='ios'?'Georgia':Platform.OS==='web'?'Georgia, serif':'serif';
export const statusColors:Record<Status,string>={on_track:C.green,behind:C.orange,reset:C.red,not_due:C.neutral};
export function Icon({name,size=21,color=C.green}:{name:string;size?:number;color?:string}){
  return <Ionicons name={name as React.ComponentProps<typeof Ionicons>['name']} size={size} color={color}/>;
}
export function H1({children}:{children:ReactNode}){return <Text style={styles.h1}>{children}</Text>;}
export function H2({children}:{children:ReactNode}){return <Text style={styles.h2}>{children}</Text>;}
export function H3({children}:{children:ReactNode}){return <Text style={styles.h3}>{children}</Text>;}
export function Muted({children}:{children:ReactNode}){return <Text style={styles.muted}>{children}</Text>;}
export function TextBody({children,style}:{children:ReactNode;style?:StyleProp<any>}){return <Text style={[styles.body,style]}>{children}</Text>;}
export function Row({children,style}:{children:ReactNode;style?:StyleProp<ViewStyle>}){return <View style={[styles.row,style]}>{children}</View>;}
export function Card({children,tone='white',style}:{children:ReactNode;tone?:'white'|'sage'|'pink';style?:StyleProp<ViewStyle>}){
  return <View style={[styles.card,tone==='sage'&&{backgroundColor:C.sage},tone==='pink'&&{backgroundColor:C.pink},style]}>{children}</View>;
}
export function Button({label,onPress,icon,variant='primary',disabled=false,busy=false}:{label:string;onPress:()=>void;icon?:string;variant?:'primary'|'outline'|'soft'|'pink';disabled?:boolean;busy?:boolean}){
  const primary=variant==='primary';
  return <Pressable accessibilityRole="button" disabled={disabled||busy} onPress={onPress} style={({pressed})=>[styles.button,{backgroundColor:primary?C.ink:variant==='soft'?C.sage:variant==='pink'?C.pink:C.surface,borderColor:primary?C.ink:C.line,opacity:(disabled||busy)?0.55:pressed?0.8:1}]}>
    {busy?<ActivityIndicator color={primary?'white':C.ink}/>:icon?<Icon name={icon} size={17} color={primary?'white':C.ink}/>:null}
    <Text style={{fontWeight:'700',fontSize:14,color:primary?'white':C.ink}}>{label}</Text>
  </Pressable>;
}
export function IconButton({icon,label,onPress}:{icon:string;label:string;onPress:()=>void}){
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={8} style={styles.iconButton}><Icon name={icon} size={19}/></Pressable>;
}
export function Section({title,icon,onHide,extra}:{title:string;icon?:string;onHide?:()=>void;extra?:ReactNode}){
  return <Row>{icon&&<Icon name={icon}/>}<View style={{flex:1}}><H3>{title}</H3></View>{extra}{onHide&&<IconButton icon="eye-off-outline" label={'Hide '+title} onPress={onHide}/>}</Row>;
}
export function Bar({progress,status}:{progress:number;status?:Status}){
  return <View accessibilityRole="progressbar" accessibilityValue={{min:0,max:100,now:Math.round(Math.min(100,Math.max(0,progress)))}} style={styles.track}><View style={{height:9,borderRadius:9,width:`${Math.min(100,Math.max(0,progress))}%`,backgroundColor:statusColors[status??'on_track']}}/></View>;
}
export function StatusChip({status}:{status:Status}){
  return <Row style={{gap:5}}><View style={{height:8,width:8,borderRadius:8,backgroundColor:statusColors[status]}}/><Text style={{color:status==='reset'?'#9A4354':status==='behind'?'#995A13':C.green,fontSize:12,fontWeight:'700'}}>{statusLabel[status]}</Text></Row>;
}
export function CheckRow({label,checked,onPress,detail}:{label:string;checked:boolean;onPress:()=>void;detail?:string}){
  return <Pressable accessibilityRole="checkbox" accessibilityState={{checked}} onPress={onPress} style={styles.checkRow}><View style={[styles.check,checked&&{backgroundColor:C.green,borderColor:C.green}]}>{checked&&<Icon name="checkmark" color="#FFF" size={17}/>}</View><Text style={[styles.body,{flex:1,fontWeight:'500'},checked&&{color:C.muted,textDecorationLine:'line-through'}]}>{label}</Text>{detail&&<Muted>{detail}</Muted>}</Pressable>;
}
export function Segment<T extends string>({options,value,onChange}:{options:T[];value:T;onChange:(v:T)=>void}){
  return <View style={styles.segment}>{options.map(o=><Pressable key={o} accessibilityRole="button" accessibilityState={{selected:value===o}} onPress={()=>onChange(o)} style={[styles.segmentOption,value===o&&styles.segmentActive]}><Text style={{fontSize:13,color:C.ink,fontWeight:value===o?'700':'500'}}>{o}</Text></Pressable>)}</View>;
}
export function Field({label,...props}:TextInputProps&{label:string}){
  return <View style={{gap:6}}><Text style={styles.label}>{label}</Text><TextInput accessibilityLabel={label} placeholderTextColor="#889687" {...props} style={[styles.input,props.multiline&&{minHeight:84,textAlignVertical:'top'},props.style]}/></View>;
}
export function Screen({children,title,subtitle,back=false}:{children:ReactNode;title?:string;subtitle?:string;back?:boolean}){
  const insets=useSafeAreaInsets();const {state,ready,storageError}=useBloom();
  return <View style={{flex:1,backgroundColor:C.background,paddingTop:insets.top}}>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
      <View style={styles.container}>
        <Row style={styles.header}>
          {back?<IconButton icon="chevron-back" label="Back" onPress={()=>router.back()}/>:<Text style={styles.brand}>bloom<Text style={{color:C.rose}}>.</Text></Text>}
          <View style={{flex:1}}/>
          <Button variant="pink" label={state.preferences.plusPreview?'Bloom Plus':'Explore Plus'} icon="sparkles-outline" onPress={()=>router.push('/membership')}/>
          <IconButton icon="options-outline" label="Customise Bloom" onPress={()=>router.push('/settings')}/>
        </Row>
        {title&&<View style={{gap:5,marginBottom:5}}><H1>{title}</H1>{subtitle&&<Muted>{subtitle}</Muted>}</View>}
        {storageError&&<Card tone="pink"><TextBody>{storageError}</TextBody></Card>}
        {ready?children:<ActivityIndicator style={{marginTop:30}} color={C.green}/>}
      </View>
    </ScrollView>
  </View>;
}
export function GoalBar({p}:{p:GoalProgress}){return <View style={{gap:8}}><Row style={{justifyContent:'space-between'}}><StatusChip status={p.status}/><Muted>{Math.round(p.percentage)}%</Muted></Row><Bar progress={p.percentage} status={p.status}/></View>;}
export const styles=StyleSheet.create({
  scroll:{paddingHorizontal:16,paddingTop:12,paddingBottom:30,alignItems:'center'},container:{width:'100%',maxWidth:850,gap:15},
  header:{paddingBottom:13,borderBottomWidth:1,borderBottomColor:C.line,marginBottom:5},brand:{fontFamily:serif,fontStyle:'italic',fontSize:33,color:C.ink,letterSpacing:-1.7},
  h1:{fontFamily:serif,fontSize:34,color:C.ink,lineHeight:39,letterSpacing:-1.2},h2:{fontFamily:serif,fontSize:27,color:C.ink,letterSpacing:-.7},h3:{fontSize:17,color:C.ink,fontWeight:'700'},
  muted:{fontSize:13,color:C.muted,lineHeight:19},body:{fontSize:15,color:C.ink,lineHeight:22},label:{fontSize:13,color:C.muted,fontWeight:'700'},
  row:{flexDirection:'row',alignItems:'center',gap:8},card:{backgroundColor:C.surface,borderWidth:1,borderColor:C.line,borderRadius:22,padding:17,gap:12},
  button:{borderWidth:1,borderRadius:100,minHeight:42,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:6,paddingHorizontal:13,paddingVertical:9},
  iconButton:{minWidth:36,minHeight:36,alignItems:'center',justifyContent:'center',borderRadius:13},
  track:{height:9,borderRadius:9,backgroundColor:'#E7EBE1',overflow:'hidden'},
  checkRow:{flexDirection:'row',alignItems:'center',gap:12,paddingVertical:11,borderBottomWidth:StyleSheet.hairlineWidth,borderBottomColor:C.line},
  check:{height:24,width:24,borderRadius:7,borderColor:'#B7CAB0',borderWidth:1.5,alignItems:'center',justifyContent:'center',backgroundColor:'#FFF'},
  segment:{backgroundColor:'#EDEFE7',borderRadius:12,padding:3,flexDirection:'row',gap:2,alignSelf:'flex-start'},
  segmentOption:{paddingVertical:8,paddingHorizontal:13,borderRadius:9},segmentActive:{backgroundColor:C.surface},
  input:{backgroundColor: '#fffefa',borderColor:C.line,borderWidth:1,borderRadius:12,paddingHorizontal:12,paddingVertical:11,fontSize:15,color:C.ink},
});
