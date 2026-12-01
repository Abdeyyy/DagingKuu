const { withProjectBuildGradle } = require('@expo/config-plugins');

const ONNX_VERSION = '1.24.3'; // samakan dengan versi onnxruntime-react-native di package.json

module.exports = function withCustomGradle(config) {
  return withProjectBuildGradle(config, (config) => {
    let contents = config.modResults.contents;

    // Paksa versi onnxruntime-android agar tidak memakai latest.integration
    if (!contents.includes('onnxruntime-android')) {
      contents = contents.replace(
        /allprojects\s*{/,
        `allprojects {
  configurations.all {
    resolutionStrategy {
      force 'com.microsoft.onnxruntime:onnxruntime-android:${ONNX_VERSION}'
    }
  }`
      );
    }

    // Tambah repository JitPack (opsional)
    if (!contents.includes('jitpack.io')) {
      contents = contents.replace(
        /mavenCentral\(\)/,
        `mavenCentral()
    maven { url 'https://www.jitpack.io' }`
      );
    }

    config.modResults.contents = contents;
    return config;
  });
};