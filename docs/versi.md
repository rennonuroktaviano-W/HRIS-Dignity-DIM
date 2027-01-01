# Versi

Web admin dan aplikasi karyawan memakai nomor versi yang sama. Versi sekarang **2.15.0**.

## Arti angkanya

| Angka | Naik saat |
| --- | --- |
| Pertama, **2**.4.0 | Tampilan atau cara pakainya berubah besar |
| Kedua, 2.**4**.0 | Ada fitur baru |
| Ketiga, 2.4.**0** | Hanya perbaikan |

Angka di belakangnya kembali ke 0 setiap kali angka di depannya naik.

## Riwayat

Nomor sebelum 2.4.0 disusun belakangan dari riwayat commit. APK yang dibangun sebelum itu masih bertuliskan 1.0.0.

| Versi | Tanggal | Isi |
| --- | --- | --- |
| 2.15.0 | 1 Januari 2027 | Cuti dan izin dikirim ke head divisi atau head pengganti yang dipilih HR |
| 2.14.0 | 31 Desember 2026 | Garis komando dan koordinasi di mode Pohon jadi lurus, serta isian Koordinasi kepada di panel karyawan |
| 2.13.0 | 30 Desember 2026 | Data barang lengkap per unit: nomor barang, serial number, warna, dan foto |
| 2.12.0 | 30 Desember 2026 | Cuti dan izin bisa dikirim ke head divisi, karyawan pilihan, atau HR |
| 2.11.0 | 30 Desember 2026 | Login memakai username dari nama depan, bukan nama lengkap |
| 2.10.0 | 30 Desember 2026 | Tombol Impor Excel untuk mengisi data karyawan sekaligus dari Excel HR |
| 2.9.0 | 30 Desember 2026 | Data karyawan lengkap: detail bertab, form ubah per bagian, serta riwayat kontrak dan addendum |
| 2.8.0 | 29 Desember 2026 | Peminjaman barang dan fasilitas kantor, dari pengajuan di aplikasi sampai barang kembali |
| 2.7.0 | 29 Desember 2026 | Garis koordinasi putus-putus di Struktur, dari orang atau divisi ke orang atau divisi lain |
| 2.6.0 | 29 Desember 2026 | Payroll: komponen gaji bebas, THP dihitung otomatis, dan slip berbentuk struk tanpa unggah file |
| 2.5.0 | 29 Desember 2026 | Menu dikelompokkan, foto dan logo yang hilang diberi pengganti, dan data contoh hanya muncul kalau diminta |
| 2.4.1 | 29 Desember 2026 | Atasan karyawan mengikuti head divisi di Struktur |
| 2.4.0 | 29 Desember 2026 | Kunci percakapan tiket, latar beranimasi di Struktur, dan Google Maps untuk area absen |
| 2.3.0 | 28 Desember 2026 | Mode Kota dan Orbit, rekap absen PDF, lampiran pengumuman, dan notifikasi termasuk di APK |
| 2.2.0 | 28 Desember 2026 | Lampiran, plan route, hasil kerja, isi peraturan, dan persetujuan head divisi |
| 2.1.0 | 28 Desember 2026 | Foto profil dan animasi |
| 2.0.0 | 28 Desember 2026 | Desain terang baru dan warna per perusahaan |
| 1.4.0 | 28 Desember 2026 | Dokumen karyawan |
| 1.3.0 | 28 Desember 2026 | Tiket HR, medical, slip gaji, kunjungan, dan kinerja |
| 1.2.0 | 28 Desember 2026 | Like dan komentar pengumuman, resign, profil perusahaan, dan peraturan |
| 1.1.0 | 28 Desember 2026 | Halaman pemilik Dignity, struktur perusahaan, jadwal kerja, dan jatah cuti |
| 1.0.0 | 28 Desember 2026 | Absen dengan lokasi dan selfie, cuti, pengumuman, dan web admin HR |

## Menaikkan versi

1. Di folder `web`, jalankan `npm version 2.9.0 --no-git-tag-version` dengan nomor yang baru.
2. Ubah `version` di `flutter/pubspec.yaml`, misalnya `2.9.0+8`. Angka setelah `+` harus selalu lebih besar dari sebelumnya, supaya APK bisa dipasang sebagai pembaruan.
3. Ubah `version` di `flutter/lib/core/config/app_config.dart`.
4. Tambahkan barisnya di tabel riwayat.

`flutter test` gagal kalau nomor di ketiga tempat itu berbeda.
