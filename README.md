<p align="center">
  <img src="README/Cover" alt="Cover DagingKu" width="100%" />
</p>

# 🥩 DagingKu — Sistem Klasifikasi Kualitas Daging Berbasis Machine Learning

**DagingKu** adalah platform digital berbasis *mobile* dan *web* untuk mendeteksi tingkat kesegaran serta kualitas daging secara cepat dan akurat menggunakan model *machine learning* (*on-device inference*). Aplikasi ini dirancang untuk membantu masyarakat umum serta pelaku UMKM kuliner dan pedagang daging lokal dalam memastikan kualitas bahan pangan.

---

## 🏗️ Arsitektur & Tech Stack

Sistem ini dibangun menggunakan arsitektur **3-Tier** yang memisahkan layanan *backend* API, antarmuka *web admin*, dan aplikasi *mobile*:

* **Mobile App (`React Native` + `Expo`):** Antarmuka pengguna utama dengan pemrosesan inferensi AI secara lokal di perangkat.
* **Machine Learning (`ONNX Runtime Mobile` + `CLIP`):** Model klasifikasi kualitas dan kesegaran daging secara *offline/on-device*.
* **Backend & Web Admin (`Laravel` + `Inertia.js` + `React`):** Penyedia 31 *endpoint* REST API dan *dashboard* manajemen berbasis web.

---

## ✨ Fitur Utama

### 📱 Aplikasi Mobile (Masyarakat Umum)
* **Scan Kualitas Daging:** Deteksi kesegaran daging secara instan melalui kamera atau galeri menggunakan model CLIP berbasis ONNX Runtime Mobile.
* **Rekomendasi Resep & Cara Memasak:** Saran olahan masakan dan panduan pengolahan yang disesuaikan dengan jenis serta kondisi daging hasil pemindaian.
* **Riwayat Pemindaian:** Pencatatan hasil deteksi pengguna beserta skor kepercayaan (*confidence score*).
* **Manajemen Paket Langganan:** Peningkatan kuota pemindaian dengan sistem verifikasi pembayaran manual terintegrasi WhatsApp.

### 💻 Web Admin Dashboard (Admin & Superadmin)
* **Role-Based Access Control (RBAC):** Pembagian hak akses untuk 3 peran (*Masyarakat Umum*, *Admin*, dan *Superadmin*).
* **Manajemen Paket & Transaksi:** Pengelolaan paket langganan dan validasi bukti pembayaran pengguna.
* **Monitoring Aktivitas:** Pemantauan statistik penggunaan aplikasi dan riwayat *scan* pengguna.

---

## 📂 Struktur Direktori

```text
dagingku/
├── README/           # Aset gambar dokumentasi (cover)
├── backend/          # Laravel REST API & Inertia React Web Admin
├── mobile/           # Aplikasi Mobile React Native (Expo)
└── README.md         # Dokumentasi utama proyek
