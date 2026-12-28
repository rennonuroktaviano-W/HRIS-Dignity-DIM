# Web HRIS Dignity DIM

Aplikasi web dengan Next.js, TypeScript, App Router, dan Tailwind CSS.

## Menjalankan

```bash
npm install
npm run dev
```

Buka http://localhost:3000.

## Environment

Salin `.env.example` menjadi `.env.local`.

| Variabel | Fungsi |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Alamat web untuk metadata SEO |
| `NEXT_PUBLIC_API_BASE_URL` | Alamat dasar API |

Kedua nilai ini terlihat di browser dan dibaca saat build. Jangan isi dengan rahasia.

## Struktur `src`

| Folder | Isi |
| --- | --- |
| `app` | Halaman, layout, dan metadata |
| `components` | Komponen antarmuka |
| `hooks` | React hooks |
| `services` | Komunikasi dengan API |
| `lib` | Konfigurasi aplikasi |
| `types` | Tipe TypeScript bersama |
| `utils` | Fungsi bantu |

## Pemeriksaan

```bash
npm run lint
npm run build
```
