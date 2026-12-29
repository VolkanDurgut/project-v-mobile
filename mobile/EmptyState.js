import React from 'react';
import {Image,Text,View} from 'react-native';
const theme=require('./theme');
export default function EmptyState({title,children}){
  return <View accessible style={[theme.card,{alignItems:'center',paddingVertical:24}]}>
    <Image accessible={false} source={require('./brand/small.png')} style={{width:38,height:38}}/>
    <Text style={{fontSize:18,fontWeight:'700',textAlign:'center',color:'#eee4ff'}}>{title}</Text>
    <Text style={[theme.body,{textAlign:'center'}]}>{children}</Text>
  </View>;
}
