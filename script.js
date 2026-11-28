
/* =================================
   1. MENGAMBIL DATA DARI HTML
================================= */

const namaBarang = document.getElementById("namaBarang");
const tanggal = document.getElementById("tanggal");
const jam = document.getElementById("jam");
const daftarJadwal = document.getElementById("daftarJadwal");


// Mengambil data jadwal dari localStorage
let jadwal = JSON.parse(localStorage.getItem("jadwalRawat")) || [];


// Menyiapkan suara alarm
let audioContext;


/* =================================
   2. IZIN NOTIFIKASI
================================= */

async function izinNotifikasi() {

    if (
        "Notification" in window &&
        Notification.permission === "default"
    ) {
        await Notification.requestPermission();
    }
}


/* =================================
   3. MENAMPILKAN JADWAL
================================= */

function tampilkanJadwal() {

    daftarJadwal.innerHTML = "";

    // Hanya menampilkan jadwal yang belum selesai
    const jadwalAktif = jadwal.filter(data => !data.selesai);

    if (jadwalAktif.length === 0) {
        daftarJadwal.innerHTML =
            "<p>Belum ada jadwal perawatan.</p>";
        return;
    }

    jadwalAktif.forEach(data => {

        const kotak = document.createElement("div");

        kotak.style.background = "#E4F2EC";
        kotak.style.padding = "15px";
        kotak.style.margin = "10px 0";
        kotak.style.borderRadius = "10px";

        const informasi = document.createElement("p");

        informasi.textContent =
            data.nama + " - " +
            new Date(data.waktu).toLocaleString("id-ID", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
                hour12: false
            });

        kotak.appendChild(informasi);

        const tombol = document.createElement("button");

        tombol.textContent = "Selesai";

        tombol.onclick = function() {

            const index = jadwal.indexOf(data);

            // Menandai jadwal sebagai selesai
            jadwal[index].selesai = true;

            // Menyimpan perubahan
            simpanJadwal();
        };

        kotak.appendChild(tombol);

        daftarJadwal.appendChild(kotak);
    });
}


/* =================================
   4. MENYIMPAN JADWAL
================================= */

function simpanJadwal() {

    localStorage.setItem(
        "jadwalRawat",
        JSON.stringify(jadwal)
    );

    // Memperbarui daftar pengingat
    tampilkanJadwal();

    // Memperbarui Dashboard secara otomatis
    perbaruiDashboard();
}


/* =================================
   5. MENAMBAHKAN JADWAL BARU
================================= */

async function tambahJadwal() {

    const nama = namaBarang.value.trim();
    const tgl = tanggal.value;
    const waktuJam = jam.value;

    if (nama === "" || tgl === "" || waktuJam === "") {
        alert("Lengkapi semua data terlebih dahulu!");
        return;
    }

    const waktuPerawatan = new Date(
        tgl + "T" + waktuJam + ":00"
    );

    if (waktuPerawatan <= new Date()) {
        alert("Pilih tanggal dan jam yang masih akan datang!");
        return;
    }

    // Mengaktifkan audio setelah pengguna mengeklik
    const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;

    if (AudioContextClass) {

        if (!audioContext) {
            audioContext = new AudioContextClass();
        }

        if (audioContext.state === "suspended") {
            await audioContext.resume();
        }
    }

    // Meminta izin notifikasi
    await izinNotifikasi();

    // Memasukkan jadwal ke dalam daftar
    jadwal.push({
        nama: nama,
        waktu: waktuPerawatan.toISOString(),
        selesai: false,
        terkirim: false
    });

    // Menyimpan jadwal
    simpanJadwal();

    // Menampilkan pesan tanpa pop-up
    document.getElementById("statusJadwal").textContent =
        "✓ Jadwal perawatan berhasil disimpan!";

    // Mengosongkan formulir
    namaBarang.value = "";
    tanggal.value = "";
    jam.value = "";
}


/* =================================
   6. MEMBUNYIKAN ALARM
================================= */

function bunyikanAlarm() {

    const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) return;

    const audio = new AudioContextClass();

    function bunyi(frekuensi, waktu) {

        const oscillator = audio.createOscillator();
        const volume = audio.createGain();

        oscillator.connect(volume);
        volume.connect(audio.destination);

        oscillator.frequency.value = frekuensi;
        volume.gain.value = 0.2;

        oscillator.start(waktu);
        oscillator.stop(waktu + 0.2);
    }

    const sekarang = audio.currentTime;

    bunyi(600, sekarang);
    bunyi(800, sekarang + 0.4);

    setTimeout(() => {
        audio.close();
    }, 1000);
}


/* =================================
   7. MEMERIKSA PENGINGAT
================================= */

function periksaPengingat() {

    const sekarang = new Date();

    jadwal.forEach(data => {

        const waktu = new Date(data.waktu);

        if (
            !data.selesai &&
            !data.terkirim &&
            sekarang >= waktu
        ) {

            data.terkirim = true;

            bunyikanAlarm();

            if (
                "Notification" in window &&
                Notification.permission === "granted"
            ) {

                new Notification("Waktunya Merawat Barang!", {
                    body: "Jangan lupa merawat " + data.nama + " ya!"
                });

            } else {

                alert("Waktunya merawat " + data.nama + "!");
            }

            // Simpan status pengingat
            simpanJadwal();
        }
    });
}


/* =================================
   8. DATA PANDUAN PERAWATAN
================================= */

const dataPanduan = [

    {
        nama: "Laptop",
        kataKunci: ["laptop", "komputer"],
        langkah: [
            "Bersihkan layar menggunakan kain microfiber.",
            "Bersihkan keyboard dari debu dan kotoran.",
            "Jangan menggunakan laptop di tempat yang panas.",
            "Simpan laptop di tempat yang aman dan kering."
        ]
    },

    {
        nama: "Sepatu",
        kataKunci: ["sepatu", "sneakers"],
        langkah: [
            "Bersihkan kotoran pada sepatu secara rutin.",
            "Gunakan sikat sesuai bahan sepatu.",
            "Keringkan sepatu di tempat yang teduh.",
            "Simpan sepatu di tempat yang kering."
        ]
    },

    {
        nama: "Tas",
        kataKunci: ["tas", "ransel", "backpack"],
        langkah: [
            "Kosongkan isi tas sebelum dibersihkan.",
            "Bersihkan sesuai jenis bahan tas.",
            "Hindari menyimpan tas di tempat lembap.",
            "Simpan tas dalam kondisi bersih dan kering."
        ]
    },

    {
        nama: "Handphone",
        kataKunci: ["hp", "handphone", "ponsel", "smartphone"],
        langkah: [
            "Bersihkan layar menggunakan kain microfiber.",
            "Hindari terkena air dan suhu ekstrem.",
            "Bersihkan lubang speaker dengan hati-hati.",
            "Gunakan pelindung layar dan casing."
        ]
    },

    {
        nama: "Jam Tangan",
        kataKunci: ["jam tangan", "arloji"],
        langkah: [
            "Bersihkan permukaan jam dengan kain lembut.",
            "Hindari benturan yang dapat merusak jam.",
            "Perhatikan ketahanan air sesuai jenis jam.",
            "Simpan di tempat yang aman."
        ]
    },

    {
        nama: "Jaket",
        kataKunci: ["jaket"],
        langkah: [
            "Periksa label petunjuk pencucian.",
            "Cuci sesuai jenis bahan jaket.",
            "Hindari penggunaan deterjen yang terlalu keras.",
            "Keringkan sesuai petunjuk perawatan bahan."
        ]
    }
];


/* =================================
   9. PENCARIAN PANDUAN
================================= */

function cariPanduan() {

    const pencarian = document
        .getElementById("kataKunci")
        .value.trim().toLowerCase();

    const hasil = document.getElementById("hasilPanduan");

    hasil.innerHTML = "";

    if (pencarian === "") {
        hasil.textContent =
            "Masukkan nama barang terlebih dahulu.";
        return;
    }

    const ditemukan = dataPanduan.find(item =>
        item.nama.toLowerCase() === pencarian ||
        item.kataKunci.some(kata =>
            kata.toLowerCase() === pencarian
        )
    );

    if (ditemukan) {

        const kartu = document.createElement("div");
        kartu.className = "panduan-card";

        const judul = document.createElement("h3");
        judul.textContent = "Cara Merawat " + ditemukan.nama;

        kartu.appendChild(judul);

        const daftar = document.createElement("ol");

        ditemukan.langkah.forEach(langkah => {

            const item = document.createElement("li");

            item.textContent = langkah;

            daftar.appendChild(item);
        });

        kartu.appendChild(daftar);
        hasil.appendChild(kartu);

    } else {

        hasil.textContent =
            "Maaf, panduan perawatan untuk barang tersebut belum tersedia.";
    }
}


// Pencarian menggunakan tombol Enter
document.getElementById("kataKunci").addEventListener(
    "keydown",
    function(event) {

        if (event.key === "Enter") {
            cariPanduan();
        }
    }
);


/* =================================
   10. NAVIGASI DASHBOARD
================================= */

const menuNavigasi =
    document.querySelectorAll(".sidebar-menu a");

const halaman =
    document.querySelectorAll(".main-content > section");

menuNavigasi.forEach(menu => {

    menu.addEventListener("click", function(event) {

        event.preventDefault();

        const tujuan = this.getAttribute("href");

        // Sembunyikan semua halaman
        halaman.forEach(section => {
            section.classList.remove("active-section");
        });

        // Tampilkan halaman yang dipilih
        const halamanTujuan = document.querySelector(tujuan);

        if (halamanTujuan) {
            halamanTujuan.classList.add("active-section");
        }

        // Mengubah menu aktif
        menuNavigasi.forEach(item => {
            item.classList.remove("active");
        });

        this.classList.add("active");
    });
});


/* =================================
   11. DASHBOARD OTOMATIS
================================= */

function perbaruiDashboard() {

    // Mengambil data jadwal
    const dataJadwal =
        JSON.parse(localStorage.getItem("jadwalRawat")) || [];

    // Mengambil jadwal yang belum selesai
    const jadwalAktif = dataJadwal.filter(
        data => !data.selesai
    );

    // Menghitung barang yang berbeda
    const daftarBarang = [
        ...new Set(
            jadwalAktif.map(data =>
                data.nama.trim().toLowerCase()
            )
        )
    ];

    // Memperbarui jumlah jadwal
    document.getElementById("jumlahJadwal").textContent =
        jadwalAktif.length + " Jadwal";

    // Memperbarui jumlah pengingat
    document.getElementById("jumlahPengingat").textContent =
        jadwalAktif.length + " Pengingat";

    // Memperbarui jumlah barang
    document.getElementById("jumlahBarang").textContent =
        daftarBarang.length + " Barang";

    // Menampilkan nama barang
    const tempatBarang =
        document.getElementById("daftarBarangDashboard");

    tempatBarang.innerHTML = "";

    if (jadwalAktif.length === 0) {

        tempatBarang.textContent =
            "Belum ada barang yang dijadwalkan.";

        return;
    }

    daftarBarang.forEach(nama => {

        const item = document.createElement("div");

        item.className = "barang-dashboard-item";

        item.textContent =
            "📦 " +
            nama.charAt(0).toUpperCase() +
            nama.slice(1);

        tempatBarang.appendChild(item);
    });
}


/* =================================
   12. MENJALANKAN PROGRAM
================================= */

// Menampilkan jadwal saat website dibuka
tampilkanJadwal();

// Memperbarui Dashboard saat website dibuka
perbaruiDashboard();

// Memeriksa pengingat setiap 1 detik
setInterval(periksaPengingat, 1000);
