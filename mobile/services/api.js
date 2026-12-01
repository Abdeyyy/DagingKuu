import * as SecureStore from 'expo-secure-store';
import {
  GoogleSignin,
  isSuccessResponse,
} from '@react-native-google-signin/google-signin';
import { api_url } from "../constants/api";

// Lewat kabel USB: jalankan `adb reverse tcp:8000 tcp:8000` agar localhost HP menunjuk ke PC
export const API_URL = api_url;


export async function api(path, options = {}) {
  const token = await SecureStore.getItemAsync('token');
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers ?? {}),
    },
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(json.message ?? 'Terjadi kesalahan');
    err.status = res.status;
    err.code = json.code;
    throw err;
  }
  return json;
}

export const getQuota = () => api('/scans/quota');
export const recordScan = () => api('/scans', { method: 'POST' });