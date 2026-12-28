# HRIS Dignity DIM

Monorepo sistem informasi sumber daya manusia (HRIS) Dignity DIM, berisi website admin dan aplikasi karyawan.

## Pengguna

| Pengguna | Aplikasi | Folder |
| --- | --- | --- |
| Karyawan Android | Flutter APK | `flutter/` |
| Karyawan iPhone | Flutter web | `flutter/` |
| Admin dan HR | Website Next.js | `web/` |

## Struktur

```text
├── web/       Website admin dan HR (Next.js)
├── flutter/   Aplikasi karyawan (Flutter APK dan web)
└── docs/      Dokumentasi
```

Dependency setiap aplikasi dikelola terpisah dan keduanya dapat dijalankan sendiri.

## Teknologi

- Web: Next.js 16, React 19, TypeScript, Tailwind CSS 4
- Aplikasi karyawan: Flutter 3.47, Dart 3.13, paket `http`

## Kebutuhan instalasi

- Node.js dan npm
- Flutter SDK dan Android SDK
- Chrome untuk menjalankan Flutter web

## Menjalankan website admin

```bash
cd web
npm install
npm run dev
```

## Menjalankan aplikasi karyawan

```bash
cd flutter
flutter pub get
flutter run            # Android
flutter run -d chrome  # Web
```

## Environment

Web memakai `web/.env.local`, dengan contoh di `web/.env.example`. Aplikasi karyawan memakai `--dart-define`. Rinciannya ada di [README web](web/README.md) dan [README aplikasi karyawan](flutter/README.md).

Backend dan database belum ditentukan.

## Panduan pengembangan

Lihat [docs/README.md](docs/README.md).
