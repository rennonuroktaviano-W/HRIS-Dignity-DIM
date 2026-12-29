import 'package:hris_dignity_dim/features/announcement/domain/announcement.dart';
import 'package:hris_dignity_dim/features/announcement/domain/announcement_comment.dart';

/// Pengumuman untuk tes.
final sampleAnnouncements = [
  Announcement(
    id: 1,
    title: 'Libur Tahun Baru',
    summary: 'Kantor libur Jumat, 1 Januari 2027. Masuk lagi hari Senin.',
    paragraphs: const [
      'Kantor libur pada Jumat, 1 Januari 2027, dalam rangka Tahun Baru.',
      'Kegiatan kerja dimulai lagi Senin, 4 Januari 2027, sesuai jadwal '
          'masing-masing.',
      'Kalau kamu ditugaskan berjaga, hubungi HR sebelum 31 Desember.',
    ],
    sender: 'HR',
    date: DateTime(2026, 12, 28),
    allowLikes: true,
    allowComments: true,
    likes: 12,
  ),
  Announcement(
    id: 2,
    title: 'Rapat semua tim',
    summary: 'Rabu, 30 Desember, pukul 09.00 di ruang utama.',
    paragraphs: const [
      'Rapat semua tim diadakan Rabu, 30 Desember 2026, pukul 09.00 di ruang '
          'utama.',
      'Mohon datang tepat waktu dan siapkan ringkasan pekerjaan tim kamu.',
    ],
    sender: 'Manajemen',
    date: DateTime(2026, 12, 27),
    allowLikes: true,
    likes: 5,
  ),
  Announcement(
    id: 3,
    title: 'Cek data BPJS',
    summary: 'Pastikan data keluarga kamu benar sebelum 15 Januari.',
    paragraphs: const [
      'Periksa lagi data keluarga yang terdaftar di BPJS.',
      'Kalau ada yang salah, sampaikan ke HR sebelum 15 Januari 2027.',
    ],
    sender: 'HR',
    date: DateTime(2026, 12, 26),
  ),
  Announcement(
    id: 4,
    title: 'Aturan jam lembur',
    summary: 'Lembur perlu disetujui atasan sebelum dikerjakan.',
    paragraphs: const [
      'Lembur perlu disetujui atasan sebelum dikerjakan.',
      'Sampaikan kebutuhan lembur paling lambat pukul 15.00 di hari yang sama.',
    ],
    sender: 'HR',
    date: DateTime(2026, 12, 21),
  ),
];

/// Komentar contoh berdasarkan nomor pengumuman, dari yang terbaru.
final sampleComments = {
  1: [
    AnnouncementComment(
      id: 2,
      name: 'Sari Wulandari',
      position: 'Manajer HR',
      isHr: true,
      body: 'Jadwal jaga dikirim lewat email sore ini, ya.',
      sentAt: DateTime(2026, 12, 28, 7, 40),
    ),
    AnnouncementComment(
      id: 1,
      name: 'Rudi Hartono',
      position: 'Staf gudang',
      body: 'Siap, terima kasih infonya. Untuk tim gudang siapa yang berjaga?',
      sentAt: DateTime(2026, 12, 27, 17, 5),
    ),
  ],
};
