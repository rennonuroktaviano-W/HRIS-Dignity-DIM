# Mobile HRIS Dignity DIM

Aplikasi Android dan iOS dengan Flutter dan Dart.

## Menjalankan

```bash
flutter pub get
flutter run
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

Build iOS membutuhkan macOS dan Xcode.
