import { Redirect, Stack, useSegments } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import * as SecureStore from "expo-secure-store";

export default function AuthRoutesLayout() {
  const segments = useSegments();
  const [hasToken, setHasToken] = useState(null); // null = masih mengecek

  // Cek ulang tiap pindah halaman, supaya tidak basi setelah login atau logout
  useEffect(() => {
    let active = true;
    SecureStore.getItemAsync("token")
      .then((t) => active && setHasToken(!!t))
      .catch(() => active && setHasToken(false));
    return () => {
      active = false;
    };
  }, [segments.join("/")]);

  if (hasToken === null) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator />
      </View>
    );
  }

  // Sudah login tapi membuka halaman sign-in -> kembalikan ke tabs
  const onSignIn = segments[segments.length - 1] === "sign-in";
  if (hasToken && onSignIn) return <Redirect href="/(tabs)" />;

  return <Stack screenOptions={{ headerShown: false }} />;
}