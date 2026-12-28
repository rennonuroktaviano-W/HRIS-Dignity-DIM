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
flutter run --dart-define=API_BASE_URL=https://alamat-api
```

Nilai `--dart-define` ikut tersimpan di aplikasi. Jangan isi dengan rahasia.

## Mode contoh

Selama `API_BASE_URL` kosong, aplikasi memakai data contoh:

- Login menerima kode perusahaan, nama, dan password apa saja.
- Password `salah` menampilkan keadaan login gagal.
- Absen dan pengajuan cuti hilang saat aplikasi ditutup.

- Titik kantor memakai lokasi pertama saat absen, jadi hasilnya selalu di area kantor.

Kode perusahaan khusus untuk mencoba absen luar kantor:

| Kode | Keadaan |
| --- | --- |
| `LUAR` | Di luar area, diizinkan HR |
| `TOLAK` | Di luar area, belum diizinkan HR |

Kalau `API_BASE_URL` diisi, login ditolak sampai API login disambungkan di `lib/features/auth/data/auth_service.dart`.

## Absen dengan lokasi dan selfie

1. Lokasi dicek. Absen kantor berlaku sampai 100 meter dari titik kantor.
2. Karyawan yang diizinkan HR bisa absen dari luar untuk kerja lapangan atau WFH.
3. Selfie diambil dengan kamera depan, lalu diperiksa sebelum dikirim.

Hasil cek lokasi berlaku 10 menit. Jam absen memakai waktu selfie diambil. Foto dan lokasi belum dikirim ke mana pun karena server belum ada.

Lokasi palsu hanya terdeteksi di Android. Server tetap perlu memeriksa jarak, waktu, dan izin absen luar.

Versi web hanya bisa memakai kamera dan lokasi di alamat HTTPS atau `localhost`.

## Struktur `lib`

| Folder | Isi |
| --- | --- |
| `app` | Aplikasi utama, state, dan perpindahan halaman |
| `core` | Konfigurasi, tema, dan format tanggal |
| `features` | Login, beranda, absen, pengumuman, cuti, dan profil |
| `shared` | Model dan widget bersama, termasuk kartu karyawan dan animasi |
| `services` | API, lokasi, dan kamera |

State memakai `ChangeNotifier` bawaan Flutter. Animasi mati saat pengguna mengaktifkan pengurangan gerakan di perangkatnya.

Font Plus Jakarta Sans berlisensi OFL, lihat `assets/fonts/OFL.txt`.

## Pemeriksaan

```bash
flutter analyze
flutter test
```

## Build

```bash
flutter build apk --release
flutter build web --release
```

APK release masih memakai kunci debug. Siapkan kunci rilis sebelum dibagikan.

Versi web harus dipasang di alamat HTTPS, dan backend harus mengizinkan alamat itu melalui CORS. Pengguna iPhone dapat memasangnya lewat Safari, menu Bagikan, lalu Tambah ke Layar Utama.

Folder `ios` tetap ada sesuai standar struktur, tetapi aplikasi iOS native tidak direncanakan.
