# Dokumen Desain Teknis: Expense & Budget Visualizer

## Ikhtisar (Overview)

Expense & Budget Visualizer adalah aplikasi web satu halaman (*single-page application*) yang dibangun sepenuhnya menggunakan vanilla JavaScript, HTML semantik, dan CSS dengan variabel kustom — tanpa framework atau toolchain build. Aplikasi memungkinkan pengguna mencatat transaksi pengeluaran harian, memvisualisasikannya dalam bentuk grafik pie/doughnut berbasis Chart.js, dan mempertahankan data di antara sesi browser melalui `localStorage`.

Batasan teknis yang ketat (tiga file: `index.html`, `css/style.css`, `js/app.js`) memengaruhi setiap keputusan desain: tidak ada modul ES, tidak ada bundler, tidak ada dependensi runtime selain Chart.js via CDN. Ini berarti seluruh logika aplikasi hidup dalam satu file JavaScript dengan state global yang dikelola secara seksama.

**Keputusan Desain Utama:**
- **State tunggal in-memory** (`state` object) sebagai satu-satunya sumber kebenaran, disinkronkan dua arah dengan `localStorage`.
- **Siklus render terpusat** (`updateUI()`) memastikan UI selalu konsisten dengan state — tidak ada pembaruan DOM parsial atau ad-hoc.
- **Referensi Chart.js global** (`expenseChart`) untuk menghindari duplikasi instance kanvas.
- **Sanitasi input** dengan `textContent` (bukan `innerHTML`) untuk konten yang berasal dari pengguna, mencegah XSS.

---

## Arsitektur (Architecture)

Aplikasi mengikuti pola **Unidirectional Data Flow** sederhana yang sesuai untuk vanilla JS:

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER ACTION                              │
│              (klik tombol Tambah / Hapus / Sort / Theme)        │
└───────────────────────────┬─────────────────────────────────────┘
                            │ event listener
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                    COMMAND FUNCTION                             │
│           addTransaction() / deleteTransaction()               │
│             1. Validasi input                                  │
│             2. Mutasi state.transactions                        │
│             3. saveData()  ──────────────► localStorage         │
│             4. updateUI()                                       │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                      updateUI()                                 │
│   ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐ │
│   │ renderList() │  │ renderTotal()│  │  renderChart()       │ │
│   │ (DOM re-     │  │ (calculateTo-│  │  (update expenseCha- │ │
│   │  render)     │  │  tal())      │  │   rt instance)       │ │
│   └──────────────┘  └──────────────┘  └──────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

**Bootstrap / Inisialisasi:**
```
DOMContentLoaded
    │
    ├── loadData()        → baca localStorage → isi state.transactions
    ├── loadTheme()       → baca theme_preference → terapkan data-theme
    ├── initChart()       → buat instance Chart.js → simpan ke expenseChart
    └── updateUI()        → render awal UI berdasarkan data yang dimuat
```

---

## Komponen dan Antarmuka (Components and Interfaces)

Karena aplikasi adalah satu file JS, "komponen" di sini merujuk pada kelompok fungsi dengan tanggung jawab yang jelas.

### 1. Storage Module

| Fungsi | Signature | Deskripsi |
|---|---|---|
| `loadData()` | `() → Transaction[]` | Membaca `localStorage['expense_data']`, melakukan `JSON.parse()`. Mengembalikan `[]` jika null/invalid. |
| `saveData(transactions)` | `(Transaction[]) → void` | Menyimpan array ke `localStorage['expense_data']` via `JSON.stringify()`. |
| `loadThemePreference()` | `() → string \| null` | Membaca `localStorage['theme_preference']`. |
| `saveThemePreference(theme)` | `(string) → void` | Menyimpan preferensi tema ke `localStorage['theme_preference']`. |

### 2. State Management

```javascript
// State global tunggal
let state = {
    transactions: []   // Transaction[]
};

// Variabel UI state
let sortOrder = 'newest';   // 'newest' | 'oldest' | 'highest'
let expenseChart = null;    // Chart.js instance
```

### 3. Core Business Logic

| Fungsi | Signature | Deskripsi |
|---|---|---|
| `addTransaction(name, amount, category)` | `(string, number, string) → void` | Memvalidasi, membuat objek transaksi baru, mendorong ke `state.transactions`, memanggil `saveData()` + `updateUI()`. |
| `deleteTransaction(id)` | `(number) → void` | Filter `state.transactions` berdasarkan ID, memanggil `saveData()` + `updateUI()`. |
| `calculateTotal()` | `() → number` | Reduce `state.transactions` untuk mendapatkan jumlah total `amount`. |
| `groupByCategory()` | `() → {[category: string]: number}` | Reduce `state.transactions` menjadi map `kategori → total`. |
| `validateInput(name, amount, category)` | `(string, string, string) → {valid: boolean, message: string}` | Memvalidasi semua field form; mengembalikan objek hasil validasi. |
| `getSortedTransactions()` | `() → Transaction[]` | Mengembalikan salinan `state.transactions` yang telah diurutkan sesuai `sortOrder`. Tidak memutasi state asli. |

### 4. DOM Render Layer

| Fungsi | Signature | Deskripsi |
|---|---|---|
| `updateUI()` | `() → void` | Fungsi render utama. Memanggil `renderList()`, `renderTotal()`, `renderChart()` secara berurutan. |
| `renderList()` | `() → void` | Mengosongkan kontainer list, mengambil `getSortedTransactions()`, membuat elemen DOM untuk setiap item menggunakan `document.createElement()`. Menggunakan `textContent` untuk konten dari pengguna. |
| `renderTotal()` | `() → void` | Menghitung total via `calculateTotal()` dan memperbarui `textContent` elemen tampilan total. |
| `renderChart()` | `() → void` | Mengambil data dari `groupByCategory()`, memperbarui `expenseChart.data.labels` dan `expenseChart.data.datasets[0].data`, lalu memanggil `expenseChart.update()`. |
| `renderEmptyState()` | `() → void` | Menampilkan pesan kosong di kontainer list jika `state.transactions` kosong. |

### 5. Chart Module

| Fungsi | Signature | Deskripsi |
|---|---|---|
| `initChart()` | `() → void` | Membuat instance Chart.js baru bertipe `'doughnut'` pada elemen `<canvas id="expenseChart">` dan menyimpannya ke variabel global `expenseChart`. |

### 6. Theme Module (Opsional)

| Fungsi | Signature | Deskripsi |
|---|---|---|
| `toggleTheme()` | `() → void` | Toggle atribut `data-theme="dark"` pada `<body>`, simpan preferensi via `saveThemePreference()`. |
| `applyTheme(theme)` | `(string) → void` | Menerapkan tema yang diberikan ke `<body>` tanpa toggle. |

### Antarmuka HTML Utama

```
index.html
├── <head>
│   └── <script src="chart.js CDN" defer>
├── <body>
│   ├── header: judul + tampilan total + tombol theme toggle
│   ├── main
│   │   ├── section.form-section
│   │   │   └── form#transaction-form
│   │   │       ├── input#item-name (text)
│   │   │       ├── input#item-amount (number)
│   │   │       ├── select#item-category
│   │   │       └── button[type=submit] "Tambah"
│   │   ├── section.chart-section
│   │   │   └── canvas#expenseChart
│   │   └── section.list-section
│   │       ├── div.list-controls
│   │       │   └── select#sort-order (opsional)
│   │       └── div#transaction-list
└── <script src="js/app.js">
```

---

## Model Data (Data Models)

### Tipe `Transaction`

```javascript
/**
 * @typedef {Object} Transaction
 * @property {number} id       - ID unik, dihasilkan via Date.now()
 * @property {string} name     - Nama item pengeluaran (non-empty string)
 * @property {number} amount   - Nominal pengeluaran (angka positif)
 * @property {string} category - Kategori (salah satu dari CATEGORIES)
 */
```

### Konstanta

```javascript
const STORAGE_KEY = 'expense_data';
const THEME_KEY   = 'theme_preference';

const CATEGORIES = ['Food', 'Transport', 'Entertainment', 'Health', 'Others'];

const CHART_COLORS = [
    '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF'
];
```

### Skema localStorage

| Kunci | Tipe Nilai | Contoh |
|---|---|---|
| `expense_data` | `string` (JSON array) | `'[{"id":1700000000000,"name":"Cilok","amount":15000,"category":"Food"}]'` |
| `theme_preference` | `string` | `'dark'` atau `'light'` |

### Aturan Validasi Input

| Field | Aturan | Pesan Error |
|---|---|---|
| `name` | Non-empty, bukan hanya whitespace | "Nama item tidak boleh kosong." |
| `amount` | Angka positif (> 0), bukan NaN | "Masukkan nominal yang valid (angka positif)." |
| `category` | Harus salah satu nilai dari `CATEGORIES` | "Pilih kategori yang valid." |

### Format Tampilan Mata Uang

```javascript
// Menggunakan Intl.NumberFormat untuk lokalisasi ID
const formatCurrency = (amount) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(amount);
// Contoh output: "Rp 15.000"
```

### State Pengurutan (Sort State)

```javascript
// Nilai-nilai valid untuk sortOrder
const SORT_OPTIONS = {
    NEWEST:  'newest',   // berdasarkan id DESC (Date.now terbaru)
    OLDEST:  'oldest',   // berdasarkan id ASC
    HIGHEST: 'highest'   // berdasarkan amount DESC
};
```

---

## Properti Kebenaran (Correctness Properties)

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Penambahan transaksi valid menghasilkan item lengkap dengan properti wajib

*For any* daftar transaksi yang ada dan input yang valid (nama non-empty/non-whitespace, nominal positif, kategori dari daftar yang diizinkan), menambahkan transaksi tersebut harus menghasilkan: (a) panjang `state.transactions` bertambah tepat satu, dan (b) item baru harus memiliki semua properti wajib: `id` (number), `name` (string), `amount` (number positif), dan `category` (string valid).

**Validates: Requirements 1.1, 7.3**

---

### Property 2: Input tidak valid ditolak dan state tidak berubah

*For any* input yang tidak valid — mencakup nama kosong, string yang hanya berisi whitespace, nominal nol, nominal negatif, nominal NaN, atau kategori yang tidak ada dalam daftar — memanggil `addTransaction()` harus ditolak dan `state.transactions` harus tetap tidak berubah (panjang dan isi sama persis seperti sebelum panggilan).

**Validates: Requirements 1.5**

---

### Property 3: Round-trip persistensi localStorage

*For any* array transaksi (termasuk array kosong), memanggil `saveData(transactions)` kemudian `loadData()` harus menghasilkan array yang secara struktural ekuivalen dengan array asli — semua properti `id`, `name`, `amount`, dan `category` pada setiap elemen terjaga tanpa distorsi.

**Validates: Requirements 2.3, 7.2, 7.3**

---

### Property 4: Penghapusan berdasarkan ID hanya menghapus target

*For any* daftar transaksi yang berisi setidaknya satu elemen, dan untuk setiap ID yang dipilih dari daftar tersebut, memanggil `deleteTransaction(id)` harus menghasilkan: (a) transaksi dengan ID tersebut tidak lagi ada di `state.transactions`, dan (b) semua transaksi dengan ID lain tetap ada dan tidak berubah isi maupun urutannya.

**Validates: Requirements 1.3**

---

### Property 5: Kalkulasi total sama dengan jumlah aritmetis semua amount

*For any* array transaksi (termasuk array kosong), nilai yang dikembalikan oleh `calculateTotal()` harus sama dengan jumlah aritmetis dari semua properti `amount` di dalam array tersebut. Untuk array kosong, hasilnya harus `0`.

**Validates: Requirements 4.1, 4.3**

---

### Property 6: Pengurutan menghasilkan salinan yang benar tanpa memutasi state asli

*For any* array transaksi dan opsi pengurutan yang valid ('newest', 'oldest', 'highest'), memanggil `getSortedTransactions()` harus: (a) mengembalikan array yang memiliki jumlah elemen sama dengan `state.transactions`, (b) mengembalikan elemen-elemen dalam urutan yang benar sesuai opsi, dan (c) tidak mengubah referensi atau urutan array `state.transactions` asli sama sekali.

**Validates: Requirements 14.2**

---

### Property 7: `groupByCategory` menghasilkan total per kategori yang akurat dan konsisten

*For any* array transaksi, hasil dari `groupByCategory()` harus memenuhi: (a) setiap kunci merupakan salah satu kategori yang ada dalam array transaksi, (b) setiap nilai untuk kunci kategori tertentu sama dengan jumlah aritmetis semua `amount` dari transaksi dalam kategori tersebut, dan (c) jumlah semua nilai dalam peta hasil sama dengan nilai yang dikembalikan oleh `calculateTotal()`.

**Validates: Requirements 5.3**

---

### Property 8: Preferensi tema round-trip

*For any* nilai tema yang valid ('light' atau 'dark'), memanggil `saveThemePreference(theme)` kemudian `loadThemePreference()` harus mengembalikan nilai tema yang persis sama.

**Validates: Requirements 15.3, 15.4**

---

### Property 9: Item transaksi yang di-render memuat semua field tampilan

*For any* array transaksi yang non-empty, setelah `renderList()` dipanggil, setiap elemen DOM yang dihasilkan untuk sebuah transaksi harus mengandung teks `name`, teks nominal yang diformat sebagai mata uang (mengandung 'Rp' dan digit), dan teks `category` dari transaksi yang bersangkutan.

**Validates: Requirements 3.3**

---

### Property 10: Konten dari pengguna di-render sebagai teks literal (pencegahan XSS)

*For any* string input yang diberikan oleh pengguna sebagai nama item — termasuk string yang mengandung karakter HTML seperti `<`, `>`, `"`, atau tag skrip lengkap — elemen DOM yang menampilkan nama tersebut harus menunjukkan string tersebut sebagai teks literal yang terlihat, bukan sebagai HTML yang diparse atau kode yang dieksekusi.

**Validates: Requirements 10.3**

---

## Penanganan Error (Error Handling)

### Validasi Input Form

```javascript
function validateInput(name, amount, category) {
    if (!name || name.trim() === '') {
        return { valid: false, message: 'Nama item tidak boleh kosong.' };
    }
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
        return { valid: false, message: 'Masukkan nominal yang valid (angka positif).' };
    }
    if (!category || !CATEGORIES.includes(category)) {
        return { valid: false, message: 'Pilih kategori yang valid.' };
    }
    return { valid: true, message: '' };
}
```

Pesan validasi ditampilkan di elemen `<p id="validation-message">` di bawah form. Elemen dikosongkan saat transaksi berhasil ditambahkan.

### Error Parsing localStorage

`loadData()` harus membungkus `JSON.parse()` dalam blok `try-catch`. Jika parsing gagal (data korup), fungsi mengembalikan `[]` dan mencatat peringatan di `console.warn()`.

```javascript
function loadData() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch (e) {
        console.warn('expense_data korup, mereset ke array kosong.', e);
        return [];
    }
}
```

### Keamanan: Pencegahan XSS

Semua konten yang berasal dari input pengguna (`name`, `category`) harus dirender menggunakan `element.textContent = value`, **bukan** `element.innerHTML = value`. Ini mencegah serangan injeksi skrip lintas situs.

### Keamanan: Sanitasi Nominal

`amount` diparse menggunakan `parseFloat()` dan divalidasi sebelum disimpan ke state. Nilai string tidak pernah disimpan sebagai `amount`.

### Manajemen Instance Chart.js

Untuk mencegah kebocoran memori dan duplikasi render kanvas, `initChart()` diperiksa terlebih dahulu:

```javascript
function initChart() {
    if (expenseChart) {
        expenseChart.destroy();
    }
    const ctx = document.getElementById('expenseChart').getContext('2d');
    expenseChart = new Chart(ctx, { /* config */ });
}
```

### State Kosong

- **Daftar transaksi kosong**: `renderList()` menampilkan pesan "Belum ada transaksi. Mulai tambahkan pengeluaranmu!" di dalam kontainer list.
- **Chart dengan data kosong**: Chart tetap ter-render dengan data kosong (`labels: [], data: []`) — Chart.js menangani ini dengan baik secara native.
- **Total nol**: `renderTotal()` menampilkan `Rp 0` saat `state.transactions` kosong.

---

## Strategi Pengujian (Testing Strategy)

### Pendekatan Pengujian Ganda

Aplikasi vanilla JS ini memanfaatkan dua level pengujian yang saling melengkapi:

1. **Unit Tests (Example-Based)**: Memverifikasi perilaku spesifik dengan contoh konkret, kasus tepi, dan kondisi error.
2. **Property-Based Tests (PBT)**: Memverifikasi properti universal yang berlaku untuk semua input valid yang dibangkitkan secara acak.

### Library yang Digunakan

- **Test Runner**: [Vitest](https://vitest.dev/) — ringan, tanpa konfigurasi kompleks, cocok untuk vanilla JS.
- **Property-Based Testing**: [fast-check](https://fast-check.io/) — library PBT mature untuk JavaScript/TypeScript.
- Konfigurasi minimum: 100 iterasi per property test.

### Unit Tests (Example-Based)

Fokus pada kasus-kasus yang tidak dicakup oleh property tests:

| Test Case | Requirement |
|---|---|
| `loadData()` mengembalikan `[]` jika localStorage kosong | 2.2 |
| `loadData()` mengembalikan `[]` jika data JSON korup (catch block) | 2.1 |
| `renderList()` menampilkan pesan kosong saat `transactions = []` | 3.5 |
| `renderTotal()` menampilkan `Rp 0` saat `transactions = []` | 4.3 |
| `addTransaction()` mengosongkan field form setelah submit berhasil | 1.6 |
| Chart.js hanya memiliki satu instance aktif setelah beberapa kali `updateUI()` | 5.6 |
| Konten yang dibuat menggunakan `textContent` (bukan `innerHTML`) untuk nama transaksi | 10.3 |
| `groupByCategory()` mengembalikan `{}` untuk array kosong | 5.5 |

### Property-Based Tests

Setiap property test harus:
- Menjalankan minimum **100 iterasi**.
- Diberi tag komentar: `// Feature: expense-budget-visualizer, Property N: <teks properti>`.

| Property | Validator fast-check | Requirement |
|---|---|---|
| P1: Penambahan valid menghasilkan item lengkap | `fc.array(transactionArb)` + `fc.record({name, amount, category})` | 1.1, 7.3 |
| P2: Input tidak valid ditolak dan state tidak berubah | `fc.oneof(emptyStringArb, negativeNumberArb, invalidCategoryArb)` | 1.5 |
| P3: Round-trip persistensi localStorage | `fc.array(transactionArb)` | 2.3, 7.2, 7.3 |
| P4: Penghapusan hanya menghapus target | `fc.array(transactionArb, {minLength: 1})` | 1.3 |
| P5: Kalkulasi total = jumlah aritmetis semua amount | `fc.array(fc.record({amount: fc.float({min: 0.01})}))` | 4.1, 4.3 |
| P6: Pengurutan menghasilkan salinan benar tanpa mutasi | `fc.array(transactionArb)` + `fc.constantFrom(...SORT_OPTIONS)` | 14.2 |
| P7: `groupByCategory` akurat dan konsisten dengan calculateTotal | `fc.array(transactionArb)` | 5.3 |
| P8: Preferensi tema round-trip | `fc.constantFrom('light', 'dark')` | 15.3, 15.4 |
| P9: Item yang di-render memuat semua field tampilan | `fc.array(transactionArb, {minLength: 1})` | 3.3 |
| P10: Konten pengguna di-render sebagai teks literal (XSS) | `fc.string()` (termasuk karakter HTML) | 10.3 |

### Arbitrary Definitions (fast-check)

```javascript
const transactionArb = fc.record({
    id:       fc.integer({ min: 1 }),
    name:     fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
    amount:   fc.float({ min: 0.01, max: 1_000_000 }),
    category: fc.constantFrom(...CATEGORIES)
});
```

### Integrasi dan Pengujian Manual

Karena aplikasi adalah client-side murni tanpa server, pengujian integrasi dilakukan secara manual:

- Buka `index.html` di browser (Chrome, Firefox, Edge terbaru).
- Verifikasi bahwa data bertahan setelah refresh halaman.
- Verifikasi bahwa chart diperbarui setelah penambahan/penghapusan transaksi.
- Verifikasi toggle tema dan persistensinya setelah refresh.
- Verifikasi responsivitas di viewport mobile (≤ 768px) dan desktop.

### Kasus Tepi yang Harus Diuji

- Nominal desimal (misal: `1500.50`).
- Nama item dengan karakter khusus atau HTML (misal: `<script>alert(1)</script>`).
- Menambahkan banyak transaksi (> 50) dan memverifikasi performa render.
- Mengosongkan semua transaksi dan memverifikasi state kosong.
