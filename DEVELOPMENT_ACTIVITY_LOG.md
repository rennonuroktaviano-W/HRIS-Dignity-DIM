# DEVELOPMENT ACTIVITY LOG

## 28 Desember 2026

### Project: HRIS Dignity DIM
**Modul/Halaman:** Starter monorepo web dan mobile

**Ringkasan:** Menyiapkan monorepo berisi aplikasi web Next.js dan aplikasi mobile Flutter beserta dokumentasinya.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Menambahkan aplikasi web Next.js dengan TypeScript dan App Router di folder `web`.
- [x] Menambahkan aplikasi mobile Flutter untuk Android dan iOS di folder `flutter` (build iOS belum diuji).
- [x] Menambahkan metadata SEO dan `robots.txt` pada web.
- [x] Menambahkan contoh konfigurasi environment web di `web/.env.example`.
- [x] Menambahkan pengujian beranda, tema, dan klien API pada Flutter.
- [x] Menambahkan README utama, README web, README mobile, dan panduan di `docs`.

#### UI Update
- [x] Menambahkan layout bersama dan halaman beranda web.
- [x] Menambahkan halaman 404 web.
- [x] Menambahkan halaman beranda mobile dengan tema terang dan gelap.

#### Logic Update
- [x] Menambahkan navigasi dan pengelolaan state tema pada Flutter.
- [ ] Menambahkan pemberitahuan saat koneksi internet web terputus (belum diuji langsung di browser).

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- [x] Menyiapkan klien API web di `web/src/services/api-client.ts` (belum dihubungkan ke backend).
- [x] Menyiapkan klien API mobile di `flutter/lib/services/api_client.dart` (belum dihubungkan ke backend).

**Commit terkait:**
- Menambahkan aplikasi web Next.js dengan struktur modular
- Menambahkan aplikasi mobile Flutter dengan struktur modular

### Project: HRIS Dignity DIM
**Modul/Halaman:** Pembagian aplikasi karyawan dan website admin

**Ringkasan:** Menyesuaikan starter agar Flutter dipakai karyawan (APK Android dan web untuk iPhone), sedangkan Next.js khusus admin dan HR.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Menambahkan platform web pada aplikasi Flutter di `flutter/web`.

#### UI Update
- [x] Mengubah nama dan deskripsi website Next.js menjadi website admin dan HR.
- [x] Mengatur nama, deskripsi, dan warna aplikasi karyawan versi web.

#### Logic Update
- [x] Menambahkan metadata `noindex` agar website admin tidak diindeks mesin pencari.

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- Tidak ada perubahan pada bagian ini.

**Commit terkait:**
- Menambahkan dukungan web pada aplikasi karyawan Flutter
- Menjadikan website Next.js khusus admin dan HR
