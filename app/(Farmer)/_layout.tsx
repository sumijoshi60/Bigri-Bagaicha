import { View, Text } from 'react-native'
import React from 'react'
import { Tabs } from 'expo-router'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
export default function VendorLayout() {

  return (
    <SafeAreaProvider>
        <SafeAreaView style={{flex:1}}>

        <Tabs screenOptions={{tabBarShowLabel:false, headerShown:false, tabBarStyle:{
      backgroundColor: "black",
      // borderTopWidth:0,
      // position: 'absolute',
      borderWidth:0,
      margin:0,
      height:60,
      paddingBottom:20,
      paddingTop:10
    }}}>
    <Tabs.Screen name="App"  options={{tabBarIcon:({size,color})=> <Ionicons name="home" size={size} color={color}/>}}/>
    <Tabs.Screen name="CropForm"  options={{tabBarIcon:({size,color})=> <Ionicons name="home" size={size} color={color}/>}}/>
    <Tabs.Screen name="CropDetailsPage" options={{tabBarIcon:({size,color})=> <Ionicons name="bag-check-outline" size={size}  color={color}/>}}/>
    <Tabs.Screen name="Track"  options={{tabBarIcon:({size,color})=> <Ionicons name="location-outline" size={size} color={color}/>}}/>
    <Tabs.Screen name="profile"  options={{tabBarIcon:({size,color})=> <Ionicons name="person-circle" size={size} color={color}/>}}/>
  </Tabs>
        </SafeAreaView>
    </SafeAreaProvider>
  )
}