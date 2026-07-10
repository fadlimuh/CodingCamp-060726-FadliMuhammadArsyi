// =============================================================================
// KONSTANTA GLOBAL
// =============================================================================

/** @type {string} Kunci penyimpanan utama untuk data transaksi di localStorage */
const STORAGE_KEY = 'expense_data';

/** @type {string} Kunci penyimpanan preferensi tema di localStorage */
const THEME_KEY = 'theme_preference';

/** @type {string} Kunci penyimpanan target anggaran di localStorage */
const BUDGET_KEY = 'budget_limit';

/** @type {string[]} Daftar kategori pengeluaran yang tersedia */
const CATEGORIES = ['Food', 'Transport', 'Entertainment', 'Health', 'Others'];

/** @type {string[]} Warna grafik untuk setiap kategori (urutan sesuai CATEGORIES) */
const CHART_COLORS = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF'];

/** @type {{NEWEST: string, OLDEST: string, HIGHEST: string}} Opsi pengurutan transaksi */
const SORT_OPTIONS = {
    NEWEST:  'newest',   // berdasarkan id DESC (Date.now terbaru)
    OLDEST:  'oldest',   // berdasarkan id ASC
    HIGHEST: 'highest'   // berdasarkan amount DESC
};

// =============================================================================
// TYPEDEF
// =============================================================================

/**
 * @typedef {Object} Transaction
 * @property {number} id       - ID unik, dihasilkan via Date.now()
 * @property {string} name     - Nama item pengeluaran (non-empty string)
 * @property {number} amount   - Nominal pengeluaran (angka positif)
 * @property {string} category - Kategori (salah satu dari CATEGORIES)
 */

// =============================================================================
// STATE GLOBAL
// =============================================================================

/** @type {{ transactions: Transaction[] }} State in-memory utama aplikasi */
let state = { transactions: [] };

/** @type {string} Opsi pengurutan aktif saat ini */
let sortOrder = 'newest';

/** @type {Chart|null} Referensi instance Chart.js aktif */
let expenseChart = null;

/** @type {number} Batas anggaran bulanan yang aktif */
let budgetLimit = 0;

/** @type {string} Kata kunci pencarian transaksi */
let searchQuery = '';

// =============================================================================
// STORAGE MODULE
// =============================================================================

/**
 * Membaca data transaksi dari localStorage.
 * Mengembalikan array kosong jika tidak ada data atau data korup.
 *
 * @returns {Transaction[]} Array transaksi yang tersimpan, atau [] jika tidak ada/invalid.
 */
function loadData() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch (e) {
        console.warn('expense_data korup, mereset ke array kosong.', e);
        return [];
    }
}

function saveData(transactions) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

/**
 * Membaca target anggaran bulanan dari localStorage.
 *
 * @returns {number} Nominal target anggaran bulanan, default 0.
 */
function loadBudget() {
    const val = localStorage.getItem(BUDGET_KEY);
    const parsed = parseFloat(val);
    return isNaN(parsed) || parsed < 0 ? 0 : parsed;
}

/**
 * Menyimpan target anggaran bulanan ke localStorage.
 *
 * @param {number} limit - Batas anggaran yang akan disimpan.
 * @returns {void}
 */
function saveBudget(limit) {
    localStorage.setItem(BUDGET_KEY, limit.toString());
}

// =============================================================================
// VALIDATION
// =============================================================================

/**
 * Memvalidasi field form sebelum transaksi ditambahkan.
 *
 * @param {string} name     - Nama item pengeluaran
 * @param {string} amount   - Nominal pengeluaran (masih berupa string dari input)
 * @param {string} category - Kategori pengeluaran
 * @returns {{ valid: boolean, message: string }}
 */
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

// =============================================================================
// CORE BUSINESS LOGIC
// =============================================================================

/**
 * Menambahkan transaksi baru ke state dan memperbarui UI.
 * Memvalidasi input terlebih dahulu; jika tidak valid, tampilkan pesan error dan return.
 *
 * @param {string} name     - Nama item pengeluaran
 * @param {string} amount   - Nominal pengeluaran (string dari input)
 * @param {string} category - Kategori pengeluaran
 * @returns {void}
 */
function addTransaction(name, amount, category) {
    const validation = validateInput(name, amount, category);
    const validationMessage = document.getElementById('validation-message');

    if (!validation.valid) {
        if (validationMessage) {
            validationMessage.textContent = validation.message;
        }
        return;
    }

    const nextIndex = state.transactions.length > 0 
        ? Math.max(...state.transactions.map(t => parseInt(t.id, 10))) + 1 
        : 1;
    const newId = String(nextIndex).padStart(2, '0');

    const newTransaction = {
        id: newId,
        name: name.trim(),
        amount: parseFloat(amount),
        category: category
    };

    state.transactions.push(newTransaction);
    saveData(state.transactions);
    updateUI();

    // Bersihkan form setelah berhasil
    document.getElementById('item-name').value = '';
    document.getElementById('item-amount').value = '';
    document.getElementById('item-category').value = '';
    if (validationMessage) {
        validationMessage.textContent = '';
    }
}

/**
 * Menghapus transaksi dari state berdasarkan ID unik.
 *
 * @param {number} id - ID unik transaksi yang akan dihapus.
 * @returns {void}
 */
function deleteTransaction(id) {
    state.transactions = state.transactions.filter(t => t.id !== id);
    saveData(state.transactions);
    updateUI();
}

// =============================================================================
// DATA UTILITIES
// =============================================================================

/**
 * Mengelompokkan total pengeluaran berdasarkan kategori.
 *
 * @returns {{ [category: string]: number }} Map kategori ke total amount.
 */
function groupByCategory() {
    return state.transactions.reduce((acc, transaction) => {
        if (acc[transaction.category]) {
            acc[transaction.category] += transaction.amount;
        } else {
            acc[transaction.category] = transaction.amount;
        }
        return acc;
    }, {});
}

/**
 * Mengembalikan salinan state.transactions yang diurutkan sesuai sortOrder aktif.
 * Tidak memutasi state asli.
 *
 * @returns {Transaction[]} Array transaksi yang telah diurutkan.
 */
function getSortedTransactions() {
    let copy = [...state.transactions];
    if (searchQuery && searchQuery.trim() !== '') {
        const query = searchQuery.trim().toLowerCase();
        copy = copy.filter(t => t.name.toLowerCase().includes(query));
    }
    switch (sortOrder) {
        case SORT_OPTIONS.OLDEST:
            return copy.sort((a, b) => a.id - b.id);
        case SORT_OPTIONS.HIGHEST:
            return copy.sort((a, b) => b.amount - a.amount);
        case SORT_OPTIONS.NEWEST:
        default:
            return copy.sort((a, b) => b.id - a.id);
    }
}

/**
 * Menghitung total keseluruhan pengeluaran dari semua transaksi.
 *
 * @returns {number} Total jumlah semua amount, atau 0 jika tidak ada transaksi.
 */
function calculateTotal() {
    return state.transactions.reduce((total, t) => total + t.amount, 0);
}

/**
 * Mengunduh seluruh data transaksi dalam format file CSV.
 * @returns {void}
 */
function exportToCSV() {
    if (state.transactions.length === 0) {
        alert('Tidak ada transaksi untuk diekspor.');
        return;
    }

    const headers = ['ID', 'Nama Item', 'Nominal (Rp)', 'Kategori'];
    const rows = state.transactions.map(t => [
        t.id,
        '"' + t.name.replace(/"/g, '""') + '"',
        t.amount,
        t.category
    ]);

    const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'expense_data_' + Date.now() + '.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

/**
 * Memformat angka sebagai mata uang Rupiah Indonesia.
 *
 * @param {number} amount - Nominal yang akan diformat.
 * @returns {string} String mata uang yang diformat, contoh: "Rp 15.000"
 */
function formatCurrency(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(amount);
}

// =============================================================================
// DOM RENDER LAYER
// =============================================================================

/**
 * Memperbarui tampilan total pengeluaran di header.
 * @returns {void}
 */
function renderTotal() {
    const totalDisplay = document.getElementById('total-display');
    if (totalDisplay) {
        totalDisplay.textContent = 'Total: ' + formatCurrency(calculateTotal());
    }
}

/**
 * Memperbarui tampilan target anggaran bulanan dan progress bar.
 * @returns {void}
 */
function renderBudget() {
    const budgetInput = document.getElementById('budget-input');
    const usedTextEl = document.getElementById('budget-used-text');
    const percentTextEl = document.getElementById('budget-percent-text');
    const progressFillEl = document.getElementById('budget-progress-fill');
    const warningEl = document.getElementById('budget-warning');

    if (budgetInput && document.activeElement !== budgetInput) {
        budgetInput.value = budgetLimit > 0 ? budgetLimit : '';
    }

    const totalUsed = calculateTotal();
    
    if (budgetLimit <= 0) {
        if (usedTextEl) usedTextEl.textContent = 'Atur batas anggaran terlebih dahulu.';
        if (percentTextEl) percentTextEl.textContent = '0%';
        if (progressFillEl) {
            progressFillEl.style.width = '0%';
            progressFillEl.style.backgroundColor = 'var(--border-color)';
        }
        if (warningEl) {
            warningEl.textContent = '';
            warningEl.style.display = 'none';
        }
        return;
    }

    const percent = Math.min((totalUsed / budgetLimit) * 100, 100);
    const rawPercent = (totalUsed / budgetLimit) * 100;
    
    if (usedTextEl) {
        usedTextEl.textContent = 'Terpakai: ' + formatCurrency(totalUsed) + ' / ' + formatCurrency(budgetLimit);
    }
    if (percentTextEl) {
        percentTextEl.textContent = Math.round(rawPercent) + '%';
    }
    if (progressFillEl) {
        progressFillEl.style.width = percent + '%';
        if (percent >= 90) {
            progressFillEl.style.backgroundColor = 'var(--danger-color)';
        } else if (percent >= 70) {
            progressFillEl.style.backgroundColor = '#d97706'; // HSL yellow/orange
        } else {
            progressFillEl.style.backgroundColor = 'var(--success-color)';
        }
    }

    if (warningEl) {
        if (totalUsed >= budgetLimit) {
            warningEl.textContent = 'Peringatan: Pengeluaran Anda telah melebihi batas anggaran!';
            warningEl.style.display = 'block';
        } else if (percent >= 90) {
            warningEl.textContent = 'Peringatan: Pengeluaran Anda mendekati batas anggaran (>90%)!';
            warningEl.style.display = 'block';
        } else {
            warningEl.textContent = '';
            warningEl.style.display = 'none';
        }
    }
}

/**
 * Menampilkan pesan kosong di kontainer daftar transaksi.
 * @returns {void}
 */
function renderEmptyState() {
    const listContainer = document.getElementById('transaction-list');
    if (!listContainer) return;

    const emptyMsg = document.createElement('p');
    emptyMsg.className = 'empty-state';
    emptyMsg.textContent = 'Belum ada transaksi. Mulai tambahkan pengeluaranmu!';
    listContainer.appendChild(emptyMsg);
}

/**
 * Menganalisis data transaksi dan merender umpan balik rekomendasi finansial.
 * @returns {void}
 */
function renderInsights() {
    const container = document.getElementById('insight-container');
    if (!container) return;

    if (state.transactions.length === 0) {
        container.innerHTML = `
            <div class="insight-item type-info">
                <span class="insight-icon">💡</span>
                <div class="insight-text">Belum ada data transaksi untuk dianalisis. Tambahkan transaksi pengeluaran terlebih dahulu.</div>
            </div>
        `;
        return;
    }

    const total = calculateTotal();
    const categoryTotals = groupByCategory();
    const insights = [];

    // 1. Check budget limit alerts if budget limit is active
    if (budgetLimit > 0) {
        const percentUsed = (total / budgetLimit) * 100;
        if (percentUsed >= 100) {
            insights.push({
                type: 'warning',
                icon: '🚨',
                text: `Batas anggaran bulanan telah terlampaui! Pengeluaran saat ini mencapai ${percentUsed.toFixed(1)}% dari limit.`
            });
        } else if (percentUsed >= 85) {
            insights.push({
                type: 'warning',
                icon: '⚠️',
                text: `Peringatan: Pengeluaranmu hampir melampaui limit anggaran bulanan (${percentUsed.toFixed(1)}%). Segera kurangi pengeluaran non-prioritas!`
            });
        }
    }

    // 2. Check high-spending categories (> 35% of total spending)
    for (const category in categoryTotals) {
        const share = (categoryTotals[category] / total) * 100;
        
        if (share > 35) {
            let tip = '';
            if (category === 'Food') {
                tip = 'Cobalah memasak di rumah atau kurangi pesan antar makanan cepat saji untuk memangkas pengeluaran.';
            } else if (category === 'Transport') {
                tip = 'Pertimbangkan untuk beralih ke transportasi publik atau memanfaatkan promo tiket bulanan.';
            } else if (category === 'Entertainment') {
                tip = 'Alokasikan ulang sebagian dana hiburan ke tabungan darurat atau batasi frekuensi hangout akhir pekan.';
            } else if (category === 'Health') {
                tip = 'Kesehatan adalah investasi utama, pastikan memiliki asuransi kesehatan atau budget medis terencana.';
            } else {
                tip = 'Lacak kembali detail item kecil pada kategori ini yang sering luput dari perhatian Anda.';
            }
            
            insights.push({
                type: 'info',
                icon: '💡',
                text: `Pengeluaran kategori <strong>${category}</strong> cukup dominan, menyumbang ${share.toFixed(1)}% dari total pengeluaran. ${tip}`
            });
        }
    }

    // 3. Fallback / Healthy finance insight if no alerts
    if (insights.length === 0) {
        insights.push({
            type: 'success',
            icon: '✅',
            text: 'Aliran keuangan terpantau sehat! Tidak ada kategori pengeluaran yang mendominasi secara ekstrem dan semua budget terkendali.'
        });
    }

    // Build HTML content
    container.innerHTML = insights.map(item => `
        <div class="insight-item type-${item.type}">
            <span class="insight-icon">${item.icon}</span>
            <div class="insight-text">${item.text}</div>
        </div>
    `).join('');
}

// =============================================================================
// CHART MODULE
// =============================================================================

/**
 * Menginisialisasi instance Chart.js (doughnut chart) pada canvas.
 * Menghancurkan instance sebelumnya jika ada untuk mencegah duplikasi.
 * @returns {void}
 */
function initChart() {
    if (expenseChart) {
        expenseChart.destroy();
        expenseChart = null;
    }

    const canvas = document.getElementById('expenseChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    expenseChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: [],
            datasets: [{
                data: [],
                backgroundColor: CHART_COLORS,
                borderColor: '#ffffff',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const value = context.parsed;
                            return context.label + ': ' + new Intl.NumberFormat('id-ID', {
                                style: 'currency',
                                currency: 'IDR',
                                minimumFractionDigits: 0
                            }).format(value);
                        }
                    }
                }
            }
        }
    });
}

/**
 * Memperbarui data chart berdasarkan state.transactions saat ini.
 * @returns {void}
 */
function renderChart() {
    if (!expenseChart) return;

    if (state.transactions.length === 0) {
        expenseChart.data.labels = [];
        expenseChart.data.datasets[0].data = [];
        expenseChart.update();
        return;
    }

    const categoryData = groupByCategory();
    expenseChart.data.labels = Object.keys(categoryData);
    expenseChart.data.datasets[0].data = Object.values(categoryData);
    expenseChart.update();
}

/**
 * Me-render ulang seluruh daftar transaksi ke DOM.
 * Menggunakan textContent (bukan innerHTML) untuk semua konten dari pengguna (XSS-safe).
 * @returns {void}
 */
function renderList() {
    const listContainer = document.getElementById('transaction-list');
    if (!listContainer) return;

    listContainer.innerHTML = '';

    if (state.transactions.length === 0) {
        renderEmptyState();
        return;
    }

    const sorted = getSortedTransactions();
    sorted.forEach(transaction => {
        const item = document.createElement('div');
        item.className = 'transaction-item';
        item.dataset.id = transaction.id;

        const nameEl = document.createElement('span');
        nameEl.className = 'transaction-name';
        nameEl.textContent = transaction.name;

        const amountEl = document.createElement('span');
        amountEl.className = 'transaction-amount transaction-price';
        amountEl.textContent = formatCurrency(transaction.amount);

        const categoryEl = document.createElement('span');
        categoryEl.className = 'transaction-category transaction-badge cat-' + transaction.category.toLowerCase();
        categoryEl.textContent = transaction.category;

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn transaction-delete-btn';
        deleteBtn.type = 'button';
        deleteBtn.textContent = 'Hapus';
        deleteBtn.dataset.id = transaction.id;
        deleteBtn.addEventListener('click', () => deleteTransaction(transaction.id));

        const dataGroup = document.createElement('div');
        dataGroup.className = 'transaction-data-group';
        dataGroup.appendChild(amountEl);
        dataGroup.appendChild(categoryEl);
        dataGroup.appendChild(deleteBtn);

        item.appendChild(nameEl);
        item.appendChild(dataGroup);

        listContainer.appendChild(item);
    });
}

// =============================================================================
// THEME MODULE
// =============================================================================

/**
 * Membaca preferensi tema dari localStorage.
 * @returns {string|null} 'dark', 'light', atau null jika belum tersimpan.
 */
function loadThemePreference() {
    return localStorage.getItem(THEME_KEY);
}

/**
 * Menyimpan preferensi tema ke localStorage.
 * @param {string} theme - 'dark' atau 'light'
 * @returns {void}
 */
function saveThemePreference(theme) {
    localStorage.setItem(THEME_KEY, theme);
}

/**
 * Menerapkan tema ke elemen <body> tanpa toggle.
 * @param {string} theme - 'dark' atau 'light'
 * @returns {void}
 */
function applyTheme(theme) {
    if (theme === 'dark') {
        document.body.setAttribute('data-theme', 'dark');
    } else {
        document.body.removeAttribute('data-theme');
    }
}

/**
 * Mengaktifkan/menonaktifkan dark mode dan menyimpan preferensi.
 * @returns {void}
 */
function toggleTheme() {
    const isDark = document.body.getAttribute('data-theme') === 'dark';
    const newTheme = isDark ? 'light' : 'dark';
    applyTheme(newTheme);
    saveThemePreference(newTheme);
}

// =============================================================================
// EVENT WIRING & BOOTSTRAP
// =============================================================================

/**
 * Siklus render terpusat. Memperbarui seluruh UI berdasarkan state saat ini.
 * Satu-satunya titik manipulasi DOM — tidak ada pembaruan parsial di luar fungsi ini.
 * @returns {void}
 */
function updateUI() {
    renderList();
    renderTotal();
    renderBudget();
    renderChart();
    renderInsights();
    
    const countEl = document.getElementById('transaction-count');
    if (countEl) {
        countEl.textContent = 'Total Transaksi: ' + state.transactions.length;
    }
}

// =============================================================================
// EVENT LISTENERS
// =============================================================================

/**
 * Memasang semua event listener UI.
 * @returns {void}
 */
function setupEventListeners() {
    // Form submit — tambah transaksi
    const form = document.getElementById('transaction-form');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            const name     = document.getElementById('item-name').value;
            const amount   = document.getElementById('item-amount').value;
            const category = document.getElementById('item-category').value;
            addTransaction(name, amount, category);
        });
    }

    // Sort order change
    const sortSelect = document.getElementById('sort-order');
    if (sortSelect) {
        sortSelect.addEventListener('change', function() {
            sortOrder = this.value;
            updateUI();
        });
    }

    // Theme toggle
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }

    // Save budget
    const saveBudgetBtn = document.getElementById('save-budget-btn');
    if (saveBudgetBtn) {
        saveBudgetBtn.addEventListener('click', function() {
            const input = document.getElementById('budget-input');
            const val = parseFloat(input.value);
            if (!isNaN(val) && val >= 0) {
                budgetLimit = val;
                saveBudget(budgetLimit);
                updateUI();
            }
        });
    }

    // Search input filter
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            searchQuery = this.value;
            renderList();
        });
    }

    // Export CSV button
    const exportCsvBtn = document.getElementById('export-csv-btn');
    if (exportCsvBtn) {
        exportCsvBtn.addEventListener('click', exportToCSV);
    }
}

// =============================================================================
// INITIALIZATION
// =============================================================================

document.addEventListener('DOMContentLoaded', () => {
    state.transactions = loadData();
    budgetLimit = loadBudget();
    if (state.transactions.length === 0) {
        // Inisialisasi 10 data dummy yang realistis di kehidupan nyata
        const now = Date.now();
        state.transactions = [
            { id: '01', name: 'Makan Siang Nasi Padang', amount: 25000, category: 'Food' },
            { id: '02', name: 'Isi Bensin Pertalite Motor', amount: 20000, category: 'Transport' },
            { id: '03', name: 'Kopi Susu Gula Aren', amount: 18000, category: 'Food' },
            { id: '04', name: 'Tiket Bioskop Weekend', amount: 50000, category: 'Entertainment' },
            { id: '05', name: 'Obat Flu & Vitamin C', amount: 35000, category: 'Health' },
            { id: '06', name: 'Paket Data Internet 15GB', amount: 75000, category: 'Others' },
            { id: '07', name: 'Belanja Bulanan Supermarket', amount: 250000, category: 'Others' },
            { id: '08', name: 'Tarif KRL Commuter Line', amount: 12000, category: 'Transport' },
            { id: '09', name: 'Langganan Streaming Bulanan', amount: 54000, category: 'Entertainment' },
            { id: '10', name: 'Konsultasi Klinik Gigi', amount: 150000, category: 'Health' }
        ];
        saveData(state.transactions);
    }
    const savedTheme = loadThemePreference();
    if (savedTheme) {
        applyTheme(savedTheme);
    }
    initChart();
    updateUI();
    setupEventListeners();
});

