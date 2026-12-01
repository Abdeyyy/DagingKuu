import * as SecureStore from 'expo-secure-store';
import {
  GoogleSignin,
  isSuccessResponse,
} from '@react-native-google-signin/google-signin';
import { api_url } from "../constants/api";

// Lewat kabel USB: jalankan `adb reverse tcp:8000 tcp:8000` agar localhost HP menunjuk ke PC
export const API_URL = api_url;
const WEB_CLIENT_ID = "270750784616-okkd93erc4763f3f1mlkf99okp3cl86q.apps.googleusercontent.com";
GoogleSignin.configure({ webClientId: WEB_CLIENT_ID });

export async function api(path: string, options: RequestInit = {}) {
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
  if (!res.ok) throw new Error(json.message ?? 'Terjadi kesalahan');
  return json;
}

export async function loginWithGoogle() {
  await GoogleSignin.hasPlayServices();
  const res = await GoogleSignin.signIn();
  if (!isSuccessResponse(res)) return null; // pengguna membatalkan

  const json = await api('/auth/google', {
    method: 'POST',
    body: JSON.stringify({ id_token: res.data.idToken }),
  });

  await SecureStore.setItemAsync('token', json.token);
  return json.user;
}

export async function logout() {
  try { await api('/auth/logout', { method: 'POST' }); } catch {}
  try { await GoogleSignin.signOut(); } catch {}
  await SecureStore.deleteItemAsync('token');
}

export const updateProfile = (name: string) =>
  api('/profile', { method: 'PUT', body: JSON.stringify({ name }) });

export const addScan = (jumlah_scan: number) =>
  api('/scans', { method: 'POST', body: JSON.stringify({ jumlah_scan }) });

export const getScans = () => api('/scans');

