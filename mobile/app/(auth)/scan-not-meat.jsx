import { View, Text, TouchableOpacity, ImageBackground } from "react-native";
import { scanStyles } from "../../assets/styles/scan.styles";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSelector } from "react-redux";

const ScanNotMeatScreen = () => {
  const router = useRouter();
  const imageUri = useSelector((state) => state.image.image.uri);

  return (
    <View style={scanStyles.container}>
      <View style={scanStyles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back-outline" style={[scanStyles.leftIcon, { fontSize: 35, fontWeight: 800 }]} />
        </TouchableOpacity>
        <Text style={[scanStyles.title2, { fontSize: 20, color: "white" }]}>Hasil Pindai</Text>
      </View>

      <View style={scanStyles.scanSection}>
        <ImageBackground
          style={[scanStyles.scanContainer, { height: 200, justifyContent: "center", overflow: "visible", zIndex: 99999 }]}
          source={{ uri: imageUri || null }}
        >
          <View style={scanStyles.capTidakSegar}>
            <Text style={scanStyles.textCapTidakSegar}>ERROR</Text>
          </View>
        </ImageBackground>

        <View style={scanStyles.percentage}>
          <Text style={scanStyles.percentageText}>0%</Text>
          <Text style={[scanStyles.resultsCount, {textAlign: "justify", fontSize: 15, lineHeight: 30}]}>
            Gambar belum dapat dikenali sebagai daging. Pastikan pencahayaan cukup dan foto terlihat jelas, lalu coba pindai kembali.
          </Text>
        </View>
      </View>
    </View>
  );
};
export default ScanNotMeatScreen;