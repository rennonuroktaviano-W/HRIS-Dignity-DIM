import 'package:flutter/widgets.dart';

/// Isian wajib dengan panjang paling banyak [max] huruf.
FormFieldValidator<String> requiredText(String message, int max) =>
    (value) => switch (value?.trim() ?? '') {
      '' => message,
      final text when text.length > max => 'Isian paling panjang $max huruf',
      _ => null,
    };
