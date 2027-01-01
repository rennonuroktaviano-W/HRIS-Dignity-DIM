# DEVELOPMENT ACTIVITY LOG

## 28 Desember 2026

### Project: HRIS Dignity DIM

**Ringkasan per modul/halaman:**

- **Starter monorepo web dan mobile:** Menyiapkan monorepo berisi aplikasi web Next.js dan aplikasi mobile Flutter beserta dokumentasinya.
- **Pembagian aplikasi karyawan dan website admin:** Menyesuaikan starter agar Flutter dipakai karyawan (APK Android dan web untuk iPhone), sedangkan Next.js khusus admin dan HR.
- **Aplikasi karyawan Flutter (login, absen, pengumuman, cuti/izin, profil):** Membuat semua halaman aplikasi karyawan sesuai kanvas desain, lengkap dengan animasi. Aplikasi masih memakai data contoh karena backend belum tersedia.
- **Absen dengan lokasi dan selfie pada aplikasi karyawan Flutter:** Menambahkan pengecekan lokasi dan selfie pada absen masuk dan pulang, serta absen luar kantor untuk karyawan yang diizinkan HR. Data masih contoh karena backend belum tersedia.
- **Rancangan database HRIS v2:** Merancang tabel awal dari kebutuhan aplikasi karyawan dan membuatnya di database `hris_v2`. Aplikasi belum tersambung ke database.
- **Sambungan aplikasi karyawan ke database HRIS v2:** Membuat API di Next.js dan menyambungkan semua fitur aplikasi karyawan ke database. Alur login sampai absen diuji dengan database percobaan.
- **Pemindahan karyawan dari HRIS lama:** Membuat perintah untuk merapikan dan memindahkan karyawan dari file ekspor HRIS lama. Perintah diuji di database percobaan dan belum dijalankan di `hris_v2`.
- **Pengisian karyawan di HRIS v2:** Memasukkan karyawan aktif dari HRIS lama ke `hris_v2`. Titik kantor belum diisi, jadi absen belum bisa dipakai.
- **Web admin: login HR, kantor, dan karyawan:** Membuat web admin tahap pertama untuk HR perusahaan, tersambung ke database tanpa mengubah tabel.
- **Password akun karyawan:** Mengganti bentuk password buatan sistem menjadi 8 angka acak supaya mudah dibaca dan diketik.
- **Login aplikasi karyawan dan web admin:** Membuat login lebih mudah: isian yang tersalin dengan kutip atau spasi tetap diterima, dan pesan kesalahannya lebih jelas.
- **Absen dan cuti di web admin, lampiran di aplikasi karyawan:** Menambahkan halaman absen dan cuti untuk HR, lengkap dengan foto, lokasi, dan keputusan. Lampiran pengajuan sekarang hanya bisa berupa foto.
- **Detail absen di web admin:** Peta lokasi absen masuk dan pulang langsung tampil saat halaman dibuka.
- **Pengumuman dan rekap absen di web admin:** HR bisa mengelola pengumuman untuk aplikasi karyawan dan mengunduh rekap absen bulanan.
- **Database dan akses web admin:** Memisahkan data admin perusahaan dan pemilik Dignity ke tabel sendiri.
- **Halaman pemilik Dignity:** Pemilik Dignity bisa masuk memakai PIN dan mengelola perusahaan klien.
- **Halaman pemilik Dignity:** Login pemilik memakai tombol PIN, dan pengelolaan perusahaan dipisah dari akun HR.
- **Kantor:** Menu Kantor sekarang berisi profil dan logo perusahaan, titik absen, jam kerja, dan hari libur.
- **Struktur:** Struktur perusahaan tampil sebagai pohon bergerak yang bisa langsung diatur HR.
- **Jatah cuti:** HR bisa mengatur jatah cuti tiap karyawan untuk tahun ini dan tahun depan.
- **Struktur:** HR bisa mengatur departemen, divisi, head divisi, dan jabatan, dan pohonnya dibuat lebih ringan.
- **Pengumuman:** HR bisa mengatur like dan komentar di setiap pengumuman, dan karyawan bisa menanggapi dari aplikasi.
- **Semua formulir web:** Semua isian bawaan browser di web diganti dengan desain Dignity.
- **Struktur:** Susunan struktur dibalik menjadi BOD, divisi, departemen, lalu anggota.
- **Karyawan, Resign, Peraturan, Profil perusahaan, dan navbar aplikasi:** Karyawan bisa mengajukan resign serta melihat profil dan peraturan perusahaan dari menu lainnya, lalu HR mengelolanya di web admin.
- **Tiket HR, Medical, Pay slip, Route plan, dan Kinerja:** Lima layanan untuk perusahaan asuransi tersedia di web admin dan aplikasi karyawan.
- **Navbar aplikasi karyawan:** Navbar memakai warna putih dan biru polos supaya lebih bersih dan modern.
- **Tema aplikasi karyawan:** Seluruh aplikasi karyawan memakai tema gelap monokrom dengan sedikit navy.
- **Tampilan kaca buram aplikasi karyawan:** Kartu, form, panel, dan navbar aplikasi karyawan memakai gaya kaca buram abu-abu.
- **Percakapan tiket HR:** Jawaban HR selalu tampil di sisi kiri, berlawanan dengan pesan karyawan.
- **Tema web admin:** Web admin HR dan superadmin memakai tema gelap kaca buram yang sama dengan aplikasi karyawan.
- **Dokumen karyawan:** Karyawan mengunggah CV, KTP, dan dokumen penting lain dari aplikasi. HR melihat kelengkapannya di web admin.
- **Tampilan baru aplikasi karyawan:** Semua layar aplikasi memakai desain terang yang sudah disetujui, dengan beranda baru, absen geser, dan pola warna perusahaan.
- **Tampilan baru web admin dan warna perusahaan:** Panel HR dan panel pemilik memakai desain terang yang sama dengan aplikasi karyawan. HR punya beranda, dan setiap perusahaan bisa memilih warnanya.
- **Font judul aplikasi karyawan:** Judul dan angka besar di aplikasi karyawan memakai font yang sama dengan web admin.
- **Animasi aplikasi karyawan:** Halaman terbuka dari benda yang diketuk dan menutup kembali ke tempat yang sama. Semua yang bisa diketuk punya gerakan.
- **Foto profil karyawan:** Karyawan bisa mengganti foto profil dengan avatar yang disediakan, foto dari galeri, atau kamera. Fotonya tampil juga di web admin.
- **Animasi web admin:** Halaman web admin dan panel pemilik terbuka dari baris atau menu yang diklik, dan foto karyawan ikut berpindah ke halaman rincian.
- **Tiket HR dan pengajuan resign:** Karyawan dan HR bisa melampirkan foto atau PDF di tiket, dan karyawan bisa melampirkannya di pengajuan resign.
- **Plan route:** Kunjungan diganti menjadi plan route, catatan rencana milik karyawan yang hanya bisa dilihat HR.
- **Kinerja:** Karyawan bisa mengirim hasil kerjanya sendiri, lalu HR memeriksanya.
- **Peraturan perusahaan:** Peraturan tampil seperti dokumen resmi dengan kop, bab, dan pasal.
- **Cuti dan izin:** Karyawan memilih mengirim cuti atau izin ke HR atau ke head divisinya.
- **Web admin, Struktur:** HR bisa mengganti tampilan struktur perusahaan antara Pohon, Kota, dan Orbit.
- **Web admin (Dashboard, Absen, Layanan, Pengumuman), aplikasi karyawan (Notifikasi):** Karyawan mendapat notifikasi dan badge untuk setiap kabar baru, HR mendapat rekap absen lengkap dalam PDF, dan pengumuman bisa diberi lampiran.
- **Notifikasi APK Android:** APK disiapkan untuk menerima notifikasi saat aplikasinya ditutup.

#### Fixed

- **Absen dengan lokasi dan selfie pada aplikasi karyawan Flutter**
  - [x] Memperbaiki build APK yang gagal karena cache Kotlin di drive berbeda.
- **Sambungan aplikasi karyawan ke database HRIS v2**
  - [x] Memperbaiki halaman pengumuman agar tidak gagal saat belum ada pengumuman.
- **Web admin: login HR, kantor, dan karyawan**
  - [x] Mencegah isian formulir lama muncul lagi saat halaman dibuka ulang.
- **Login aplikasi karyawan dan web admin**
  - [x] Menerima kode, nama, dan password yang tersalin bersama tanda kutip atau spasi.
  - [x] Mengganti contoh kode perusahaan yang menyesatkan di kolom login.
- **Halaman pemilik Dignity**
  - [x] Menutup celah banyak tebakan password atau PIN bersamaan yang bisa melewati kunci akun.
- **Struktur**
  - [x] Menolak atasan yang berada di bawah tim karyawan itu sendiri.
  - [x] Memperbaiki pohon yang patah-patah. Di tes dengan CPU diperlambat 4 kali, geser naik dari 25 ke 58 fps dan zoom dari 14 ke 54 fps.
  - [x] Departemen sekarang berada di dalam divisi, bukan sebaliknya.
- **Tiket HR, Medical, Pay slip, Route plan, dan Kinerja**
  - [x] Kolom cari di halaman dengan pilihan bulan tidak lagi terjepit di layar HP.
- **Navbar aplikasi karyawan**
  - [x] Isi halaman tidak lagi tembus di lekukan belakang bola navbar.
- **Percakapan tiket HR**
  - [x] Jawaban HR tidak lagi muncul di kanan saat HR menjawab tiket dari akunnya sendiri.
- **Web admin (Dashboard, Absen, Layanan, Pengumuman), aplikasi karyawan (Notifikasi)**
  - [x] Halaman rekap absen tidak lagi melebar di layar HP.

#### Add

- **Starter monorepo web dan mobile**
  - [x] Menambahkan aplikasi web Next.js dengan TypeScript dan App Router di folder `web`.
  - [x] Menambahkan aplikasi mobile Flutter untuk Android dan iOS di folder `flutter` (build iOS belum diuji).
  - [x] Menambahkan metadata SEO dan `robots.txt` pada web.
  - [x] Menambahkan contoh konfigurasi environment web di `web/.env.example`.
  - [x] Menambahkan pengujian beranda, tema, dan klien API pada Flutter.
  - [x] Menambahkan README utama, README web, README mobile, dan panduan di `docs`.
- **Pembagian aplikasi karyawan dan website admin**
  - [x] Menambahkan platform web pada aplikasi Flutter di `flutter/web`.
- **Aplikasi karyawan Flutter (login, absen, pengumuman, cuti/izin, profil)**
  - [x] Menambahkan logo dan ikon aplikasi Dignity HRIS untuk Android dan web.
  - [x] Menambahkan font Plus Jakarta Sans beserta lisensinya di `flutter/assets/fonts`.
  - [x] Menambahkan halaman login dan login berhasil.
  - [x] Menambahkan halaman absen dan riwayat absen.
  - [x] Menambahkan halaman pengumuman dan detail pengumuman.
  - [x] Menambahkan halaman cuti/izin, form pengajuan, dan pengajuan terkirim.
  - [x] Menambahkan halaman profil dan ubah password.
  - [x] Menambahkan pengujian alur aplikasi, layar kecil, teks besar, dan layar lebar.
- **Absen dengan lokasi dan selfie pada aplikasi karyawan Flutter**
  - [x] Menambahkan halaman cek lokasi, ambil selfie, dan periksa selfie.
  - [x] Menambahkan halaman absen luar kantor untuk kerja lapangan dan kerja dari rumah.
  - [x] Menambahkan halaman kendala izin lokasi dan kamera.
  - [x] Menambahkan pengujian alur absen kantor, luar kantor, izin ditolak, dan waktu habis.
- **Rancangan database HRIS v2**
  - [x] Menambahkan rancangan tabel di `web/database/001_tabel_awal.sql`.
- **Sambungan aplikasi karyawan ke database HRIS v2**
  - [x] Menambahkan perintah `npm run db:akun` untuk membuat perusahaan, titik kantor, dan akun karyawan.
  - [x] Menambahkan lampiran foto atau PDF pada pengajuan cuti.
- **Pemindahan karyawan dari HRIS lama**
  - [x] Menambahkan perintah `npm run db:impor` untuk memindahkan karyawan aktif per perusahaan.
- **Pengisian karyawan di HRIS v2**
  - [x] Menambahkan pilihan impor tanpa tanya jawab.
- **Web admin: login HR, kantor, dan karyawan**
  - [x] Menambahkan login HR dengan sesi 12 jam.
  - [x] Menambahkan halaman kantor untuk mengisi titik dan jarak absen.
  - [x] Menambahkan daftar, pencarian, detail, tambah, dan ubah karyawan.
  - [x] Menambahkan reset password yang hanya tampil sekali.
  - [x] Menambahkan pembuatan akun untuk karyawan yang belum punya akun.
- **Absen dan cuti di web admin, lampiran di aplikasi karyawan**
  - [x] Daftar absen per tanggal dengan foto, jam, lokasi, status, pencarian, dan penyaringan.
  - [x] Detail absen dengan selfie, waktu, koordinat, akurasi GPS, jarak ke kantor, dan peta.
  - [x] Daftar dan detail cuti, izin, dan sakit beserta foto lampirannya.
  - [x] Tombol setujui dan tolak untuk absen luar serta pengajuan cuti.
- **Pengumuman dan rekap absen di web admin**
  - [x] Daftar pengumuman dengan status terbit, terjadwal, atau draf, serta jumlah pembaca.
  - [x] Formulir tulis, ubah, jadwalkan, dan hapus pengumuman dengan pratinjau.
  - [x] Rekap absen per bulan untuk setiap karyawan.
  - [x] Unduhan Excel berisi rekap dan catatan harian.
- **Halaman pemilik Dignity**
  - [x] Halaman login pemilik dengan PIN 4 angka di `/pemilik`.
  - [x] Daftar, pencarian, tambah, dan ubah perusahaan klien beserta akun HR pertamanya.
  - [x] Reset password HR klien, serta nonaktifkan dan aktifkan klien.
  - [x] Halaman ubah PIN dan perintah `npm run db:superadmin` untuk PIN yang lupa.
  - [x] Layar PIN dengan tombol angka, bisa juga diketik lewat keyboard.
  - [x] Menu Akun HR untuk membuat akun, mencari, dan reset password HR semua perusahaan.
  - [x] Hapus perusahaan secara permanen setelah mengetik kode perusahaannya.
- **Kantor**
  - [x] Profil perusahaan: nama, bidang usaha, NPWP, telepon, email, website, dan alamat.
  - [x] Unggah, ganti, dan hapus logo perusahaan.
  - [x] Pengaturan jam kerja, zona waktu, dan hari libur oleh HR.
- **Struktur**
  - [x] Halaman Struktur dengan pencarian orang, zoom, geser, dan layar penuh.
  - [x] Panel untuk mengganti atasan dan memasukkan banyak orang ke satu tim sekaligus.
  - [x] Tambah, ubah, dan hapus departemen, divisi, dan jabatan.
  - [x] Pilih head divisi dan masukkan banyak anggota sekaligus.
  - [x] Kotak BOD di puncak pohon dengan CEO di atas Direktur.
  - [x] Tingkat BOD di daftar jabatan dan pilihan departemen untuk setiap karyawan.
- **Jatah cuti**
  - [x] Halaman jatah cuti dengan jumlah terpakai, menunggu, dan sisa.
  - [x] Pengisian jatah yang sama untuk semua karyawan aktif sekaligus.
- **Pengumuman**
  - [x] Pengaturan like dan komentar di formulir pengumuman.
  - [x] Tombol suka dan lembar komentar di aplikasi karyawan.
  - [x] HR bisa melihat siapa yang menyukai, membalas, dan menghapus komentar.
- **Semua formulir web**
  - [x] Dropdown dengan pencarian untuk daftar panjang.
  - [x] Kalender, pemilih jam, saran jabatan dan divisi, serta tombol kurang dan tambah untuk angka.
- **Karyawan, Resign, Peraturan, Profil perusahaan, dan navbar aplikasi**
  - [x] Pengajuan resign di aplikasi beserta pembatalannya.
  - [x] Halaman Resign di admin untuk menyetujui, menolak, dan menutup akun.
  - [x] Unggah dan hapus dokumen peraturan berbentuk PDF di halaman Kantor.
  - [x] Halaman profil perusahaan dan peraturan di aplikasi.
- **Tiket HR, Medical, Pay slip, Route plan, dan Kinerja**
  - [x] Tiket HR: karyawan mengirim pertanyaan atau keluhan, HR menjawab dan menandai selesai.
  - [x] Medical: klaim biaya berobat dengan foto kuitansi, HR menyetujui sebagian atau seluruh biaya, atau menolak.
  - [x] Pay slip: HR mengunggah PDF per karyawan setiap bulan, karyawan hanya bisa membuka miliknya.
  - [x] Route plan: karyawan merencanakan kunjungan ke nasabah lalu melaporkan hasilnya.
  - [x] Kinerja: HR mengatur target dan pencapaian bulanan, bisa menyalin target bulan sebelumnya.
- **Tema aplikasi karyawan**
  - [x] Logo aplikasi di atas kotak putih supaya tetap terbaca di tema gelap.
- **Tampilan kaca buram aplikasi karyawan**
  - [x] Komponen kaca buram yang dipakai bersama di semua halaman.
- **Dokumen karyawan**
  - [x] Menu Dokumen di aplikasi untuk CV, KTP, kartu keluarga, NPWP, ijazah, BPJS, dan buku tabungan.
  - [x] Dokumen lain dengan nama bebas, misalnya sertifikat, sampai 20 file.
  - [x] Halaman kelengkapan dokumen di Layanan HR dan daftar dokumen di detail karyawan, bisa dibuka dan diunduh.
- **Tampilan baru aplikasi karyawan**
  - [x] Tombol geser untuk absen masuk dan pulang.
  - [x] Beranda berisi jam kerja berjalan, layanan utama, minggu ini, dan pengumuman terbaru.
  - [x] Halaman Layanan untuk semua menu karyawan.
  - [x] Kalender bulanan di riwayat absen.
  - [x] Penanda kekuatan password saat mengganti password.
  - [x] Gambar wajah sederhana untuk karyawan tanpa foto.
- **Tampilan baru web admin dan warna perusahaan**
  - [x] Beranda HR berisi absen hari ini, pengajuan yang perlu dicek, kehadiran minggu lalu, dan pengumuman terakhir.
  - [x] Pilihan lima warna aplikasi di Kantor, lengkap dengan contoh tampilan di HP.
  - [x] Pilihan warna awal saat pemilik membuat atau mengubah perusahaan.
  - [x] Kartu perusahaan di panel pemilik memakai warna dan logo perusahaannya.
- **Font judul aplikasi karyawan**
  - [x] Font Bricolage Grotesque beserta lisensinya.
- **Animasi aplikasi karyawan**
  - [x] Transisi buka dari kartu, menu, dan tombol, menggantikan geseran.
  - [x] Serpihan pola perusahaan dan getaran halus saat tombol ditekan.
- **Foto profil karyawan**
  - [x] Halaman Foto profil di aplikasi karyawan dengan 20 avatar.
  - [x] Unggah foto sendiri dan hapus foto profil.
- **Animasi web admin**
  - [x] Transisi buka dan tutup halaman untuk semua tautan.
  - [x] Foto karyawan berpindah dari daftar ke halaman rincian.
  - [x] Serpihan pola perusahaan saat tombol diklik, garis tunggu saat halaman disiapkan.
- **Tiket HR dan pengajuan resign**
  - [x] Lampiran foto atau PDF, paling banyak 3 file, di tiket baru, balasan, jawaban HR, dan pengajuan resign.
- **Plan route**
  - [x] Karyawan bisa menambah, mengubah, menyelesaikan, dan menghapus plan beserta lampirannya.
  - [x] Halaman HR untuk melihat rute harian karyawan tanpa tombol ubah.
- **Kinerja**
  - [x] Formulir hasil kerja untuk target bulan ini atau pekerjaan lain, dengan lampiran.
  - [x] Daftar hasil kerja yang menunggu diperiksa di web admin.
- **Peraturan perusahaan**
  - [x] Halaman menulis dan mengubah peraturan per bab dan pasal, dengan kerangka umum yang bisa dipakai.
  - [x] Halaman baca peraturan di aplikasi dan web admin, dengan daftar isi.
- **Cuti dan izin**
  - [x] Pilihan tujuan pengajuan di formulir cuti dan izin.
  - [x] Halaman persetujuan untuk head divisi di aplikasi karyawan.
- **Web admin, Struktur**
  - [x] Tombol mode Pohon, Kota, dan Orbit di halaman struktur.
  - [x] Mode Kota: tiap divisi menjadi gedung, tiap departemen menjadi lantai, dan BOD ada di menara tengah.
  - [x] Mode Orbit: BOD di pusat, dikelilingi cincin divisi, departemen, lalu karyawan.
  - [x] Panel ringkasan divisi di mode Orbit.
- **Web admin (Dashboard, Absen, Layanan, Pengumuman), aplikasi karyawan (Notifikasi)**
  - [x] Lonceng dan halaman notifikasi di aplikasi karyawan.
  - [x] Badge angka di navbar, layanan, dan riwayat absen untuk hal yang belum dilihat.
  - [x] Notifikasi latar belakang di aplikasi karyawan versi web. Versi APK belum, karena membutuhkan Firebase.
  - [x] Lampiran foto dan PDF di pengumuman, sampai tiga file.
  - [x] Halaman ringkasan layanan dengan daftar kiriman yang belum dijawab.
  - [x] Rekap absen setahun, sebulan, atau rentang tanggal lain, lengkap dengan grafik, urutan paling rajin, dan paling sering terlambat.
  - [x] Rekap harian untuk satu karyawan.
- **Notifikasi APK Android**
  - [x] Notifikasi latar belakang untuk APK Android lewat Firebase. APK rilis berhasil dibangun, tetapi belum dicoba di HP.

#### UI Update

- **Starter monorepo web dan mobile**
  - [x] Menambahkan layout bersama dan halaman beranda web.
  - [x] Menambahkan halaman 404 web.
  - [x] Menambahkan halaman beranda mobile dengan tema terang dan gelap.
- **Pembagian aplikasi karyawan dan website admin**
  - [x] Mengubah nama dan deskripsi website Next.js menjadi website admin dan HR.
  - [x] Mengatur nama, deskripsi, dan warna aplikasi karyawan versi web.
- **Aplikasi karyawan Flutter (login, absen, pengumuman, cuti/izin, profil)**
  - [x] Menerapkan warna dari logo pada tema aplikasi.
  - [x] Menambahkan tumpukan kartu karyawan yang bisa digeser dan berputar.
  - [x] Menambahkan animasi perpindahan halaman, tombol, dan kemunculan isi.
  - [x] Menghapus tema gelap dan halaman beranda sementara dari starter.
- **Absen dengan lokasi dan selfie pada aplikasi karyawan Flutter**
  - [x] Menambahkan animasi radar lokasi, bingkai kamera, dan tumpukan foto.
  - [x] Menampilkan keterangan absen luar kantor pada riwayat absen.
- **Sambungan aplikasi karyawan ke database HRIS v2**
  - [x] Menambahkan tanda proses, pesan kesalahan server, dan tarik ke bawah untuk memuat ulang.
  - [x] Menampilkan tanda pengumuman baru serta status dan catatan HR pada pengajuan.
- **Pemindahan karyawan dari HRIS lama**
  - [x] Menampilkan "Belum diatur" di profil saat tanggal bergabung kosong.
- **Web admin: login HR, kantor, dan karyawan**
  - [x] Menerapkan desain web admin untuk layar komputer dan HP.
- **Login aplikasi karyawan dan web admin**
  - [x] Membedakan pesan kode perusahaan yang tidak dikenal dengan nama atau password yang salah.
- **Absen dan cuti di web admin, lampiran di aplikasi karyawan**
  - [x] Menampilkan jumlah yang menunggu keputusan di menu admin.
  - [x] Menampilkan pilihan kamera atau galeri dan pratinjau foto di formulir cuti.
- **Detail absen di web admin**
  - [x] Menampilkan peta langsung tanpa tombol buka dan tutup.
- **Pengumuman dan rekap absen di web admin**
  - [x] Menambahkan menu Pengumuman dan tombol Rekap bulanan.
- **Halaman pemilik Dignity**
  - [x] Memakai kerangka menu yang sama untuk HR dan pemilik.
  - [x] Merapikan garis fokus ganda di kolom isian.
  - [x] Mengganti menu Klien menjadi Perusahaan dan memisahkan formulir akun HR.
- **Kantor**
  - [x] Membagi menu Kantor menjadi tiga tab.
  - [x] Menampilkan logo perusahaan di sidebar admin, kartu karyawan, dan profil aplikasi karyawan.
- **Struktur**
  - [x] Animasi cabang tumbuh, daun, dan cahaya yang mengalir di sepanjang cabang.
  - [x] Menyusun pohon dari perusahaan, departemen, divisi, head divisi, sampai anggota.
  - [x] Mengganti animasi yang berjalan terus dengan animasi singkat saat halaman dibuka.
  - [x] Head tampil di dalam kartu divisi.
  - [x] Pohon diberi tajuk daun dan warna batang baru.
- **Jatah cuti**
  - [x] Menambahkan tab Pengajuan dan Jatah cuti di menu Cuti/izin.
- **Pengumuman**
  - [x] Animasi hati saat menyukai, juga lewat ketuk dua kali di isi pengumuman.
  - [x] Komentar berbentuk obrolan dengan nama, jabatan, waktu, dan jam.
  - [x] Jumlah suka dan komentar di kartu dan daftar pengumuman.
- **Semua formulir web**
  - [x] Tampilan baru untuk centang, pilihan bulat, dan kotak pencarian.
  - [x] Pesan salah tampil di bawah isian, bukan balon bawaan browser.
- **Karyawan, Resign, Peraturan, Profil perusahaan, dan navbar aplikasi**
  - [x] Navbar aplikasi baru dengan bola yang berpindah ke menu terpilih.
  - [x] Kotak menu lainnya di bawah absen.
  - [x] Menu Tambah karyawan, Edit karyawan, dan Resign di halaman Karyawan.
- **Tiket HR, Medical, Pay slip, Route plan, dan Kinerja**
  - [x] Menu Layanan HR di web admin dengan jumlah tiket dan klaim yang menunggu.
  - [x] Lima menu baru di menu lainnya pada aplikasi karyawan.
- **Navbar aplikasi karyawan**
  - [x] Lingkaran gradasi biru di navbar dihapus.
  - [x] Navbar menjadi putih dengan bayangan halus, bola dan menu aktif berwarna biru.
- **Tema aplikasi karyawan**
  - [x] Semua halaman, kartu, form, kalender, dan navbar memakai warna gelap.
  - [x] Tombol dan pilihan aktif berwarna putih, kartu utama berwarna navy.
  - [x] Warna status, pesan salah, dan tanda suka disesuaikan supaya terbaca di latar gelap.
  - [x] Layar pembuka web memakai latar gelap.
- **Tampilan kaca buram aplikasi karyawan**
  - [x] Latar halaman memakai cahaya abu dan sedikit navy.
  - [x] Kartu, menu, isian, dan pilihan menjadi kaca tembus cahaya dengan tepi terang.
  - [x] Navbar, panel bawah, dan panel komentar mengaburkan isi di belakangnya.
  - [x] Kartu karyawan, sisa cuti, kinerja, dan pengumuman memakai lengkung logo yang kabur.
  - [x] Teks kecil dibuat lebih terang supaya terbaca di atas kaca.
- **Tema web admin**
  - [x] Warna, latar, kartu, tombol, tabel, dan isian mengikuti palet abu gelap dengan sedikit navy.
  - [x] Sidebar, dialog, kalender, dan daftar pilihan memakai kaca buram.
  - [x] Halaman login HR, layar PIN, dan halaman superadmin ikut bertema gelap.
  - [x] Pohon struktur perusahaan memakai warna abu dan navy.
- **Dokumen karyawan**
  - [x] Pilihan sumber file di aplikasi bisa kamera, galeri, atau PDF.
- **Tampilan baru aplikasi karyawan**
  - [x] Tema terang dengan kartu putih, pola datar, dan menu bawah berlekuk di semua layar.
  - [x] Pengumuman terbaru tampil sebagai kartu besar, sisanya sebagai daftar dengan saringan belum dibaca.
  - [x] Sisa cuti tampil sebagai lingkaran hari.
- **Tampilan baru web admin dan warna perusahaan**
  - [x] Tema terang di semua halaman HR, pemilik, login, dan layar PIN.
  - [x] Gambar wajah sederhana di daftar karyawan.
  - [x] Pohon struktur memakai warna perusahaan dengan kartu berbentuk daun.
  - [x] Tab layanan menggantikan halaman menu Layanan.
  - [x] Tombol tambah, edit, dan resign pindah ke atas halaman Karyawan.
- **Font judul aplikasi karyawan**
  - [x] Judul, jam, dan angka besar memakai Bricolage Grotesque dengan jarak huruf yang disesuaikan.
- **Animasi aplikasi karyawan**
  - [x] Tombol, kartu, pilihan, ikon, dan tab mengecil lalu memantul saat ditekan.
  - [x] Dialog dan kalender membesar dari titik ketukan, lembar pilihan muncul berurutan.
- **Foto profil karyawan**
  - [x] Foto profil tampil di beranda, kartu karyawan, komentar, serta daftar dan rincian di web admin.
- **Animasi web admin**
  - [x] Tombol, ikon, tab, dialog, dan daftar pilihan punya gerakan.
  - [x] Angka dan grafik di beranda bergerak naik saat muncul.
- **Tiket HR dan pengajuan resign**
  - [x] Foto lampiran terbuka satu layar penuh di aplikasi, PDF tampil dengan nama dan ukurannya.
- **Plan route**
  - [x] Rute harian berupa jalan berkelok dengan pilihan hari per minggu.
- **Kinerja**
  - [x] Riwayat hasil kerja dan status pemeriksaannya di aplikasi.
- **Peraturan perusahaan**
  - [x] Daftar peraturan berupa sampul buku.
- **Cuti dan izin**
  - [x] Tujuan pengajuan dan nama yang memutuskan tampil di aplikasi dan web admin.
- **Web admin, Struktur**
  - [x] Pencarian, zoom, tombol tambah, dan panel karyawan dipakai bersama oleh ketiga mode.
  - [x] Tampilan ketiga mode dicek di ukuran laptop dan HP.
- **Web admin (Dashboard, Absen, Layanan, Pengumuman), aplikasi karyawan (Notifikasi)**
  - [x] Beranda web admin berganti nama menjadi Dashboard.
  - [x] Menu Layanan di sidebar terbuka seperti akar dan menampilkan semua layanannya.
  - [x] Detail absen menampilkan tepat waktu atau terlambat berapa menit, hanya di web admin.
- **Notifikasi APK Android**
  - [x] Ikon lonceng dan warna Dignity untuk notifikasi Android.

#### Logic Update

- **Starter monorepo web dan mobile**
  - [x] Menambahkan navigasi dan pengelolaan state tema pada Flutter.
  - [ ] Menambahkan pemberitahuan saat koneksi internet web terputus (belum diuji langsung di browser).
- **Pembagian aplikasi karyawan dan website admin**
  - [x] Menambahkan metadata `noindex` agar website admin tidak diindeks mesin pencari.
- **Aplikasi karyawan Flutter (login, absen, pengumuman, cuti/izin, profil)**
  - [x] Menambahkan pencatatan absen masuk dan pulang, termasuk konfirmasi pulang lebih awal.
  - [x] Menambahkan status terlambat untuk absen setelah pukul 08.00.
  - [x] Menambahkan perhitungan hari kerja dan sisa cuti pada pengajuan.
  - [x] Menambahkan pemeriksaan isian login, cuti, dan ubah password.
- **Absen dengan lokasi dan selfie pada aplikasi karyawan Flutter**
  - [x] Membatasi absen kantor sampai 100 meter dari titik kantor.
  - [x] Membatasi absen luar kantor hanya untuk karyawan yang diizinkan HR.
  - [x] Membatasi hasil cek lokasi selama 10 menit.
- **Sambungan aplikasi karyawan ke database HRIS v2**
  - [x] Melanjutkan login tanpa mengisi ulang data dan kembali ke login saat sesi berakhir.
  - [x] Memakai jam, jadwal, hari libur, dan jatah cuti dari server.
- **Pemindahan karyawan dari HRIS lama**
  - [x] Merapikan nama, menyaring akun nonaktif dan akun percobaan, serta membuat password baru.
- **Pengisian karyawan di HRIS v2**
  - [x] Mengizinkan titik kantor diisi belakangan.
- **Web admin: login HR, kantor, dan karyawan**
  - [x] Mengeluarkan karyawan dari semua perangkat saat password di-reset atau akun dinonaktifkan.
  - [x] Mencegah HR menonaktifkan akun atau mencabut akses HR miliknya sendiri.
- **Password akun karyawan**
  - [x] Membuat password 8 angka acak untuk akun baru, reset password, dan impor.
- **Login aplikasi karyawan dan web admin**
  - [x] Mengizinkan kode perusahaan ditulis tanpa tanda hubung.
  - [x] Menulis daftar password hasil impor tanpa tanda kutip.
- **Absen dan cuti di web admin, lampiran di aplikasi karyawan**
  - [x] Mengecilkan foto lampiran sebelum dikirim.
  - [x] Mewajibkan alasan saat HR menolak.
- **Pengumuman dan rekap absen di web admin**
  - [x] Menghitung tidak absen dari hari kerja yang sudah lewat, sejak karyawan terdaftar.
- **Database dan akses web admin**
  - [x] Menentukan akses web admin dari tabel `admins`, bukan dari kolom `users.role`.
- **Halaman pemilik Dignity**
  - [x] Mengunci login pemilik selama 1 jam setelah 5 kali salah.
  - [x] Mengirim PIN otomatis setelah angka keempat.
- **Kantor**
  - [x] Mengecilkan logo di browser sebelum dikirim.
- **Struktur**
  - [x] Mengelompokkan karyawan yang belum punya atasan maupun tim di cabang tersendiri.
  - [x] Menggeser dan zoom pohon tanpa menggambar ulang semua kartu.
  - [x] Mendaftarkan jabatan dan divisi baru dari formulir karyawan secara otomatis.
  - [x] Anggota ikut pindah saat departemennya dipindah ke divisi lain.
  - [x] Karyawan yang pindah divisi keluar dari departemen lamanya.
- **Jatah cuti**
  - [x] Menandai karyawan yang cutinya sudah melebihi jatah.
- **Pengumuman**
  - [x] Tanda suka langsung berubah di layar dan dikembalikan kalau server menolak.
- **Semua formulir web**
  - [x] Semua pilihan bisa dipakai dengan mouse dan papan ketik, juga di layar HP.
  - [x] Waktu terbit pengumuman dipisah menjadi tanggal dan jam.
- **Karyawan, Resign, Peraturan, Profil perusahaan, dan navbar aplikasi**
  - [x] Karyawan hanya bisa punya satu pengajuan resign yang berjalan.
  - [x] Akun tetap aktif setelah resign disetujui sampai HR menutupnya.
- **Tiket HR, Medical, Pay slip, Route plan, dan Kinerja**
  - [x] Daftar pengajuan, pemuatan halaman, isian foto, dan pengiriman formulir memakai bagian bersama.
- **Dokumen karyawan**
  - [x] Unggahan baru di jenis yang sama menggantikan file lama.
  - [x] Waktu tunggu pengiriman file di aplikasi menjadi 2 menit.
- **Tampilan baru aplikasi karyawan**
  - [x] Lima pilihan warna perusahaan di aplikasi, dipasang saat login sesuai data server.
- **Tampilan baru web admin dan warna perusahaan**
  - [x] HR masuk ke beranda setelah login.
  - [x] Panel HR ikut berubah warna setelah pilihan disimpan.
- **Animasi aplikasi karyawan**
  - [x] Semua animasi dilewati kalau pengguna mematikan animasi di HP.
- **Animasi web admin**
  - [x] Animasi dilewati kalau pengguna meminta gerakan dikurangi.
- **Tiket HR dan pengajuan resign**
  - [x] Balasan tiket boleh berisi lampiran saja.
- **Plan route**
  - [x] Plan bisa ditandai selesai langsung dari bulatan di rute.
- **Kinerja**
  - [x] Jumlah masuk ke pencapaian target setelah disetujui HR, dan hanya dihitung sekali.
  - [x] Hasil kerja bisa ditarik selama belum diperiksa.
- **Peraturan perusahaan**
  - [x] Nomor pasal berlanjut otomatis antar bab. PDF menjadi opsional.
- **Cuti dan izin**
  - [x] Head divisi hanya bisa memutuskan pengajuan anggotanya yang dikirim ke dia.
  - [x] Kalau divisi belum punya head, pengajuan dikirim ke HR. HR tetap bisa memutuskan semuanya.
- **Web admin, Struktur**
  - [x] Mode terakhir diingat di browser.
- **Web admin (Dashboard, Absen, Layanan, Pengumuman), aplikasi karyawan (Notifikasi)**
  - [x] Status terlambat tidak lagi dikirim ke aplikasi karyawan.
  - [x] Rekap absen hanya bisa diunduh sebagai PDF. Unduhan Excel dihapus.
- **Notifikasi APK Android**
  - [x] Aplikasi memilih cara daftar notifikasi sesuai perangkat, browser atau Android.

#### Backend Update

- **Sambungan aplikasi karyawan ke database HRIS v2**
  - [x] Membuat API login, absen, cuti, pengumuman, dan ubah password.
  - [x] Memeriksa ulang jarak, izin absen luar, absen ganda, dan sisa cuti di server.
- **Pemindahan karyawan dari HRIS lama**
  - [x] Mengizinkan tanggal bergabung kosong pada data profil.
- **Web admin: login HR, kantor, dan karyawan**
  - [x] Membatasi semua data dan perubahan pada perusahaan HR yang login.
- **Absen dan cuti di web admin, lampiran di aplikasi karyawan**
  - [x] Menolak lampiran selain foto JPG, PNG, atau WebP.
  - [x] Membatasi foto karyawan hanya untuk HR di perusahaan yang sama.
- **Pengumuman dan rekap absen di web admin**
  - [x] Membatasi pengumuman dan rekap hanya untuk HR di perusahaan yang sama.
- **Database dan akses web admin**
  - [x] Menyesuaikan tambah karyawan, ubah data, dan skrip impor dengan tabel `admins`.
- **Halaman pemilik Dignity**
  - [x] Memisahkan sesi pemilik dari sesi HR dan karyawan.
  - [x] Menghapus karyawan, akun, absen, cuti, pengumuman, dan foto bersama perusahaannya.
- **Kantor**
  - [x] Menambahkan API `/api/v1/company` untuk aplikasi karyawan.
  - [x] Menghapus file logo saat logo diganti atau perusahaannya dihapus.
- **Struktur**
  - [x] Memeriksa perusahaan dan susunan atasan sebelum menyimpan.
  - [x] Memperbarui data karyawan saat nama divisi atau jabatan diganti.
  - [x] Menolak penghapusan jabatan yang masih dipakai.
  - [x] Departemen dari divisi atau perusahaan lain ditolak.
- **Jatah cuti**
  - [x] Membatasi jatah 0 sampai 60 hari dan hanya untuk karyawan aktif di perusahaan sendiri.
- **Pengumuman**
  - [x] API suka dan komentar dengan pemeriksaan perusahaan, waktu terbit, dan pengaturan HR.
  - [x] Membatasi komentar 500 karakter dan 10 komentar per menit.
- **Karyawan, Resign, Peraturan, Profil perusahaan, dan navbar aplikasi**
  - [x] API resign dan peraturan, dengan tautan dokumen yang berlaku satu jam dan mati saat karyawan keluar.
  - [x] Data resign dan peraturan perusahaan lain tidak bisa dibuka.
- **Tiket HR, Medical, Pay slip, Route plan, dan Kinerja**
  - [x] API tiket, klaim medical, slip gaji, kunjungan, dan kinerja.
  - [x] Hapus perusahaan ikut menghapus data dan file layanan.
- **Percakapan tiket HR**
  - [x] Sisi pesan ditentukan dari peran pengirim, bukan dari akunnya.
- **Dokumen karyawan**
  - [x] API `/documents` untuk melihat, mengunggah, dan menghapus dokumen sendiri.
  - [x] File hanya bisa dibuka pemiliknya dan HR perusahaan yang sama.
  - [x] Dokumen ikut terhapus saat superadmin menghapus perusahaan.
- **Tampilan baru web admin dan warna perusahaan**
  - [x] API login dan profil mengirim warna perusahaan ke aplikasi karyawan.
  - [x] Logo klien hanya bisa dibuka pemilik yang sudah masuk.
- **Foto profil karyawan**
  - [x] API avatar dan foto profil. Foto hanya bisa dilihat karyawan dan HR perusahaan yang sama.
  - [x] Foto lama ikut terhapus saat diganti atau saat perusahaan dihapus.
- **Tiket HR dan pengajuan resign**
  - [x] Lampiran hanya bisa dibuka pemiliknya dan HR perusahaan yang sama.
  - [x] File yang gagal tersimpan ke database ikut dibersihkan.
- **Plan route**
  - [x] API `/plans` menggantikan `/visits`. Plan hanya bisa diubah pemiliknya.
- **Kinerja**
  - [x] API kirim, tarik, dan periksa hasil kerja.
- **Peraturan perusahaan**
  - [x] API peraturan mengirim bab dan pasalnya.
- **Cuti dan izin**
  - [x] API keputusan head divisi dan foto lampiran anggotanya.
- **Web admin (Dashboard, Absen, Layanan, Pengumuman), aplikasi karyawan (Notifikasi)**
  - [x] API notifikasi dan pendaftaran perangkat.
  - [x] Pengumuman terjadwal memberi tahu karyawan saat waktunya tiba.
  - [x] Pembuat PDF tanpa paket tambahan.
- **Notifikasi APK Android**
  - [x] Pengiriman notifikasi ke Android, dan perangkat yang sudah tidak terdaftar dihapus otomatis.

#### Database Update

- **Rancangan database HRIS v2**
  - [x] Membuat 12 tabel kosong untuk perusahaan, karyawan, login, absen, cuti, dan pengumuman.
  - [x] Menguji penolakan data absen ganda, nama login ganda, dan tanggal cuti terbalik.
- **Pemindahan karyawan dari HRIS lama**
  - [x] Menambahkan berkas perubahan agar tanggal bergabung boleh kosong, belum diterapkan di `hris_v2`.
- **Pengisian karyawan di HRIS v2**
  - [x] Mengizinkan tanggal bergabung kosong di `hris_v2`.
  - [x] Memasukkan 1 perusahaan dan 28 karyawan beserta akunnya ke `hris_v2`.
- **Password akun karyawan**
  - [x] Mengganti password 27 akun di `hris_v2` dengan angka acak dan mencocokkannya satu per satu.
- **Database dan akses web admin**
  - [x] Membuat tabel `admins` di `hris_v2` dan memindahkan akun HR yang sudah ada.
  - [x] Membuat tabel `superadmin` di `hris_v2`, masih kosong.
- **Halaman pemilik Dignity**
  - [x] Membuat tabel `superadmin_sessions` dan mengisi akun pemilik di `hris_v2`.
- **Kantor**
  - [x] Menambahkan 7 kolom profil di tabel `companies` pada `hris_v2`, data lama tetap utuh.
- **Struktur**
  - [x] Membuat tabel `departments`, `divisions`, dan `positions` di `hris_v2`, data karyawan tetap utuh.
  - [x] Migrasi 008 menambah kolom divisi di departemen, departemen di karyawan, dan tingkat BOD di jabatan.
- **Pengumuman**
  - [x] Membuat tabel `announcement_likes` dan `announcement_comments` serta dua kolom pengaturan di `hris_v2`, data lama tetap utuh.
- **Karyawan, Resign, Peraturan, Profil perusahaan, dan navbar aplikasi**
  - [x] Migrasi 009 menambah tabel pengajuan resign dan migrasi 010 menambah tabel peraturan.
- **Tiket HR, Medical, Pay slip, Route plan, dan Kinerja**
  - [x] Migrasi `011_layanan_karyawan.sql` menambah enam tabel dan sudah dipasang di `hris_v2`.
- **Dokumen karyawan**
  - [x] Tabel `employee_documents` lewat `012_dokumen_karyawan.sql`, sudah dipasang di `hris_v2`.
- **Tampilan baru web admin dan warna perusahaan**
  - [x] Kolom `theme` di `companies` lewat `013_warna_perusahaan.sql`, sudah dipasang di `hris_v2`.
- **Foto profil karyawan**
  - [x] Kolom `picture` di `employees` lewat `014_foto_profil.sql`, sudah dipasang di `hris_v2`.
- **Tiket HR dan pengajuan resign**
  - [x] Tabel `attachments` lewat `015_lampiran.sql`, sudah dipasang di `hris_v2`.
- **Plan route**
  - [x] Tabel `visits` yang masih kosong menjadi `plans` lewat `016_plan_route.sql`, sudah dipasang di `hris_v2`.
- **Kinerja**
  - [x] Tabel `performance_reports` lewat `017_laporan_kinerja.sql`, sudah dipasang di `hris_v2`.
- **Peraturan perusahaan**
  - [x] Tabel `regulation_articles` lewat `018_isi_peraturan.sql`, sudah dipasang di `hris_v2`.
- **Cuti dan izin**
  - [x] Kolom `send_to` di `leave_requests` lewat `019_persetujuan_head_divisi.sql`, sudah dipasang di `hris_v2`.
- **Web admin (Dashboard, Absen, Layanan, Pengumuman), aplikasi karyawan (Notifikasi)**
  - [x] Migrasi 020 sampai 022 untuk lampiran pengumuman, jam kerja di absen, notifikasi, dan perangkat penerima.
- **Notifikasi APK Android**
  - [x] Migrasi 023 untuk jenis perangkat penerima notifikasi.

#### Integration Update

- **Starter monorepo web dan mobile**
  - [x] Menyiapkan klien API web di `web/src/services/api-client.ts` (belum dihubungkan ke backend).
  - [x] Menyiapkan klien API mobile di `flutter/lib/services/api_client.dart` (belum dihubungkan ke backend).
- **Absen dengan lokasi dan selfie pada aplikasi karyawan Flutter**
  - [x] Menambahkan paket `geolocator` dan `camera` untuk Android dan web.
- **Sambungan aplikasi karyawan ke database HRIS v2**
  - [x] Menyambungkan API ke database MariaDB `hris_v2`.
  - [x] Menyambungkan aplikasi Flutter ke API.
- **Pengisian karyawan di HRIS v2**
  - [x] Menguji login, riwayat absen, cuti, dan pengumuman dengan data di `hris_v2`.
- **Web admin: login HR, kantor, dan karyawan**
  - [x] Menguji titik kantor, izin absen luar, dan password baru sampai terbaca oleh API aplikasi karyawan.
- **Password akun karyawan**
  - [x] Menguji login API dengan password baru.
- **Login aplikasi karyawan dan web admin**
  - [x] Menguji login 27 akun di `hris_v2` lewat API.
- **Absen dan cuti di web admin, lampiran di aplikasi karyawan**
  - [x] Menguji pengajuan dengan foto dari aplikasi Flutter web sampai keputusan HR di database percobaan.
- **Pengumuman dan rekap absen di web admin**
  - [x] Menguji pengumuman dari web admin sampai tampil di API aplikasi, di database percobaan.
- **Database dan akses web admin**
  - [x] Menguji pemberian dan pencabutan akses HR di database percobaan, serta login HR di `hris_v2`.
- **Halaman pemilik Dignity**
  - [x] Menguji klien baru dari halaman pemilik sampai HR-nya bisa masuk, di database percobaan.
  - [x] Memeriksa login pemilik, HR, dan karyawan di `hris_v2`.
  - [x] Menguji pembuatan sampai penghapusan perusahaan di database percobaan, data perusahaan lain tetap utuh.
- **Kantor**
  - [x] Menguji profil, logo, jam kerja, dan hari libur sampai ke API karyawan di database percobaan.
- **Struktur**
  - [x] Menguji pohon, atasan berputar, akses lintas perusahaan, dan layar HP di database percobaan.
  - [x] Menguji struktur, akses lintas perusahaan, dan fitur lama di database percobaan.
- **Jatah cuti**
  - [x] Menguji jatah baru sampai ke API karyawan di database percobaan.
- **Pengumuman**
  - [x] Menguji web, API, dan aplikasi versi web di database percobaan.
- **Semua formulir web**
  - [x] Menguji penyimpanan dari isian baru di database percobaan.
- **Karyawan, Resign, Peraturan, Profil perusahaan, dan navbar aplikasi**
  - [x] Aplikasi membaca resign, profil, dan peraturan dari API.
- **Tiket HR, Medical, Pay slip, Route plan, dan Kinerja**
  - [x] Aplikasi karyawan memakai API layanan yang baru.
- **Dokumen karyawan**
  - [x] Paket `file_selector` di Flutter untuk memilih file PDF.
- **Foto profil karyawan**
  - [x] Aplikasi karyawan mengirim dan memuat foto profil lewat API.
- **Tiket HR dan pengajuan resign**
  - [x] Tiket dan resign dikirim ke API sebagai formulir dengan file.
- **Plan route**
  - [x] Aplikasi karyawan membaca dan mengirim plan lewat API.
- **Kinerja**
  - [x] Hasil kerja yang menunggu ikut dihitung di menu dan beranda HR.
- **Peraturan perusahaan**
  - [x] Peraturan yang ditulis HR langsung terbaca di aplikasi karyawan.
- **Cuti dan izin**
  - [x] Hasil keputusan head divisi langsung terbaca karyawan dan HR.
- **Web admin (Dashboard, Absen, Layanan, Pengumuman), aplikasi karyawan (Notifikasi)**
  - [x] Pengiriman notifikasi terenkripsi lewat layanan push browser, dicoba di Chrome.
- **Notifikasi APK Android**
  - [x] Aplikasi Android terdaftar di Firebase. Pengiriman dari server diterima API Firebase dengan ID uji.

**Commit terkait:**

- Menambahkan aplikasi web Next.js dengan struktur modular
- Menambahkan aplikasi mobile Flutter dengan struktur modular
- Menambahkan dukungan web pada aplikasi karyawan Flutter
- Menjadikan website Next.js khusus admin dan HR
- Menambahkan logo dan ikon aplikasi Dignity HRIS
- Membuat halaman aplikasi karyawan dengan animasi
- Menambahkan absen dengan lokasi dan selfie
- Menambahkan rancangan tabel HRIS v2
- Menambahkan API karyawan ke database HRIS v2
- Menyambungkan aplikasi karyawan ke API
- Menambahkan impor karyawan dari HRIS lama
- Mengizinkan impor karyawan tanpa titik kantor
- Menambahkan web admin untuk kantor dan karyawan
- Memakai angka acak untuk password akun
- Memperjelas pesan login dan menerima isian hasil salinan
- Menambahkan halaman absen dan cuti di web admin
- Menampilkan peta absen secara langsung
- Menambahkan pengumuman dan rekap absen bulanan
- Memisahkan admin dan superadmin ke tabel sendiri
- Menambahkan halaman pemilik untuk mengelola klien
- Menambahkan tombol PIN, menu akun HR, dan hapus perusahaan
- Menambahkan profil, logo, jam kerja, dan hari libur di menu Kantor
- Menambahkan halaman struktur perusahaan berbentuk pohon
- Menambahkan halaman jatah cuti
- Menambahkan departemen, divisi, dan jabatan di pohon struktur
- Menambahkan like dan komentar di pengumuman
- Mengganti isian bawaan browser dengan desain Dignity
- Mengubah struktur menjadi BOD, divisi, lalu departemen
- Menambahkan resign, profil perusahaan, peraturan, dan navbar baru
- Menambahkan tiket HR, medical, pay slip, route plan, dan kinerja
- Memperbarui warna navbar aplikasi karyawan
- Menerapkan tema gelap monokrom di aplikasi karyawan
- Menerapkan tampilan kaca buram di aplikasi karyawan
- Memperbaiki posisi jawaban HR di percakapan tiket
- Menerapkan tema gelap kaca buram di web admin
- Menambahkan dokumen karyawan di aplikasi dan web admin
- Menerapkan desain terang baru di aplikasi karyawan
- Menerapkan desain terang baru di web admin
- Menyamakan font judul aplikasi karyawan dengan web admin
- Menambahkan animasi buka dan sentuh di aplikasi karyawan
- Menambahkan ganti foto profil karyawan
- Menambahkan animasi dan foto karyawan di web admin
- Menambahkan lampiran, plan route, hasil kerja, isi peraturan, dan persetujuan head divisi di web dan API
- Menambahkan lampiran, plan route, hasil kerja, isi peraturan, dan persetujuan head divisi di aplikasi karyawan
- Menambahkan lampiran, plan route, hasil kerja, isi peraturan, dan persetujuan head divisi di web dan API
- Menambahkan lampiran, plan route, hasil kerja, isi peraturan, dan persetujuan head divisi di aplikasi karyawan
- Menambahkan lampiran, plan route, hasil kerja, isi peraturan, dan persetujuan head divisi di web dan API
- Menambahkan lampiran, plan route, hasil kerja, isi peraturan, dan persetujuan head divisi di aplikasi karyawan
- Menambahkan lampiran, plan route, hasil kerja, isi peraturan, dan persetujuan head divisi di web dan API
- Menambahkan lampiran, plan route, hasil kerja, isi peraturan, dan persetujuan head divisi di aplikasi karyawan
- Menambahkan lampiran, plan route, hasil kerja, isi peraturan, dan persetujuan head divisi di web dan API
- Menambahkan lampiran, plan route, hasil kerja, isi peraturan, dan persetujuan head divisi di aplikasi karyawan
- Menambahkan mode Kota dan Orbit di halaman struktur
- Menambahkan rekap absen PDF, lampiran pengumuman, akar layanan, dan notifikasi di web dan API
- Menambahkan notifikasi, badge, dan lampiran pengumuman di aplikasi karyawan
- Menambahkan notifikasi latar belakang untuk APK Android

---

## 29 Desember 2026

### Project: HRIS Dignity DIM

**Ringkasan per modul/halaman:**

- **Tiket HR:** HR bisa mengunci percakapan tiket yang sudah selesai dengan tombol yang jelas, dan karyawan melihat bahwa percakapannya dikunci.
- **Buka kunci tiket HR:** HR bisa membuka lagi percakapan tiket yang sudah dikunci.
- **Latar halaman Struktur:** Setiap mode struktur punya latar bergambar dengan animasi ringan yang mengikuti warna perusahaan.
- **Titik absen:** Halaman titik absen menampilkan Google Maps dengan lingkaran radius sesuai skala peta.
- **Cek lokasi absen di aplikasi karyawan:** Karyawan yang berada di area kantor melihat Google Maps dengan lingkaran area absen dan posisinya.
- **Log aktivitas:** Catatan di tanggal yang sama digabung menjadi satu form per hari.
- **Nomor versi:** Web admin dan aplikasi karyawan menampilkan nomor versi yang sama, yaitu 2.4.0.
- **Atasan karyawan:** Atasan di aplikasi karyawan dan web admin mengikuti head divisi di Struktur. Versi naik menjadi 2.4.1.
- **Versi rilis aplikasi karyawan:** Versi rilis selalu tersambung ke server domain dan tidak pernah berisi data contoh.
- **Menu web admin:** Menu samping dikelompokkan menjadi Data Karyawan, Manajemen Waktu, Kantor, dan Layanan. Versi naik menjadi 2.5.0.
- **Foto profil dan logo:** Data contoh hanya muncul kalau sengaja diminta, dan gambar yang filenya hilang diganti gambar bawaan.
- **Payroll:** HR mengatur gaji, penambah, dan pengurang setiap karyawan per periode. THP dan slipnya dibuat otomatis tanpa unggah file. Versi naik menjadi 2.6.0.
- **Slip gaji di aplikasi karyawan:** Karyawan melihat rincian gajinya berbentuk struk dan bisa menyimpannya sebagai PDF.
- **Web admin, Struktur:** garis koordinasi putus-putus antar orang dan divisi di mode Pohon, Kota, dan Orbit
- **Web admin (Kantor, Peminjaman Fasilitas) dan aplikasi karyawan (Pinjam barang):** karyawan bisa meminjam barang kantor dari aplikasi, dan HR mencatatnya dari disetujui sampai barang kembali
- **Mode contoh aplikasi karyawan:** Mode contoh dihapus karena proyek sudah dipakai perusahaan. Aplikasi hanya memakai data dari server.

#### Fixed

- **Tiket HR**
  - [x] Kolom balasan di aplikasi karyawan langsung hilang kalau HR mengunci percakapan saat balasan sedang ditulis.
- **Atasan karyawan**
  - [x] Atasan di profil aplikasi karyawan tetap kosong walaupun divisinya sudah punya head.
- **Versi rilis aplikasi karyawan**
  - [x] Versi rilis yang dibangun tanpa `API_BASE_URL` menampilkan pengumuman, slip gaji, dan atasan contoh.
- **Foto profil dan logo**
  - [x] Foto profil tidak lagi hilang karena aplikasi memakai data contoh tanpa disengaja.
  - [x] Logo dan foto yang filenya tidak ada di server tidak lagi tampil sebagai gambar rusak.

#### Add

- **Tiket HR**
  - [x] Tes percakapan yang dikunci HR di aplikasi karyawan.
- **Buka kunci tiket HR**
  - [x] Tombol "Buka kunci" di `/layanan/tiket/{id}` untuk tiket yang dikunci.
- **Latar halaman Struktur**
  - [x] Latar mode Pohon: perbukitan, matahari, awan, dan daun gugur.
  - [x] Latar mode Kota: gedung di kejauhan dengan lampu jendela, awan, dan balon udara.
  - [x] Latar mode Orbit: langit malam dengan bintang, planet, dan bintang jatuh.
- **Titik absen**
  - [x] Google Maps di `/kantor/titik`, menggantikan gambar lingkaran biasa.
  - [x] Lingkaran radius di atas peta yang mengikuti jarak absen.
- **Cek lokasi absen di aplikasi karyawan**
  - [x] Google Maps di layar cek lokasi, untuk aplikasi Android dan web.
  - [x] Lingkaran area absen dan penanda posisi karyawan di atas peta.
- **Nomor versi**
  - [x] Daftar versi dan cara menaikkannya di `docs/versi.md`.
  - [x] Tes yang memastikan nomor versi sama di aplikasi, `pubspec.yaml`, dan web admin.
- **Payroll**
  - [x] Halaman Payroll menggantikan Slip gaji di menu Layanan, dengan tampilan struk dan tabel.
  - [x] HR bebas menambah, mengubah, dan menghapus komponen penambah dan pengurang.
  - [x] Gaji bisa disalin dari periode lalu, dan semua slip bisa diterbitkan sekaligus.
- **Slip gaji di aplikasi karyawan**
  - [x] Slip tampil lengkap dengan komponennya, dan slip bulan lalu bisa dibuka lagi.
- **Struktur**
  - [x] HR bisa menambah garis koordinasi dari orang atau divisi ke orang atau divisi lain, dengan keterangan urusan yang boleh kosong
  - [x] Garis tampil di mode Pohon, Kota, dan Orbit, bisa disembunyikan, dan yang bukan milik orang terpilih diredupkan
  - [x] Daftar garis dan tombol hapusnya ada di panel orang dan di jendela divisi
  - [x] Garis komando dan atasan karyawan tidak berubah
- **Peminjaman barang di web admin**
  - [x] HR bisa menambah barang dan fasilitas beserta kategori, stok, dan kondisinya
  - [x] HR menyetujui atau menolak pinjaman, menyerahkan barang, dan menerimanya kembali
  - [x] Pinjaman yang lewat tanggal kembali ditandai terlambat
  - [x] Riwayat pinjaman bisa dicari dan diunduh sebagai CSV
- **Peminjaman barang di aplikasi karyawan**
  - [x] Menu Pinjam barang di halaman Layanan
  - [x] Karyawan memilih barang, jumlah, tanggal, dan keperluan, lalu melihat tahap pinjamannya
  - [x] Pinjaman bisa dibatalkan selama barangnya belum diterima

#### UI Update

- **Tiket HR**
  - [x] Tombol "Tandai selesai" di `/layanan/tiket/{id}` menjadi "Kunci percakapan" dengan ikon gembok dan penjelasan akibatnya.
  - [x] Status dan saringan tiket "Selesai" menjadi "Dikunci" di web admin dan aplikasi karyawan.
  - [x] Keterangan percakapan terkunci memakai ikon gembok di web admin dan aplikasi karyawan.
- **Buka kunci tiket HR**
  - [x] Konfirmasi kunci menjelaskan bahwa kuncinya bisa dibuka lagi.
- **Latar halaman Struktur**
  - [x] Cincin Orbit diberi alas terang dan nama anggota di luar cincin menjadi putih, supaya terbaca di latar gelap.
- **Titik absen**
  - [x] Tanpa koordinat, lingkarannya hilang dan peta menampilkan Indonesia dengan petunjuk mengisi koordinat.
- **Cek lokasi absen di aplikasi karyawan**
  - [x] Di luar area kantor, tampilannya tetap gambar lingkaran seperti sebelumnya.
  - [x] Selama peta belum termuat, gambar lingkaran yang lama tetap tampil.
- **Nomor versi**
  - [x] Versi tampil di bagian bawah halaman Profil aplikasi karyawan.
  - [x] Versi tampil di halaman login HR, menu samping panel HR, dan panel pemilik.
- **Atasan karyawan**
  - [x] Panel orang di `/struktur` menampilkan head divisi sebagai atasan, tanpa perlu dipilih.
  - [x] Halaman ubah karyawan menjelaskan kapan pilihan atasan dipakai.
  - [x] Profil aplikasi karyawan menampilkan keterangan kalau sedang memakai mode contoh.
- **Menu web admin**
  - [x] Data Karyawan berisi Karyawan dan Struktur Organisasi. Manajemen Waktu berisi Absen serta Cuti dan Izin.
  - [x] Di layar HP, isi kelompok menu tampil sebagai tab di bawah menu utama.
- **Mode contoh aplikasi karyawan**
  - [x] Keterangan mode contoh di halaman login dan Profil dihapus.
- **Payroll**
  - [x] Hasil slip langsung berubah saat HR mengetik nominalnya.
- **Slip gaji di aplikasi karyawan**
  - [x] Tampilan slip berubah dari daftar file menjadi struk.

#### Logic Update

- **Tiket HR**
  - [x] Aplikasi karyawan memuat ulang tiket saat balasannya ditolak karena percakapan sudah dikunci.
- **Buka kunci tiket HR**
  - [x] Setelah kunci dibuka, status tiket mengikuti pengirim pesan terakhir: "Sudah dijawab" kalau HR, "Perlu dijawab" kalau karyawan.
- **Latar halaman Struktur**
  - [x] Animasi latar hanya memakai transform dan opacity. Beban thread utama terukur di bawah 1% dengan 60 fps di Chrome.
- **Titik absen**
  - [x] Zoom peta menyesuaikan jarak absen, supaya lingkarannya selalu muat.
  - [x] Cara membaca koordinat dipakai bersama oleh peta dan server.
- **Cek lokasi absen di aplikasi karyawan**
  - [x] Zoom peta menyesuaikan jarak absen kantor.
- **Atasan karyawan**
  - [x] Atasan pilihan HR hanya berlaku untuk head divisi, BOD, dan karyawan yang divisinya belum punya head.
- **Versi rilis aplikasi karyawan**
  - [x] Alamat server bawaan versi rilis adalah `https://hris.mabdeswa.co.id/api/v1`. Mode contoh hanya ada di `flutter run`.
- **Foto profil dan logo**
  - [x] Aplikasi karyawan selalu tersambung ke server domain, kecuali dijalankan dengan `DEMO=true`.
- **Payroll**
  - [x] THP dihitung dari gaji saat ini ditambah penambah, lalu dikurangi pengurang. THP di bawah nol ditolak.
  - [x] Periode gaji berjalan dari tanggal 21 sampai tanggal 20.
  - [x] Slip baru terlihat karyawan setelah diterbitkan HR.
- **Mode contoh aplikasi karyawan**
  - [x] Pilihan `DEMO=true` dihapus, jadi aplikasi selalu memakai data dari server.
  - [x] Data palsu untuk tes dipindahkan ke `flutter/test/fakes`, di luar kode aplikasi.
- **Stok barang**
  - [x] Unit yang tersedia dihitung per tanggal dari pinjaman yang disetujui dan yang belum kembali
  - [x] Dua persetujuan bersamaan tidak bisa mengambil unit terakhir yang sama

#### Backend Update

- **Tiket HR**
  - [x] Pesan penolakan balasan dan judul notifikasi menyebut percakapan dikunci HR.
- **Buka kunci tiket HR**
  - [x] Server action buka kunci yang hanya berlaku untuk tiket di perusahaan HR tersebut.
  - [x] Karyawan mendapat notifikasi "HR membuka lagi tiketmu".
- **Cek lokasi absen di aplikasi karyawan**
  - [x] Cek lokasi mengirim titik kantor ke aplikasi.
- **Atasan karyawan**
  - [x] Data profil dari API mengirim head divisi sebagai atasan.
- **Payroll**
  - [x] PDF slip dibuat server dari data gaji setiap kali dibuka.
  - [x] API `/payslips` mengirim rincian komponen dan total gaji milik karyawan sendiri.

#### Database Update

- Tidak ada perubahan pada bagian ini.
- **Payroll**
  - [x] `024_payroll.sql` menambah tabel `payrolls` dan `payroll_items`. Tabel `payslips` lama tidak dipakai lagi.
- **Struktur**
  - [x] Tabel `coordinations` di `025_garis_koordinasi.sql`
- **Peminjaman barang**
  - [x] Tabel `facility_items` dan `facility_loans` di `026_peminjaman_barang.sql`

#### Integration Update

- **Titik absen**
  - [x] Peta Google Maps dimuat tanpa kunci API.
- **Cek lokasi absen di aplikasi karyawan**
  - [x] Paket `webview_flutter` dan `web` dipakai untuk menampilkan Google Maps tanpa kunci API.
- **API dan notifikasi**
  - [x] API `/facilities` untuk aplikasi karyawan
  - [x] Karyawan mendapat notifikasi saat pinjamannya diputuskan, diserahkan, dan dikembalikan

**Commit terkait:**

- Memperjelas kunci percakapan tiket HR di web admin
- Menampilkan percakapan tiket yang dikunci HR di aplikasi karyawan
- Menambahkan buka kunci percakapan tiket HR
- Menambahkan latar beranimasi di halaman struktur
- Menambahkan Google Maps dan lingkaran radius di titik absen
- Menampilkan Google Maps dan area absen di aplikasi karyawan
- Menggabungkan log aktivitas menjadi satu form per hari
- Menambahkan nomor versi 2.4.0 di web admin dan aplikasi karyawan
- Menyamakan atasan karyawan dengan head divisi di struktur
- Mencegah data contoh ikut ke versi rilis aplikasi karyawan
- Mengelompokkan menu web admin dan memperbaiki foto yang hilang
- Menambahkan payroll dengan slip gaji otomatis
- Menambahkan garis koordinasi di halaman struktur
- Menambahkan peminjaman barang dan fasilitas kantor
- Menghapus mode contoh dari aplikasi karyawan

---

## 30 Desember 2026

### Project: HRIS Dignity DIM

**Modul/Halaman:** Data karyawan, login, cuti dan izin, serta peminjaman fasilitas

**Ringkasan:**

- Menyiapkan tabel untuk data karyawan lengkap mengikuti kolom Excel HR.
- Detail karyawan dibagi menjadi tab, dan setiap bagian datanya bisa diisi HR. Versi naik ke 2.9.0.
- Menambahkan tombol Impor Excel untuk mengisi data karyawan sekaligus dari Excel HR. Versi naik ke 2.10.0.
- Login aplikasi karyawan dan web admin memakai username dari nama depan. Versi naik ke 2.11.0.
- Cuti dan izin bisa dikirim ke head divisi, karyawan pilihan, atau HR. Versi naik ke 2.12.0.
- HR bisa mengisi data barang yang lengkap sampai tiap unitnya. Versi naik ke 2.13.0.

#### Fixed

- **Peminjaman fasilitas**
  - [x] Tombol Serahkan barang tidak lagi terpotong di layar sedang.

#### Add

- **Data karyawan**
  - [x] Form ubah per bagian: kepegawaian, pribadi, alamat, keluarga, pendidikan, kenaikan gaji, bank dan BPJS, aset, serta karyawan keluar.
  - [x] Riwayat kontrak dengan addendum: tambah, ubah, dan hapus.
  - [x] Bar kelengkapan data dan jumlah field yang belum diisi di setiap bagian.
  - [x] Halaman Impor Excel: unggah file, cek daftar nama yang cocok, lalu isi semua data sekaligus.
- **Cuti dan izin**
  - [x] Tujuan pengajuan Karyawan, dengan halaman pilih rekan dan pencarian nama.
- **Peminjaman fasilitas**
  - [x] Halaman tambah, detail, dan ubah barang, dengan foto, merek, model, lokasi, spesifikasi, serta data pembelian.
  - [x] Data tiap unit: nomor barang, serial number, warna, dan kondisi.
  - [x] Pilihan unit saat HR menyerahkan barang ke karyawan.

#### UI Update

- **Data karyawan**
  - [x] Detail karyawan memakai sepuluh tab, kartu profil tetap di kiri pada layar lebar.
  - [x] NIK KTP, NPWP, dan nomor rekening disamarkan sampai tombol lihat ditekan.
  - [x] Tautan dari Layanan Dokumen langsung membuka tab Dokumen.
- **Login**
  - [x] Isian Nama diganti Username di aplikasi karyawan dan web admin, termasuk pesan salahnya.
- **Cuti dan izin**
  - [x] Tiga pilihan tujuan selalu tampil. Head divisi redup kalau divisinya belum punya head.
  - [x] Web admin menampilkan nama head atau karyawan yang ditunggu keputusannya.
- **Peminjaman fasilitas**
  - [x] Kartu barang menampilkan foto, merek, dan jumlah unit yang rusak atau perlu servis.
  - [x] Daftar dan riwayat pinjaman menampilkan nomor barang dan serial number yang dibawa.

#### Logic Update

- **Data karyawan**
  - [x] Status karyawan mengikuti kontrak terbaru yang sudah mulai.
  - [x] Umur, lama bekerja, dan sisa hari kontrak dihitung otomatis.
  - [x] Alamat domisili bisa disamakan dengan alamat KTP.
  - [x] Impor mencocokkan karyawan dari NIK atau nama. Nama yang berbeda dipilih HR, atau dilewati.
  - [x] Impor hanya mengisi data yang masih kosong, jadi isian HR tidak tertimpa.
- **Login**
  - [x] Username akun baru dibuat dari nama depan. Kalau sudah dipakai, ditambah nama belakang.
  - [x] HR bisa mengganti username di form karyawan, tanpa spasi dan tidak boleh kembar.
  - [x] Nama pemeriksa pengajuan dan daftar akun HR tetap menampilkan nama orangnya.
- **Cuti dan izin**
  - [x] Karyawan yang dipilih mendapat notifikasi, lalu bisa menyetujui atau menolak dengan alasan.
  - [x] HR tetap bisa memutuskan semua pengajuan. Kalau karyawan yang dipilih nonaktif, pengajuannya pindah ke HR.
- **Peminjaman fasilitas**
  - [x] Stok dihitung dari jumlah unit. Unit yang rusak tidak bisa dipinjam.
  - [x] Nomor barang dan serial number tidak boleh kembar di satu perusahaan. Untuk Ruangan, serial number dan warna boleh kosong.
  - [x] Unit yang sedang dipinjam tidak bisa dihapus atau ditandai rusak sebelum kembali.

#### Backend Update

- **Data karyawan**
  - [x] Simpan data per bagian dengan pemeriksaan isi, hanya untuk karyawan di perusahaan HR yang masuk.
  - [x] Hapus perusahaan ikut menghapus isi delapan tabel data karyawan.
- **Cuti dan izin**
  - [x] API `/leave/approvers` untuk daftar rekan aktif yang punya akun di perusahaan yang sama.
- **Peminjaman fasilitas**
  - [x] Harga dan data pembelian hanya untuk HR, tidak dikirim ke aplikasi karyawan.
  - [x] Hapus perusahaan ikut menghapus unit dan foto barang.

#### Database Update

- **Data karyawan**
  - [x] `027_data_karyawan_lengkap.sql` menambah tabel `employee_profiles`, `employee_addresses`, `employee_families`, `employee_educations`, `employee_contracts`, `employee_increments`, `employee_assets`, dan `employee_exits`.
  - [x] Kedelapan tabel sudah dibuat di database `hris_v2` dan masih kosong.
- **Login**
  - [x] Username 27 akun di `hris_v2` diganti dari nama lengkap menjadi nama depan. Password tidak berubah.
- **Cuti dan izin**
  - [x] `028_persetujuan_karyawan.sql` menambah kolom `approver_id` di `leave_requests`, sudah dijalankan di `hris_v2`.
- **Peminjaman fasilitas**
  - [x] `029_unit_barang.sql` menambah kolom data barang, tabel `facility_units`, dan tabel `facility_loan_units`, sudah dijalankan di `hris_v2`.

#### Integration Update

- **Data karyawan**
  - [x] Excel HR dibaca langsung di server web tanpa library tambahan. Filenya tidak disimpan.
  - [x] Perintah `npm run db:data` dihapus, diganti tombol Impor Excel.

**Commit terkait:**

- Menambahkan tabel data karyawan lengkap
- Menambahkan halaman data karyawan lengkap
- Menambahkan perintah impor data karyawan dari Excel
- Mencatat data karyawan diisi manual
- Menambahkan tombol impor Excel di data karyawan
- Mengubah login memakai username nama depan
- Menambahkan persetujuan cuti oleh karyawan pilihan
- Menambahkan data barang lengkap per unit

## 31 Desember 2026

### Project: HRIS Dignity DIM

**Modul/Halaman:** Struktur di web admin

**Ringkasan:**

- Garis komando dan garis koordinasi di mode Pohon dibuat lurus seperti bagan organisasi, dan HR bisa mengisi Koordinasi kepada langsung di panel karyawan. Versi naik ke 2.14.0.

#### Fixed

- **Struktur**
  - [x] Tombol Tampilkan garis koordinasi selalu ada, tidak lagi menunggu garis pertama dibuat.

#### Add

- **Struktur**
  - [x] Isian Koordinasi kepada di panel karyawan, di bawah Atasan. Semua karyawan bisa dicari dan dipilih, boleh lebih dari satu.

#### UI Update

- **Struktur**
  - [x] Garis komando di mode Pohon menjadi garis lurus utuh dengan tebal yang sama.
  - [x] Garis koordinasi di mode Pohon menjadi garis lurus putus-putus yang lewat di sela-sela kartu.
  - [x] Petunjuk mengisi Koordinasi kepada tampil selama belum ada garis.
  - [x] Mode Kota dan Orbit tidak berubah.

#### Logic Update

- **Struktur**
  - [x] Jalur garis koordinasi menghindari kartu, garis komando, dan garis koordinasi lain.
  - [x] Koordinasi bebas ke siapa saja dan tidak mengubah atasan. Memilih diri sendiri ditolak.

#### Backend Update

- **Struktur**
  - [x] Koordinasi disimpan bersama penempatan karyawan, hanya untuk karyawan aktif di perusahaan yang sama.

#### Database Update

- Tidak ada perubahan pada kategori ini.

#### Integration Update

- Tidak ada perubahan pada kategori ini.

**Commit terkait:**

- Menambahkan isian koordinasi dan garis lurus di struktur

## 1 Januari 2027

### Project: HRIS Dignity DIM

**Modul/Halaman:** Cuti dan izin, serta Struktur di web admin

**Ringkasan:**

- Cuti dan izin sekarang hanya dikirim ke head divisi atau head pengganti yang dipilih HR. Versi naik ke 2.15.0.

#### Fixed

- Tidak ada perubahan pada kategori ini.

#### Add

- **Struktur**
  - [x] Isian Head pengganti di form divisi, dipilih HR dari semua karyawan aktif.

#### UI Update

- **Cuti dan izin**
  - [x] Pilihan tujuan di aplikasi karyawan menjadi dua: Head divisi dan Head pengganti, masing-masing dengan nama orangnya.
  - [x] Pilihan Karyawan dan HR dihapus, termasuk halaman pilih rekan.
  - [x] Web admin menampilkan nama head pengganti yang ditunggu keputusannya.

#### Logic Update

- **Cuti dan izin**
  - [x] Head divisi terpilih lebih dulu. Cuti milik head sendiri bisa dikirim ke penggantinya.
  - [x] Kalau divisinya belum punya head dan pengganti, pengajuan otomatis diperiksa HR.
  - [x] Head pengganti mendapat notifikasi, lalu bisa menyetujui atau menolak dengan alasan.
  - [x] Head pengganti harus orang yang berbeda dari head divisi.

#### Backend Update

- **Cuti dan izin**
  - [x] Pengajuan langsung ke HR ditolak selama head atau penggantinya ada.
  - [x] API `/leave/approvers` dihapus karena karyawan tidak lagi memilih rekan.
  - [x] Pengajuan lama yang dikirim ke rekan tetap bisa diputuskan.

#### Database Update

- **Struktur dan cuti**
  - [x] `030_head_pengganti.sql` menambah kolom `deputy_head_id` di `divisions` dan tujuan `deputy` di `leave_requests`, sudah dijalankan di `hris_v2`.

#### Integration Update

- Tidak ada perubahan pada kategori ini.

**Commit terkait:**

- Mengubah tujuan cuti menjadi head divisi dan head pengganti
