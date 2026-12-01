import React, { useCallback, useState } from "react";
import {
  Alert,
  Linking,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  Modal,
  Pressable,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as SecureStore from "expo-secure-store";
import { COLORS } from "../../constants/colors";
// Sesuaikan path dua import ini dengan lokasi file api dan google milikmu
import { api } from "../../services/api";
import { logout } from "../../services/google";

// Warna avatar huruf depan (satu nama selalu mendapat warna yang sama)
const AVATAR_COLORS = [
  "#E53935", "#8E24AA", "#3949AB", "#1E88E5",
  "#00897B", "#43A047", "#F4511E", "#6D4C41",
];

const BULAN = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

// Nomor CS: 0851 6812 3657 dalam format wa.me (0 di depan diganti 62)
const NOMOR_CS = "6285168123657";
const NOMOR_CS_TAMPIL = "0851 6812 3657";

const bukaWhatsAppCS = async (email) => {
  const pesan = `Halo CS DagingKu, saya butuh bantuan.${email ? `\nEmail akun saya: ${email}` : ""}`;
  const url = `https://wa.me/${NOMOR_CS}?text=${encodeURIComponent(pesan)}`;

  try {
    await Linking.openURL(url);
  } catch (e) {
    Alert.alert(
      "WhatsApp tidak bisa dibuka",
      `Pastikan WhatsApp sudah terpasang, atau hubungi CS di ${NOMOR_CS_TAMPIL}.`
    );
  }
};

const avatarColor = (text) => {
  let sum = 0;
  for (let i = 0; i < text.length; i++) sum += text.charCodeAt(i);
  return AVATAR_COLORS[sum % AVATAR_COLORS.length];
};

const formatJoinDate = (iso) => {
  if (!iso) return null;
  const d = new Date(iso);
  if (isNaN(d.getTime())) return null;
  return `${BULAN[d.getMonth()]} ${d.getFullYear()}`;
};

const formatTanggal = (iso) => {
  if (!iso) return null;
  const d = new Date(iso);
  if (isNaN(d.getTime())) return null;
  return `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`;
};

// Status premium dari data /auth/me.
// Memakai premium_aktif dan sisa_hari dari server; kalau belum ada, dihitung dari premium_until.
const premiumInfo = (user) => {
  const sampai = user?.premium_until ?? null;
  let aktif = user?.premium_aktif ?? Boolean(user?.is_premium);

  // Pengaman: tanggal berakhir sudah lewat berarti tidak aktif
  if (aktif && sampai && new Date(sampai).getTime() < Date.now()) aktif = false;

  let sisa = user?.sisa_hari ?? null;
  if (aktif && sisa == null && sampai) {
    sisa = Math.max(0, Math.ceil((new Date(sampai).getTime() - Date.now()) / 86400000));
  }

  return { aktif, sampai, sisa };
};

// ─────────────────────────────────────────────────────────────────────────────
// Pop up konfirmasi keluar (menggantikan Alert bawaan)
// ─────────────────────────────────────────────────────────────────────────────
const LogoutModal = ({ visible, loading, email, onCancel, onConfirm }) => (
  <Modal
    visible={visible}
    transparent
    animationType="fade"
    statusBarTranslucent
    onRequestClose={() => {
      if (!loading) onCancel();
    }}
  >
    <Pressable style={styles.modalBackdrop} onPress={() => !loading && onCancel()}>
      {/* Pressable kosong agar ketukan di dalam kartu tidak menutup modal */}
      <Pressable style={styles.modalCard} onPress={() => {}}>
        <View style={styles.modalIconWrap}>
          <Ionicons name="log-out-outline" size={30} color="#E53935" />
        </View>

        <Text style={styles.modalTitle}>Keluar dari akun?</Text>
        <Text style={styles.modalText}>
          {email
            ? `Anda akan keluar dari ${email}. Anda bisa masuk kembali kapan saja dengan akun Google.`
            : "Anda bisa masuk kembali kapan saja dengan akun Google."}
        </Text>

        <View style={styles.modalActions}>
          <TouchableOpacity
            style={[styles.modalCancelBtn, loading && { opacity: 0.5 }]}
            onPress={onCancel}
            disabled={loading}
            activeOpacity={0.8}
          >
            <Text style={styles.modalCancelText}>Batal</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.modalConfirmBtn, loading && { opacity: 0.8 }]}
            onPress={onConfirm}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.modalConfirmText}>Ya, Keluar</Text>
            )}
          </TouchableOpacity>
        </View>
      </Pressable>
    </Pressable>
  </Modal>
);

// ─────────────────────────────────────────────────────────────────────────────
// Komponen jika BELUM login
// ─────────────────────────────────────────────────────────────────────────────
const GuestView = () => {
  const router = useRouter();
  return (
    <View style={styles.guestContainer}>
      <View style={styles.guestIllustration}>
        <Ionicons name="person-circle-outline" size={100} color={COLORS.border} />
      </View>
      <Text style={styles.guestTitle}>Belum Masuk</Text>
      <Text style={styles.guestSubtitle}>
        Masuk dengan akun Google untuk menyimpan riwayat scan dan melihat profil Anda.
      </Text>
      <TouchableOpacity
        style={styles.loginButton}
        onPress={() => router.push("/(auth)/sign-in")}
        activeOpacity={0.85}
      >
        <Text style={styles.loginButtonText}>Masuk dengan Google</Text>
      </TouchableOpacity>
    </View>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Komponen jika gagal memuat (mis. tidak ada koneksi)
// ─────────────────────────────────────────────────────────────────────────────
const ErrorView = ({ onRetry }) => (
  <View style={styles.guestContainer}>
    <View style={styles.guestIllustration}>
      <Ionicons name="cloud-offline-outline" size={90} color={COLORS.border} />
    </View>
    <Text style={styles.guestTitle}>Gagal Memuat Profil</Text>
    <Text style={styles.guestSubtitle}>
      Periksa koneksi internet Anda, lalu coba lagi.
    </Text>
    <TouchableOpacity style={styles.loginButton} onPress={onRetry} activeOpacity={0.85}>
      <Text style={styles.loginButtonText}>Coba Lagi</Text>
    </TouchableOpacity>
  </View>
);

// ─────────────────────────────────────────────────────────────────────────────
// Kartu status premium
// ─────────────────────────────────────────────────────────────────────────────
const PremiumCard = ({ info, onPress }) => {
  // Akun gratis
  if (!info.aktif) {
    return (
      <View style={styles.premiumCard}>
        <View style={styles.premiumCardTop}>
          <View style={[styles.premiumIconWrap, { backgroundColor: "#F2F2F2" }]}>
            <Ionicons name="star-outline" size={22} color={COLORS.textLight} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.premiumTitle}>Akun Gratis</Text>
            <Text style={styles.premiumDesc}>
              Berlangganan Premium untuk scan daging tanpa batas.
            </Text>
          </View>
        </View>
        <TouchableOpacity style={styles.premiumButton} onPress={onPress} activeOpacity={0.85}>
          <Text style={styles.premiumButtonText}>Lihat Paket Premium</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const segera = info.sampai != null && info.sisa != null && info.sisa <= 7;

  return (
    <View
      style={[
        styles.premiumCard,
        segera && { backgroundColor: "#FFF4E0", borderColor: "#FFD28A" },
      ]}
    >
      <View style={styles.premiumCardTop}>
        <View
          style={[
            styles.premiumIconWrap,
            { backgroundColor: segera ? "#FFE3B0" : "#FFE0D9" },
          ]}
        >
          <Ionicons name="star" size={22} color={segera ? "#B26A00" : COLORS.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.premiumTitle}>Premium Aktif</Text>
          <Text style={styles.premiumDesc}>
            {info.sampai
              ? `Berlaku sampai ${formatTanggal(info.sampai)}`
              : "Berlaku tanpa batas waktu"}
          </Text>
        </View>
      </View>

      {info.sampai && info.sisa != null && (
        <View style={styles.remainRow}>
          <Text style={[styles.remainNumber, segera && { color: "#B26A00" }]}>{info.sisa}</Text>
          <Text style={styles.remainLabel}>hari lagi</Text>
        </View>
      )}

      {segera && (
        <>
          <Text style={styles.warnText}>
            Segera berakhir. Perpanjang agar scan tetap tanpa batas.
          </Text>
          <TouchableOpacity style={styles.premiumButton} onPress={onPress} activeOpacity={0.85}>
            <Text style={styles.premiumButtonText}>Perpanjang Premium</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Komponen jika SUDAH login
// ─────────────────────────────────────────────────────────────────────────────
const ProfileView = ({ user, onLoggedOut }) => {
  const router = useRouter();
  const [showLogout, setShowLogout] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const displayName = user?.name?.trim() || user?.email || "Pengguna";
  const initial = displayName.charAt(0).toUpperCase();
  const joinDate = formatJoinDate(user?.created_at);
  const premium = premiumInfo(user);

  // Layar /(tabs)/histori sekarang berisi daftar paket dan harga
  const menuItems = [
    {
      icon: "diamond-outline",
      label: "Berlangganan Premium",
      onPress: () => router.push("/(tabs)/histori"),
    },
    {
      icon: "logo-whatsapp",
      label: "Hubungi CS",
      onPress: () => bukaWhatsAppCS(user?.email),
    },
  ];

  const confirmLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
      setShowLogout(false);
      onLoggedOut();
    }
  };

  return (
    <>
      <ScrollView style={styles.profileScroll} showsVerticalScrollIndicator={false}>
        {/* Header Profil */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarWrapper}>
            <View
              style={[
                styles.avatarPlaceholder,
                { backgroundColor: avatarColor(displayName) },
              ]}
            >
              <Text style={styles.avatarInitial}>{initial}</Text>
            </View>
            {premium.aktif && (
              <View style={styles.avatarBadge}>
                <Ionicons name="star" size={14} color="#fff" />
              </View>
            )}
          </View>
          <Text style={styles.profileName}>{displayName}</Text>
          <Text style={styles.profileEmail}>{user?.email}</Text>

          {/* Penanda status akun */}
          {premium.aktif ? (
            <View style={styles.premiumChip}>
              <Ionicons name="star" size={13} color="#fff" />
              <Text style={styles.premiumChipText}>PREMIUM</Text>
            </View>
          ) : (
            <View style={styles.freeChip}>
              <Text style={styles.freeChipText}>AKUN GRATIS</Text>
            </View>
          )}

          {joinDate && (
            <View style={[styles.statBadge, { marginTop: 12 }]}>
              <Ionicons name="calendar-outline" size={14} color={COLORS.primary} />
              <Text style={styles.statText}>Bergabung {joinDate}</Text>
            </View>
          )}
        </View>

        {/* Status premium dan batas hari */}
        <PremiumCard info={premium} onPress={() => router.push("/(tabs)/histori")} />

        {/* Menu Akun */}
        <View style={styles.menuCard}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={item.label}
              style={[styles.menuItem, index < menuItems.length - 1 && styles.menuItemBorder]}
              onPress={item.onPress}
              activeOpacity={0.7}
            >
              <View style={styles.menuLeft}>
                <View style={styles.menuIconWrap}>
                  <Ionicons name={item.icon} size={20} color={COLORS.primary} />
                </View>
                <Text style={styles.menuLabel}>{item.label}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={COLORS.textLight} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Tombol Logout */}
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={() => setShowLogout(true)}
          activeOpacity={0.85}
        >
          <Ionicons name="log-out-outline" size={20} color="#E53935" />
          <Text style={styles.logoutText}>Keluar</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>

      <LogoutModal
        visible={showLogout}
        loading={loggingOut}
        email={user?.email}
        onCancel={() => setShowLogout(false)}
        onConfirm={confirmLogout}
      />
    </>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Screen utama
// ─────────────────────────────────────────────────────────────────────────────
const AccountScreen = () => {
  const router = useRouter(); // sebelumnya belum dibuat di sini, padahal dipakai saat keluar
  const [status, setStatus] = useState("loading"); // loading | guest | ready | error
  const [user, setUser] = useState(null);

  const loadUser = useCallback(async () => {
    try {
      const token = await SecureStore.getItemAsync("token");
      if (!token) {
        setUser(null);
        setStatus("guest");
        return;
      }

      setStatus("loading");
      const me = await api("/auth/me");
      setUser(me);
      setStatus("ready");
    } catch (e) {
      if (e?.status === 401) {
        // Token sudah tidak berlaku di server -> anggap belum login
        await SecureStore.deleteItemAsync("token");
        setUser(null);
        setStatus("guest");
      } else {
        console.error("Gagal memuat profil:", e);
        setStatus("error");
      }
    }
  }, []);

  // Dipanggil tiap tab Akun dibuka (mis. setelah selesai login atau setelah admin mengaktifkan premium)
  useFocusEffect(
    useCallback(() => {
      loadUser();
    }, [loadUser])
  );

  const handleLoggedOut = () => {
    setUser(null);
    setStatus("guest");
    router.replace("/(auth)/sign-in");
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar backgroundColor={COLORS.primary} barStyle="light-content" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Akun</Text>
      </View>

      {status === "loading" && (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      )}
      {status === "guest" && <GuestView />}
      {status === "error" && <ErrorView onRetry={loadUser} />}
      {status === "ready" && <ProfileView user={user} onLoggedOut={handleLoggedOut} />}
    </SafeAreaView>
  );
};

export default AccountScreen;

// ─────────────────────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background, // disamakan dengan layar Berlangganan
  },
  header: {
    backgroundColor: COLORS.primary,
    paddingVertical: 18,
    paddingHorizontal: 24,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#fff",
  },
  centerBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  // ── Guest / Error View ──
  guestContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
  },
  guestIllustration: {
    marginBottom: 16,
    opacity: 0.5,
  },
  guestTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: 10,
  },
  guestSubtitle: {
    fontSize: 14,
    color: COLORS.textLight,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 36,
  },
  loginButton: {
    width: "100%",
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: "center",
    marginBottom: 14,
  },
  loginButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },

  // ── Profile View ──
  profileScroll: {
    flex: 1,
  },
  profileHeader: {
    alignItems: "center",
    paddingTop: 30,
    paddingBottom: 24,
    backgroundColor: "#fff",
    marginBottom: 16,
  },
  avatarWrapper: {
    marginBottom: 14,
  },
  avatarPlaceholder: {
    width: 90,
    height: 90,
    borderRadius: 45,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitial: {
    fontSize: 36,
    fontWeight: "700",
    color: "#fff",
  },
  avatarBadge: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.primary,
    borderWidth: 3,
    borderColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  profileName: {
    fontSize: 20,
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 14,
  },
  premiumChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  premiumChipText: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.6,
    color: "#fff",
  },
  freeChip: {
    backgroundColor: "#F2F2F2",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  freeChipText: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.6,
    color: COLORS.textLight,
  },
  statBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF3F0",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    gap: 6,
  },
  statText: {
    fontSize: 12,
    color: COLORS.text,
  },

  // ── Kartu premium ──
  premiumCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 18,
    borderRadius: 16,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  premiumCardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  premiumIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  premiumTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.text,
  },
  premiumDesc: {
    fontSize: 13,
    color: COLORS.textLight,
    marginTop: 2,
    lineHeight: 18,
  },
  remainRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
  },
  remainNumber: {
    fontSize: 40,
    fontWeight: "900",
    color: COLORS.primary,
    lineHeight: 44,
  },
  remainLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.textLight,
    marginBottom: 6,
  },
  warnText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#B26A00",
    lineHeight: 19,
  },
  premiumButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: "center",
  },
  premiumButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "800",
  },

  // ── Menu ──
  menuCard: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.07,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  menuItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  menuLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  menuIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "#FFF3F0",
    alignItems: "center",
    justifyContent: "center",
  },
  menuLabel: {
    fontSize: 15,
    color: COLORS.text,
    fontWeight: "500",
  },

  // ── Logout ──
  logoutButton: {
    marginHorizontal: 16,
    marginBottom: 100,
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.07,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  logoutText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#E53935",
  },

  // ── Modal Keluar ──
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
  },
  modalCard: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 24,
    paddingHorizontal: 22,
    paddingTop: 28,
    paddingBottom: 22,
    alignItems: "center",
    elevation: 10,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
  },
  modalIconWrap: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: "#FDECEA",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: COLORS.text,
    marginBottom: 8,
    textAlign: "center",
  },
  modalText: {
    fontSize: 14,
    color: COLORS.textLight,
    textAlign: "center",
    lineHeight: 21,
    marginBottom: 24,
  },
  modalActions: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
  },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 30,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fafafa",
  },
  modalCancelText: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.text,
  },
  modalConfirmBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E53935",
    elevation: 3,
    shadowColor: "#E53935",
    shadowOpacity: 0.35,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  modalConfirmText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#fff",
  },
});