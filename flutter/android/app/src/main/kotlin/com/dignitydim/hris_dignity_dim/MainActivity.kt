package com.dignitydim.hris_dignity_dim

import android.app.NotificationChannel
import android.app.NotificationManager
import android.os.Build
import android.os.Bundle
import io.flutter.embedding.android.FlutterActivity

class MainActivity : FlutterActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
        // Penting tinggi supaya notifikasi turun dari atas layar.
        getSystemService(NotificationManager::class.java).createNotificationChannel(
            NotificationChannel(
                getString(R.string.notification_channel),
                "Kabar dari HR",
                NotificationManager.IMPORTANCE_HIGH,
            ),
        )
    }
}
