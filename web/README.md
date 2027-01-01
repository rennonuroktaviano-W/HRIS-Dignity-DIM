# Website Admin HRIS Dignity DIM

Website khusus admin dan HR, sekaligus API untuk aplikasi karyawan di `../flutter`. Dibuat dengan Next.js, TypeScript, App Router, dan Tailwind CSS.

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
| `NEXT_PUBLIC_SITE_URL` | Alamat web untuk metadata |
| `NEXT_PUBLIC_API_BASE_URL` | Alamat dasar API |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Koneksi MariaDB |
| `DB_SSL` | `true` untuk koneksi terenkripsi, `verify` agar sertifikat ikut diperiksa |
| `APP_ORIGINS` | Alamat aplikasi karyawan versi web yang boleh memakai API |
| `UPLOAD_DIR` | Folder selfie, foto profil, dan lampiran, bawaannya `storage/uploads` |

Nilai `NEXT_PUBLIC_` terlihat di browser dan dibaca saat build. Jangan isi dengan rahasia.

Tanpa `DB_SSL`, password dan data karyawan lewat jaringan tanpa enkripsi. Pakai hanya kalau API dan database berada di server yang sama atau di jaringan tertutup.

## Database

1. Jalankan file di folder `database` berurutan di database kosong.
2. Jalankan `npm run db:akun` untuk membuat perusahaan, titik kantor, dan akun. Ulangi untuk menambah karyawan.

Username dibuat dari nama depan, misalnya `budi`. Kalau sudah dipakai, ditambah nama belakang. HR bisa menggantinya di form karyawan.

Data karyawan lengkap diisi HR di web, lewat tombol Ubah di setiap bagian atau menu **Karyawan > Impor Excel**.

Untuk database yang dibuat sebelum 002 ada, jalankan juga `database/002_tanggal_bergabung_opsional.sql`. Perintah impor menawarkannya secara otomatis.

`database/003_admins_dan_superadmin.sql` membuat dua tabel dan wajib dijalankan sebelum versi ini dipakai:

- `admins`: akun yang boleh masuk ke web admin perusahaannya. Kolom `users.role` tidak dipakai lagi.
- `superadmin`: pemilik Dignity.

`database/004_sesi_superadmin.sql` menyimpan sesi pemilik Dignity. Setelah itu jalankan `npm run db:superadmin` untuk mengisi PIN 4 angka. Perintah yang sama mengganti PIN yang lupa dan membuka akun yang terkunci.

`database/005_profil_perusahaan.sql` menambah kolom profil dan logo di `companies`.

`database/006_struktur_perusahaan.sql` membuat tabel `departments`, `divisions`, dan `positions`, lalu mengisinya dari data karyawan yang sudah ada.

`database/007_like_komentar_pengumuman.sql` menambah pengaturan like dan komentar per pengumuman beserta tabelnya.

`database/008_departemen_di_dalam_divisi.sql` memindahkan departemen ke dalam divisi dan menandai jabatan BOD.

`database/009_pengajuan_resign.sql` membuat tabel `resignations` untuk pengajuan resign.

`database/010_peraturan_perusahaan.sql` membuat tabel `company_regulations` untuk dokumen peraturan.

`database/011_layanan_karyawan.sql` membuat tabel tiket HR, klaim medical, slip gaji, rencana kunjungan, dan target kinerja.

`database/012_dokumen_karyawan.sql` membuat tabel `employee_documents` untuk dokumen pribadi karyawan.

`database/013_warna_perusahaan.sql` menambah kolom `theme` di `companies` untuk warna aplikasi setiap perusahaan.

`database/014_foto_profil.sql` menambah kolom `picture` di `employees` untuk avatar atau foto profil.

`database/015_lampiran.sql` membuat tabel `attachments` untuk lampiran tiket HR dan resign.

`database/016_plan_route.sql` mengubah tabel rencana kunjungan menjadi `plans` untuk catatan rencana karyawan.

`database/017_laporan_kinerja.sql` membuat tabel `performance_reports` untuk hasil kerja yang dikirim karyawan.

`database/018_isi_peraturan.sql` membuat tabel `regulation_articles` untuk bab dan pasal, dan PDF menjadi opsional.

`database/019_persetujuan_head_divisi.sql` menambah kolom `send_to` di `leave_requests` untuk pengajuan ke HR atau head divisi.

`database/028_persetujuan_karyawan.sql` menambah kolom `approver_id` di `leave_requests` untuk pengajuan ke rekan kerja pilihan. Pilihan itu sudah diganti head pengganti, kolomnya hanya untuk pengajuan lama.

`database/020_lampiran_pengumuman.sql` mengizinkan lampiran di pengumuman.

`database/021_jam_kerja_di_absen.sql` menyimpan jam kerja di setiap absen, supaya hitungan terlambat tidak berubah saat jam kerja kantor diganti.

`database/022_notifikasi.sql` membuat tabel notifikasi dan perangkat penerimanya.

`database/023_push_android.sql` menambah jenis perangkat supaya APK juga bisa menerima notifikasi.

`database/024_payroll.sql` membuat tabel `payrolls` dan `payroll_items` untuk gaji per periode. Tabel `payslips` yang lama tidak dipakai lagi.

`database/025_garis_koordinasi.sql` membuat tabel `coordinations` untuk garis koordinasi di struktur.

`database/026_peminjaman_barang.sql` membuat tabel `facility_items` dan `facility_loans` untuk peminjaman barang kantor.

`database/029_unit_barang.sql` menambah data barang yang lengkap, tabel `facility_units` untuk nomor barang, serial number, warna, dan kondisi tiap unit, serta `facility_loan_units` untuk unit yang diserahkan. Barang lama tetap bisa dipinjam dengan stoknya, tetapi unitnya harus diisi sebelum diserahkan.

`database/030_head_pengganti.sql` menambah kolom `deputy_head_id` di `divisions` untuk head pengganti, yang memutuskan cuti dan izin saat head divisi tidak masuk.

`database/027_data_karyawan_lengkap.sql` membuat delapan tabel `employee_*` untuk data pribadi, alamat, keluarga, pendidikan, kontrak dan gaji, kenaikan gaji, aset, serta karyawan keluar.

## Notifikasi latar belakang

Jalankan `npm run push:kunci` sekali untuk mengisi `VAPID_PUBLIC_KEY` dan `VAPID_PRIVATE_KEY` di `.env.local`, lalu nyalakan ulang server. Tanpa kunci itu, notifikasi tetap ada di dalam aplikasi tetapi tidak dikirim saat aplikasi ditutup.

Untuk APK, isi `FIREBASE_KEY_FILE` di `.env.local` dengan alamat file kunci service account dari Firebase Console. Simpan filenya di luar Git, misalnya di `storage/kunci`.

Notifikasi dikirim lewat layanan push milik browser, dan lewat Firebase untuk APK. Pengumuman terjadwal dikirim oleh server yang sedang menyala, paling lambat satu menit setelah waktunya.

### Memindahkan karyawan dari HRIS lama

1. Ekspor tabel `employees` dari phpMyAdmin sebagai file SQL. Jangan simpan file itu di repo.
2. Jalankan `npm run db:impor -- "lokasi/file.sql"`. Tambahkan `--langsung --kode KODE --nama "Nama perusahaan"` untuk memakai semua isian bawaan.

Password lama tidak ikut dipindahkan. Password baru ditulis ke `storage/akun`. Bagikan ke karyawan, lalu hapus filenya.

Jatah cuti diatur di `/cuti/jatah` untuk tahun ini dan tahun depan. Jatah yang belum diisi dihitung 12 hari.

## Halaman admin

Masuk di `/login` memakai akun HR. Sesi berlaku 12 jam dan disimpan di cookie yang tidak bisa dibaca JavaScript.

| Alamat | Fungsi |
| --- | --- |
| `/dashboard` | Absen hari ini, pengajuan yang perlu dicek, dan kehadiran minggu lalu |
| `/karyawan` | Daftar, pencarian, dan menu kelola karyawan |
| `/karyawan/tambah` | Tambah karyawan, password dibuat otomatis |
| `/karyawan/{id}` | Detail, reset password, izin absen luar, nonaktifkan |
| `/karyawan/resign` | Pengajuan resign dan karyawan yang sudah keluar |
| `/struktur` | Struktur perusahaan dalam tiga mode (Pohon, Kota, Orbit), atur BOD, divisi, head divisi, departemen, jabatan, dan garis koordinasi |
| `/absen` | Absen semua karyawan per tanggal, termasuk yang belum absen |
| `/absen/{id}` | Selfie, waktu, dan lokasi absen, serta keputusan absen luar |
| `/absen/rekap` | Rekap setahun, sebulan, atau rentang tanggal lain, lengkap dengan grafik dan unduhan PDF |
| `/absen/rekap/{id}` | Rekap satu karyawan per hari |
| `/cuti` | Pengajuan cuti, izin, dan sakit |
| `/cuti/jatah` | Jatah cuti tiap karyawan atau semua sekaligus |
| `/cuti/{id}` | Detail, foto lampiran, dan keputusan pengajuan |
| `/layanan` | Ringkasan semua layanan dan kiriman yang belum dijawab |
| `/layanan/tiket` | Jawab tiket dari karyawan dan kunci percakapan yang sudah selesai. Kuncinya bisa dibuka lagi |
| `/layanan/medical` | Klaim biaya berobat, foto kuitansi, dan keputusannya |
| `/layanan/payroll` | Gaji setiap karyawan per periode, tanggal 21 sampai 20, berupa struk atau tabel. Bisa disalin dari periode lalu |
| `/layanan/payroll/[id]` | Atur gaji, rekening, penambah, dan pengurang. Slipnya baru terlihat karyawan setelah diterbitkan |
| `/layanan/dokumen` | Kelengkapan dokumen setiap karyawan. Filenya dibuka dari detail karyawan |
| `/layanan/plan-route` | Catatan rencana karyawan, hanya bisa dilihat |
| `/layanan/kinerja` | Target, pencapaian, dan hasil kerja yang dikirim karyawan |
| `/pengumuman` | Tulis, jadwalkan, ubah, dan hapus pengumuman |
| `/kantor` | Warna aplikasi, logo, dan profil perusahaan |
| `/kantor/peraturan` | Tulis peraturan per bab dan pasal, atau unggah PDF paling besar 8 MB |
| `/kantor/titik` | Titik kantor dan jarak absen di Google Maps |
| `/kantor/jadwal` | Jam kerja, zona waktu, dan hari libur |
| `/peminjaman` | Setujui atau tolak pinjaman, serahkan unit yang dipilih, dan terima kembali |
| `/peminjaman/riwayat` | Pinjaman yang sudah selesai, bisa diunduh sebagai CSV |
| `/peminjaman/barang` | Barang dan fasilitas yang bisa dipinjam, beserta stok dan kondisinya |
| `/peminjaman/barang/tambah` | Tambah barang beserta data tiap unitnya |
| `/peminjaman/barang/{id}` | Data lengkap barang, dan siapa yang memegang tiap unitnya |

Atasan karyawan otomatis mengikuti head divisinya di `/struktur`. Atasan yang dipilih manual hanya berlaku untuk head divisi, BOD, dan karyawan yang divisinya belum punya head.

HR hanya bisa melihat dan mengubah data perusahaannya. Setiap server action memeriksa sesi dan perusahaan lagi. Password baru hanya tampil sekali dan tidak tersimpan sebagai teks biasa.

## Halaman pemilik Dignity

Masuk di `/pemilik` memakai PIN 4 angka. Sesinya terpisah dari HR dan berlaku 12 jam. Setelah 5 kali salah, login terkunci 1 jam.

| Alamat | Fungsi |
| --- | --- |
| `/pemilik/klien` | Daftar dan pencarian perusahaan klien |
| `/pemilik/klien/tambah` | Buat perusahaan klien dan pilih warna awalnya |
| `/pemilik/klien/{id}` | Detail, reset password HR, nonaktifkan atau hapus permanen |
| `/pemilik/hr` | Daftar akun HR semua perusahaan dan reset password |
| `/pemilik/hr/tambah` | Buat akun HR untuk satu perusahaan |
| `/pemilik/pin` | Ubah PIN |

PIN 4 angka hanya punya 10.000 kemungkinan. Ganti PIN awal dan batasi akses ke `/pemilik` sebelum web dibuka ke internet.

## Berkas dan alamat

Selfie dan lampiran hanya bisa dibuka lewat sesi HR perusahaan yang sama. Peta di detail absen memakai OpenStreetMap, jadi titik lokasi absen dikirim ke sana saat halaman dibuka. Peta di titik kantor memakai Google Maps tanpa kunci API, jadi koordinat kantor dikirim ke Google. Aplikasi karyawan memakai peta yang sama saat karyawan berada di area kantor.

Isi `NEXT_PUBLIC_SITE_URL` dengan alamat `https://` saat dipasang di server, supaya cookie hanya dikirim lewat koneksi terenkripsi.

## API

Semua alamat diawali `/api/v1`. Selain login, setiap permintaan memakai header `Authorization: Bearer <token>`.

| Metode | Alamat | Fungsi |
| --- | --- | --- |
| POST | `/auth/login` | Masuk dan mendapat token 30 hari |
| POST | `/auth/logout` | Keluar |
| POST | `/auth/password` | Ubah password, perangkat lain ikut keluar |
| GET | `/me` | Data karyawan, jadwal, dan jam server |
| POST | `/me/avatar` | Pakai salah satu avatar di `public/avatars` |
| POST, DELETE | `/me/photo` | Unggah foto profil, atau kembali ke gambar awal |
| GET | `/photo/{id}` | Foto profil karyawan di perusahaan yang sama |
| GET | `/company` | Profil dan logo perusahaan |
| POST | `/attendance/location` | Cek jarak ke kantor, beserta titik kantornya |
| GET, POST | `/attendance` | Riwayat bulan ini, kirim absen dan selfie |
| GET, POST | `/leave` | Sisa cuti dan pengajuan, kirim pengajuan ke head divisi atau head pengganti. HR hanya kalau keduanya belum ada |
| POST | `/leave/team/{id}` | Keputusan head divisi atau head pengganti |
| GET, POST, DELETE | `/resign` | Riwayat, kirim, dan batalkan pengajuan resign |
| GET | `/regulations` | Bab dan pasal peraturan, serta tautan PDF yang berlaku satu jam |
| GET, POST | `/tickets` | Daftar tiket sendiri, buat tiket |
| GET | `/tickets/{id}` | Isi percakapan tiket |
| POST | `/tickets/{id}/messages` | Balas tiket |
| GET, POST | `/medical` | Klaim sendiri, kirim klaim dan foto kuitansi |
| DELETE | `/medical/{id}` | Batalkan klaim yang belum diputuskan |
| GET | `/payslips` | Slip gaji sendiri yang sudah terbit, dengan komponennya dan tautan PDF yang berlaku satu jam |
| GET | `/facilities` | Barang yang bisa dipinjam dan pinjaman sendiri |
| POST | `/facilities/loans` | Ajukan pinjaman |
| DELETE | `/facilities/loans/{id}` | Batalkan pinjaman yang barangnya belum diterima |
| GET, POST | `/documents` | Dokumen pribadi sendiri, unggah atau ganti (foto atau PDF, paling besar 8 MB) |
| DELETE | `/documents/{id}` | Hapus dokumen sendiri |
| GET, POST | `/plans` | Plan sendiri, tambah plan |
| POST, DELETE | `/plans/{id}` | Ubah atau hapus plan |
| POST | `/plans/{id}/status` | Tandai plan selesai atau belum |
| GET | `/performance` | Target, pencapaian, dan hasil kerja sendiri |
| POST | `/performance/reports` | Kirim hasil kerja untuk diperiksa HR |
| DELETE | `/performance/reports/{id}` | Tarik hasil kerja yang belum diperiksa |
| GET | `/announcements` | Pengumuman yang sudah terbit |
| POST | `/announcements/{id}/read` | Tandai sudah dibaca |
| POST | `/announcements/{id}/like` | Beri atau batalkan like |
| GET, POST | `/announcements/{id}/comments` | Baca dan kirim komentar |
| DELETE | `/announcements/{id}/comments/{id}` | Hapus komentar sendiri |

Akun terkunci 15 menit setelah 5 kali salah password. Selfie dan lampiran cuti harus berupa foto JPG, PNG, atau WebP, paling besar 5 MB. Tiket, resign, plan, dan hasil kerja menerima paling banyak 3 lampiran, foto sampai 5 MB atau PDF sampai 8 MB. Jarak, izin absen luar, jumlah hari cuti, dan sisa cuti selalu dihitung ulang di server.

Website ini meminta mesin pencari untuk tidak mengindeksnya. Itu bukan pengganti login.

## Struktur `src`

| Folder | Isi |
| --- | --- |
| `app` | Halaman, layout, dan metadata |
| `components` | Komponen antarmuka |
| `hooks` | React hooks |
| `services` | Komunikasi dengan API |
| `lib` | Konfigurasi aplikasi |
| `lib/server` | Database, login, dan aturan absen serta cuti |
| `lib/server/admin` | Sesi HR serta pengelolaan kantor, karyawan, absen, cuti, dan pengumuman |
| `types` | Tipe TypeScript bersama |
| `utils` | Fungsi bantu |

## Pemeriksaan

```bash
npm run lint
npm run build
```
