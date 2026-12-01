import { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { COLORS } from "../../constants/colors";
import { scanStyles } from "../../assets/styles/scan.styles";
import { getQuota } from "../../services/api"; // samakan path dengan di scan-animate

export default function ScanLimit() {
  const router = useRouter();
  const [quota, setQuota] = useState(null);

  useEffect(() => {
    getQuota()
      .then(setQuota)
      .catch(() => {}); // kalau gagal, tampilan tetap jalan tanpa angka
  }, []);

  const goHome = () => router.replace("/index");

  const onUpgrade = () => {
    // TODO: arahkan ke halaman pembayaran
  };

  const usedText =
    quota && quota.limit !== null ? `${quota.used} / ${quota.limit}` : "-";

  return (
    <View style={scanStyles.container}>
      <View style={scanStyles.header}>
        <TouchableOpacity onPress={goHome}>
          <Ionicons
            name="arrow-back-outline"
            style={[scanStyles.leftIcon, { fontSize: 35 }]}
          />
        </TouchableOpacity>
        <Text style={[scanStyles.title2, { fontSize: 20, color: "white" }]}>
          Kuota Scan
        </Text>
      </View>

      <View style={styles.body}>
        <View style={[scanStyles.resultCard, { paddingVertical: 28 }]}>
          <View style={styles.iconCircle}>
            <Ionicons name="lock-closed" size={42} color={COLORS.primary} />
          </View>

          <Text style={styles.title}>Kuota Scan Habis</Text>
          <Text style={[scanStyles.errorText, { marginTop: 8 }]}>
            Scan gratis Anda sudah terpakai semua. Upgrade untuk scan tanpa
            batas.
          </Text>

          <View style={scanStyles.resultDivider} />

          <View style={scanStyles.infoRow}>
            <Text style={scanStyles.infoLabel}>Scan terpakai</Text>
            <View style={scanStyles.infoChip}>
              <Text style={scanStyles.infoChipText}>{usedText}</Text>
            </View>
          </View>

          <View style={scanStyles.infoRow}>
            <Text style={scanStyles.infoLabel}>Status akun</Text>
            <View
              style={[scanStyles.statusBadge, { backgroundColor: COLORS.primary }]}
            >
              <Text style={scanStyles.statusBadgeText}>GRATIS</Text>
            </View>
          </View>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={onUpgrade}
            activeOpacity={0.85}
          >
            <Ionicons name="sparkles" size={20} color={COLORS.white} />
            <Text style={styles.primaryButtonText}>Upgrade, Scan Tanpa Batas</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={goHome}
            activeOpacity={0.7}
          >
            <Text style={styles.secondaryButtonText}>Kembali ke Beranda</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  body: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: COLORS.background,
    borderWidth: 3,
    borderStyle: "dashed",
    borderColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: COLORS.title2,
    textAlign: "center",
  },
  actions: {
    marginTop: 20,
    gap: 12,
  },
  primaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: COLORS.primary,
    paddingVertical: 15,
    borderRadius: 14,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  primaryButtonText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 0.4,
  },
  secondaryButton: {
    alignItems: "center",
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  secondaryButtonText: {
    color: COLORS.title2,
    fontSize: 15,
    fontWeight: "700",
  },
});