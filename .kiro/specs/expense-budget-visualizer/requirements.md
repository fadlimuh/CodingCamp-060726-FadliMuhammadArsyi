# Dokumen Kebutuhan (Requirements Document)

## Pendahuluan

**Expense & Budget Visualizer** adalah aplikasi web berbasis vanilla JavaScript yang memungkinkan pengguna mencatat, mengelola, dan memvisualisasikan pengeluaran harian berdasarkan kategori. Aplikasi menyimpan data secara lokal menggunakan `localStorage`, menampilkan grafik lingkaran (pie/doughnut chart) berbasis Chart.js untuk membantu pengguna memahami distribusi pengeluaran mereka, serta mendukung fitur opsional seperti pengurutan transaksi dan toggle tema terang/gelap.

Aplikasi ini dibangun tanpa framework JavaScript, hanya menggunakan HTML semantik, CSS dengan variabel kustom, dan JavaScript murni — sesuai batasan teknis proyek.

---

## Glosarium

- **Aplikasi**: Aplikasi web Expense & Budget Visualizer.
- **Pengguna**: Individu yang menggunakan aplikasi melalui browser web modern.
- **Transaksi**: Satu catatan pengeluaran yang terdiri dari nama item, nominal, dan kategori.
- **State**: Representasi data in-memory aplikasi, berupa objek yang memuat array `transactions`.
- **LocalStorage**: Mekanisme penyimpanan browser untuk persistensi data antar sesi.
- **Chart**: Visualisasi grafik pie/doughnut yang dirender menggunakan library Chart.js melalui CDN.
- **Kategori**: Label pengelompokan transaksi (contoh: Food, Transport, Entertainment, dll.).
- **DOM**: Document Object Model, representasi struktur HTML di browser.
- **Tema**: Mode tampilan aplikasi — terang (light) atau gelap (dark).

---

## Kebutuhan

### Kebutuhan 1: Manajemen Data Transaksi (CRUD)

**User Story:** Sebagai pengguna, saya ingin dapat menambahkan dan menghapus catatan pengeluaran, sehingga saya bisa memelihara daftar transaksi yang akurat dan terkini.

#### Kriteria Penerimaan

1. WHEN pengguna mengisi form dengan nama item valid, nominal positif, dan memilih kategori, lalu menekan tombol "Tambah", THEN THE Aplikasi SHALL menambahkan transaksi baru ke `state.transactions` dengan ID unik berbasis `Date.now()`.
2. WHEN transaksi baru berhasil ditambahkan, THEN THE Aplikasi SHALL menyimpan seluruh array transaksi ke `localStorage` dengan kunci `expense_data` menggunakan `JSON.stringify()`.
3. WHEN pengguna menekan tombol "Hapus" pada sebuah transaksi, THEN THE Aplikasi SHALL menghapus transaksi yang bersesuaian berdasarkan ID uniknya dari `state.transactions` menggunakan `Array.filter()`.
4. WHEN transaksi berhasil dihapus, THEN THE Aplikasi SHALL menyimpan array transaksi yang telah diperbarui ke `localStorage`.
5. IF nama item kosong ATAU nominal bukan angka positif ATAU kategori tidak dipilih, THEN THE Aplikasi SHALL menampilkan pesan validasi dan tidak menambahkan transaksi.
6. WHEN form berhasil disubmit, THEN THE Aplikasi SHALL mengosongkan semua field form (nama, nominal, kategori) setelah transaksi ditambahkan.

---

### Kebutuhan 2: Persistensi Data dengan LocalStorage

**User Story:** Sebagai pengguna, saya ingin data pengeluaran saya tetap tersimpan setelah menutup atau me-refresh browser, sehingga saya tidak kehilangan catatan yang sudah dibuat.

#### Kriteria Penerimaan

1. WHEN Aplikasi pertama kali dimuat (event `DOMContentLoaded`), THEN THE Aplikasi SHALL membaca data dari `localStorage` menggunakan kunci `expense_data` dan melakukan `JSON.parse()` pada nilainya.
2. IF kunci `expense_data` tidak ditemukan atau nilainya `null` saat dimuat, THEN THE Aplikasi SHALL menginisialisasi `state.transactions` sebagai array kosong `[]`.
3. WHEN `saveData()` dipanggil, THEN THE Aplikasi SHALL menyimpan seluruh `state.transactions` ke `localStorage` sebagai string JSON yang valid.
4. THE Aplikasi SHALL memastikan bahwa setiap perubahan pada `state.transactions` (penambahan atau penghapusan) selalu diikuti dengan pemanggilan `saveData()` sebelum `updateUI()` dipanggil.

---

### Kebutuhan 3: Tampilan Daftar Transaksi

**User Story:** Sebagai pengguna, saya ingin melihat seluruh daftar transaksi yang telah saya catat secara real-time, sehingga saya dapat memantau pengeluaran saya dengan mudah.

#### Kriteria Penerimaan

1. WHEN `updateUI()` dipanggil, THEN THE Aplikasi SHALL mengosongkan kontainer daftar transaksi (`innerHTML = ''`) sebelum me-render ulang seluruh item.
2. WHEN me-render daftar transaksi, THEN THE Aplikasi SHALL membuat elemen `div` baru untuk setiap transaksi di `state.transactions` menggunakan `document.createElement()`.
3. THE Aplikasi SHALL menampilkan nama item, nominal (diformat sebagai mata uang), dan kategori untuk setiap transaksi yang di-render.
4. THE Aplikasi SHALL memasang event listener pada tombol "Hapus" setiap item transaksi yang di-render, yang terikat (bound) ke ID transaksi yang bersangkutan.
5. WHEN `state.transactions` kosong, THEN THE Aplikasi SHALL menampilkan pesan atau indikator yang menandakan bahwa belum ada transaksi yang dicatat.

---

### Kebutuhan 4: Kalkulasi dan Tampilan Total Pengeluaran

**User Story:** Sebagai pengguna, saya ingin melihat total keseluruhan pengeluaran saya, sehingga saya bisa mengetahui berapa banyak yang sudah saya habiskan.

#### Kriteria Penerimaan

1. THE Aplikasi SHALL menghitung total pengeluaran dengan menjumlahkan semua properti `amount` di `state.transactions` menggunakan `Array.reduce()`.
2. WHEN `updateUI()` dipanggil, THEN THE Aplikasi SHALL memperbarui elemen teks header/judul yang menampilkan total pengeluaran dengan hasil dari `calculateTotal()`.
3. WHEN `state.transactions` kosong, THEN THE Aplikasi SHALL menampilkan nilai total sebesar `0` (atau setara dalam format mata uang, misal `Rp 0`).
4. THE Total_Display SHALL menampilkan nilai total dalam format angka yang terbaca oleh manusia (human-readable number format).

---

### Kebutuhan 5: Visualisasi Chart Pengeluaran per Kategori

**User Story:** Sebagai pengguna, saya ingin melihat distribusi pengeluaran saya dalam bentuk grafik berdasarkan kategori, sehingga saya bisa dengan mudah mengidentifikasi area pengeluaran terbesar.

#### Kriteria Penerimaan

1. THE Aplikasi SHALL memuat library Chart.js melalui CDN (`https://cdn.jsdelivr.net/npm/chart.js`) menggunakan tag `<script defer>` di dalam `<head>` file HTML.
2. WHEN event `DOMContentLoaded` terpicu, THEN THE Aplikasi SHALL menginisialisasi satu instance Chart.js bertipe pie atau doughnut pada elemen `<canvas>` yang tersedia, dan menyimpan referensinya ke variabel global `expenseChart`.
3. WHEN `updateUI()` dipanggil, THEN THE Aplikasi SHALL mengelompokkan total pengeluaran per kategori dari `state.transactions` menggunakan `Array.reduce()`.
4. WHEN data kategori telah dihitung, THEN THE Aplikasi SHALL memperbarui dataset pada instance `expenseChart` (`chart.data.labels` dan `chart.data.datasets[0].data`) dan memanggil `chart.update()`.
5. IF `state.transactions` kosong saat `updateUI()` dipanggil, THEN THE Chart SHALL menampilkan state kosong (data kosong, tanpa label).
6. THE Aplikasi SHALL memastikan hanya ada satu instance Chart.js yang aktif setiap saat, mencegah duplikasi atau tumpukan render kanvas.

---

### Kebutuhan 6: Batasan Teknis Tumpukan Teknologi (TC-1)

**User Story:** Sebagai pengembang, saya ingin aplikasi dibangun hanya dengan teknologi vanilla web standar, sehingga aplikasi tidak memiliki ketergantungan pada framework eksternal dan mudah di-deploy.

#### Kriteria Penerimaan

1. THE Aplikasi SHALL dibangun hanya menggunakan HTML, CSS, dan JavaScript murni (tanpa framework atau library UI seperti React, Vue, jQuery, Bootstrap, dsb.), kecuali Chart.js melalui CDN untuk keperluan visualisasi.
2. THE Struktur_File SHALL dibatasi secara ketat pada: `index.html` (root), `css/style.css`, dan `js/app.js`.
3. THE Aplikasi SHALL tidak menggunakan manajer paket (npm, yarn) atau alat build (webpack, vite) — semua aset harus dapat dijalankan langsung dari file sistem lokal atau server web sederhana.
4. THE Aplikasi SHALL menyimpan semua data pengguna di `localStorage` browser; tidak boleh ada penyimpanan data di server eksternal.

---

### Kebutuhan 7: Batasan Penyimpanan Data (TC-2)

**User Story:** Sebagai pengguna, saya ingin data saya disimpan secara lokal di browser saya, sehingga privasi saya terjaga dan tidak memerlukan koneksi internet untuk mengakses data.

#### Kriteria Penerimaan

1. THE Aplikasi SHALL menggunakan `localStorage` sebagai satu-satunya mekanisme persistensi data.
2. THE Aplikasi SHALL menyimpan array transaksi di `localStorage` menggunakan kunci string `'expense_data'`.
3. THE Setiap_Transaksi SHALL memiliki setidaknya properti: `id` (number, unik dari `Date.now()`), `name` (string), `amount` (number, positif), dan `category` (string).

---

### Kebutuhan 8: Kompatibilitas Browser (TC-3)

**User Story:** Sebagai pengguna, saya ingin aplikasi berjalan dengan baik di browser modern utama, sehingga saya bisa mengaksesnya dari browser pilihan saya.

#### Kriteria Penerimaan

1. THE Aplikasi SHALL berfungsi dengan baik pada versi terbaru dari Google Chrome, Mozilla Firefox, dan Microsoft Edge.
2. THE Aplikasi SHALL tidak menggunakan fitur JavaScript atau CSS yang secara eksplisit tidak didukung oleh ketiga browser target tersebut dalam versi terbaru mereka.

---

### Kebutuhan 9: Simplisitas dan Fungsionalitas UI (NFR-1)

**User Story:** Sebagai pengguna, saya ingin antarmuka yang bersih dan intuitif tanpa kerumitan yang tidak perlu, sehingga saya bisa langsung menggunakan aplikasi tanpa mempelajari cara penggunaannya.

#### Kriteria Penerimaan

1. THE Aplikasi SHALL menyediakan satu halaman tunggal (`index.html`) yang memuat form input, daftar transaksi, tampilan total, dan chart — tanpa navigasi multi-halaman.
2. THE Form_Input SHALL menyertakan field untuk nama item (teks), nominal (angka), dan kategori (dropdown/select), serta sebuah tombol submit.
3. THE Kategori_Dropdown SHALL menyediakan minimal 5 pilihan kategori yang telah ditentukan sebelumnya (contoh: Food, Transport, Entertainment, Health, Others).

---

### Kebutuhan 10: Performa (NFR-2)

**User Story:** Sebagai pengguna, saya ingin aplikasi merespons aksi saya dengan cepat, sehingga pengalaman penggunaan terasa lancar dan tidak terputus.

#### Kriteria Penerimaan

1. WHEN pengguna menambah atau menghapus transaksi, THEN THE Aplikasi SHALL memperbarui tampilan (daftar, total, chart) dalam waktu kurang dari 200ms pada perangkat modern.
2. THE Aplikasi SHALL menggunakan satu siklus render terpusat (`updateUI()`) sebagai satu-satunya titik manipulasi DOM, untuk menghindari pembaruan DOM yang tidak konsisten atau berulang.
3. THE Aplikasi SHALL menghindari penggunaan `innerHTML` untuk konten yang mengandung input pengguna yang tidak di-sanitasi, untuk mencegah kerentanan XSS.

---

### Kebutuhan 11: Desain Visual (NFR-3)

**User Story:** Sebagai pengguna, saya ingin tampilan aplikasi yang menarik dan rapi, sehingga pengalaman menggunakannya menyenangkan.

#### Kriteria Penerimaan

1. THE Aplikasi SHALL menggunakan CSS Variables (custom properties) untuk mendefinisikan palet warna utama, memungkinkan konsistensi tema di seluruh aplikasi.
2. THE Aplikasi SHALL menerapkan styling responsif yang dapat digunakan di layar desktop dan mobile.
3. THE Chart SHALL menggunakan warna-warna berbeda yang dapat dibedakan secara visual untuk setiap kategori yang berbeda.

---

### Kebutuhan 12: Struktur Folder dan Aturan Pengiriman (Folder Rules)

**User Story:** Sebagai penilai proyek, saya ingin semua file diserahkan dalam struktur folder yang benar, sehingga saya dapat menilai dengan mudah tanpa konfigurasi tambahan.

#### Kriteria Penerimaan

1. THE Submission SHALL memiliki struktur file: `index.html` di root, `css/style.css`, dan `js/app.js` — tidak lebih dan tidak kurang dari tiga file tersebut.
2. THE Submission SHALL dapat dijalankan secara lokal dengan membuka `index.html` langsung di browser, atau melalui ekstensi Live Server VS Code.

---

### Kebutuhan 13: GitHub dan Deployment (Opsional)

**User Story:** Sebagai penilai proyek, saya ingin dapat mengakses kode sumber dan demo langsung aplikasi secara online, sehingga penilaian dapat dilakukan dari mana saja.

#### Kriteria Penerimaan

1. WHERE fitur deployment diimplementasikan, THE Submission SHALL menyertakan tautan ke repositori GitHub publik yang memuat seluruh kode sumber.
2. WHERE fitur deployment diimplementasikan, THE Submission SHALL menyertakan tautan ke demo live menggunakan GitHub Pages atau layanan hosting serupa.

---

### Kebutuhan 14: Fitur Opsional — Pengurutan Transaksi

**User Story:** Sebagai pengguna, saya ingin bisa mengurutkan daftar transaksi berdasarkan kriteria tertentu, sehingga saya dapat lebih mudah menganalisis pengeluaran saya.

#### Kriteria Penerimaan

1. WHERE fitur pengurutan diimplementasikan, THE Aplikasi SHALL menyediakan elemen `<select>` dengan pilihan: "Terbaru", "Terlama", dan "Nominal Tertinggi".
2. WHERE fitur pengurutan diimplementasikan, WHEN pengguna memilih opsi pengurutan, THEN THE Aplikasi SHALL membuat salinan sementara dari `state.transactions`, mengaplikasikan `Array.sort()` pada salinan tersebut, dan me-render salinan — tanpa mengubah data asli di `state` atau `localStorage`.
3. WHERE fitur pengurutan diimplementasikan, THE Pengurutan SHALL berlaku secara real-time setiap kali `updateUI()` dipanggil dengan opsi yang telah dipilih.

---

### Kebutuhan 15: Fitur Opsional — Toggle Tema Terang/Gelap

**User Story:** Sebagai pengguna, saya ingin bisa beralih antara mode terang dan gelap, sehingga saya dapat menggunakan aplikasi dengan nyaman di berbagai kondisi pencahayaan.

#### Kriteria Penerimaan

1. WHERE fitur tema diimplementasikan, THE Aplikasi SHALL menyediakan tombol toggle yang menambahkan atau menghapus atribut `data-theme="dark"` pada elemen `<body>`.
2. WHERE fitur tema diimplementasikan, THE CSS SHALL mendefinisikan setidaknya variabel `--bg-color` dan `--text-color` yang nilainya berubah berdasarkan keberadaan atribut `data-theme="dark"` pada `<body>`.
3. WHERE fitur tema diimplementasikan, WHEN pengguna mengganti tema, THEN THE Aplikasi SHALL menyimpan preferensi tema ke `localStorage` menggunakan kunci `'theme_preference'`.
4. WHERE fitur tema diimplementasikan, WHEN Aplikasi dimuat, THEN THE Aplikasi SHALL membaca `'theme_preference'` dari `localStorage` dan menerapkan tema yang tersimpan tersebut secara otomatis.
