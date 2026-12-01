import { useEffect, useRef, useState } from "react";
import { View, Text, TouchableOpacity, ImageBackground } from "react-native";
import { scanStyles } from "../../assets/styles/scan.styles";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSelector } from "react-redux";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
} from "react-native-reanimated";
import LinearProgressIndicator from "../../components/LinearProgressIndicator";
import usePreprocessImage from "../../hooks/usePreprocessingImage";
import { runModel, MODELS } from "../../utils/onnxSession";
import { getQuota, recordScan } from "../../services/api";

// Urutan CLIP: sapi, kambing, babi, bukan daging
const NOT_MEAT_INDEX = 3;
const MEAT_NAMES = [
  "Sapi", 
  "Kambing", 
  "Babi", 
  // "Ayam", 
  "Bukan Daging"];

function checkIsMeat(probs) {
  let maxIndex = 0;
  for (let i = 1; i < probs.length; i++) {
    if (probs[i] > probs[maxIndex]) maxIndex = i;
  }
  return {
    isMeat: maxIndex !== NOT_MEAT_INDEX,
    index: maxIndex,
    prob: probs[maxIndex],
  };
}

function softmax(logits) {
  const maxLogit = Math.max(...logits);
  const exps = logits.map((val) => Math.exp(val - maxLogit));
  const sumExps = exps.reduce((a, b) => a + b, 0);
  return exps.map((val) => val / sumExps);
}

const ScanAnimateScreen = () => {
  const router = useRouter();
  const imageUri = useSelector((state) => state.image.image.uri);
  const [imageBackgroundHeight, setImageBackgroundHeight] = useState(0);
  const [progress, setProgress] = useState(0);
  const [checkBullets1, setCheckBullets1] = useState(false);
  const [checkBullets2, setCheckBullets2] = useState(false);
  const [checkBullets3, setCheckBullets3] = useState(false);
  const [scanResult, setScanResult] = useState(null);

  const mountedRef = useRef(true);
  const startedRef = useRef(false); // mencegah proses jalan dua kali (dan kuota terpakai dua kali)
  const intervalRef = useRef(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearInterval(intervalRef.current);
    };
  }, []);

  // Preparation animasi
  const scanLineValue = useSharedValue(imageBackgroundHeight);
  const animatedStyles = useAnimatedStyle(() => ({
    transform: [{ translateY: scanLineValue.value }],
  }));

  useEffect(() => {
    if (imageBackgroundHeight === 0 || startedRef.current) return;
    startedRef.current = true;

    // Animasi loading
    scanLineValue.value = withRepeat(
      withTiming(imageBackgroundHeight, { duration: 1000 }),
      -1,
      true
    );

    let fakeProgress = 0;
    intervalRef.current = setInterval(() => {
      fakeProgress = Math.min(fakeProgress + 0.05, 0.75);
      if (mountedRef.current) {
        setProgress(fakeProgress);
        setCheckBullets1(true);
        setCheckBullets2(true);
      }
    }, 150);

    const stopProgress = () => clearInterval(intervalRef.current);

    async function runInference() {
      try {
        if (!imageUri) throw new Error("No image found");

        // 0) Cek kuota dulu, sebelum model dijalankan
          const quota = await getQuota();
          if (!mountedRef.current) return;
          if (!quota.can_scan) {
            stopProgress();
            router.replace("/(auth)/scan-limit");
            return;
          }

        // 1) Praproses gambar, satu tensor untuk dua model
        const inputTensor = await usePreprocessImage(imageUri);

        // 2) TAHAP 1: validasi daging atau bukan + jenis daging (CLIP)
        const gateProbs = await runModel("gate", inputTensor);
        const gate = checkIsMeat(gateProbs);
        console.log("Gerbang CLIP:", gateProbs, gate);

        if (!gate.isMeat) {
          if (!mountedRef.current) return;
          stopProgress();
          setProgress(1);

          // Bukan daging: kuota TIDAK terpakai
          router.replace({ pathname: "/(auth)/scan-not-meat" });
          return;
        }

        const meatType = MEAT_NAMES[gate.index];

        // 3) TAHAP 2: model kualitas daging
        const rawOutput = await runModel("quality", inputTensor);
        const probabilities = softmax(rawOutput);
        console.log("Kualitas:", probabilities);

        let maxIndex = 0;
        for (let i = 1; i < probabilities.length; i++) {
          if (probabilities[i] > probabilities[maxIndex]) maxIndex = i;
        }

        const predictedLabel = MODELS.quality.labels[maxIndex];
        const predictedConfidence = Math.round(probabilities[maxIndex] * 100);

        // 4) Catat scan ke server (di sinilah kuota terpakai).
        // Kalau kuota habis, server membalas 403 dan ditangani di catch.
        const saved = await recordScan();

        if (!mountedRef.current) return;

        stopProgress();
        setProgress(1);
        setCheckBullets3(true);
        setScanResult({
          label: predictedLabel,
          confidence: predictedConfidence,
          meat: meatType,
        });

        setTimeout(() => {
          if (!mountedRef.current) return;
          router.replace({
            pathname: "/(auth)/scan-result",
            params: {
              label: predictedLabel,
              confidence: predictedConfidence,
              meat: meatType,
              remaining: saved.quota.remaining,
            },
          });
        }, 1500);
      } catch (error) {
        console.error("Gagal menjalankan inferensi ONNX:", error);
        if (!mountedRef.current) return;
        stopProgress();

        if (error.code === "quota_exceeded") {
          router.replace("/(auth)/scan-limit");
          return;
        }
        if (error.status === 401) {
          router.replace("/(auth)/sign-in"); // token tidak berlaku lagi
          return;
        }
        router.replace({
          pathname: "/(auth)/scan-result",
          params: { error: "true" },
        });
      }
    }

    runInference();
  }, [imageBackgroundHeight]);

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
      <View style={scanStyles.scanSection}>
        <ImageBackground
          style={[scanStyles.scanContainer]}
          source={{ uri: imageUri }}
          onLayout={(event) => {
            const { height } = event.nativeEvent.layout;
            setImageBackgroundHeight(height - 42);
          }}
        >
          <View
            style={[
              scanStyles.linearGradient,
              { flexDirection: "column", height: 400 },
            ]}
          >
            <Animated.View style={[scanStyles.scanLine, animatedStyles]} />
            <View style={scanStyles.cornerTopLeft} />
            <View style={scanStyles.cornerTopRight} />
            <View style={scanStyles.cornerBottomLeft} />
            <View style={scanStyles.cornerBottomRight} />
          </View>
        </ImageBackground>

        <View style={scanStyles.resultsHeader}>
          <Text style={scanStyles.resultsCount}>Menganalisis gambar :</Text>
        </View>
        <LinearProgressIndicator progress={progress} />

        <View style={scanStyles.listProgress}>
          <View style={scanStyles.listItemProgress}>
            <Text style={checkBullets1 ? scanStyles.bulletOn : scanStyles.bulletOff}>
              {"\u2022"}
            </Text>
            <Text style={checkBullets1 ? scanStyles.textOn : scanStyles.textOff}>
              Mendeteksi jenis dan area daging
            </Text>
          </View>
          <View style={scanStyles.listItemProgress}>
            <Text style={checkBullets2 ? scanStyles.bulletOn : scanStyles.bulletOff}>
              {"\u2022"}
            </Text>
            <Text style={checkBullets2 ? scanStyles.textOn : scanStyles.textOff}>
              Menganalisa warna dan tekstur
            </Text>
          </View>
          <View style={scanStyles.listItemProgress}>
            <Text style={checkBullets3 ? scanStyles.bulletOn : scanStyles.bulletOff}>
              {"\u2022"}
            </Text>
            <Text style={checkBullets3 ? scanStyles.textOn : scanStyles.textOff}>
              Menentukan tingkat kesegaran
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

export default ScanAnimateScreen;