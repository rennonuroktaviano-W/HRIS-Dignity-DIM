# Aplikasi Karyawan HRIS Dignity DIM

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

## Struktur `lib`

| Folder | Isi |
| --- | --- |
| `app` | Aplikasi utama, navigasi, dan state tema |
| `core` | Konfigurasi dan tema |
| `features` | Fitur, satu folder per fitur |
| `shared` | Widget bersama |
| `services` | Komunikasi dengan API |

State memakai `ValueNotifier` bawaan Flutter.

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
