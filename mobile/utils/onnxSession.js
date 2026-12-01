
import { InferenceSession } from 'onnxruntime-react-native';
import { Asset } from 'expo-asset';

// KONFIGURASI MODEL DAGINGKU

export const MODELS = {

  // MODEL 1: IDENTIFIKASI JENIS DAGING (CLIP)
  gate: {
    name: 'gate',
    // asset: require('../assets/models/clip_sapi_kambing_babi_ayam.onnx'),
    asset: require('../assets/models/clip_sapi_kambing_babi.onnx'),

    inputName: 'pixel_values',
    outputName: 'probs',

    labels: [
      'sapi',
      'kambing',
      'babi',
      // 'ayam',
      'bukan daging',
    ],

    mean: [0.48145466, 0.4578275, 0.40821073],
    std: [0.26862954, 0.26130258, 0.27577711],
    size: 224,
  },

  // MODEL 2: KLASIFIKASI KESEGARAN DAGING
  quality: {
    name: 'quality',
    asset: require('../assets/models/Model_Kualitas_Daging.onnx'),

    inputName: 'input',
    outputName: 'output',

    labels: [
      'Segar',
      'Kurang Segar',
      'Busuk',
    ],

    mean: [0.485, 0.456, 0.406],
    std: [0.229, 0.224, 0.225],
    size: 224,
  },

};


// MODEL DEFAULT
export const DEFAULT_MODEL = 'quality';


// PENGELOLA SESI ONNX

const sessions = {};
const loading = {};

export function listModels() {
  return Object.keys(MODELS);
}


// MEMUAT MODEL

export async function getInferenceSession(name = DEFAULT_MODEL) {

  const cfg = MODELS[name];

  if (!cfg) {
    throw new Error(
      `Model "${name}" tidak terdaftar. Pilihan: ${listModels().join(', ')}`
    );
  }

  if (sessions[name]) return sessions[name];

  if (loading[name]) return loading[name];

  loading[name] = (async () => {

    try {

      console.log(`[onnx] Memuat model "${name}"...`);

      const asset = Asset.fromModule(cfg.asset);

      await asset.downloadAsync();

      const session = await InferenceSession.create(asset.localUri);

      sessions[name] = session;

      console.log(`[onnx] Model "${name}" berhasil dimuat`);

      return session;

    } catch (e) {

      console.error(`[onnx] Gagal memuat "${name}":`, e);

      throw new Error(
        `Tidak bisa memuat model "${name}": ${e.message}`
      );

    } finally {

      delete loading[name];

    }

  })();

  return loading[name];
}


// MENJALANKAN INFERENSI MODEL

export async function runModel(name, tensor) {

  const cfg = MODELS[name];

  if (!cfg) {
    throw new Error(`Model "${name}" tidak ditemukan.`);
  }

  const session = await getInferenceSession(name);

  const results = await session.run({
    [cfg.inputName]: tensor,
  });

  const output = results[cfg.outputName];

  if (!output) {
    throw new Error(`Output "${cfg.outputName}" tidak ditemukan.`);
  }

  return Array.from(output.data);
}


// PRELOAD MODEL

export function preloadModels(names = listModels()) {

  return Promise.all(
    names.map((name) => getInferenceSession(name))
  );

}


// MELEPASKAN MODEL DARI MEMORI

export async function releaseSession(name) {

  const session = sessions[name];

  if (!session) return;

  try {

    await session.release();

  } catch (e) {

    console.warn('[onnx] Gagal release:', e);

  }

  delete sessions[name];

}


// MELEPASKAN SEMUA MODEL

export async function releaseAllSessions() {

  await Promise.all(
    Object.keys(sessions).map((name) => releaseSession(name))
  );

}
