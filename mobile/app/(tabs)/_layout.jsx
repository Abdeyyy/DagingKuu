import { Redirect, Tabs, useSegments } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import * as SecureStore from "expo-secure-store";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../../constants/colors";
import Dock from "../../components/Dock"; // Import custom Dock buatan kita
import { api } from "../../services/api";  // sesuaikan path

const TabsLayout = () => {
  const segments = useSegments();
  const [status, setStatus] = useState("checking"); // checking | member | guest

  // 1) Cek keberadaan token tiap pindah halaman (cepat, lokal)
  useEffect(() => {
    let active = true;
    SecureStore.getItemAsync("token")
      .then((t) => active && setStatus(t ? "member" : "guest"))
      .catch(() => active && setStatus("guest"));
    return () => {
      active = false;
    };
  }, [segments.join("/")]);

  // 2) Validasi token ke server sekali saat layout dibuka
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const token = await SecureStore.getItemAsync("token");
        if (!token) return;
        await api("/auth/me");
      } catch (e) {
        // Hanya 401 yang dianggap tidak valid. Gangguan jaringan tidak mengeluarkan pengguna.
        if (e?.status === 401) {
          await SecureStore.deleteItemAsync("token");
          if (active) setStatus("guest");
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  if (status === "checking") {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  // Belum login -> tidak boleh masuk
  if (status === "guest") return <Redirect href="/(auth)/sign-in" />;

  return (
    <Tabs
      // Gunakan komponen Dock kustom alih-alih navbar Expo bawaan
      tabBar={(props) => <Dock {...props} panelHeight={68} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Resep",
          tabBarIcon: ({ color, size }) => <Ionicons name="restaurant" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="scan"
        options={{
          title: "Model",
          tabBarIcon: ({ color, size }) => <Ionicons name="scan-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="bill"
        options={{
          title: "Histori",
          tabBarIcon: ({ color, size }) => <Ionicons name="card-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: "Akun",
          tabBarIcon: ({ color, size }) => <Ionicons name="person-circle-outline" size={size} color={color} />,
        }}
      />
    </Tabs>
  );
};
export default TabsLayout;