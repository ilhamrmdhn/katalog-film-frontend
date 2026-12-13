# Filmfolio Frontend (`katalog-film-frontend`)

Aplikasi web katalog, manajemen koleksi pribadi, dan eksplorasi film berbasis **React + Vite** yang terintegrasi dengan backend NestJS + PostgreSQL (`http://localhost:3000/films`) serta **TVMaze REST API**.

## Tech Stack
- React 19 + Vite 6
- Vitest 3 (Unit Testing)
- Lucide React Icons

## Cara Menjalankan
```bash
npm install
npm run dev
```
Untuk menjalankan unit test dan production preview:
```bash
npm test
npm run build
npm run preview
```

---

## Unit Testing (Vitest)

Tiga fungsi JavaScript murni diekstrak ke [`src/utils/filmUtils.js`](src/utils/filmUtils.js) dan diuji di [`src/utils/filmUtils.test.js`](src/utils/filmUtils.test.js) (9 test case menggunakan pola **Arrange–Act–Assert**, semua lulus).

### Kontrak Fungsi

1. **`hitungRingkasanFilm(daftarFilm)`**
   - **Seharusnya:** Menghitung `totalFilm`, `sudahDitonton`, `belumDitonton`, dan `rataRataRating` (1 angka desimal) dari array objek film.
   - **Tidak seharusnya:** Crash atau menghasilkan `NaN` saat menerima array kosong, nilai rating tidak valid, atau input non-array (harus mengembalikan nilai nol default).

2. **`validasiInputFilm(data)`**
   - **Seharusnya:** Mengembalikan `{ valid: true, error: null }` bila `judul` dan `sutradara` terisi, `tahun` integer antara `1900`–`2100`, dan `rating` angka antara `1`–`10`.
   - **Tidak seharusnya:** Meloloskan input kosong/hanya spasi, `tahun` di luar `1900`–`2100`, `rating` di luar `1`–`10`, atau input non-objek.

3. **`bersihkanSinopsis(html)`**
   - **Seharusnya:** Menghapus tag HTML dari sinopsis respons API dan merapikan spasi berlebih menjadi teks bersih.
   - **Tidak seharusnya:** Mengembalikan tag HTML mentah, string kosong, atau error saat input `null`/`undefined`/hanya berisi tag kosong (harus mengembalikan fallback `'Sinopsis tidak tersedia.'`).

---

## Audit & Optimisasi Performa (Lighthouse Mobile Incognito)

### Rekomendasi Teratas Audit Awal
1. **Render-blocking requests** (estimasi penghematan ~150 ms)
2. **Reduce unused JavaScript** (estimasi penghematan ~38 KiB)
3. **Avoid long main-thread tasks** (2 *long tasks*) & **Network dependency tree**

### Optimisasi yang Diterapkan
1. **Menghindari render ulang berlebih & Code-Splitting:**
   - Menggunakan `useMemo` dan `React.memo` pada `RingkasanFilm.jsx`, `React.memo` pada `KartuFilm.jsx`, serta `useCallback` pada handler CRUD di `App.jsx`.
   - Memisahkan tab `RekomendasiFilmAPI.jsx` menggunakan `React.lazy` dan `Suspense` agar kode fitur eksplorasi API hanya dimuat saat tab dibuka.
2. **Debouncing Input Pencarian (400 ms):**
   - Menambahkan *debounce* 400 ms (`setTimeout`/`clearTimeout`) pada input pencarian di `RekomendasiFilmAPI.jsx` agar tidak menembak API TVMaze di setiap ketikan tombol.

### Perbandingan Sebelum vs Sesudah Optimisasi

| Metrik (Lighthouse Mobile Incognito) | Sebelum | Sesudah |
| :--- | :--- | :--- |
| **Performance Score** | **100** | **100** |
| First Contentful Paint (FCP) | 0.8 s | 0.8 s |
| Largest Contentful Paint (LCP) | 0.8 s | 0.8 s |
| Total Blocking Time (TBT) | 0 ms | 0 ms |
| Cumulative Layout Shift (CLS) | 0 | 0 |
| Speed Index (SI) | 0.8 s | 0.8 s |
| **Reduce unused JavaScript** | 38 KiB | **37 KiB** |
| **Main JS Bundle (`dist/assets/index-*.js`)** | 246.99 kB (`75.83 kB` gzip) | **243.97 kB** (`75.44 kB` gzip) + lazy chunk `4.77 kB` |

**Penjelasan dampak:** *Code-splitting* dengan `React.lazy` langsung mengurangi ukuran bundle JavaScript awal dan menurunkan estimasi *unused JavaScript* pada halaman utama (38 KiB → 37 KiB). Skor Lighthouse tetap maksimal di angka **100**, sedangkan `React.memo`, `useMemo`, `useCallback`, dan *debouncing* 400 ms memberikan dampak paling besar saat **interaksi runtime** dengan mencegah *re-render* kartu yang tidak berubah dan menekan jumlah *request* jaringan saat mengetik pencarian.

---

## Dokumentasi Screenshot

### 1. Hasil Unit Test (Vitest — 9 Passed)
![Unit Test Vitest](docs/screenshots/01-unit-test-vitest.png)

### 2. Audit Lighthouse Sebelum Optimisasi (Mobile Incognito)
![Lighthouse Sebelum Score](docs/screenshots/02-lighthouse-sebelum-score.png)
![Lighthouse Sebelum Insights](docs/screenshots/03-lighthouse-sebelum-insights.png)

### 3. Audit Lighthouse Sesudah Optimisasi (Mobile Incognito)
![Lighthouse Sesudah Score](docs/screenshots/04-lighthouse-sesudah-score.png)
![Lighthouse Sesudah Insights](docs/screenshots/05-lighthouse-sesudah-insights.png)

### 4. Tampilan Aplikasi (Desktop & Mobile)
![Tampilan Desktop](docs/screenshots/06-tampilan-desktop.png)
![Tampilan Mobile](docs/screenshots/07-tampilan-mobile.png)
