import 'package:flutter/widgets.dart';

/// Avatar yang disediakan aplikasi. Urutannya sama dengan daftar di server.
const avatars = {
  'bima': 'Bima',
  'sekar': 'Sekar',
  'raka': 'Raka',
  'aisyah': 'Aisyah',
  'gilang': 'Gilang',
  'laras': 'Laras',
  'hasan': 'Hasan',
  'kirana': 'Kirana',
  'wira': 'Wira',
  'nadia': 'Nadia',
  'kucing': 'Kucing',
  'beruang': 'Beruang',
  'panda': 'Panda',
  'rubah': 'Rubah',
  'kelinci': 'Kelinci',
  'katak': 'Katak',
  'pinguin': 'Pinguin',
  'koala': 'Koala',
  'robot': 'Robot',
  'astronot': 'Astronot',
};

ImageProvider avatarImage(String name) =>
    AssetImage('assets/avatars/$name.png');
