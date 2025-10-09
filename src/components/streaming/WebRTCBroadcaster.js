// SafeWebRTC.js
import React, { useEffect, useRef, useState } from "react";
import { View, Button, StyleSheet, PermissionsAndroid, Platform } from "react-native";
import { mediaDevices, RTCPeerConnection, RTCView } from "react-native-webrtc";

export default function SafeWebRTC() {
  const [localStream, setLocalStream] = useState(null);
  const pc = useRef(null);

  useEffect(() => {
    const init = async () => {
      // Ask for permissions
      if (Platform.OS === "android") {
        await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.CAMERA,
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        ]);
      }

      const stream = await mediaDevices.getUserMedia({
        audio: true,
        video: true,
      });

      setLocalStream(stream);

      pc.current = new RTCPeerConnection();
      stream.getTracks().forEach((track) => pc.current.addTrack(track, stream));
    };

    init();

    return () => {
      if (localStream) {
        localStream.getTracks().forEach((t) => t.stop());
      }
      pc.current && pc.current.close();
    };
  }, []);

  const startCall = async () => {
    if (!pc.current) return;
    const offer = await pc.current.createOffer();
    await pc.current.setLocalDescription(offer);
    console.log("Local Offer:", offer.sdp);
  };

  return (
    <View style={styles.container}>
      {localStream && (
        <RTCView
          streamURL={localStream.toURL()}
          style={styles.video}
          objectFit="cover"
        />
      )}
      <Button title="Start Call" onPress={startCall} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  video: { flex: 1 },
});
