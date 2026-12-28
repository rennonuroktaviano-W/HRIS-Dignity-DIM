# HRIS Dignity DIM

Monorepo sistem informasi sumber daya manusia (HRIS) Dignity DIM, berisi aplikasi web dan mobile.

## Struktur

```text
├── web/       Aplikasi web Next.js
├── flutter/   Aplikasi mobile Flutter
└── docs/      Dokumentasi
```

Dependency setiap aplikasi dikelola terpisah dan keduanya dapat dijalankan sendiri.

## Teknologi

- Web: Next.js 16, React 19, TypeScript, Tailwind CSS 4
- Mobile: Flutter 3.47, Dart 3.13, paket `http`

## Kebutuhan instalasi

- Node.js dan npm
- Flutter SDK dan Android SDK
- macOS dan Xcode untuk build iOS

## Menjalankan web

```bash
cd web
npm install
npm run dev
```

## Menjalankan mobile

```bash
cd flutter
flutter pub get
flutter run
```

## Environment

Web memakai `web/.env.local`, dengan contoh di `web/.env.example`. Mobile memakai `--dart-define`. Rinciannya ada di [README web](web/README.md) dan [README mobile](flutter/README.md).

Backend dan database belum ditentukan.

## Panduan pengembangan

Lihat [docs/README.md](docs/README.md).
