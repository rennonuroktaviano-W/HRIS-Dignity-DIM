import groovy.json.JsonSlurper

plugins {
    id("com.android.application")
    // The Flutter Gradle Plugin must be applied after the Android and Kotlin Gradle plugins.
    id("dev.flutter.flutter-gradle-plugin")
}

// Data Firebase untuk notifikasi. Tanpa file ini aplikasi tetap bisa dibangun,
// hanya saja notifikasi tidak masuk saat aplikasi ditutup.
val firebaseValues: Map<String, String> = file("google-services.json").takeIf { it.exists() }?.let {
    val config = JsonSlurper().parse(it) as Map<*, *>
    val project = config["project_info"] as Map<*, *>
    val client = (config["client"] as List<*>).map { item -> item as Map<*, *> }.first { item ->
        val info = (item["client_info"] as Map<*, *>)["android_client_info"] as Map<*, *>
        info["package_name"] == "com.dignitydim.hris_dignity_dim"
    }
    mapOf(
        "google_app_id" to (client["client_info"] as Map<*, *>)["mobilesdk_app_id"].toString(),
        "google_api_key" to ((client["api_key"] as List<*>).first() as Map<*, *>)["current_key"].toString(),
        "gcm_defaultSenderId" to project["project_number"].toString(),
        "project_id" to project["project_id"].toString(),
    )
}.orEmpty()

android {
    namespace = "com.dignitydim.hris_dignity_dim"
    compileSdk = flutter.compileSdkVersion
    ndkVersion = flutter.ndkVersion

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    defaultConfig {
        // TODO: Specify your own unique Application ID (https://developer.android.com/studio/build/application-id.html).
        applicationId = "com.dignitydim.hris_dignity_dim"
        // You can update the following values to match your application needs.
        // For more information, see: https://flutter.dev/to/review-gradle-config.
        minSdk = flutter.minSdkVersion
        targetSdk = flutter.targetSdkVersion
        // Uses the version code from pubspec.yaml. When using split APKs, 1000 * ABI_VERSION
        // is added automatically by Flutter. (https://developer.android.com/studio/build/configure-apk-splits#configure-APK-versions)
        // You can force using the value of versionCode by specifying the `-P force-version-code-ignoring-abi=true`
        // flag during build.
        versionCode = flutter.versionCode
        versionName = flutter.versionName
        firebaseValues.forEach { (name, value) -> resValue("string", name, value) }
    }

    buildFeatures {
        resValues = true
    }

    buildTypes {
        release {
            // TODO: Add your own signing config for the release build.
            // Signing with the debug keys for now, so `flutter run --release` works.
            signingConfig = signingConfigs.getByName("debug")
        }
    }
}

kotlin {
    compilerOptions {
        jvmTarget = org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17
    }
}

flutter {
    source = "../.."
}
