import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import {
  getFirestore, collection, addDoc, getDocs, doc, updateDoc,
  query, orderBy, serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

// Gunakan konfigurasi Firebase yang SAMA dengan auth.js dan auth-guard.js.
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
const db = getFirestore(app);

const namaBarang = document.getElementById("namaBarang");
const tanggal = document.getElementById("tanggal");
const jam = document.getElementById("jam");
const daftarJadwal = document.getElementById("daftarJadwal");
const daftarRiwayat = document.getElementById("daftarRiwayat");

let uidAktif = null;
let jadwal = [];
let sudahBerbunyi = new Set();

function jadwalRef() {
  return collection(db, "users", uidAktif, "jadwal");
}

async function muatDataUser() {
  const hasil = await getDocs(query(jadwalRef(), orderBy("dibuatPada", "desc")));
  jadwal = hasil.docs.map(item => ({ id: item.id, ...item.data() }));
  tampilkanJadwal();
  tampilkanRiwayat();
  perbaruiDashboard();
}

function tampilkanJadwal() {
  daftarJadwal.innerHTML = "";
  const aktif = jadwal.filter(item => !item.selesai);

  if (!aktif.length) {
    daftarJadwal.textContent = "Belum ada jadwal perawatan.";
    return;
  }

  aktif.forEach(item => {
    const kotak = document.createElement("div");
    kotak.className = "jadwal-item";
    const info = document.createElement("p");
    info.textContent = `${item.nama} — ${formatTanggal(item.waktu)}`;
    const tombol = document.createElement("button");
    tombol.textContent = "Selesai";
    tombol.addEventListener("click", () => tandaiSelesai(item.id));
    kotak.append(info, tombol);
    daftarJadwal.appendChild(kotak);
  });
}

function tampilkanRiwayat() {
  daftarRiwayat.innerHTML = "";
  const selesai = jadwal.filter(item => item.selesai);

  if (!selesai.length) {
    daftarRiwayat.textContent = "Belum ada riwayat perawatan.";
    return;
  }

  selesai.forEach(item => {
    const kotak = document.createElement("div");
    kotak.className = "jadwal-item riwayat-item";
    const info = document.createElement("p");
    info.textContent = `${item.nama} — ${formatTanggal(item.waktu)} — Selesai`;
    kotak.appendChild(info);
    daftarRiwayat.appendChild(kotak);
  });
}

function formatTanggal(nilai) {
  return new Date(nilai).toLocaleString("id-ID", {
    day: "2-digit", month: "long", year: "numeric",
    hour: "2-digit", minute: "2-digit", hour12: false
  });
}

async function tambahJadwal() {
  const nama = namaBarang.value.trim();
  const tgl = tanggal.value;
  const waktu = jam.value;

  if (!nama || !tgl || !waktu) {
    tampilkanStatus("Lengkapi nama barang, tanggal, dan waktu.");
    return;
  }

  const waktuISO = new Date(`${tgl}T${waktu}`).toISOString();
  if (new Date(waktuISO) < new Date()) {
    tampilkanStatus("Pilih tanggal dan waktu yang belum lewat.");
    return;
  }

  try {
    await addDoc(jadwalRef(), {
      nama, waktu: waktuISO, selesai: false, terkirim: false,
      dibuatPada: serverTimestamp()
    });
    namaBarang.value = "";
    tanggal.value = "";
    jam.value = "";
    tampilkanStatus("Jadwal berhasil disimpan.");
    await muatDataUser();
  } catch (error) {
    tampilkanStatus("Jadwal gagal disimpan. Periksa koneksi dan aturan Firestore.");
  }
}

async function tandaiSelesai(id) {
  try {
    await updateDoc(doc(db, "users", uidAktif, "jadwal", id), {
      selesai: true, selesaiPada: serverTimestamp()
    });
    await muatDataUser();
  } catch (error) {
    alert("Tidak dapat memperbarui jadwal. Periksa koneksi dan aturan Firestore.");
  }
}

function tampilkanStatus(teks) {
  document.getElementById("statusJadwal").textContent = teks;
}

function perbaruiDashboard() {
  const aktif = jadwal.filter(item => !item.selesai);
  const barang = [...new Set(aktif.map(item => item.nama.trim().toLowerCase()))];

  document.getElementById("jumlahJadwal").textContent = `${aktif.length} Jadwal`;
  document.getElementById("jumlahPengingat").textContent = `${aktif.length} Pengingat`;
  document.getElementById("jumlahBarang").textContent = `${barang.length} Barang`;

  const tempat = document.getElementById("daftarBarangDashboard");
  tempat.innerHTML = "";
  if (!barang.length) {
    tempat.textContent = "Belum ada barang yang dijadwalkan.";
    return;
  }
  barang.forEach(nama => {
    const item = document.createElement("div");
    item.className = "barang-dashboard-item";
    item.textContent = "📦 " + nama.charAt(0).toUpperCase() + nama.slice(1);
    tempat.appendChild(item);
  });
}

async function periksaPengingat() {
  if (!uidAktif) return;
  const sekarang = Date.now();

  for (const item of jadwal) {
    if (!item.selesai && !item.terkirim && new Date(item.waktu).getTime() <= sekarang) {
      sudahBerbunyi.add(item.id);
      try {
        if ("Notification" in window && Notification.permission === "granted") {
          new Notification("Waktunya merawat barang!", { body: `Jangan lupa merawat ${item.nama}.` });
        }
        await updateDoc(doc(db, "users", uidAktif, "jadwal", item.id), { terkirim: true });
        item.terkirim = true;
      } catch (error) {
        console.error("Pengingat gagal diperbarui:", error);
      }
    }
  }
}

const dataPanduan = [
  { kata: ["laptop", "komputer"], nama: "Laptop", langkah: ["Matikan laptop sebelum dibersihkan.", "Bersihkan layar dengan kain microfiber.", "Bersihkan keyboard menggunakan kuas lembut.", "Simpan laptop di tempat kering dan berventilasi."] },
  { kata: ["sepatu", "sneakers"], nama: "Sepatu", langkah: ["Bersihkan debu setelah digunakan.", "Gunakan sikat sesuai bahan sepatu.", "Keringkan secara alami, hindari panas langsung.", "Simpan di tempat yang kering."] },
  { kata: ["tas", "ransel"], nama: "Tas", langkah: ["Kosongkan isi tas.", "Bersihkan debu dengan kain lembut.", "Bersihkan noda sesuai bahan tas.", "Simpan dalam keadaan kering."] },
  { kata: ["handphone", "hp", "ponsel"], nama: "Handphone", langkah: ["Matikan perangkat sebelum dibersihkan.", "Gunakan kain microfiber pada layar.", "Hindari cairan masuk ke port.", "Gunakan casing dan pelindung layar."] },
  { kata: ["jam tangan", "jam"], nama: "Jam Tangan", langkah: ["Lap permukaan dengan kain lembut.", "Hindari benturan dan paparan bahan kimia.", "Simpan di tempat aman.", "Periksa baterai atau talinya secara berkala."] }
];

function cariPanduan() {
  const kata = document.getElementById("kataKunci").value.trim().toLowerCase();
  const hasil = document.getElementById("hasilPanduan");
  hasil.innerHTML = "";

  if (!kata) {
    hasil.textContent = "Masukkan nama barang yang ingin dicari.";
    return;
  }

  const panduan = dataPanduan.find(item =>
    item.kata.some(alias => alias.includes(kata) || kata.includes(alias))
  );

  if (!panduan) {
    hasil.textContent = "Panduan untuk barang tersebut belum tersedia.";
    return;
  }

  const kartu = document.createElement("div");
  kartu.className = "panduan-card";
  const judul = document.createElement("h3");
  judul.textContent = `Cara merawat ${panduan.nama}`;
  const daftar = document.createElement("ol");
  panduan.langkah.forEach(teks => {
    const li = document.createElement("li");
    li.textContent = teks;
    daftar.appendChild(li);
  });
  kartu.append(judul, daftar);
  hasil.appendChild(kartu);
}

// Navigasi satu halaman pada satu waktu.
document.querySelectorAll(".sidebar-menu a").forEach(link => {
  link.addEventListener("click", event => {
    event.preventDefault();
    const tujuan = link.getAttribute("href").slice(1);
    document.querySelectorAll(".main-content > section").forEach(section => {
      section.classList.toggle("active-section", section.id === tujuan);
    });
    document.querySelectorAll(".sidebar-menu a").forEach(menu => menu.classList.remove("active"));
    link.classList.add("active");
  });
});

document.getElementById("btnTambahJadwal").addEventListener("click", tambahJadwal);
document.getElementById("btnCariPanduan").addEventListener("click", cariPanduan);
document.getElementById("kataKunci").addEventListener("keydown", event => {
  if (event.key === "Enter") cariPanduan();
});

onAuthStateChanged(auth, async user => {
  if (!user) return; // auth-guard.js akan mengarahkan ke login.html
  uidAktif = user.uid;
  document.getElementById("emailUser").textContent = user.displayName || user.email;
  try {
    await muatDataUser();
    setInterval(periksaPengingat, 15000);
  } catch (error) {
    console.error(error);
    tampilkanStatus("Gagal memuat data. Periksa konfigurasi dan aturan Firestore.");
  }
});
