import 'package:flutter/material.dart';

import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_theme.dart';
import '../../../services/api_client.dart';
import '../../../shared/models/avatars.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/brand_pattern.dart';
import '../../../shared/widgets/message.dart';
import '../../../shared/widgets/person_avatar.dart';
import '../../../shared/widgets/pick_file.dart';
import '../../../shared/widgets/press_scale.dart';

/// Memilih foto profil. Pilihannya langsung tersimpan.
class PicturePage extends StatefulWidget {
  const PicturePage({super.key});

  @override
  State<PicturePage> createState() => _PicturePageState();
}

class _PicturePageState extends State<PicturePage> {
  bool _saving = false;

  /// Avatar yang baru diketuk, tampil lebih dulu sebelum server menjawab.
  ImageProvider? _picked;

  Future<void> _save(
    Future<void> Function(AppState state) action, {
    ImageProvider? picked,
  }) async {
    if (_saving) return;
    setState(() {
      _saving = true;
      _picked = picked;
    });
    try {
      await action(AppStateScope.read(context));
    } on ApiException catch (error) {
      if (mounted) showApiError(context, error);
    }
    if (!mounted) return;
    setState(() {
      _saving = false;
      _picked = null;
    });
  }

  Future<void> _pickPhoto() async {
    if (_saving) return;
    final photo = await pickFile(context);
    if (photo == null || !mounted) return;
    await _save((state) => state.uploadPicture(photo));
  }

  @override
  Widget build(BuildContext context) {
    final employee = AppStateScope.of(context).employee;
    final picture = _picked ?? employee.picture;
    return AppPage(
      title: 'Foto profil',
      subtitle: 'Terlihat oleh HR dan teman kantormu',
      showBack: true,
      children: [
        _Preview(name: employee.name, picture: picture, isSaving: _saving),
        AppButton(
          label: 'Pakai foto sendiri',
          icon: Icons.photo_library_rounded,
          onPressed: _pickPhoto,
        ),
        const Text('Atau pilih avatar', style: AppText.title),
        GridView.extent(
          maxCrossAxisExtent: 84,
          mainAxisSpacing: 12,
          crossAxisSpacing: 12,
          shrinkWrap: true,
          padding: EdgeInsets.zero,
          physics: const NeverScrollableScrollPhysics(),
          children: [
            for (final MapEntry(key: name, value: label) in avatars.entries)
              _AvatarChoice(
                label: label,
                image: avatarImage(name),
                isSelected: picture == avatarImage(name),
                onTap: () => _save(
                  (state) => state.chooseAvatar(name),
                  picked: avatarImage(name),
                ),
              ),
          ],
        ),
        if (employee.picture != null)
          AppButton(
            label: 'Hapus foto profil',
            tone: ButtonTone.soft,
            icon: Icons.restart_alt_rounded,
            onPressed: () => _save((state) => state.removePicture()),
          ),
      ],
    );
  }
}

/// Foto yang dipakai sekarang. Gambar baru membesar menggantikan yang lama.
class _Preview extends StatelessWidget {
  const _Preview({
    required this.name,
    required this.picture,
    required this.isSaving,
  });

  static const _size = 132.0;

  final String name;
  final ImageProvider? picture;
  final bool isSaving;

  @override
  Widget build(BuildContext context) => Semantics(
    label: isSaving ? 'Menyimpan foto profil' : 'Foto profilmu',
    child: ClipRRect(
      borderRadius: BorderRadius.circular(32),
      child: ColoredBox(
        color: AppColors.deep,
        child: Stack(
          alignment: Alignment.center,
          children: [
            const Positioned.fill(
              child: BrandPattern(seed: 12, isQuiet: true),
            ),
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 30),
              child: SizedBox.square(
                dimension: _size + 16,
                child: Stack(
                  alignment: Alignment.center,
                  children: [
                    Positioned.fill(
                      child: DecoratedBox(
                        decoration: BoxDecoration(
                          color: AppColors.highlight,
                          borderRadius: BorderRadius.circular(52),
                        ),
                      ),
                    ),
                    AnimatedSwitcher(
                      duration: MediaQuery.disableAnimationsOf(context)
                          ? Duration.zero
                          : const Duration(milliseconds: 460),
                      switchInCurve: Curves.easeOutBack,
                      switchOutCurve: Curves.easeInCubic,
                      transitionBuilder: (child, animation) => ScaleTransition(
                        scale: animation,
                        child: RotationTransition(
                          turns: Tween(begin: -0.08, end: 0.0)
                              .animate(animation),
                          child: child,
                        ),
                      ),
                      child: PersonAvatar(
                        key: ValueKey(picture),
                        name: name,
                        picture: picture,
                        size: _size,
                      ),
                    ),
                    if (isSaving)
                      const Positioned(
                        right: 0,
                        bottom: 0,
                        child: DecoratedBox(
                          decoration: ShapeDecoration(
                            color: Colors.white,
                            shape: CircleBorder(),
                          ),
                          child: Padding(
                            padding: EdgeInsets.all(8),
                            child: SizedBox.square(
                              dimension: 20,
                              child: CircularProgressIndicator(strokeWidth: 3),
                            ),
                          ),
                        ),
                      ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    ),
  );
}

class _AvatarChoice extends StatelessWidget {
  const _AvatarChoice({
    required this.label,
    required this.image,
    required this.isSelected,
    required this.onTap,
  });

  final String label;
  final ImageProvider image;
  final bool isSelected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => Semantics(
    button: true,
    selected: isSelected,
    label: 'Avatar $label',
    child: PressScale(
      scale: 0.86,
      hasSparks: true,
      child: GestureDetector(
        behavior: HitTestBehavior.opaque,
        onTap: onTap,
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 260),
          curve: Curves.easeOutCubic,
          padding: EdgeInsets.all(isSelected ? 5 : 0),
          decoration: BoxDecoration(
            color: isSelected ? AppColors.deep : AppColors.tint,
            borderRadius: BorderRadius.circular(26),
          ),
          child: ClipRRect(
            borderRadius: BorderRadius.circular(isSelected ? 21 : 26),
            child: Image(image: image, excludeFromSemantics: true),
          ),
        ),
      ),
    ),
  );
}
