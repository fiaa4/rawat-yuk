import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

// Gunakan konfigurasi Firebase yang SAMA dengan auth.js dan script.js.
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

onAuthStateChanged(auth, user => {
  if (!user) {
    window.location.replace("login.html");
    return;
  }

  const emailUser = document.getElementById("emailUser");
  if (emailUser) emailUser.textContent = user.displayName || user.email;

  const tombolLogout = document.getElementById("btnLogout");
  if (tombolLogout && !tombolLogout.dataset.terpasang) {
    tombolLogout.dataset.terpasang = "ya";
    tombolLogout.addEventListener("click", async () => {
      tombolLogout.disabled = true;
      try {
        await signOut(auth);
        window.location.replace("login.html");
      } catch (error) {
        alert("Tidak berhasil keluar. Coba lagi.");
        tombolLogout.disabled = false;
      }
    });
  }
});
