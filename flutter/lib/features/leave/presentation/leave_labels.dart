import 'package:flutter/material.dart';

import '../../../core/theme/app_colors.dart';
import '../../../shared/widgets/app_tile.dart';
import '../domain/leave_request.dart';

/// Label status untuk cuti, klaim, dan resign.
StatusTag leaveStatusTag(LeaveStatus status) =>
    StatusTag(status.label, switch (status) {
      LeaveStatus.approved => Tone.success,
      LeaveStatus.pending => Tone.warning,
      LeaveStatus.rejected => Tone.danger,
      LeaveStatus.cancelled => Tone.neutral,
    });

IconData leaveIcon(LeaveType type) => switch (type) {
  LeaveType.annual => Icons.wb_sunny_outlined,
  LeaveType.permit => Icons.work_outline_rounded,
  LeaveType.sick => Icons.medical_services_outlined,
};
