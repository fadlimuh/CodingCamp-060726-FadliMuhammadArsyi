# Rencana Implementasi: Expense & Budget Visualizer

## Ikhtisar

Implementasi aplikasi web vanilla JavaScript satu halaman untuk mencatat dan memvisualisasikan pengeluaran harian. Seluruh kode ditulis dalam tiga file (`index.html`, `css/style.css`, `js/app.js`) tanpa framework atau toolchain build. Pengujian dilakukan dengan Vitest + fast-check di lingkungan terpisah yang tidak dikirimkan dalam submission akhir.

---

## Tugas

- [x] 1. Buat struktur file dan kerangka HTML
  - Buat file `index.html` di root dengan struktur semantik HTML5 lengkap
  - Sertakan tag `<script src="https://cdn.jsdelivr.net/npm/chart.js" defer>` di dalam `<head>`
  - Buat elemen: `<header>` (judul + total + tombol theme toggle), `<main>` dengan section form, section chart (`<canvas id="expenseChart">`), dan section list (`<div id="transaction-list">`)
  - Tambahkan `<form id="transaction-form">` dengan field `#item-name` (text), `#item-amount` (number), `#item-category` (select dengan ≥5 kategori), tombol submit, dan `<p id="validation-message">`
  - Tambahkan `<select id="sort-order">` dengan pilihan "Terbaru", "Terlama", "Nominal Tertinggi" di dalam `div.list-controls`
  - Buat file kosong `css/style.css` dan `js/app.js`
  - _Requirements: 6.2, 9.1, 9.2, 9.3, 12.1_

- [x] 2. Implementasi konstanta, model data, dan storage module
  - [x] 2.1 Definisikan konstanta global dan inisialisasi state di `js/app.js`
    - Tulis `const STORAGE_KEY`, `THEME_KEY`, `CATEGORIES`, `CHART_COLORS`, `SORT_OPTIONS`
    - Tulis JSDoc `@typedef Transaction` dengan properti `id`, `name`, `amount`, `category`
    - Inisialisasi `let state = { transactions: [] }`, `let sortOrder = 'newest'`, `let expenseChart = null`
    - _Requirements: 7.3, 6.2_

  - [x] 2.2 Implementasi `loadData()` dan `saveData(transactions)`
    - Tulis `loadData()`: baca `localStorage.getItem(STORAGE_KEY)`, `JSON.parse()` dalam blok `try-catch`, kembalikan `[]` jika null atau parsing gagal, log `console.warn()` saat error
    - Tulis `saveData(transactions)`: simpan via `localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions))`
    - _Requirements: 2.1, 2.2, 2.3, 7.1, 7.2_

  - [ ]* 2.3 Tulis property test untuk round-trip persistensi localStorage (Property 3)
    - **Property 3: Round-trip persistensi localStorage**
    - **Validates: Requirements 2.3, 7.2, 7.3**
    - Gunakan `fc.array(transactionArb)`, panggil `saveData()` lalu `loadData()`, verifikasi ekuivalensi struktural

  - [ ]* 2.4 Tulis unit test untuk `loadData()` pada kasus tepi
    - Test: `loadData()` mengembalikan `[]` saat localStorage kosong (Req 2.2)
    - Test: `loadData()` mengembalikan `[]` saat data JSON korup (Req 2.1)

- [x] 3. Implementasi validasi input dan logika bisnis inti
  - [x] 3.1 Implementasi `validateInput(name, amount, category)`
    - Validasi `name`: non-empty dan bukan hanya whitespace → pesan "Nama item tidak boleh kosong."
    - Validasi `amount`: `parseFloat()`, bukan NaN, dan > 0 → pesan "Masukkan nominal yang valid (angka positif)."
    - Validasi `category`: harus ada dalam `CATEGORIES` → pesan "Pilih kategori yang valid."
    - Kembalikan `{ valid: boolean, message: string }`
    - _Requirements: 1.5_

  - [x] 3.2 Implementasi `addTransaction(name, amount, category)`
    - Panggil `validateInput()`; jika tidak valid, tampilkan `validationMessage.textContent` dan return
    - Buat objek transaksi baru: `{ id: Date.now(), name: name.trim(), amount: parseFloat(amount), category }`
    - Push ke `state.transactions`, panggil `saveData(state.transactions)`, lalu `updateUI()`
    - Kosongkan semua field form dan bersihkan pesan validasi setelah berhasil
    - _Requirements: 1.1, 1.2, 1.5, 1.6, 7.3_

  - [ ]* 3.3 Tulis property test untuk penambahan transaksi valid (Property 1)
    - **Property 1: Penambahan transaksi valid menghasilkan item lengkap dengan properti wajib**
    - **Validates: Requirements 1.1, 7.3**
    - Gunakan `fc.array(transactionArb)` + `fc.record({name, amount, category})` yang valid; verifikasi panjang bertambah 1 dan semua properti wajib ada

  - [ ]* 3.4 Tulis property test untuk penolakan input tidak valid (Property 2)
    - **Property 2: Input tidak valid ditolak dan state tidak berubah**
    - **Validates: Requirements 1.5**
    - Gunakan `fc.oneof(emptyStringArb, negativeNumberArb, invalidCategoryArb)`; verifikasi `state.transactions` tidak berubah

  - [x] 3.5 Implementasi `deleteTransaction(id)`
    - Filter `state.transactions` menggunakan `Array.filter()` berdasarkan ID
    - Panggil `saveData(state.transactions)` lalu `updateUI()`
    - _Requirements: 1.3, 1.4_

  - [ ]* 3.6 Tulis property test untuk penghapusan berdasarkan ID (Property 4)
    - **Property 4: Penghapusan berdasarkan ID hanya menghapus target**
    - **Validates: Requirements 1.3**
    - Gunakan `fc.array(transactionArb, {minLength: 1})`; verifikasi target hilang dan semua ID lain tetap ada dan urut

- [x] 4. Implementasi kalkulasi dan utilitas data
  - [x] 4.1 Implementasi `calculateTotal()`
    - Gunakan `Array.reduce()` pada `state.transactions` untuk menjumlahkan semua `amount`
    - Kembalikan `0` untuk array kosong
    - _Requirements: 4.1, 4.3_

  - [ ]* 4.2 Tulis property test untuk kalkulasi total (Property 5)
    - **Property 5: Kalkulasi total sama dengan jumlah aritmetis semua amount**
    - **Validates: Requirements 4.1, 4.3**
    - Gunakan `fc.array(fc.record({amount: fc.float({min: 0.01})}))` dan bandingkan dengan penjumlahan manual

  - [x] 4.3 Implementasi `groupByCategory()`
    - Gunakan `Array.reduce()` pada `state.transactions` untuk membuat map `{ category: totalAmount }`
    - Kembalikan `{}` untuk array kosong
    - _Requirements: 5.3_

  - [ ]* 4.4 Tulis property test untuk `groupByCategory` (Property 7)
    - **Property 7: `groupByCategory` menghasilkan total per kategori yang akurat dan konsisten**
    - **Validates: Requirements 5.3**
    - Gunakan `fc.array(transactionArb)`; verifikasi setiap nilai kategori sama dengan jumlah amount-nya, dan total semua nilai == `calculateTotal()`

  - [x] 4.5 Implementasi `getSortedTransactions()`
    - Buat salinan `state.transactions` menggunakan spread/slice (tidak mutasi state asli)
    - Terapkan `Array.sort()` sesuai nilai `sortOrder`: `'newest'` → id DESC, `'oldest'` → id ASC, `'highest'` → amount DESC
    - _Requirements: 14.2_

  - [ ]* 4.6 Tulis property test untuk pengurutan tanpa mutasi (Property 6)
    - **Property 6: Pengurutan menghasilkan salinan yang benar tanpa memutasi state asli**
    - **Validates: Requirements 14.2**
    - Gunakan `fc.array(transactionArb)` + `fc.constantFrom(...Object.values(SORT_OPTIONS))`; verifikasi jumlah elemen sama, urutan sesuai opsi, dan `state.transactions` asli tidak berubah

  - [x] 4.7 Implementasi `formatCurrency(amount)`
    - Gunakan `Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 })`
    - _Requirements: 4.4_

- [x] 5. Checkpoint — Pastikan semua tes logika bisnis lulus
  - Pastikan semua tes lulus, tanyakan kepada pengguna jika ada pertanyaan.

- [x] 6. Implementasi lapisan render DOM
  - [x] 6.1 Implementasi `renderTotal()`
    - Perbarui `textContent` elemen tampilan total dengan hasil `formatCurrency(calculateTotal())`
    - _Requirements: 4.2, 4.3, 4.4_

  - [x] 6.2 Implementasi `renderList()`
    - Kosongkan `transaction-list` dengan `innerHTML = ''`
    - Ambil `getSortedTransactions()`, iterasi setiap transaksi
    - Buat elemen DOM menggunakan `document.createElement()` untuk setiap transaksi
    - Render `name`, `formatCurrency(amount)`, dan `category` **hanya** menggunakan `element.textContent` (bukan `innerHTML`)
    - Buat dan pasang tombol "Hapus" dengan event listener yang terikat ke `transaction.id`
    - Jika `state.transactions` kosong, panggil `renderEmptyState()`
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 10.3_

  - [ ]* 6.3 Tulis property test untuk render daftar — tampilan field (Property 9)
    - **Property 9: Item transaksi yang di-render memuat semua field tampilan**
    - **Validates: Requirements 3.3**
    - Gunakan `fc.array(transactionArb, {minLength: 1})`; setelah `renderList()`, verifikasi setiap item DOM mengandung `name`, substring 'Rp', dan `category`

  - [ ]* 6.4 Tulis property test untuk pencegahan XSS (Property 10)
    - **Property 10: Konten dari pengguna di-render sebagai teks literal (pencegahan XSS)**
    - **Validates: Requirements 10.3**
    - Gunakan `fc.string()` termasuk karakter `<`, `>`, `"`, dan tag `<script>`; verifikasi `textContent` berisi string literal, bukan hasil parse HTML

  - [x] 6.5 Implementasi `renderEmptyState()`
    - Buat dan tampilkan elemen teks "Belum ada transaksi. Mulai tambahkan pengeluaranmu!" di dalam `#transaction-list`
    - _Requirements: 3.5_

  - [ ]* 6.6 Tulis unit test untuk `renderList()` dan `renderEmptyState()`
    - Test: tampilkan pesan kosong saat `transactions = []` (Req 3.5)
    - Test: setiap item memiliki tombol "Hapus" dengan data-id yang benar (Req 3.4)

- [ ] 7. Implementasi Chart.js module
  - [x] 7.1 Implementasi `initChart()`
    - Periksa dan `destroy()` instance `expenseChart` yang ada terlebih dahulu
    - Ambil `getContext('2d')` dari `<canvas id="expenseChart">`
    - Buat instance `new Chart(ctx, { type: 'doughnut', data: { labels: [], datasets: [...] }, options: {...} })`
    - Gunakan `CHART_COLORS` untuk warna dataset
    - Simpan ke variabel global `expenseChart`
    - _Requirements: 5.2, 5.6_

  - [x] 7.2 Implementasi `renderChart()`
    - Ambil data dari `groupByCategory()`
    - Perbarui `expenseChart.data.labels` dengan kunci kategori
    - Perbarui `expenseChart.data.datasets[0].data` dengan nilai total per kategori
    - Panggil `expenseChart.update()`
    - Jika `state.transactions` kosong, set labels dan data ke `[]`
    - _Requirements: 5.3, 5.4, 5.5_

  - [ ]* 7.3 Tulis unit test untuk manajemen instance Chart.js
    - Test: hanya ada satu instance aktif setelah beberapa kali `updateUI()` (Req 5.6)
    - Test: `renderChart()` dengan state kosong menghasilkan labels `[]` dan data `[]` (Req 5.5)

- [x] 8. Implementasi `updateUI()` dan event wiring utama
  - [x] 8.1 Implementasi `updateUI()`
    - Panggil `renderList()`, `renderTotal()`, `renderChart()` secara berurutan
    - _Requirements: 10.2_

  - [x] 8.2 Pasang event listener pada `#transaction-form` untuk event `submit`
    - Cegah default form submission dengan `e.preventDefault()`
    - Baca nilai dari `#item-name`, `#item-amount`, `#item-category`
    - Panggil `addTransaction(name, amount, category)`
    - _Requirements: 1.1, 1.5, 1.6_

  - [x] 8.3 Pasang event listener pada `#sort-order` untuk event `change`
    - Perbarui variabel `sortOrder` sesuai nilai yang dipilih
    - Panggil `updateUI()`
    - _Requirements: 14.1, 14.3_

  - [x] 8.4 Implementasi bootstrap pada event `DOMContentLoaded`
    - Panggil `loadData()` → isi `state.transactions`
    - Panggil `loadThemePreference()` → terapkan tema awal
    - Panggil `initChart()`
    - Panggil `updateUI()`
    - _Requirements: 2.1, 2.2, 5.2_

- [x] 9. Checkpoint — Pastikan semua tes render dan wiring lulus
  - Pastikan semua tes lulus, tanyakan kepada pengguna jika ada pertanyaan.

- [ ] 10. Implementasi Theme module (opsional)
  - [x] 10.1 Implementasi `loadThemePreference()` dan `saveThemePreference(theme)`
    - `loadThemePreference()`: baca `localStorage.getItem(THEME_KEY)`, kembalikan string atau `null`
    - `saveThemePreference(theme)`: simpan ke `localStorage.setItem(THEME_KEY, theme)`
    - _Requirements: 15.3, 15.4_

  - [ ]* 10.2 Tulis property test untuk round-trip preferensi tema (Property 8)
    - **Property 8: Preferensi tema round-trip**
    - **Validates: Requirements 15.3, 15.4**
    - Gunakan `fc.constantFrom('light', 'dark')`; verifikasi `loadThemePreference()` mengembalikan nilai yang sama persis setelah `saveThemePreference()`

  - [x] 10.3 Implementasi `toggleTheme()` dan `applyTheme(theme)`
    - `applyTheme(theme)`: set atau hapus `data-theme="dark"` pada `document.body` sesuai nilai tema
    - `toggleTheme()`: periksa status `data-theme` saat ini, toggle ke nilai berlawanan, panggil `saveThemePreference()`, panggil `applyTheme()`
    - Pasang event listener pada tombol theme toggle
    - _Requirements: 15.1, 15.2, 15.3_

- [x] 11. Implementasi styling CSS
  - [x] 11.1 Definisikan CSS Variables dan tema terang/gelap di `css/style.css`
    - Definisikan variabel `--bg-color`, `--text-color`, `--card-bg`, `--border-color`, dll. di `:root`
    - Definisikan override variabel untuk selector `body[data-theme="dark"]`
    - _Requirements: 11.1, 15.2_

  - [x] 11.2 Terapkan layout responsif dan styling komponen
    - Gunakan Flexbox atau Grid untuk layout satu kolom di mobile (≤768px) dan dua kolom di desktop
    - Styling untuk form, daftar transaksi, chart section, header, tombol, dan pesan validasi
    - Pastikan setiap kategori chart menggunakan warna berbeda yang dapat dibedakan visual (sesuai `CHART_COLORS`)
    - _Requirements: 11.2, 11.3, 5.1_

- [x] 12. Checkpoint akhir — Validasi lengkap
  - Pastikan semua tes lulus. Verifikasi manual: buka `index.html` langsung di browser, tambah/hapus transaksi, refresh halaman (data harus persist), toggle tema, ubah sort order, dan pastikan chart memperbarui diri setelah setiap operasi.

---

## Catatan

- Tugas bertanda `*` bersifat opsional dan dapat dilewati untuk MVP lebih cepat
- Setiap tugas merujuk ke nomor requirement untuk traceability
- Pastikan tidak ada `innerHTML` yang digunakan untuk konten dari pengguna — selalu gunakan `textContent`
- Semua tes (Vitest + fast-check) dijalankan di lingkungan terpisah; file test **tidak** disertakan dalam submission akhir (hanya 3 file yang disubmit)
- Untuk menjalankan tes: `npx vitest --run` (single execution, bukan watch mode)

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["2.1"] },
    { "id": 1, "tasks": ["2.2", "3.1"] },
    { "id": 2, "tasks": ["2.3", "2.4", "3.2", "4.3"] },
    { "id": 3, "tasks": ["3.3", "3.4", "3.5", "4.1", "4.5", "4.7"] },
    { "id": 4, "tasks": ["3.6", "4.2", "4.4", "4.6", "6.5", "10.1"] },
    { "id": 5, "tasks": ["6.1", "6.2", "7.1", "10.3"] },
    { "id": 6, "tasks": ["6.3", "6.4", "6.6", "7.2", "8.1", "10.2"] },
    { "id": 7, "tasks": ["7.3", "8.2", "8.3", "8.4"] },
    { "id": 8, "tasks": ["11.1"] },
    { "id": 9, "tasks": ["11.2"] }
  ]
}
```
