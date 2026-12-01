import { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ImageBackground,
  FlatList,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { scanStyles } from "../../assets/styles/scan.styles";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useSelector } from "react-redux";

import { homeStyles } from "../../assets/styles/home.styles";
import RecipeCard from "../../components/RecipeCard";
import { COLORS } from "../../constants/colors";
import { MealAPI } from "../../services/mealAPI";

// Kategori yang dikirim ke filter (sama seperti selectedCategory di index)
const MEAT_EN = { Sapi: "Beef", Kambing: "Lamb", Babi: "Pork", Ayam: "Chicken" };

const ScanResultScreen = () => {
  const router = useRouter();
  const imageUri = useSelector((state) => state.image.image.uri);
  const { label, confidence, error, meat } = useLocalSearchParams();

  const meatEn = MEAT_EN[meat];
  const isRotten = label === "Busuk";

  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);

  // Warna mengikuti kondisi daging (sama dengan stempel di atas)
  const statusColor =
    label === "Segar" ? "green" : label === "Kurang Segar" ? "orange" : "red";

    useEffect(() => {
      if (error || !meatEn || isRotten) return;

      let active = true;

      const loadCategoryData = async (category) => {
        try {
          setLoading(true);
          const meals = await MealAPI.filterByCategory(category);
          const transformedMeals = meals
            .map((meal) => MealAPI.transformMealData(meal))
            .filter((meal) => meal !== null)
            .map((meal) => ({ ...meal, category }))   // filter.php tidak mengirim kategori, jadi diisi manual
          if (active) setRecipes(transformedMeals);
        } catch (e) {
          console.error("Error loading category data:", e);
          if (active) setRecipes([]);
        } finally {
          if (active) setLoading(false);
        }
      };

      loadCategoryData(meatEn);

      return () => {
        active = false;
      };
    }, [meatEn, isRotten, error]);

  return (
    <View style={scanStyles.container}>
      <View style={scanStyles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons
            name="arrow-back-outline"
            style={[scanStyles.leftIcon, { fontSize: 35, fontWeight: 800 }]}
          />
        </TouchableOpacity>
        <Text style={[scanStyles.title2, { fontSize: 20, color: "white" }]}>
          Hasil Pindai
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={scanStyles.scanSection}>
          <ImageBackground
            style={[
              scanStyles.scanContainer,
              { height: 200, justifyContent: "center", overflow: "visible", zIndex: 99999 },
            ]}
            source={{ uri: imageUri || null }}
          >
            <View
              style={
                label == "Segar"
                  ? scanStyles.capSegar
                  : label == "Kurang Segar"
                  ? scanStyles.capKurangSegar
                  : scanStyles.capTidakSegar
              }
            >
              <Text
                style={
                  label == "Segar"
                    ? scanStyles.textCapSegar
                    : label == "Kurang Segar"
                    ? scanStyles.textCapKurangSegar
                    : scanStyles.textCapTidakSegar
                }
              >
                {error ? "ERROR" : label?.toUpperCase()}
              </Text>
            </View>
          </ImageBackground>

          <View style={scanStyles.percentage}>
            <View style={scanStyles.resultCard}>
              {error ? (
                <Text style={scanStyles.errorText}>
                  Gagal menganalisis gambar. Coba pindai ulang.
                </Text>
              ) : (
                <>
                  <Text style={[scanStyles.confidenceText, { color: statusColor }]}>
                    {confidence}%
                  </Text>
                  <Text style={scanStyles.confidenceCaption}>Tingkat keyakinan model</Text>

                  <View style={scanStyles.resultDivider} />

                  <View style={scanStyles.infoRow}>
                    <Text style={scanStyles.infoLabel}>Jenis Daging</Text>
                    <View style={scanStyles.infoChip}>
                      <Text style={scanStyles.infoChipText}>{meat}</Text>
                    </View>
                  </View>

                  <View style={[scanStyles.infoRow, { marginBottom: 0 }]}>
                    <Text style={scanStyles.infoLabel}>Kondisi Daging</Text>
                    <View style={[scanStyles.statusBadge, { backgroundColor: statusColor }]}>
                      <Text style={scanStyles.statusBadgeText}>{label}</Text>
                    </View>
                  </View>
                </>
              )}
            </View>
          </View>
        </View>

        {!error && meatEn && (
          <View style={homeStyles.recipesSection}>
            <View style={homeStyles.sectionHeader}>
              <Text style={homeStyles.sectionTitle}>Rekomendasi Resep {meat}</Text>
            </View>

            {isRotten ? (
            <View style={homeStyles.emptyState}>
              <Ionicons name="warning-outline" size={64} color={COLORS.textLight} />
              <Text style={homeStyles.emptyTitle}>Daging terdeteksi busuk</Text>
              <Text style={homeStyles.emptyDescription}>
                Rekomendasi resep tidak ditampilkan. Sebaiknya jangan dikonsumsi.
              </Text>

              <View style={scanStyles.tipBox}>
                <Ionicons name="bulb-outline" size={22} color={COLORS.primary} />
                <View style={{ flex: 1 }}>
                  <Text style={scanStyles.tipTitle}>Ragu dengan hasilnya?</Text>
                  <Text style={scanStyles.tipText}>
                    Hasil deteksi bisa kurang tepat jika foto kurang jelas. Coba foto
                    ulang dengan pencahayaan yang terang dan pastikan hanya ada 1 potong
                    daging di dalam foto.
                  </Text>
                  <Text style={scanStyles.tipNote}>
                    Jika daging berbau menyengat, berlendir, atau berubah warna, tetap
                    jangan dikonsumsi.
                  </Text>
                </View>
              </View>
            </View>
          ) : loading ? (
              <ActivityIndicator size="small" color={COLORS.textLight} />
            ) : recipes.length > 0 ? (
              <FlatList
                data={recipes}
                renderItem={({ item }) => <RecipeCard recipe={item} />}
                keyExtractor={(item) => item.id.toString()}
                numColumns={2}
                columnWrapperStyle={homeStyles.row}
                contentContainerStyle={homeStyles.recipesGrid}
                scrollEnabled={false}
              />
            ) : (
              <View style={homeStyles.emptyState}>
                <Ionicons name="restaurant-outline" size={64} color={COLORS.textLight} />
                <Text style={homeStyles.emptyTitle}>No recipes found</Text>
                <Text style={homeStyles.emptyDescription}>Try a different category</Text>
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
};
export default ScanResultScreen;