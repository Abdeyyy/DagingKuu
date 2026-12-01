import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { COLORS } from "../../constants/colors";
import { api } from "../../services/api"; // sesuaikan dengan lokasi file API Anda
import { logout } from "../../services/google"; // sesuaikan dengan lokasi google.ts Anda

// Cadangan kalau server tidak bisa dihubungi (0851 6812 3657 dalam format wa.me)
const NOMOR_WA = "6285168123657";
const URL_WA_CADANGAN = `https://wa.me/${NOMOR_WA}?text=${encodeURIComponent(
  "Halo admin DagingKu, saya ingin bertanya tentang paket Premium."
)}`;

const NAMA_BULAN = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

const rupiah = (angka) =>
  `Rp ${Math.round(angka).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;

const tanggal = (iso) => {
  const d = new Date(iso);
  return `${d.getDate()} ${NAMA_BULAN[d.getMonth()]} ${d.getFullYear()}`;
};

const bukaWhatsApp = async (url) => {
  try {
    await Linking.openURL(url);
  } catch (e) {
    Alert.alert(
      "WhatsApp tidak bisa dibuka",
      "Pastikan WhatsApp sudah terpasang, atau hubungi admin di 0851 6812 3657."
    );
  }
};

const BillScreen = () => {
  const router = useRouter();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [gagal, setGagal] = useState(false);

  const muat = useCallback(async () => {
    try {
      setGagal(false);
      const res = await api("/paket");
      setData(res);
    } catch (e) {
      console.log(e);
      if (e.status === 401) {
        router.replace("/(auth)/sign-in"); // token tidak berlaku lagi
        return;
      }
      setGagal(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [router]);

  useEffect(() => {
    muat();
  }, [muat]);

  const handleSignOut = () => {
    Alert.alert("Keluar", "Yakin ingin keluar dari akun?", [
      { text: "Batal", style: "cancel" },
      {
        text: "Keluar",
        style: "destructive",
        onPress: async () => {
          await logout();
          router.replace("/(auth)/sign-in");
        },
      },
    ]);
  };

  const pakets = data?.pakets ?? [];
  // Pembanding hemat: harga per bulan paket terpendek
  const dasar = pakets.length > 0 ? pakets[0].harga / pakets[0].durasi_bulan : 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar backgroundColor={COLORS.primary} barStyle="light-content" />

      {/* Header: sama seperti layar Akun */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Berlangganan</Text>
      </View>

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                muat();
              }}
              tintColor={COLORS.primary}
              colors={[COLORS.primary]}
            />
          }
        >
          {/* Pengantar */}
          <View>
            <Text style={styles.title}>Paket Premium</Text>
            <Text style={styles.subtitle}>Scan daging tanpa batas selama langganan aktif.</Text>
          </View>

          {/* Status premium */}
          {data?.premium_aktif && (
            <View style={styles.statusBanner}>
              <Ionicons name="checkmark-circle" size={22} color="#1B7F3B" />
              <Text style={styles.statusText}>
                Premium aktif{" "}
                {data.premium_until ? `sampai ${tanggal(data.premium_until)}` : "tanpa batas waktu"}
              </Text>
            </View>
          )}

          {/* Kesalahan memuat */}
          {gagal && (
            <View style={styles.errorBox}>
              <Ionicons name="cloud-offline-outline" size={26} color={COLORS.textLight} />
              <Text style={styles.errorText}>
                Daftar harga belum bisa dimuat. Periksa koneksi internet Anda.
              </Text>
              <TouchableOpacity style={styles.retryButton} onPress={muat}>
                <Text style={styles.retryText}>Coba lagi</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Daftar harga */}
          {pakets.map((p) => {
            const hemat = Math.round(dasar * p.durasi_bulan - p.harga);
            const perBulan = p.harga / p.durasi_bulan;

            return (
              <View key={p.id} style={styles.card}>
                <View style={styles.cardTop}>
                  <Text style={styles.cardName}>{p.nama}</Text>
                  {hemat > 0 && (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>Hemat {rupiah(hemat)}</Text>
                    </View>
                  )}
                </View>

                <Text style={styles.price}>{p.harga_format}</Text>
                <Text style={styles.perMonth}>
                  {p.durasi_bulan > 1
                    ? `${rupiah(perBulan)} per bulan - ${p.durasi_bulan} bulan`
                    : "Berlaku 1 bulan"}
                </Text>

                <TouchableOpacity
                  style={styles.waButton}
                  activeOpacity={0.85}
                  onPress={() => bukaWhatsApp(p.whatsapp_url)}
                >
                  <Ionicons name="logo-whatsapp" size={22} color="#fff" />
                  <Text style={styles.waButtonText}>Pesan via WhatsApp</Text>
                </TouchableOpacity>
              </View>
            );
          })}

          {!gagal && pakets.length === 0 && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>Belum ada paket yang dijual saat ini.</Text>
            </View>
          )}

          {/* Cara berlangganan */}
          <View style={styles.stepsCard}>
            <Text style={styles.stepsTitle}>Cara berlangganan</Text>
            {[
              "Pilih paket lalu tekan Pesan via WhatsApp.",
              "Lakukan pembayaran dan kirim bukti ke admin lewat WhatsApp.",
              "Admin mengaktifkan Premium pada akun Anda.",
            ].map((teks, i) => (
              <View key={i} style={styles.stepRow}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>{i + 1}</Text>
                </View>
                <Text style={styles.stepText}>{teks}</Text>
              </View>
            ))}
          </View>

          {/* Hubungi admin */}
          <TouchableOpacity
            style={styles.contactButton}
            activeOpacity={0.85}
            onPress={() => bukaWhatsApp(data?.whatsapp?.url ?? URL_WA_CADANGAN)}
          >
            <Ionicons name="logo-whatsapp" size={22} color="#25D366" />
            <Text style={styles.contactText}>Hubungi admin: 0851 6812 3657</Text>
          </TouchableOpacity>
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

export default BillScreen;

const styles = StyleSheet.create({
  // Latar belakang tetap COLORS.background (layar Akun mengikuti warna ini)
  safeArea: { flex: 1, backgroundColor: COLORS.background },

  // Sama persis dengan header layar Akun
  header: {
    backgroundColor: COLORS.primary,
    paddingVertical: 18,
    paddingHorizontal: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitle: { fontSize: 20, fontWeight: "700", color: "#fff" },

  centerBox: { flex: 1, alignItems: "center", justifyContent: "center" },
  content: { padding: 16, paddingBottom: 40, gap: 16 },

  title: { fontSize: 22, fontWeight: "800", color: COLORS.title2 },
  subtitle: { fontSize: 13, color: COLORS.textLight, marginTop: 2 },

  statusBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
    borderRadius: 14,
    backgroundColor: "#E6F6EA",
    borderWidth: 1,
    borderColor: "#B7E1C2",
  },
  statusText: { flex: 1, fontSize: 14, fontWeight: "700", color: "#1B7F3B" },

  errorBox: {
    alignItems: "center",
    gap: 10,
    padding: 20,
    borderRadius: 16,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  errorText: { textAlign: "center", fontSize: 14, color: COLORS.textLight, lineHeight: 20 },
  retryButton: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
  },
  retryText: { color: COLORS.white, fontWeight: "700" },

  card: {
    padding: 20,
    borderRadius: 18,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  cardTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  cardName: { flexShrink: 1, fontSize: 16, fontWeight: "800", color: COLORS.title2 },
  badge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: COLORS.primary,
  },
  badgeText: { fontSize: 11, fontWeight: "800", color: COLORS.white },
  price: { marginTop: 10, fontSize: 32, fontWeight: "900", color: COLORS.primary },
  perMonth: { marginTop: 2, fontSize: 13, color: COLORS.textLight },

  waButton: {
    marginTop: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: "#25D366",
  },
  waButtonText: { color: "#fff", fontSize: 15, fontWeight: "800" },

  stepsCard: {
    padding: 18,
    borderRadius: 16,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  stepsTitle: { fontSize: 15, fontWeight: "800", color: COLORS.title2 },
  stepRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  stepNumber: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.primary,
  },
  stepNumberText: { color: COLORS.white, fontSize: 13, fontWeight: "800" },
  stepText: { flex: 1, fontSize: 14, color: COLORS.text, lineHeight: 20 },

  contactButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  contactText: { fontSize: 14, fontWeight: "700", color: COLORS.title2 },
});