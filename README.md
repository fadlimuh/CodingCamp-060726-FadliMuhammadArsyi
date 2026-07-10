# Expense and Budget Visualizer

Proyek ini merupakan submission tugas akhir untuk program CodingCamp Software Engineering 5-Day Course (SEFC) periode Juli 2026 yang diserahkan melalui platform Paperform menggunakan validasi AWS Kiro Builder ID. Aplikasi mencatat pengeluaran harian dan memvisualisasikan data anggaran bulanan secara interaktif menggunakan perpaduan HTML5, CSS Vanilla, dan JavaScript modern.

Saya membangun program ini untuk membantu siapa saja yang ingin melacak ke mana perginya uang mereka tanpa harus berurusan dengan antarmuka yang membingungkan.

---

## Fitur Utama Aplikasi

Berikut beberapa fitur unggulan yang sudah berjalan penuh di dalam aplikasi ini:

* **Dasbor Tata Letak Terpisah:** Layout Split Layout Dashboard yang membagi area kerja menjadi dua bagian utama pada tampilan desktop, di mana form input anggaran berada di sisi kiri, sedangkan visualisasi grafik dan daftar transaksi diposisikan rata tengah sempurna di sisi kanan.
* **Persistensi Data Lokal:** Menggunakan Browser Local Storage API client-side tanpa server backend untuk menyimpan data anggaran dan transaksi secara aman.
* **Kolom Finansial Rata Tengah Sempurna:** Grid layout desktop untuk perataan nominal, badge, dan tombol secara presisi agar tampilan tetap rapi dan konsisten.
* **Visualisasi Grafik Chart.js:** Grafik lingkaran interaktif menampilkan pembagian persentase kategori pengeluaran secara visual. Porsi tiap kategori diperbarui secara real-time setiap kali ada transaksi baru atau penghapusan data.
* **Pencarian Real-time:** Pengguna dapat mencari nama transaksi secara instan lewat kolom pencarian di atas histori pengeluaran tanpa perlu memuat ulang halaman browser.
* **Ekspor Data ke CSV:** Tombol ekspor memungkinkan pengguna mengunduh seluruh catatan pengeluaran ke dalam format file spreadsheet untuk diolah lebih lanjut.

---

## Struktur Kode Proyek

Struktur folder aplikasi ini sangat sederhana dan mengikuti standar clean code:

* **index.html:** Berisi markup dasar halaman mulai dari bagian navigasi atas, form input pengeluaran, kanvas diagram grafik, hingga bagian kaki halaman.
* **css/style.css:** Menyimpan seluruh variabel warna tema terang/gelap, layout kisi grid responsif desktop/mobile, serta animasi mikro-interaksi tombol.
* **js/app.js:** Mengelola semua logika aplikasi seperti validasi input, kalkulasi persentase anggaran, pemfilteran pencarian, penanganan penyimpanan lokal browser, dan pembaruan grafik secara dinamis.

Catatan Kepatuhan Arsitektur: Kepatuhan penuh pada batasan TC-1 dan TC-2 dengan membatasi struktur file hanya 1 file CSS di folder css/ dan 1 file JavaScript di folder js/ tanpa framework eksternal.

---

## Cara Menjalankan Proyek Secara Lokal

Langkah-langkah berikut akan membantu Anda menjalankan proyek ini di komputer Anda:

1. Unduh berkas proyek ini dalam format zip kemudian ekstrak ke komputer Anda. Anda juga bisa langsung melakukan klon repositori ini jika menggunakan Git.
2. Buka folder proyek hasil ekstrak tersebut.
3. Klik ganda berkas `index.html` untuk membukanya secara langsung di peramban web pilihan Anda.
4. Anda sekarang sudah bisa mencoba memasukkan data transaksi pengeluaran secara langsung di browser Anda.

Semua data yang Anda masukkan akan tersimpan secara lokal di dalam peramban web menggunakan fitur Local Storage sehingga data tidak akan hilang saat halaman dimuat ulang.
