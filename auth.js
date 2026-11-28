import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
  getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  updateProfile, onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

// GANTI semua nilai di bawah dengan firebaseConfig dari proyek Firebase kamu.
const firebaseConfig = {
  apiKey: "GANTI_DENGAN_API_KEY",
  authDomain: "GANTI_DENGAN_PROJECT_ID.firebaseapp.com",
  projectId: "GANTI_DENGAN_PROJECT_ID",
  storageBucket: "GANTI_DENGAN_STORAGE_BUCKET",
  messagingSenderId: "GANTI_DENGAN_MESSAGING_SENDER_ID",
  appId: "GANTI_DENGAN_APP_ID"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const form = document.getElementById("formAuth");
const namaInput = document.getElementById("nama");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const judul = document.getElementById("judul");
const tombol = document.getElementById("btnSubmit");
const pesan = document.getElementById("pesan");
const toggle = document.getElementById("toggle");
const teksToggle = document.getElementById("teksToggle");

let modeDaftar = false;

onAuthStateChanged(auth, user => {
  if (user) window.location.replace("index.html");
});

toggle.addEventListener("click", event => {
  event.preventDefault();
  modeDaftar = !modeDaftar;
  judul.textContent = modeDaftar ? "Buat Akun" : "Masuk";
  tombol.textContent = modeDaftar ? "Daftar" : "Masuk";
  namaInput.hidden = !modeDaftar;
  namaInput.required = modeDaftar;
  passwordInput.autocomplete = modeDaftar ? "new-password" : "current-password";
  teksToggle.textContent = modeDaftar ? "Sudah punya akun?" : "Belum punya akun?";
  toggle.textContent = modeDaftar ? "Masuk" : "Daftar";
  pesan.textContent = "";
});

form.addEventListener("submit", async event => {
  event.preventDefault();
  pesan.textContent = "";
  tombol.disabled = true;

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  try {
    if (modeDaftar) {
      const nama = namaInput.value.trim();
      const hasil = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(hasil.user, { displayName: nama });
    } else {
      await signInWithEmailAndPassword(auth, email, password);
    }
    window.location.replace("index.html");
  } catch (error) {
    const pesanError = {
      "auth/email-already-in-use": "Email ini sudah terdaftar. Silakan masuk.",
      "auth/invalid-email": "Format email tidak valid.",
      "auth/weak-password": "Password minimal 6 karakter.",
      "auth/invalid-credential": "Email atau password salah.",
      "auth/network-request-failed": "Koneksi internet bermasalah."
    };
    pesan.textContent = pesanError[error.code] || "Gagal. Periksa email, password, dan pengaturan Firebase.";
  } finally {
    tombol.disabled = false;
  }
});
