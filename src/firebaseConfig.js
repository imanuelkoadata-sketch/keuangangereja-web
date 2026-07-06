// src/firebaseConfig.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// Jika Anda ingin mengaktifkan analitik nanti, Anda bisa mengimpor getAnalytics di sini

// Kumpulan kunci ini didapatkan dari pengaturan proyek di Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSyDVAXSK6951j7eSNVfaMDoZjj43flNI1LE",
  authDomain: "keuangangereja-online.firebaseapp.com",
  projectId: "keuangangereja-online",
  storageBucket: "keuangangereja-online.firebasestorage.app",
  messagingSenderId: "103689504541",
  appId: "1:103689504541:web:616e0eadde528bcc9ac3f4"
};

// Inisialisasi Firebase
const app = initializeApp(firebaseConfig);

// Inisialisasi Firestore (Database) dan ekspor agar bisa dipakai di file komponen lain
export const db = getFirestore(app);