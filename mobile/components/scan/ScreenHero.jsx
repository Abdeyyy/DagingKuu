import React from 'react';
import { View, Text, StyleSheet, ImageBackground } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../../constants/colors';
import { cardShadow } from '../../constants/shadows';
import { scanStyles } from "../../assets/styles/scan.styles";

export default function ScreenHero() {
  return (
    <View style={scanStyles.scanContainer}>
      <LinearGradient
         colors={COLORS.gradient}
         style={[scanStyles.linearGradient, {flexDirection: "column"}]}
         start={{ x: 1, y: 0 }}
         end={{ x: 0, y: 1 }}
      >
        <View style={scanStyles.cornerTopLeft} />
        <View style={scanStyles.cornerTopRight} />
        <View style={scanStyles.cornerBottomLeft} />
        <View style={scanStyles.cornerBottomRight} />
        <View style={scanStyles.scanTitle}>
           <Text style={scanStyles.title1}>DAGING</Text><Text style={scanStyles.title2}>KU</Text> 
        </View>

        <Text style={scanStyles.paragraph}>Periksa kesegaran dan kualitas daging hanya dalam hitungan detik.</Text>
        
      </LinearGradient>
    

    </View>
  );
}