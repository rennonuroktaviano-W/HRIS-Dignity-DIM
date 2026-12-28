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

Kalau `API_BASE_URL` diisi, login ditolak sampai API login disambungkan di `lib/features/auth/data/auth_service.dart`.

## Struktur `lib`

| Folder | Isi |
| --- | --- |
| `app` | Aplikasi utama, state, dan perpindahan halaman |
| `core` | Konfigurasi, tema, dan format tanggal |
| `features` | Login, beranda, absen, pengumuman, cuti, dan profil |
| `shared` | Model dan widget bersama, termasuk kartu karyawan dan animasi |
| `services` | Komunikasi dengan API |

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
