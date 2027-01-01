import React from 'react';
import {Stack} from 'expo-router';
import {StatusBar} from 'expo-status-bar';
import {BloomProvider} from '../services/state';
import {C} from '../components/ui';
export default function RootLayout(){
  return <BloomProvider><StatusBar style="dark"/><Stack screenOptions={{headerShown:false,contentStyle:{backgroundColor:C.background}}}><Stack.Screen name="(tabs)"/><Stack.Screen name="settings" options={{presentation:'modal'}}/><Stack.Screen name="membership" options={{presentation:'modal'}}/><Stack.Screen name="categories" options={{presentation:'modal'}}/><Stack.Screen name="wrapped"/><Stack.Screen name="goal/[id]"/><Stack.Screen name="programmes"/></Stack></BloomProvider>;
}
