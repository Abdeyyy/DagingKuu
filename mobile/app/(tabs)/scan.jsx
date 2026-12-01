import { useEffect, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, FlatList, Alert, Button, Image } from "react-native";
import { LinearGradient } from 'expo-linear-gradient';
import { scanStyles } from "../../assets/styles/scan.styles";
import { COLORS } from "../../constants/colors";
import { Ionicons } from "@expo/vector-icons";
import RecipeCard from "../../components/RecipeCard";
import LoadingSpinner from "../../components/LoadingSpinner";
// import CategoryOption from "../../components/scan/CategoryOption";
import ScanOption from "../../components/scan/ScanOption";
import { useRouter } from "expo-router";
import * as ImagePicker from 'expo-image-picker';
import { useDispatch } from "react-redux";
import OptionRow from "../../components/scan/OptionRow";
import ScreenHero from "../../components/scan/ScreenHero";
import { storeImage } from "../../redux/slices/imageSlice.js";

const ScanScreen = () => {
  const router = useRouter();
  const dispatch = useDispatch();


  const [image, setImage] = useState(null);

  const takePhoto = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();

    if (!permissionResult.granted) {
      return;
    }

    let result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });


    if (!result.canceled) {
        setImage(result.assets[0].uri);
        dispatch(storeImage(result.assets[0]));
        router.push({
          pathname: "/(auth)/scan-animate",
        });
        return;
    }
  };

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissionResult.granted) {
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });


    if (!result.canceled) {
      setImage(result.assets[0].uri);
      setImage(result.assets[0].uri);
      dispatch(storeImage(result.assets[0]));
      router.push({
          pathname: "/(auth)/scan-animate",
      });
      return;
    }
  };



  return (
    <View style={scanStyles.container}>
      <View style={scanStyles.scanSection}>
       <ScreenHero />
      </View>

      <View style={scanStyles.methodSection}>
        <Text style={scanStyles.methodTitle}>Pilih metode pindai</Text>

        <OptionRow
          variant="primary"
          icon="camera-outline"
          title="Ambil foto langsung"
          subtitle="Gunakan kamera untuk memindai saat ini juga"
          onPress={takePhoto}
        />

        <OptionRow
          variant="secondary"
          icon="image-outline"
          title="Upload dari galeri"
          subtitle="Pilih foto yang sudah tersimpan di perangkat"
          onPress={pickImage}
        />
      </View>
      

    </View>
  );
};
export default ScanScreen;
