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

### Project: HRIS Dignity DIM
**Modul/Halaman:** Aplikasi karyawan Flutter (login, absen, pengumuman, cuti/izin, profil)

**Ringkasan:** Membuat semua halaman aplikasi karyawan sesuai kanvas desain, lengkap dengan animasi. Aplikasi masih memakai data contoh karena backend belum tersedia.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Menambahkan logo dan ikon aplikasi Dignity HRIS untuk Android dan web.
- [x] Menambahkan font Plus Jakarta Sans beserta lisensinya di `flutter/assets/fonts`.
- [x] Menambahkan halaman login dan login berhasil.
- [x] Menambahkan halaman absen dan riwayat absen.
- [x] Menambahkan halaman pengumuman dan detail pengumuman.
- [x] Menambahkan halaman cuti/izin, form pengajuan, dan pengajuan terkirim.
- [x] Menambahkan halaman profil dan ubah password.
- [x] Menambahkan pengujian alur aplikasi, layar kecil, teks besar, dan layar lebar.

#### UI Update
- [x] Menerapkan warna dari logo pada tema aplikasi.
- [x] Menambahkan tumpukan kartu karyawan yang bisa digeser dan berputar.
- [x] Menambahkan animasi perpindahan halaman, tombol, dan kemunculan isi.
- [x] Menghapus tema gelap dan halaman beranda sementara dari starter.

#### Logic Update
- [x] Menambahkan pencatatan absen masuk dan pulang, termasuk konfirmasi pulang lebih awal.
- [x] Menambahkan status terlambat untuk absen setelah pukul 08.00.
- [x] Menambahkan perhitungan hari kerja dan sisa cuti pada pengajuan.
- [x] Menambahkan pemeriksaan isian login, cuti, dan ubah password.

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- Tidak ada perubahan pada bagian ini.

**Commit terkait:**
- Menambahkan logo dan ikon aplikasi Dignity HRIS
- Membuat halaman aplikasi karyawan dengan animasi

### Project: HRIS Dignity DIM
**Modul/Halaman:** Absen dengan lokasi dan selfie pada aplikasi karyawan Flutter

**Ringkasan:** Menambahkan pengecekan lokasi dan selfie pada absen masuk dan pulang, serta absen luar kantor untuk karyawan yang diizinkan HR. Data masih contoh karena backend belum tersedia.

#### Fixed
- [x] Memperbaiki build APK yang gagal karena cache Kotlin di drive berbeda.

#### Add
- [x] Menambahkan halaman cek lokasi, ambil selfie, dan periksa selfie.
- [x] Menambahkan halaman absen luar kantor untuk kerja lapangan dan kerja dari rumah.
- [x] Menambahkan halaman kendala izin lokasi dan kamera.
- [x] Menambahkan pengujian alur absen kantor, luar kantor, izin ditolak, dan waktu habis.

#### UI Update
- [x] Menambahkan animasi radar lokasi, bingkai kamera, dan tumpukan foto.
- [x] Menampilkan keterangan absen luar kantor pada riwayat absen.

#### Logic Update
- [x] Membatasi absen kantor sampai 100 meter dari titik kantor.
- [x] Membatasi absen luar kantor hanya untuk karyawan yang diizinkan HR.
- [x] Membatasi hasil cek lokasi selama 10 menit.

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- [x] Menambahkan paket `geolocator` dan `camera` untuk Android dan web.

**Commit terkait:**
- Menambahkan absen dengan lokasi dan selfie

### Project: HRIS Dignity DIM
**Modul/Halaman:** Rancangan database HRIS v2

**Ringkasan:** Merancang tabel awal dari kebutuhan aplikasi karyawan dan membuatnya di database `hris_v2`. Aplikasi belum tersambung ke database.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Menambahkan rancangan tabel di `web/database/001_tabel_awal.sql`.

#### UI Update
- Tidak ada perubahan pada bagian ini.

#### Logic Update
- Tidak ada perubahan pada bagian ini.

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- [x] Membuat 12 tabel kosong untuk perusahaan, karyawan, login, absen, cuti, dan pengumuman.
- [x] Menguji penolakan data absen ganda, nama login ganda, dan tanggal cuti terbalik.

#### Integration Update
- Tidak ada perubahan pada bagian ini.

**Commit terkait:**
- Menambahkan rancangan tabel HRIS v2

### Project: HRIS Dignity DIM
**Modul/Halaman:** Sambungan aplikasi karyawan ke database HRIS v2

**Ringkasan:** Membuat API di Next.js dan menyambungkan semua fitur aplikasi karyawan ke database. Alur login sampai absen diuji dengan database percobaan.

#### Fixed
- [x] Memperbaiki halaman pengumuman agar tidak gagal saat belum ada pengumuman.

#### Add
- [x] Menambahkan perintah `npm run db:akun` untuk membuat perusahaan, titik kantor, dan akun karyawan.
- [x] Menambahkan lampiran foto atau PDF pada pengajuan cuti.

#### UI Update
- [x] Menambahkan tanda proses, pesan kesalahan server, dan tarik ke bawah untuk memuat ulang.
- [x] Menampilkan tanda pengumuman baru serta status dan catatan HR pada pengajuan.

#### Logic Update
- [x] Melanjutkan login tanpa mengisi ulang data dan kembali ke login saat sesi berakhir.
- [x] Memakai jam, jadwal, hari libur, dan jatah cuti dari server.

#### Backend Update
- [x] Membuat API login, absen, cuti, pengumuman, dan ubah password.
- [x] Memeriksa ulang jarak, izin absen luar, absen ganda, dan sisa cuti di server.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- [x] Menyambungkan API ke database MariaDB `hris_v2`.
- [x] Menyambungkan aplikasi Flutter ke API.

**Commit terkait:**
- Menambahkan API karyawan ke database HRIS v2
- Menyambungkan aplikasi karyawan ke API

### Project: HRIS Dignity DIM
**Modul/Halaman:** Pemindahan karyawan dari HRIS lama

**Ringkasan:** Membuat perintah untuk merapikan dan memindahkan karyawan dari file ekspor HRIS lama. Perintah diuji di database percobaan dan belum dijalankan di `hris_v2`.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Menambahkan perintah `npm run db:impor` untuk memindahkan karyawan aktif per perusahaan.

#### UI Update
- [x] Menampilkan "Belum diatur" di profil saat tanggal bergabung kosong.

#### Logic Update
- [x] Merapikan nama, menyaring akun nonaktif dan akun percobaan, serta membuat password baru.

#### Backend Update
- [x] Mengizinkan tanggal bergabung kosong pada data profil.

#### Database Update
- [x] Menambahkan berkas perubahan agar tanggal bergabung boleh kosong, belum diterapkan di `hris_v2`.

#### Integration Update
- Tidak ada perubahan pada bagian ini.

**Commit terkait:**
- Menambahkan impor karyawan dari HRIS lama

### Project: HRIS Dignity DIM
**Modul/Halaman:** Pengisian karyawan di HRIS v2

**Ringkasan:** Memasukkan karyawan aktif dari HRIS lama ke `hris_v2`. Titik kantor belum diisi, jadi absen belum bisa dipakai.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Menambahkan pilihan impor tanpa tanya jawab.

#### UI Update
- Tidak ada perubahan pada bagian ini.

#### Logic Update
- [x] Mengizinkan titik kantor diisi belakangan.

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- [x] Mengizinkan tanggal bergabung kosong di `hris_v2`.
- [x] Memasukkan 1 perusahaan dan 28 karyawan beserta akunnya ke `hris_v2`.

#### Integration Update
- [x] Menguji login, riwayat absen, cuti, dan pengumuman dengan data di `hris_v2`.

**Commit terkait:**
- Mengizinkan impor karyawan tanpa titik kantor

### Project: HRIS Dignity DIM
**Modul/Halaman:** Web admin: login HR, kantor, dan karyawan

**Ringkasan:** Membuat web admin tahap pertama untuk HR perusahaan, tersambung ke database tanpa mengubah tabel.

#### Fixed
- [x] Mencegah isian formulir lama muncul lagi saat halaman dibuka ulang.

#### Add
- [x] Menambahkan login HR dengan sesi 12 jam.
- [x] Menambahkan halaman kantor untuk mengisi titik dan jarak absen.
- [x] Menambahkan daftar, pencarian, detail, tambah, dan ubah karyawan.
- [x] Menambahkan reset password yang hanya tampil sekali.
- [x] Menambahkan pembuatan akun untuk karyawan yang belum punya akun.

#### UI Update
- [x] Menerapkan desain web admin untuk layar komputer dan HP.

#### Logic Update
- [x] Mengeluarkan karyawan dari semua perangkat saat password di-reset atau akun dinonaktifkan.
- [x] Mencegah HR menonaktifkan akun atau mencabut akses HR miliknya sendiri.

#### Backend Update
- [x] Membatasi semua data dan perubahan pada perusahaan HR yang login.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- [x] Menguji titik kantor, izin absen luar, dan password baru sampai terbaca oleh API aplikasi karyawan.

**Commit terkait:**
- Menambahkan web admin untuk kantor dan karyawan

### Project: HRIS Dignity DIM
**Modul/Halaman:** Password akun karyawan

**Ringkasan:** Mengganti bentuk password buatan sistem menjadi 8 angka acak supaya mudah dibaca dan diketik.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- Tidak ada perubahan pada bagian ini.

#### UI Update
- Tidak ada perubahan pada bagian ini.

#### Logic Update
- [x] Membuat password 8 angka acak untuk akun baru, reset password, dan impor.

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- [x] Mengganti password 27 akun di `hris_v2` dengan angka acak dan mencocokkannya satu per satu.

#### Integration Update
- [x] Menguji login API dengan password baru.

**Commit terkait:**
- Memakai angka acak untuk password akun

### Project: HRIS Dignity DIM
**Modul/Halaman:** Login aplikasi karyawan dan web admin

**Ringkasan:** Membuat login lebih mudah: isian yang tersalin dengan kutip atau spasi tetap diterima, dan pesan kesalahannya lebih jelas.

#### Fixed
- [x] Menerima kode, nama, dan password yang tersalin bersama tanda kutip atau spasi.
- [x] Mengganti contoh kode perusahaan yang menyesatkan di kolom login.

#### Add
- Tidak ada perubahan pada bagian ini.

#### UI Update
- [x] Membedakan pesan kode perusahaan yang tidak dikenal dengan nama atau password yang salah.

#### Logic Update
- [x] Mengizinkan kode perusahaan ditulis tanpa tanda hubung.
- [x] Menulis daftar password hasil impor tanpa tanda kutip.

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- [x] Menguji login 27 akun di `hris_v2` lewat API.

**Commit terkait:**
- Memperjelas pesan login dan menerima isian hasil salinan

### Project: HRIS Dignity DIM
**Modul/Halaman:** Absen dan cuti di web admin, lampiran di aplikasi karyawan

**Ringkasan:** Menambahkan halaman absen dan cuti untuk HR, lengkap dengan foto, lokasi, dan keputusan. Lampiran pengajuan sekarang hanya bisa berupa foto.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Daftar absen per tanggal dengan foto, jam, lokasi, status, pencarian, dan penyaringan.
- [x] Detail absen dengan selfie, waktu, koordinat, akurasi GPS, jarak ke kantor, dan peta.
- [x] Daftar dan detail cuti, izin, dan sakit beserta foto lampirannya.
- [x] Tombol setujui dan tolak untuk absen luar serta pengajuan cuti.

#### UI Update
- [x] Menampilkan jumlah yang menunggu keputusan di menu admin.
- [x] Menampilkan pilihan kamera atau galeri dan pratinjau foto di formulir cuti.

#### Logic Update
- [x] Mengecilkan foto lampiran sebelum dikirim.
- [x] Mewajibkan alasan saat HR menolak.

#### Backend Update
- [x] Menolak lampiran selain foto JPG, PNG, atau WebP.
- [x] Membatasi foto karyawan hanya untuk HR di perusahaan yang sama.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- [x] Menguji pengajuan dengan foto dari aplikasi Flutter web sampai keputusan HR di database percobaan.

**Commit terkait:**
- Menambahkan halaman absen dan cuti di web admin

### Project: HRIS Dignity DIM
**Modul/Halaman:** Detail absen di web admin

**Ringkasan:** Peta lokasi absen masuk dan pulang langsung tampil saat halaman dibuka.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- Tidak ada perubahan pada bagian ini.

#### UI Update
- [x] Menampilkan peta langsung tanpa tombol buka dan tutup.

#### Logic Update
- Tidak ada perubahan pada bagian ini.

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- Tidak ada perubahan pada bagian ini.

**Commit terkait:**
- Menampilkan peta absen secara langsung

### Project: HRIS Dignity DIM
**Modul/Halaman:** Pengumuman dan rekap absen di web admin

**Ringkasan:** HR bisa mengelola pengumuman untuk aplikasi karyawan dan mengunduh rekap absen bulanan.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Daftar pengumuman dengan status terbit, terjadwal, atau draf, serta jumlah pembaca.
- [x] Formulir tulis, ubah, jadwalkan, dan hapus pengumuman dengan pratinjau.
- [x] Rekap absen per bulan untuk setiap karyawan.
- [x] Unduhan Excel berisi rekap dan catatan harian.

#### UI Update
- [x] Menambahkan menu Pengumuman dan tombol Rekap bulanan.

#### Logic Update
- [x] Menghitung tidak absen dari hari kerja yang sudah lewat, sejak karyawan terdaftar.

#### Backend Update
- [x] Membatasi pengumuman dan rekap hanya untuk HR di perusahaan yang sama.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- [x] Menguji pengumuman dari web admin sampai tampil di API aplikasi, di database percobaan.

**Commit terkait:**
- Menambahkan pengumuman dan rekap absen bulanan

### Project: HRIS Dignity DIM
**Modul/Halaman:** Database dan akses web admin

**Ringkasan:** Memisahkan data admin perusahaan dan pemilik Dignity ke tabel sendiri.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- Tidak ada perubahan pada bagian ini.

#### UI Update
- Tidak ada perubahan pada bagian ini.

#### Logic Update
- [x] Menentukan akses web admin dari tabel `admins`, bukan dari kolom `users.role`.

#### Backend Update
- [x] Menyesuaikan tambah karyawan, ubah data, dan skrip impor dengan tabel `admins`.

#### Database Update
- [x] Membuat tabel `admins` di `hris_v2` dan memindahkan akun HR yang sudah ada.
- [x] Membuat tabel `superadmin` di `hris_v2`, masih kosong.

#### Integration Update
- [x] Menguji pemberian dan pencabutan akses HR di database percobaan, serta login HR di `hris_v2`.

**Commit terkait:**
- Memisahkan admin dan superadmin ke tabel sendiri

### Project: HRIS Dignity DIM
**Modul/Halaman:** Halaman pemilik Dignity

**Ringkasan:** Pemilik Dignity bisa masuk memakai PIN dan mengelola perusahaan klien.

#### Fixed
- [x] Menutup celah banyak tebakan password atau PIN bersamaan yang bisa melewati kunci akun.

#### Add
- [x] Halaman login pemilik dengan PIN 4 angka di `/pemilik`.
- [x] Daftar, pencarian, tambah, dan ubah perusahaan klien beserta akun HR pertamanya.
- [x] Reset password HR klien, serta nonaktifkan dan aktifkan klien.
- [x] Halaman ubah PIN dan perintah `npm run db:superadmin` untuk PIN yang lupa.

#### UI Update
- [x] Memakai kerangka menu yang sama untuk HR dan pemilik.
- [x] Merapikan garis fokus ganda di kolom isian.

#### Logic Update
- [x] Mengunci login pemilik selama 1 jam setelah 5 kali salah.

#### Backend Update
- [x] Memisahkan sesi pemilik dari sesi HR dan karyawan.

#### Database Update
- [x] Membuat tabel `superadmin_sessions` dan mengisi akun pemilik di `hris_v2`.

#### Integration Update
- [x] Menguji klien baru dari halaman pemilik sampai HR-nya bisa masuk, di database percobaan.
- [x] Memeriksa login pemilik, HR, dan karyawan di `hris_v2`.

**Commit terkait:**
- Menambahkan halaman pemilik untuk mengelola klien

### Project: HRIS Dignity DIM
**Modul/Halaman:** Halaman pemilik Dignity

**Ringkasan:** Login pemilik memakai tombol PIN, dan pengelolaan perusahaan dipisah dari akun HR.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Layar PIN dengan tombol angka, bisa juga diketik lewat keyboard.
- [x] Menu Akun HR untuk membuat akun, mencari, dan reset password HR semua perusahaan.
- [x] Hapus perusahaan secara permanen setelah mengetik kode perusahaannya.

#### UI Update
- [x] Mengganti menu Klien menjadi Perusahaan dan memisahkan formulir akun HR.

#### Logic Update
- [x] Mengirim PIN otomatis setelah angka keempat.

#### Backend Update
- [x] Menghapus karyawan, akun, absen, cuti, pengumuman, dan foto bersama perusahaannya.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- [x] Menguji pembuatan sampai penghapusan perusahaan di database percobaan, data perusahaan lain tetap utuh.

**Commit terkait:**
- Menambahkan tombol PIN, menu akun HR, dan hapus perusahaan

### Project: HRIS Dignity DIM
**Modul/Halaman:** Kantor

**Ringkasan:** Menu Kantor sekarang berisi profil dan logo perusahaan, titik absen, jam kerja, dan hari libur.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Profil perusahaan: nama, bidang usaha, NPWP, telepon, email, website, dan alamat.
- [x] Unggah, ganti, dan hapus logo perusahaan.
- [x] Pengaturan jam kerja, zona waktu, dan hari libur oleh HR.

#### UI Update
- [x] Membagi menu Kantor menjadi tiga tab.
- [x] Menampilkan logo perusahaan di sidebar admin, kartu karyawan, dan profil aplikasi karyawan.

#### Logic Update
- [x] Mengecilkan logo di browser sebelum dikirim.

#### Backend Update
- [x] Menambahkan API `/api/v1/company` untuk aplikasi karyawan.
- [x] Menghapus file logo saat logo diganti atau perusahaannya dihapus.

#### Database Update
- [x] Menambahkan 7 kolom profil di tabel `companies` pada `hris_v2`, data lama tetap utuh.

#### Integration Update
- [x] Menguji profil, logo, jam kerja, dan hari libur sampai ke API karyawan di database percobaan.

**Commit terkait:**
- Menambahkan profil, logo, jam kerja, dan hari libur di menu Kantor

### Project: HRIS Dignity DIM
**Modul/Halaman:** Struktur

**Ringkasan:** Struktur perusahaan tampil sebagai pohon bergerak yang bisa langsung diatur HR.

#### Fixed
- [x] Menolak atasan yang berada di bawah tim karyawan itu sendiri.

#### Add
- [x] Halaman Struktur dengan pencarian orang, zoom, geser, dan layar penuh.
- [x] Panel untuk mengganti atasan dan memasukkan banyak orang ke satu tim sekaligus.

#### UI Update
- [x] Animasi cabang tumbuh, daun, dan cahaya yang mengalir di sepanjang cabang.

#### Logic Update
- [x] Mengelompokkan karyawan yang belum punya atasan maupun tim di cabang tersendiri.

#### Backend Update
- [x] Memeriksa perusahaan dan susunan atasan sebelum menyimpan.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- [x] Menguji pohon, atasan berputar, akses lintas perusahaan, dan layar HP di database percobaan.

**Commit terkait:**
- Menambahkan halaman struktur perusahaan berbentuk pohon

### Project: HRIS Dignity DIM
**Modul/Halaman:** Jatah cuti

**Ringkasan:** HR bisa mengatur jatah cuti tiap karyawan untuk tahun ini dan tahun depan.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Halaman jatah cuti dengan jumlah terpakai, menunggu, dan sisa.
- [x] Pengisian jatah yang sama untuk semua karyawan aktif sekaligus.

#### UI Update
- [x] Menambahkan tab Pengajuan dan Jatah cuti di menu Cuti/izin.

#### Logic Update
- [x] Menandai karyawan yang cutinya sudah melebihi jatah.

#### Backend Update
- [x] Membatasi jatah 0 sampai 60 hari dan hanya untuk karyawan aktif di perusahaan sendiri.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- [x] Menguji jatah baru sampai ke API karyawan di database percobaan.

**Commit terkait:**
- Menambahkan halaman jatah cuti

### Project: HRIS Dignity DIM
**Modul/Halaman:** Struktur

**Ringkasan:** HR bisa mengatur departemen, divisi, head divisi, dan jabatan, dan pohonnya dibuat lebih ringan.

#### Fixed
- [x] Memperbaiki pohon yang patah-patah. Di tes dengan CPU diperlambat 4 kali, geser naik dari 25 ke 58 fps dan zoom dari 14 ke 54 fps.

#### Add
- [x] Tambah, ubah, dan hapus departemen, divisi, dan jabatan.
- [x] Pilih head divisi dan masukkan banyak anggota sekaligus.

#### UI Update
- [x] Menyusun pohon dari perusahaan, departemen, divisi, head divisi, sampai anggota.
- [x] Mengganti animasi yang berjalan terus dengan animasi singkat saat halaman dibuka.

#### Logic Update
- [x] Menggeser dan zoom pohon tanpa menggambar ulang semua kartu.
- [x] Mendaftarkan jabatan dan divisi baru dari formulir karyawan secara otomatis.

#### Backend Update
- [x] Memperbarui data karyawan saat nama divisi atau jabatan diganti.
- [x] Menolak penghapusan jabatan yang masih dipakai.

#### Database Update
- [x] Membuat tabel `departments`, `divisions`, dan `positions` di `hris_v2`, data karyawan tetap utuh.

#### Integration Update
- [x] Menguji struktur, akses lintas perusahaan, dan fitur lama di database percobaan.

**Commit terkait:**
- Menambahkan departemen, divisi, dan jabatan di pohon struktur

### Project: HRIS Dignity DIM
**Modul/Halaman:** Pengumuman

**Ringkasan:** HR bisa mengatur like dan komentar di setiap pengumuman, dan karyawan bisa menanggapi dari aplikasi.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Pengaturan like dan komentar di formulir pengumuman.
- [x] Tombol suka dan lembar komentar di aplikasi karyawan.
- [x] HR bisa melihat siapa yang menyukai, membalas, dan menghapus komentar.

#### UI Update
- [x] Animasi hati saat menyukai, juga lewat ketuk dua kali di isi pengumuman.
- [x] Komentar berbentuk obrolan dengan nama, jabatan, waktu, dan jam.
- [x] Jumlah suka dan komentar di kartu dan daftar pengumuman.

#### Logic Update
- [x] Tanda suka langsung berubah di layar dan dikembalikan kalau server menolak.

#### Backend Update
- [x] API suka dan komentar dengan pemeriksaan perusahaan, waktu terbit, dan pengaturan HR.
- [x] Membatasi komentar 500 karakter dan 10 komentar per menit.

#### Database Update
- [x] Membuat tabel `announcement_likes` dan `announcement_comments` serta dua kolom pengaturan di `hris_v2`, data lama tetap utuh.

#### Integration Update
- [x] Menguji web, API, dan aplikasi versi web di database percobaan.

**Commit terkait:**
- Menambahkan like dan komentar di pengumuman

### Project: HRIS Dignity DIM
**Modul/Halaman:** Semua formulir web

**Ringkasan:** Semua isian bawaan browser di web diganti dengan desain Dignity.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Dropdown dengan pencarian untuk daftar panjang.
- [x] Kalender, pemilih jam, saran jabatan dan divisi, serta tombol kurang dan tambah untuk angka.

#### UI Update
- [x] Tampilan baru untuk centang, pilihan bulat, dan kotak pencarian.
- [x] Pesan salah tampil di bawah isian, bukan balon bawaan browser.

#### Logic Update
- [x] Semua pilihan bisa dipakai dengan mouse dan papan ketik, juga di layar HP.
- [x] Waktu terbit pengumuman dipisah menjadi tanggal dan jam.

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- [x] Menguji penyimpanan dari isian baru di database percobaan.

**Commit terkait:**
- Mengganti isian bawaan browser dengan desain Dignity

### Project: HRIS Dignity DIM
**Modul/Halaman:** Struktur

**Ringkasan:** Susunan struktur dibalik menjadi BOD, divisi, departemen, lalu anggota.

#### Fixed
- [x] Departemen sekarang berada di dalam divisi, bukan sebaliknya.

#### Add
- [x] Kotak BOD di puncak pohon dengan CEO di atas Direktur.
- [x] Tingkat BOD di daftar jabatan dan pilihan departemen untuk setiap karyawan.

#### UI Update
- [x] Head tampil di dalam kartu divisi.
- [x] Pohon diberi tajuk daun dan warna batang baru.

#### Logic Update
- [x] Anggota ikut pindah saat departemennya dipindah ke divisi lain.
- [x] Karyawan yang pindah divisi keluar dari departemen lamanya.

#### Backend Update
- [x] Departemen dari divisi atau perusahaan lain ditolak.

#### Database Update
- [x] Migrasi 008 menambah kolom divisi di departemen, departemen di karyawan, dan tingkat BOD di jabatan.

#### Integration Update
- Tidak ada perubahan pada bagian ini.

**Commit terkait:**
- Mengubah struktur menjadi BOD, divisi, lalu departemen

### Project: HRIS Dignity DIM
**Modul/Halaman:** Karyawan, Resign, Peraturan, Profil perusahaan, dan navbar aplikasi

**Ringkasan:** Karyawan bisa mengajukan resign serta melihat profil dan peraturan perusahaan dari menu lainnya, lalu HR mengelolanya di web admin.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Pengajuan resign di aplikasi beserta pembatalannya.
- [x] Halaman Resign di admin untuk menyetujui, menolak, dan menutup akun.
- [x] Unggah dan hapus dokumen peraturan berbentuk PDF di halaman Kantor.
- [x] Halaman profil perusahaan dan peraturan di aplikasi.

#### UI Update
- [x] Navbar aplikasi baru dengan bola yang berpindah ke menu terpilih.
- [x] Kotak menu lainnya di bawah absen.
- [x] Menu Tambah karyawan, Edit karyawan, dan Resign di halaman Karyawan.

#### Logic Update
- [x] Karyawan hanya bisa punya satu pengajuan resign yang berjalan.
- [x] Akun tetap aktif setelah resign disetujui sampai HR menutupnya.

#### Backend Update
- [x] API resign dan peraturan, dengan tautan dokumen yang berlaku satu jam dan mati saat karyawan keluar.
- [x] Data resign dan peraturan perusahaan lain tidak bisa dibuka.

#### Database Update
- [x] Migrasi 009 menambah tabel pengajuan resign dan migrasi 010 menambah tabel peraturan.

#### Integration Update
- [x] Aplikasi membaca resign, profil, dan peraturan dari API.

**Commit terkait:**
- Menambahkan resign, profil perusahaan, peraturan, dan navbar baru

### Project: HRIS Dignity DIM

**Modul/Halaman:** Tiket HR, Medical, Pay slip, Route plan, dan Kinerja

**Ringkasan:**
Lima layanan untuk perusahaan asuransi tersedia di web admin dan aplikasi karyawan.

#### Fixed
- [x] Kolom cari di halaman dengan pilihan bulan tidak lagi terjepit di layar HP.

#### Add
- [x] Tiket HR: karyawan mengirim pertanyaan atau keluhan, HR menjawab dan menandai selesai.
- [x] Medical: klaim biaya berobat dengan foto kuitansi, HR menyetujui sebagian atau seluruh biaya, atau menolak.
- [x] Pay slip: HR mengunggah PDF per karyawan setiap bulan, karyawan hanya bisa membuka miliknya.
- [x] Route plan: karyawan merencanakan kunjungan ke nasabah lalu melaporkan hasilnya.
- [x] Kinerja: HR mengatur target dan pencapaian bulanan, bisa menyalin target bulan sebelumnya.

#### UI Update
- [x] Menu Layanan HR di web admin dengan jumlah tiket dan klaim yang menunggu.
- [x] Lima menu baru di menu lainnya pada aplikasi karyawan.

#### Logic Update
- [x] Daftar pengajuan, pemuatan halaman, isian foto, dan pengiriman formulir memakai bagian bersama.

#### Backend Update
- [x] API tiket, klaim medical, slip gaji, kunjungan, dan kinerja.
- [x] Hapus perusahaan ikut menghapus data dan file layanan.

#### Database Update
- [x] Migrasi `011_layanan_karyawan.sql` menambah enam tabel dan sudah dipasang di `hris_v2`.

#### Integration Update
- [x] Aplikasi karyawan memakai API layanan yang baru.

**Commit terkait:**
- Menambahkan tiket HR, medical, pay slip, route plan, dan kinerja

### Project: HRIS Dignity DIM

**Modul/Halaman:** Navbar aplikasi karyawan

**Ringkasan:**
Navbar memakai warna putih dan biru polos supaya lebih bersih dan modern.

#### Fixed
- [x] Isi halaman tidak lagi tembus di lekukan belakang bola navbar.

#### Add
- Tidak ada perubahan pada bagian ini.

#### UI Update
- [x] Lingkaran gradasi biru di navbar dihapus.
- [x] Navbar menjadi putih dengan bayangan halus, bola dan menu aktif berwarna biru.

#### Logic Update
- Tidak ada perubahan pada bagian ini.

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- Tidak ada perubahan pada bagian ini.

**Commit terkait:**
- Memperbarui warna navbar aplikasi karyawan

### Project: HRIS Dignity DIM

**Modul/Halaman:** Tema aplikasi karyawan

**Ringkasan:**
Seluruh aplikasi karyawan memakai tema gelap monokrom dengan sedikit navy.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Logo aplikasi di atas kotak putih supaya tetap terbaca di tema gelap.

#### UI Update
- [x] Semua halaman, kartu, form, kalender, dan navbar memakai warna gelap.
- [x] Tombol dan pilihan aktif berwarna putih, kartu utama berwarna navy.
- [x] Warna status, pesan salah, dan tanda suka disesuaikan supaya terbaca di latar gelap.
- [x] Layar pembuka web memakai latar gelap.

#### Logic Update
- Tidak ada perubahan pada bagian ini.

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- Tidak ada perubahan pada bagian ini.

**Commit terkait:**
- Menerapkan tema gelap monokrom di aplikasi karyawan

### Project: HRIS Dignity DIM

**Modul/Halaman:** Tampilan kaca buram aplikasi karyawan

**Ringkasan:**
Kartu, form, panel, dan navbar aplikasi karyawan memakai gaya kaca buram abu-abu.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Komponen kaca buram yang dipakai bersama di semua halaman.

#### UI Update
- [x] Latar halaman memakai cahaya abu dan sedikit navy.
- [x] Kartu, menu, isian, dan pilihan menjadi kaca tembus cahaya dengan tepi terang.
- [x] Navbar, panel bawah, dan panel komentar mengaburkan isi di belakangnya.
- [x] Kartu karyawan, sisa cuti, kinerja, dan pengumuman memakai lengkung logo yang kabur.
- [x] Teks kecil dibuat lebih terang supaya terbaca di atas kaca.

#### Logic Update
- Tidak ada perubahan pada bagian ini.

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- Tidak ada perubahan pada bagian ini.

**Commit terkait:**
- Menerapkan tampilan kaca buram di aplikasi karyawan

### Project: HRIS Dignity DIM

**Modul/Halaman:** Percakapan tiket HR

**Ringkasan:**
Jawaban HR selalu tampil di sisi kiri, berlawanan dengan pesan karyawan.

#### Fixed
- [x] Jawaban HR tidak lagi muncul di kanan saat HR menjawab tiket dari akunnya sendiri.

#### Add
- Tidak ada perubahan pada bagian ini.

#### UI Update
- Tidak ada perubahan pada bagian ini.

#### Logic Update
- Tidak ada perubahan pada bagian ini.

#### Backend Update
- [x] Sisi pesan ditentukan dari peran pengirim, bukan dari akunnya.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- Tidak ada perubahan pada bagian ini.

**Commit terkait:**
- Memperbaiki posisi jawaban HR di percakapan tiket

### Project: HRIS Dignity DIM

**Modul/Halaman:** Tema web admin

**Ringkasan:**
Web admin HR dan superadmin memakai tema gelap kaca buram yang sama dengan aplikasi karyawan.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- Tidak ada perubahan pada bagian ini.

#### UI Update
- [x] Warna, latar, kartu, tombol, tabel, dan isian mengikuti palet abu gelap dengan sedikit navy.
- [x] Sidebar, dialog, kalender, dan daftar pilihan memakai kaca buram.
- [x] Halaman login HR, layar PIN, dan halaman superadmin ikut bertema gelap.
- [x] Pohon struktur perusahaan memakai warna abu dan navy.

#### Logic Update
- Tidak ada perubahan pada bagian ini.

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- Tidak ada perubahan pada bagian ini.

**Commit terkait:**
- Menerapkan tema gelap kaca buram di web admin

### Project: HRIS Dignity DIM

**Modul/Halaman:** Dokumen karyawan

**Ringkasan:**
Karyawan mengunggah CV, KTP, dan dokumen penting lain dari aplikasi. HR melihat kelengkapannya di web admin.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Menu Dokumen di aplikasi untuk CV, KTP, kartu keluarga, NPWP, ijazah, BPJS, dan buku tabungan.
- [x] Dokumen lain dengan nama bebas, misalnya sertifikat, sampai 20 file.
- [x] Halaman kelengkapan dokumen di Layanan HR dan daftar dokumen di detail karyawan, bisa dibuka dan diunduh.

#### UI Update
- [x] Pilihan sumber file di aplikasi bisa kamera, galeri, atau PDF.

#### Logic Update
- [x] Unggahan baru di jenis yang sama menggantikan file lama.
- [x] Waktu tunggu pengiriman file di aplikasi menjadi 2 menit.

#### Backend Update
- [x] API `/documents` untuk melihat, mengunggah, dan menghapus dokumen sendiri.
- [x] File hanya bisa dibuka pemiliknya dan HR perusahaan yang sama.
- [x] Dokumen ikut terhapus saat superadmin menghapus perusahaan.

#### Database Update
- [x] Tabel `employee_documents` lewat `012_dokumen_karyawan.sql`, sudah dipasang di `hris_v2`.

#### Integration Update
- [x] Paket `file_selector` di Flutter untuk memilih file PDF.

**Commit terkait:**
- Menambahkan dokumen karyawan di aplikasi dan web admin

### Project: HRIS Dignity DIM

**Modul/Halaman:** Tampilan baru aplikasi karyawan

**Ringkasan:**
Semua layar aplikasi memakai desain terang yang sudah disetujui, dengan beranda baru, absen geser, dan pola warna perusahaan.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Tombol geser untuk absen masuk dan pulang.
- [x] Beranda berisi jam kerja berjalan, layanan utama, minggu ini, dan pengumuman terbaru.
- [x] Halaman Layanan untuk semua menu karyawan.
- [x] Kalender bulanan di riwayat absen.
- [x] Penanda kekuatan password saat mengganti password.
- [x] Gambar wajah sederhana untuk karyawan tanpa foto.

#### UI Update
- [x] Tema terang dengan kartu putih, pola datar, dan menu bawah berlekuk di semua layar.
- [x] Pengumuman terbaru tampil sebagai kartu besar, sisanya sebagai daftar dengan saringan belum dibaca.
- [x] Sisa cuti tampil sebagai lingkaran hari.

#### Logic Update
- [x] Lima pilihan warna perusahaan di aplikasi, dipasang saat login sesuai data server.

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- Tidak ada perubahan pada bagian ini.

**Commit terkait:**
- Menerapkan desain terang baru di aplikasi karyawan

### Project: HRIS Dignity DIM

**Modul/Halaman:** Tampilan baru web admin dan warna perusahaan

**Ringkasan:**
Panel HR dan panel pemilik memakai desain terang yang sama dengan aplikasi karyawan. HR punya beranda, dan setiap perusahaan bisa memilih warnanya.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Beranda HR berisi absen hari ini, pengajuan yang perlu dicek, kehadiran minggu lalu, dan pengumuman terakhir.
- [x] Pilihan lima warna aplikasi di Kantor, lengkap dengan contoh tampilan di HP.
- [x] Pilihan warna awal saat pemilik membuat atau mengubah perusahaan.
- [x] Kartu perusahaan di panel pemilik memakai warna dan logo perusahaannya.

#### UI Update
- [x] Tema terang di semua halaman HR, pemilik, login, dan layar PIN.
- [x] Gambar wajah sederhana di daftar karyawan.
- [x] Pohon struktur memakai warna perusahaan dengan kartu berbentuk daun.
- [x] Tab layanan menggantikan halaman menu Layanan.
- [x] Tombol tambah, edit, dan resign pindah ke atas halaman Karyawan.

#### Logic Update
- [x] HR masuk ke beranda setelah login.
- [x] Panel HR ikut berubah warna setelah pilihan disimpan.

#### Backend Update
- [x] API login dan profil mengirim warna perusahaan ke aplikasi karyawan.
- [x] Logo klien hanya bisa dibuka pemilik yang sudah masuk.

#### Database Update
- [x] Kolom `theme` di `companies` lewat `013_warna_perusahaan.sql`, sudah dipasang di `hris_v2`.

#### Integration Update
- Tidak ada perubahan pada bagian ini.

**Commit terkait:**
- Menerapkan desain terang baru di web admin

### Project: HRIS Dignity DIM

**Modul/Halaman:** Font judul aplikasi karyawan

**Ringkasan:**
Judul dan angka besar di aplikasi karyawan memakai font yang sama dengan web admin.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Font Bricolage Grotesque beserta lisensinya.

#### UI Update
- [x] Judul, jam, dan angka besar memakai Bricolage Grotesque dengan jarak huruf yang disesuaikan.

#### Logic Update
- Tidak ada perubahan pada bagian ini.

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- Tidak ada perubahan pada bagian ini.

**Commit terkait:**
- Menyamakan font judul aplikasi karyawan dengan web admin

### Project: HRIS Dignity DIM

**Modul/Halaman:** Animasi aplikasi karyawan

**Ringkasan:**
Halaman terbuka dari benda yang diketuk dan menutup kembali ke tempat yang sama. Semua yang bisa diketuk punya gerakan.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Transisi buka dari kartu, menu, dan tombol, menggantikan geseran.
- [x] Serpihan pola perusahaan dan getaran halus saat tombol ditekan.

#### UI Update
- [x] Tombol, kartu, pilihan, ikon, dan tab mengecil lalu memantul saat ditekan.
- [x] Dialog dan kalender membesar dari titik ketukan, lembar pilihan muncul berurutan.

#### Logic Update
- [x] Semua animasi dilewati kalau pengguna mematikan animasi di HP.

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- Tidak ada perubahan pada bagian ini.

**Commit terkait:**
- Menambahkan animasi buka dan sentuh di aplikasi karyawan

### Project: HRIS Dignity DIM

**Modul/Halaman:** Foto profil karyawan

**Ringkasan:**
Karyawan bisa mengganti foto profil dengan avatar yang disediakan, foto dari galeri, atau kamera. Fotonya tampil juga di web admin.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Halaman Foto profil di aplikasi karyawan dengan 20 avatar.
- [x] Unggah foto sendiri dan hapus foto profil.

#### UI Update
- [x] Foto profil tampil di beranda, kartu karyawan, komentar, serta daftar dan rincian di web admin.

#### Logic Update
- Tidak ada perubahan pada bagian ini.

#### Backend Update
- [x] API avatar dan foto profil. Foto hanya bisa dilihat karyawan dan HR perusahaan yang sama.
- [x] Foto lama ikut terhapus saat diganti atau saat perusahaan dihapus.

#### Database Update
- [x] Kolom `picture` di `employees` lewat `014_foto_profil.sql`, sudah dipasang di `hris_v2`.

#### Integration Update
- [x] Aplikasi karyawan mengirim dan memuat foto profil lewat API.

**Commit terkait:**
- Menambahkan ganti foto profil karyawan

### Project: HRIS Dignity DIM

**Modul/Halaman:** Animasi web admin

**Ringkasan:**
Halaman web admin dan panel pemilik terbuka dari baris atau menu yang diklik, dan foto karyawan ikut berpindah ke halaman rincian.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Transisi buka dan tutup halaman untuk semua tautan.
- [x] Foto karyawan berpindah dari daftar ke halaman rincian.
- [x] Serpihan pola perusahaan saat tombol diklik, garis tunggu saat halaman disiapkan.

#### UI Update
- [x] Tombol, ikon, tab, dialog, dan daftar pilihan punya gerakan.
- [x] Angka dan grafik di beranda bergerak naik saat muncul.

#### Logic Update
- [x] Animasi dilewati kalau pengguna meminta gerakan dikurangi.

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- Tidak ada perubahan pada bagian ini.

**Commit terkait:**
- Menambahkan animasi dan foto karyawan di web admin

### Project: HRIS Dignity DIM

**Modul/Halaman:** Tiket HR dan pengajuan resign

**Ringkasan:**
Karyawan dan HR bisa melampirkan foto atau PDF di tiket, dan karyawan bisa melampirkannya di pengajuan resign.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Lampiran foto atau PDF, paling banyak 3 file, di tiket baru, balasan, jawaban HR, dan pengajuan resign.

#### UI Update
- [x] Foto lampiran terbuka satu layar penuh di aplikasi, PDF tampil dengan nama dan ukurannya.

#### Logic Update
- [x] Balasan tiket boleh berisi lampiran saja.

#### Backend Update
- [x] Lampiran hanya bisa dibuka pemiliknya dan HR perusahaan yang sama.
- [x] File yang gagal tersimpan ke database ikut dibersihkan.

#### Database Update
- [x] Tabel `attachments` lewat `015_lampiran.sql`, sudah dipasang di `hris_v2`.

#### Integration Update
- [x] Tiket dan resign dikirim ke API sebagai formulir dengan file.

**Commit terkait:**
- Menambahkan lampiran, plan route, hasil kerja, isi peraturan, dan persetujuan head divisi di web dan API
- Menambahkan lampiran, plan route, hasil kerja, isi peraturan, dan persetujuan head divisi di aplikasi karyawan

### Project: HRIS Dignity DIM

**Modul/Halaman:** Plan route

**Ringkasan:**
Kunjungan diganti menjadi plan route, catatan rencana milik karyawan yang hanya bisa dilihat HR.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Karyawan bisa menambah, mengubah, menyelesaikan, dan menghapus plan beserta lampirannya.
- [x] Halaman HR untuk melihat rute harian karyawan tanpa tombol ubah.

#### UI Update
- [x] Rute harian berupa jalan berkelok dengan pilihan hari per minggu.

#### Logic Update
- [x] Plan bisa ditandai selesai langsung dari bulatan di rute.

#### Backend Update
- [x] API `/plans` menggantikan `/visits`. Plan hanya bisa diubah pemiliknya.

#### Database Update
- [x] Tabel `visits` yang masih kosong menjadi `plans` lewat `016_plan_route.sql`, sudah dipasang di `hris_v2`.

#### Integration Update
- [x] Aplikasi karyawan membaca dan mengirim plan lewat API.

**Commit terkait:**
- Menambahkan lampiran, plan route, hasil kerja, isi peraturan, dan persetujuan head divisi di web dan API
- Menambahkan lampiran, plan route, hasil kerja, isi peraturan, dan persetujuan head divisi di aplikasi karyawan

### Project: HRIS Dignity DIM

**Modul/Halaman:** Kinerja

**Ringkasan:**
Karyawan bisa mengirim hasil kerjanya sendiri, lalu HR memeriksanya.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Formulir hasil kerja untuk target bulan ini atau pekerjaan lain, dengan lampiran.
- [x] Daftar hasil kerja yang menunggu diperiksa di web admin.

#### UI Update
- [x] Riwayat hasil kerja dan status pemeriksaannya di aplikasi.

#### Logic Update
- [x] Jumlah masuk ke pencapaian target setelah disetujui HR, dan hanya dihitung sekali.
- [x] Hasil kerja bisa ditarik selama belum diperiksa.

#### Backend Update
- [x] API kirim, tarik, dan periksa hasil kerja.

#### Database Update
- [x] Tabel `performance_reports` lewat `017_laporan_kinerja.sql`, sudah dipasang di `hris_v2`.

#### Integration Update
- [x] Hasil kerja yang menunggu ikut dihitung di menu dan beranda HR.

**Commit terkait:**
- Menambahkan lampiran, plan route, hasil kerja, isi peraturan, dan persetujuan head divisi di web dan API
- Menambahkan lampiran, plan route, hasil kerja, isi peraturan, dan persetujuan head divisi di aplikasi karyawan

### Project: HRIS Dignity DIM

**Modul/Halaman:** Peraturan perusahaan

**Ringkasan:**
Peraturan tampil seperti dokumen resmi dengan kop, bab, dan pasal.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Halaman menulis dan mengubah peraturan per bab dan pasal, dengan kerangka umum yang bisa dipakai.
- [x] Halaman baca peraturan di aplikasi dan web admin, dengan daftar isi.

#### UI Update
- [x] Daftar peraturan berupa sampul buku.

#### Logic Update
- [x] Nomor pasal berlanjut otomatis antar bab. PDF menjadi opsional.

#### Backend Update
- [x] API peraturan mengirim bab dan pasalnya.

#### Database Update
- [x] Tabel `regulation_articles` lewat `018_isi_peraturan.sql`, sudah dipasang di `hris_v2`.

#### Integration Update
- [x] Peraturan yang ditulis HR langsung terbaca di aplikasi karyawan.

**Commit terkait:**
- Menambahkan lampiran, plan route, hasil kerja, isi peraturan, dan persetujuan head divisi di web dan API
- Menambahkan lampiran, plan route, hasil kerja, isi peraturan, dan persetujuan head divisi di aplikasi karyawan

### Project: HRIS Dignity DIM

**Modul/Halaman:** Cuti dan izin

**Ringkasan:**
Karyawan memilih mengirim cuti atau izin ke HR atau ke head divisinya.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Pilihan tujuan pengajuan di formulir cuti dan izin.
- [x] Halaman persetujuan untuk head divisi di aplikasi karyawan.

#### UI Update
- [x] Tujuan pengajuan dan nama yang memutuskan tampil di aplikasi dan web admin.

#### Logic Update
- [x] Head divisi hanya bisa memutuskan pengajuan anggotanya yang dikirim ke dia.
- [x] Kalau divisi belum punya head, pengajuan dikirim ke HR. HR tetap bisa memutuskan semuanya.

#### Backend Update
- [x] API keputusan head divisi dan foto lampiran anggotanya.

#### Database Update
- [x] Kolom `send_to` di `leave_requests` lewat `019_persetujuan_head_divisi.sql`, sudah dipasang di `hris_v2`.

#### Integration Update
- [x] Hasil keputusan head divisi langsung terbaca karyawan dan HR.

**Commit terkait:**
- Menambahkan lampiran, plan route, hasil kerja, isi peraturan, dan persetujuan head divisi di web dan API
- Menambahkan lampiran, plan route, hasil kerja, isi peraturan, dan persetujuan head divisi di aplikasi karyawan

### Project: HRIS Dignity DIM

**Modul/Halaman:** Web admin, Struktur

**Ringkasan:** HR bisa mengganti tampilan struktur perusahaan antara Pohon, Kota, dan Orbit.

#### Fixed

- Tidak ada perubahan pada bagian ini.

#### Add

- [x] Tombol mode Pohon, Kota, dan Orbit di halaman struktur.
- [x] Mode Kota: tiap divisi menjadi gedung, tiap departemen menjadi lantai, dan BOD ada di menara tengah.
- [x] Mode Orbit: BOD di pusat, dikelilingi cincin divisi, departemen, lalu karyawan.
- [x] Panel ringkasan divisi di mode Orbit.

#### UI Update

- [x] Pencarian, zoom, tombol tambah, dan panel karyawan dipakai bersama oleh ketiga mode.
- [x] Tampilan ketiga mode dicek di ukuran laptop dan HP.

#### Logic Update

- [x] Mode terakhir diingat di browser.

#### Backend Update

- Tidak ada perubahan pada bagian ini.

#### Database Update

- Tidak ada perubahan pada bagian ini.

#### Integration Update

- Tidak ada perubahan pada bagian ini.

**Commit terkait:**

- Menambahkan mode Kota dan Orbit di halaman struktur

### Project: HRIS Dignity DIM

**Modul/Halaman:** Web admin (Dashboard, Absen, Layanan, Pengumuman), aplikasi karyawan (Notifikasi)

**Ringkasan:** Karyawan mendapat notifikasi dan badge untuk setiap kabar baru, HR mendapat rekap absen lengkap dalam PDF, dan pengumuman bisa diberi lampiran.

#### Fixed

- [x] Halaman rekap absen tidak lagi melebar di layar HP.

#### Add

- [x] Lonceng dan halaman notifikasi di aplikasi karyawan.
- [x] Badge angka di navbar, layanan, dan riwayat absen untuk hal yang belum dilihat.
- [x] Notifikasi latar belakang di aplikasi karyawan versi web. Versi APK belum, karena membutuhkan Firebase.
- [x] Lampiran foto dan PDF di pengumuman, sampai tiga file.
- [x] Halaman ringkasan layanan dengan daftar kiriman yang belum dijawab.
- [x] Rekap absen setahun, sebulan, atau rentang tanggal lain, lengkap dengan grafik, urutan paling rajin, dan paling sering terlambat.
- [x] Rekap harian untuk satu karyawan.

#### UI Update

- [x] Beranda web admin berganti nama menjadi Dashboard.
- [x] Menu Layanan di sidebar terbuka seperti akar dan menampilkan semua layanannya.
- [x] Detail absen menampilkan tepat waktu atau terlambat berapa menit, hanya di web admin.

#### Logic Update

- [x] Status terlambat tidak lagi dikirim ke aplikasi karyawan.
- [x] Rekap absen hanya bisa diunduh sebagai PDF. Unduhan Excel dihapus.

#### Backend Update

- [x] API notifikasi dan pendaftaran perangkat.
- [x] Pengumuman terjadwal memberi tahu karyawan saat waktunya tiba.
- [x] Pembuat PDF tanpa paket tambahan.

#### Database Update

- [x] Migrasi 020 sampai 022 untuk lampiran pengumuman, jam kerja di absen, notifikasi, dan perangkat penerima.

#### Integration Update

- [x] Pengiriman notifikasi terenkripsi lewat layanan push browser, dicoba di Chrome.

**Commit terkait:**

- Menambahkan rekap absen PDF, lampiran pengumuman, akar layanan, dan notifikasi di web dan API
- Menambahkan notifikasi, badge, dan lampiran pengumuman di aplikasi karyawan

### Project: HRIS Dignity DIM

**Modul/Halaman:** Notifikasi APK Android

**Ringkasan:** APK disiapkan untuk menerima notifikasi saat aplikasinya ditutup.

#### Fixed

- Tidak ada perubahan pada bagian ini.

#### Add

- [x] Notifikasi latar belakang untuk APK Android lewat Firebase. APK rilis berhasil dibangun, tetapi belum dicoba di HP.

#### UI Update

- [x] Ikon lonceng dan warna Dignity untuk notifikasi Android.

#### Logic Update

- [x] Aplikasi memilih cara daftar notifikasi sesuai perangkat, browser atau Android.

#### Backend Update

- [x] Pengiriman notifikasi ke Android, dan perangkat yang sudah tidak terdaftar dihapus otomatis.

#### Database Update

- [x] Migrasi 023 untuk jenis perangkat penerima notifikasi.

#### Integration Update

- [x] Aplikasi Android terdaftar di Firebase. Pengiriman dari server diterima API Firebase dengan ID uji.

**Commit terkait:**

- Menambahkan notifikasi latar belakang untuk APK Android

---

## 29 Desember 2026

### Project: HRIS Dignity DIM

**Modul/Halaman:** Tiket HR

**Ringkasan:** HR bisa mengunci percakapan tiket yang sudah selesai dengan tombol yang jelas, dan karyawan melihat bahwa percakapannya dikunci.

#### Fixed

- [x] Kolom balasan di aplikasi karyawan langsung hilang kalau HR mengunci percakapan saat balasan sedang ditulis.

#### Add

- [x] Tes percakapan yang dikunci HR di aplikasi karyawan.

#### UI Update

- [x] Tombol "Tandai selesai" di `/layanan/tiket/{id}` menjadi "Kunci percakapan" dengan ikon gembok dan penjelasan akibatnya.
- [x] Status dan saringan tiket "Selesai" menjadi "Dikunci" di web admin dan aplikasi karyawan.
- [x] Keterangan percakapan terkunci memakai ikon gembok di web admin dan aplikasi karyawan.

#### Logic Update

- [x] Aplikasi karyawan memuat ulang tiket saat balasannya ditolak karena percakapan sudah dikunci.

#### Backend Update

- [x] Pesan penolakan balasan dan judul notifikasi menyebut percakapan dikunci HR.

#### Database Update

- Tidak ada perubahan pada bagian ini.

#### Integration Update

- Tidak ada perubahan pada bagian ini.

**Commit terkait:**

- Memperjelas kunci percakapan tiket HR di web admin
- Menampilkan percakapan tiket yang dikunci HR di aplikasi karyawan

### Project: HRIS Dignity DIM

**Modul/Halaman:** Buka kunci tiket HR

**Ringkasan:** HR bisa membuka lagi percakapan tiket yang sudah dikunci.

#### Fixed

- Tidak ada perubahan pada bagian ini.

#### Add

- [x] Tombol "Buka kunci" di `/layanan/tiket/{id}` untuk tiket yang dikunci.

#### UI Update

- [x] Konfirmasi kunci menjelaskan bahwa kuncinya bisa dibuka lagi.

#### Logic Update

- [x] Setelah kunci dibuka, status tiket mengikuti pengirim pesan terakhir: "Sudah dijawab" kalau HR, "Perlu dijawab" kalau karyawan.

#### Backend Update

- [x] Server action buka kunci yang hanya berlaku untuk tiket di perusahaan HR tersebut.
- [x] Karyawan mendapat notifikasi "HR membuka lagi tiketmu".

#### Database Update

- Tidak ada perubahan pada bagian ini.

#### Integration Update

- Tidak ada perubahan pada bagian ini.

**Commit terkait:**

- Menambahkan buka kunci percakapan tiket HR

### Project: HRIS Dignity DIM

**Modul/Halaman:** Latar halaman Struktur

**Ringkasan:** Setiap mode struktur punya latar bergambar dengan animasi ringan yang mengikuti warna perusahaan.

#### Fixed

- Tidak ada perubahan pada bagian ini.

#### Add

- [x] Latar mode Pohon: perbukitan, matahari, awan, dan daun gugur.
- [x] Latar mode Kota: gedung di kejauhan dengan lampu jendela, awan, dan balon udara.
- [x] Latar mode Orbit: langit malam dengan bintang, planet, dan bintang jatuh.

#### UI Update

- [x] Cincin Orbit diberi alas terang dan nama anggota di luar cincin menjadi putih, supaya terbaca di latar gelap.

#### Logic Update

- [x] Animasi latar hanya memakai transform dan opacity. Beban thread utama terukur di bawah 1% dengan 60 fps di Chrome.

#### Backend Update

- Tidak ada perubahan pada bagian ini.

#### Database Update

- Tidak ada perubahan pada bagian ini.

#### Integration Update

- Tidak ada perubahan pada bagian ini.

**Commit terkait:**

- Menambahkan latar beranimasi di halaman struktur

### Project: HRIS Dignity DIM

**Modul/Halaman:** Titik absen

**Ringkasan:** Halaman titik absen menampilkan Google Maps dengan lingkaran radius sesuai skala peta.

#### Fixed

- Tidak ada perubahan pada bagian ini.

#### Add

- [x] Google Maps di `/kantor/titik`, menggantikan gambar lingkaran biasa.
- [x] Lingkaran radius di atas peta yang mengikuti jarak absen.

#### UI Update

- [x] Tanpa koordinat, lingkarannya hilang dan peta menampilkan Indonesia dengan petunjuk mengisi koordinat.

#### Logic Update

- [x] Zoom peta menyesuaikan jarak absen, supaya lingkarannya selalu muat.
- [x] Cara membaca koordinat dipakai bersama oleh peta dan server.

#### Backend Update

- Tidak ada perubahan pada bagian ini.

#### Database Update

- Tidak ada perubahan pada bagian ini.

#### Integration Update

- [x] Peta Google Maps dimuat tanpa kunci API.

**Commit terkait:**

- Menambahkan Google Maps dan lingkaran radius di titik absen

### Project: HRIS Dignity DIM

**Modul/Halaman:** Cek lokasi absen di aplikasi karyawan

**Ringkasan:** Karyawan yang berada di area kantor melihat Google Maps dengan lingkaran area absen dan posisinya.

#### Fixed

- Tidak ada perubahan pada bagian ini.

#### Add

- [x] Google Maps di layar cek lokasi, untuk aplikasi Android dan web.
- [x] Lingkaran area absen dan penanda posisi karyawan di atas peta.

#### UI Update

- [x] Di luar area kantor, tampilannya tetap gambar lingkaran seperti sebelumnya.
- [x] Selama peta belum termuat, gambar lingkaran yang lama tetap tampil.

#### Logic Update

- [x] Zoom peta menyesuaikan jarak absen kantor.

#### Backend Update

- [x] Cek lokasi mengirim titik kantor ke aplikasi.

#### Database Update

- Tidak ada perubahan pada bagian ini.

#### Integration Update

- [x] Paket `webview_flutter` dan `web` dipakai untuk menampilkan Google Maps tanpa kunci API.

**Commit terkait:**

- Menampilkan Google Maps dan area absen di aplikasi karyawan
