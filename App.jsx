/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import { NewAppScreen } from '@react-native/new-app-screen';
import { StatusBar, StyleSheet, useColorScheme, SafeAreaView } from 'react-native';
import InfiniteScrollAllRef from './src/components/InfiniteScrollAllRef';
import Calendar from './src/components/Calendar';
import WebRTCBroadcaster from './src/components/streaming/WebRTCBroadcaster';

import { PermissionsAndroid } from "react-native";
import { useEffect } from 'react';
import CustomCalendar from './src/components/CustomCalendar';

async function requestPermissions() {
  await PermissionsAndroid.requestMultiple([
    PermissionsAndroid.PERMISSIONS.CAMERA,
    PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
  ]);
}

function App() {
  const isDarkMode = useColorScheme() === 'dark';


  return (
    <SafeAreaView style={styles.container}>
      <CustomCalendar />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;
