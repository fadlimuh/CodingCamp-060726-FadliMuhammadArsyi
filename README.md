# Expense and Budget Visualizer

Sebenarnya, proyek ini saya buat sebagai submission tugas akhir untuk program CodingCamp Software Engineering 5-Day Course (SEFC) periode Juli 2026 yang diserahkan melalui platform Paperform menggunakan validasi AWS Kiro Builder ID. Aplikasi sederhana ini mencatat pengeluaran harian dan memvisualisasikan data anggaran bulanan secara interaktif lewat perpaduan HTML5 standar, CSS Vanilla, dan JavaScript modern.

Alasan saya membangun program ini sederhana: saya ingin membantu siapa saja—termasuk diri saya sendiri—yang ingin melacak aliran uang bulanan mereka tanpa harus pusing dengan antarmuka yang membingungkan.

---

## Apa Saja yang Bisa Dilakukan Aplikasi Ini?

Saya mencoba fokus pada beberapa fitur inti yang berjalan dengan baik di sini:

* **Tata Letak Terpisah (Split Layout Dashboard):** Desainnya membagi layar desktop menjadi dua kolom utama. Form input anggaran diletakkan di sisi kiri agar mudah dijangkau, sementara visualisasi grafik dan daftar transaksi diposisikan rata tengah sempurna di sisi kanan.
* **Penyimpanan Lokal yang Mandiri:** Semua data disimpan langsung di browser lewat Browser Local Storage API. Jadi, tidak butuh server backend sama sekali, dan data transaksi tetap aman di perangkat masing-masing.
* **Kolom Finansial yang Rapi:** Saya memanfaatkan grid layout pada desktop agar nominal angka, badge kategori, dan tombol aksi teratur dengan presisi di tengah.
* **Visualisasi Interaktif dengan Chart.js:** Ada grafik lingkaran (pie chart) yang memperlihatkan ke mana saja uang mengalir berdasarkan persentase kategori. Menariknya, porsi grafik ini akan langsung menyesuaikan secara real-time setiap kali ada transaksi baru yang masuk atau saat ada riwayat yang dihapus.
* **Pencarian Instan:** Kadang kita lupa pernah mencatat apa. Makanya, ada fitur pencarian langsung di atas histori pengeluaran yang memfilter data seketika tanpa perlu me-refresh halaman browser.
* **Ekspor ke CSV:** Jika ingin mengolah data lebih lanjut di aplikasi spreadsheet seperti Excel, ada tombol khusus untuk mengunduh seluruh riwayat pengeluaran dalam format file CSV.

---

## Mengintip Struktur Kode

Secara arsitektur, saya sengaja menjaga struktur foldernya tetap ringkas dan mengikuti prinsip clean code:

* **index.html:** Ini adalah fondasi markup aplikasinya. Mulai dari navigasi atas, form input, kanvas grafik, sampai bagian footer di paling bawah semuanya ada di sini.
* **css/style.css:** Di sini tempat berkumpulnya variabel warna tema (untuk mode terang dan gelap), pengaturan tata letak grid responsif, hingga transisi halus pada tombol.
* **js/app.js:** Otak dari aplikasi ini. File ini menangani validasi input, perhitungan sisa anggaran, filter pencarian transaksi, sinkronisasi ke penyimpanan lokal, serta pembaruan grafik Chart.js secara dinamis.

Mengenai kepatuhan arsitektur, saya mematuhi aturan TC-1 dan TC-2 dengan ketat. Struktur file dibatasi hanya menggunakan satu file CSS di folder `css/` dan satu file JavaScript di folder `js/`, benar-benar murni tanpa framework eksternal.

---

## Menjalankan Proyek di Perangkat Lokal

Kalau tertarik mencobanya sendiri, langkah-langkah di bawah ini bisa diikuti untuk menjalankan aplikasi di komputer:

1. Unduh file zip proyek ini lalu ekstrak foldernya. Alternatif lain, klon repositori ini secara langsung menggunakan Git.
2. Buka folder hasil ekstraksi atau klon tersebut.
3. Cari file `index.html`, lalu klik dua kali untuk membukanya langsung di browser favorit yang biasa digunakan sehari-hari.
4. Aplikasi sudah siap digunakan untuk mencatat pengeluaran secara langsung.

Perlu dicatat bahwa data yang dimasukkan akan disimpan secara lokal di dalam memori peramban menggunakan fitur Local Storage. Jadi, catatan tidak akan hilang meskipun halaman di-refresh.
