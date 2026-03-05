# PLTD IMMANUEL - Mobile Billing System

Proyek ini dirancang untuk manajemen penagihan listrik (PLTD) yang dioptimalkan untuk perangkat mobile dan dapat dijalankan di aplikasi **KSWEB** (Android).

## Struktur Proyek

- `/src`: Kode sumber React (TypeScript). Gunakan ini untuk pengembangan.
- `/dist`: Hasil build siap pakai (HTML, CSS, JS). Copy isi folder ini ke `htdocs` KSWEB.
- `/server.ts`: Backend Node.js (Express) yang terhubung ke MySQL.
- `/schema.sql`: File SQL untuk membuat struktur database di MySQL/phpMyAdmin.
- `/php`: Contoh API menggunakan PHP jika Anda tidak ingin menggunakan Node.js.

## Cara Instalasi di KSWEB (Android)

### 1. Persiapan Database
1. Buka **phpMyAdmin** di KSWEB.
2. Buat database baru bernama `pltd_db`.
3. Import file `schema.sql` yang ada di root direktori proyek ini.

### 2. Konfigurasi Server (Node.js)
1. Pastikan fitur Node.js aktif di KSWEB.
2. Buat file `.env` di folder proyek dan isi dengan kredensial MySQL Anda:
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD= (kosongkan jika default)
   DB_NAME=pltd_db
   DB_PORT=3306
   ```
3. Jalankan perintah:
   ```bash
   npm install
   npm run dev
   ```

### 3. Akses Aplikasi
Buka browser di HP Anda dan akses:
`http://localhost:3000`

## Akun Login Default
- **Admin**: `admin` / `123456`
- **Collector**: `yosua.col` / `123456`
- **Customer**: `siprus.pltd` / `123456`

## Fitur Utama
- Manajemen Pelanggan & Jalur
- Pembuatan Tagihan Otomatis per Bulan
- Cetak Slip Tagihan (A4/F4) & Thermal
- Unduh PDF
- Laporan Harian & Tunggakan
