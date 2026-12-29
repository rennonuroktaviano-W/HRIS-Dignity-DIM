# Aplikasi Karyawan Dignity HRIS

Satu kode Flutter untuk karyawan:

- Pengguna Android memakai APK.
- Pengguna iPhone memakai versi web melalui browser.

## Menjalankan

```bash
flutter pub get
flutter run
```

Menjalankan versi web:

```bash
flutter run -d chrome
```

Untuk menghubungkan API:

```bash
flutter run --dart-define=API_BASE_URL=https://alamat-api/api/v1
```

API ada di folder `../web`. Untuk komputer sendiri, alamatnya `http://localhost:3000/api/v1`.

Nilai `--dart-define` ikut tersimpan di aplikasi. Jangan isi dengan rahasia.

## Mode contoh

Hanya untuk pengembangan. Selama `API_BASE_URL` kosong di `flutter run`, aplikasi memakai data contoh:

- Login menerima kode perusahaan, nama, dan password apa saja.
- Password `salah` menampilkan keadaan login gagal.
- Absen dan pengajuan cuti hilang saat aplikasi ditutup.
- Titik kantor memakai lokasi pertama saat absen, jadi hasilnya selalu di area kantor.

Kode perusahaan khusus untuk mencoba absen luar kantor:

| Kode | Keadaan |
| --- | --- |
| `LUAR` | Di luar area, diizinkan HR |
| `TOLAK` | Di luar area, belum diizinkan HR |

Kode `HEAD` membuka layar persetujuan cuti untuk head divisi.

## Mode server

Kalau `API_BASE_URL` diisi, semua data berasal dari API. Token login disimpan di penyimpanan aman perangkat, jadi karyawan tidak perlu login setiap membuka aplikasi. Data dimuat ulang saat pindah tab, saat aplikasi dibuka lagi, dan saat halaman ditarik ke bawah.

Jam di aplikasi mengikuti jam server, bukan jam HP.

## Notifikasi

Semua kabar ada di lonceng kanan atas beranda. Angka di navbar dan di setiap layanan menunjukkan hal yang belum dilihat, dan hilang setelah fiturnya dibuka.

Selama aplikasi terbuka, kabar baru dicek setiap menit. Notifikasi juga masuk saat aplikasi ditutup setelah karyawan menekan "Nyalakan notifikasi".

Syarat di versi web:

- Alamatnya HTTPS atau `localhost`.
- Kunci pengirim sudah dibuat di server, lihat `../web/README.md`.
- Di iPhone, aplikasinya sudah dipasang ke Layar Utama.

Syarat di APK:

- `android/app/google-services.json` dari Firebase Console sudah ada saat APK dibangun. File ini tidak disimpan di Git.
- `FIREBASE_KEY_FILE` sudah diisi di server.
- HP memiliki layanan Google.

## Absen dengan lokasi dan selfie

1. Lokasi dicek. Absen kantor berlaku sampai jarak yang diatur HR. Di dalam area, aplikasi menampilkan Google Maps dengan lingkaran area absen.
2. Karyawan yang diizinkan HR bisa absen dari luar untuk kerja lapangan atau WFH.
3. Selfie diambil dengan kamera depan, lalu diperiksa sebelum dikirim.
4. Lampiran cuti dan izin hanya berupa foto dari kamera atau galeri. Foto dikecilkan sebelum dikirim.

Hasil cek lokasi berlaku 10 menit. Jam absen memakai waktu selfie diambil.

Lokasi palsu hanya terdeteksi di Android. Server memeriksa ulang jarak, umur selfie, dan izin absen luar.

Versi web hanya bisa memakai kamera dan lokasi di alamat HTTPS atau `localhost`.

## Struktur `lib`

| Folder | Isi |
| --- | --- |
| `app` | Aplikasi utama, state, dan perpindahan halaman |
| `core` | Konfigurasi, tema, dan format tanggal |
| `features` | Login, beranda, absen, pengumuman, cuti, profil, dan semua layanan karyawan |
| `shared` | Model dan widget bersama, termasuk kartu karyawan dan animasi |
| `services` | API, data contoh, token, lokasi, dan kamera |

State memakai `ChangeNotifier` bawaan Flutter. Animasi mati saat pengguna mengaktifkan pengurangan gerakan di perangkatnya.

Font Plus Jakarta Sans dan Bricolage Grotesque berlisensi OFL, lihat `assets/fonts/OFL.txt` dan `assets/fonts/BricolageGrotesque-OFL.txt`.

## Pemeriksaan

```bash
flutter analyze
flutter test
```

## Build

```bash
flutter build apk --release
flutter build web --release --base-href /app/
```

Tanpa `API_BASE_URL`, versi rilis tersambung ke `https://hris.mabdeswa.co.id/api/v1` dan tidak pernah memakai data contoh. Untuk server lain, tambahkan `--dart-define=API_BASE_URL=...`.

`--base-href /app/` wajib untuk versi web di server, karena alamatnya `https://hris.mabdeswa.co.id/app/`.

APK release masih memakai kunci debug. Siapkan kunci rilis sebelum dibagikan.

Versi web harus dipasang di alamat HTTPS, dan backend harus mengizinkan alamat itu melalui CORS. Pengguna iPhone dapat memasangnya lewat Safari, menu Bagikan, lalu Tambah ke Layar Utama.

Folder `ios` tetap ada sesuai standar struktur, tetapi aplikasi iOS native tidak direncanakan.
