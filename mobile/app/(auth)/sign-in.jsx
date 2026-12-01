import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  ScrollView,
  StatusBar,
  Dimensions,
  Alert,
  ActivityIndicator,
  Image
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { statusCodes } from "@react-native-google-signin/google-signin";
import { COLORS } from "../../constants/colors";
// Sesuaikan path ini dengan lokasi google.ts milikmu
import { loginWithGoogle } from "../../services/google";

const { height } = Dimensions.get("window");

const FEATURES = [
  { icon: "time-outline", text: "Riwayat pindai tersimpan di akun Anda" },
  { icon: "person-circle-outline", text: "Profil Anda tersedia di perangkat mana pun" },
  { icon: "shield-checkmark-outline", text: "Masuk aman tanpa perlu mengingat password" },
];

const SignInScreen = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    if (loading) return;

    setLoading(true);
    try {
      const user = await loginWithGoogle();
      // null berarti pengguna membatalkan, jadi tidak perlu apa-apa
      if (user) router.replace("/(tabs)");
    } catch (err) {
      if (
        err?.code === statusCodes.SIGN_IN_CANCELLED ||
        err?.code === statusCodes.IN_PROGRESS
      ) {
        return;
      }
      if (err?.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        Alert.alert("Login gagal", "Google Play Services tidak tersedia di perangkat ini.");
        return;
      }
      Alert.alert("Login gagal", err?.message || "Terjadi kesalahan. Silakan coba lagi.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={COLORS.primary} barStyle="light-content" />

      {/* Header Merah Atas */}
      <View style={styles.headerBg}>
        <View style={styles.headerContent}>
          <View style={styles.logoCircle}>
            <Image
              source={require("../../assets/images/logo.png")}
              style={styles.logoImage}
              resizeMode="cover"
            />
          </View>
          <Text style={styles.appName}>DagingKu</Text>
          <Text style={styles.headerTitle}>Selamat Datang</Text>
          <Text style={styles.headerSubtitle}>
            Masuk dengan akun Google untuk melihat riwayat dan profil Anda.
          </Text>
        </View>
      </View>

      {/* Card */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.formCard}>
          <Text style={styles.cardTitle}>Masuk ke akun Anda</Text>
          <Text style={styles.cardSubtitle}>
            Gunakan akun Google yang sudah ada di perangkat Anda.
          </Text>

          {/* Daftar manfaat */}
          <View style={styles.featureList}>
            {FEATURES.map((item) => (
              <View key={item.icon} style={styles.featureRow}>
                <View style={styles.featureIconWrap}>
                  <Ionicons name={item.icon} size={18} color={COLORS.primary} />
                </View>
                <Text style={styles.featureText}>{item.text}</Text>
              </View>
            ))}
          </View>

          {/* Tombol Google */}
          <TouchableOpacity
            style={[styles.authButton, loading && styles.buttonDisabled]}
            onPress={handleGoogleSignIn}
            disabled={loading}
            activeOpacity={0.85}
          >
            <View style={styles.googleIconWrap}>
              {loading ? (
                <ActivityIndicator size="small" color={COLORS.primary} />
              ) : (
                <Ionicons name="logo-google" size={18} color={COLORS.primary} />
              )}
            </View>
            <Text style={styles.authButtonText}>
              {loading ? "Memproses..." : "Masuk dengan Google"}
            </Text>
          </TouchableOpacity>

          <Text style={styles.noteText}>
            Kami hanya memakai nama dan email akun Google Anda untuk mengenali akun Anda di aplikasi.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

export default SignInScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
  },
  headerBg: {
    backgroundColor: COLORS.primary,
    paddingTop: Platform.OS === "ios" ? 60 : 40,
    paddingBottom: 24,
  },
  headerContent: {
    alignItems: "center",
    paddingHorizontal: 24,
  },
  logoCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  appName: {
    fontSize: 14,
    color: "rgba(255,255,255,0.8)",
    marginBottom: 6,
    fontWeight: "600",
    letterSpacing: 1,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: "#fff",
    textAlign: "center",
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "rgba(255,255,255,0.85)",
    textAlign: "center",
    lineHeight: 20,
  },

  scrollContent: {
    flexGrow: 1,
  },
  formCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 40,
    minHeight: height * 0.62,
  },

  cardTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: COLORS.text,
    marginBottom: 6,
  },
  cardSubtitle: {
    fontSize: 14,
    color: COLORS.textLight,
    lineHeight: 20,
    marginBottom: 24,
  },

  // Daftar manfaat
  featureList: {
    gap: 14,
    marginBottom: 12,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  featureIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#fafafa",
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  featureText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
    fontWeight: "500",
    lineHeight: 20,
  },

  // Tombol
  authButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 30,
    paddingVertical: 17,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 28,
    marginBottom: 18,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  googleIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  authButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },

  noteText: {
    fontSize: 12,
    color: COLORS.textLight,
    textAlign: "center",
    lineHeight: 18,
  },
logoCircle: {
  // CSS/style kamu yang sekarang tetap
  width: 150,
  height: 150,
  padding: 0,
  borderRadius: 25,
  justifyContent: "center",
  alignItems: "center",
},

logoImage: {
  width: "100%",
  height: "100%",
  resizeMode: "contain",
},
});