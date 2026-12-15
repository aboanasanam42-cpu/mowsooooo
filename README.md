# الموسوعة الطبية الشاملة — Android 15 (SDK 35) & Offline PWA

تطبيق وموسوعة طبية عربية شاملة تعمل **دون إنترنت (Offline-First)** وتغطي الأمراض، الأعراض، التشخيص والفحوصات المخبرية، الأدوية وعلم الصيدلة، التشريح البشري، طب الفم والأسنان، والعلوم الطبية العامة.

> **تصميم وبرمجة الدكتور مالك الرميمة، رقم هاتف 771134103**

---

## المميزات الرئيسية

- **توافق كامل مع Android 15 (API 35)**: مضبوط على `compileSdk = 35` و`targetSdk = 35` مع دعم Edge-to-Edge وPredictive Back.
- **قاعدة بيانات طبية مدمجة دون إنترنت**: ملف JSON مفهرس ومضغوط (`medical_database.json`) يتيح البحث الفوري بدون اتصال بالشبكة.
- **بحث عربي ذكي وفوري**: تطبيع تلقائي للحروف العربية (الهمزات، التاء المربوطة، الألف المقصورة، وإزالة التشكيل) مع ترجيح النتائج حسب العنوان والكلمات المفتاحية والتخصص.
- **واجهة RTL عربية عصرية**: مرتكزة على مربع بحث ذكي وتصفية سريعة في الأعلى، ومساحة عرض واسعة ومنظمة للنتائج في الأسفل مع نافذة قراءة تفصيلية ونسخ فوري للمقتطف الطبي، ودعم الوضع الليلي والنهاري.
- **بناء وتوقيع APK تلقائياً عبر GitHub Actions**: جاهز للرفع إلى مستودع `aboanasanam42-cpu/mowsooooo` باستخدام مفاتيح التوقيع المحفوظة في Repository Secrets.

---

## هيكل المشروع

```text
├── .github/
│   └── workflows/
│       └── build-apk.yml              # مسار البناء والتوقيع التلقائي على GitHub Actions
├── android-app/                       # مشروع Android 15 الأصلي (Kotlin + Jetpack Compose)
│   ├── build.gradle.kts
│   ├── settings.gradle.kts
│   ├── gradle.properties
│   ├── gradle/
│   │   ├── libs.versions.toml
│   │   └── wrapper/gradle-wrapper.properties
│   └── app/
│       ├── build.gradle.kts           # إعدادات SDK 35 + توقيع Release
│       ├── proguard-rules.pro
│       └── src/main/
│           ├── AndroidManifest.xml
│           ├── assets/medical_database.json
│           ├── java/com/malik/medicalencyclopedia/
│           │   ├── MainActivity.kt
│           │   └── MedicalRepository.kt
│           └── res/
│               ├── drawable/
│               ├── mipmap-anydpi-v26/
│               └── values/
└── src/                               # تطبيق الويب التفاعلي والـ PWA
    ├── App.tsx
    ├── data/
    │   ├── medicalEntries.json
    │   └── medicalSearch.ts
    └── components/
```

---

## مفاتيح التوقيع المطلوبة في GitHub Secrets

تُضاف المفاتيح التالية في إعدادات المستودع (`Settings → Secrets and variables → Actions`):

| اسم المفتاح | الوصف |
| --- | --- |
| `KEYSTORE_BASE64` | ملف التوقيع `.jks` أو `.keystore` محوّل إلى Base64 |
| `CM_KEYSTORE_PASSWORD` | كلمة مرور ملف Keystore |
| `CM_KEY_ALIAS` | الاسم المستعار للمفتاح داخل Keystore |
| `CM_KEY_PASSWORD` | كلمة مرور المفتاح |

لتحويل ملف Keystore إلى Base64 محلياً:

```bash
base64 -w 0 release.keystore > keystore_base64.txt
```

---

## كود مسار البناء التلقائي (`.github/workflows/build-apk.yml`)

```yaml
name: Build Signed Android 15 APK

on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

permissions:
  contents: write

jobs:
  build-apk:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Detect Android project directory
        id: proj
        run: |
          if [ -f "android-app/settings.gradle.kts" ]; then
            echo "dir=android-app" >> "$GITHUB_OUTPUT"
          else
            echo "dir=." >> "$GITHUB_OUTPUT"
          fi

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: '17'

      - name: Accept Android SDK licenses and install Android 15 (SDK 35)
        run: |
          SDK_ROOT="${ANDROID_HOME:-/usr/local/lib/android/sdk}"
          SDK_MGR="$(find "$SDK_ROOT/cmdline-tools" -name sdkmanager -type f 2>/dev/null | sort -V | tail -n 1)"
          if [ -z "$SDK_MGR" ]; then
            SDK_MGR="$(command -v sdkmanager)"
          fi
          yes | "$SDK_MGR" --licenses > /dev/null 2>&1 || true
          "$SDK_MGR" "platform-tools" "platforms;android-35" "build-tools;35.0.0"

      - name: Set up Gradle 8.9
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: '8.9'

      - name: Prepare release keystore
        id: keystore
        env:
          KEYSTORE_BASE64: ${{ secrets.KEYSTORE_BASE64 }}
          CM_KEYSTORE_PASSWORD: ${{ secrets.CM_KEYSTORE_PASSWORD }}
          CM_KEY_ALIAS: ${{ secrets.CM_KEY_ALIAS }}
          CM_KEY_PASSWORD: ${{ secrets.CM_KEY_PASSWORD }}
        run: |
          KS_PATH="${{ steps.proj.outputs.dir }}/app/release.keystore"
          rm -f "$KS_PATH"
          if [ -n "$KEYSTORE_BASE64" ] && [ -n "$CM_KEYSTORE_PASSWORD" ] && [ -n "$CM_KEY_ALIAS" ] && [ -n "$CM_KEY_PASSWORD" ]; then
            echo "$KEYSTORE_BASE64" | tr -d '\n\r ' | base64 --decode > "$KS_PATH"
            echo "ks_pass=$CM_KEYSTORE_PASSWORD" >> "$GITHUB_OUTPUT"
            echo "key_alias=$CM_KEY_ALIAS" >> "$GITHUB_OUTPUT"
            echo "key_pass=$CM_KEY_PASSWORD" >> "$GITHUB_OUTPUT"
          else
            keytool -genkeypair -noprompt -keystore "$KS_PATH" \
              -storepass "android15build" -alias "medical_key" -keypass "android15build" \
              -keyalg RSA -keysize 2048 -validity 10000 \
              -dname "CN=Dr. Malik Al-Rumaimeh, O=Medical Encyclopedia, C=YE"
            echo "ks_pass=android15build" >> "$GITHUB_OUTPUT"
            echo "key_alias=medical_key" >> "$GITHUB_OUTPUT"
            echo "key_pass=android15build" >> "$GITHUB_OUTPUT"
          fi

      - name: Build Debug and Release APKs
        working-directory: ${{ steps.proj.outputs.dir }}
        env:
          CM_KEYSTORE_PASSWORD: ${{ steps.keystore.outputs.ks_pass }}
          CM_KEY_ALIAS: ${{ steps.keystore.outputs.key_alias }}
          CM_KEY_PASSWORD: ${{ steps.keystore.outputs.key_pass }}
        run: gradle assembleDebug assembleRelease --refresh-dependencies --no-daemon --stacktrace

      - name: Clean up decoded keystore
        if: always()
        run: rm -f "${{ steps.proj.outputs.dir }}/app/release.keystore"

      - name: Upload Signed Release APK Artifact
        uses: actions/upload-artifact@v4
        with:
          name: app-release-apk
          path: ${{ steps.proj.outputs.dir }}/app/build/outputs/apk/release/*.apk

      - name: Upload Debug APK Artifact
        uses: actions/upload-artifact@v4
        with:
          name: app-debug-apk
          path: ${{ steps.proj.outputs.dir }}/app/build/outputs/apk/debug/*.apk

      - name: Publish GitHub Release with APK files
        continue-on-error: true
        uses: softprops/action-gh-release@v2
        with:
          tag_name: v1.0.${{ github.run_number }}
          name: الإصدار v1.0.${{ github.run_number }} - الموسوعة الطبية الشاملة (Android 15)
          body: |
            تم بناء وتوقيع ملف APK تلقائياً لنظام Android 15 (SDK 35).
            تصميم وبرمجة الدكتور مالك الرميمة، رقم هاتف 771134103
          files: |
            ${{ steps.proj.outputs.dir }}/app/build/outputs/apk/release/*.apk
            ${{ steps.proj.outputs.dir }}/app/build/outputs/apk/debug/*.apk
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

---

## إعدادات التوقيع في `android-app/app/build.gradle.kts`

```kotlin
android {
    namespace = "com.malik.medicalencyclopedia"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.malik.medicalencyclopedia"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"
    }

    val keystoreFile = file("release.keystore")
    val ksPassword = System.getenv("CM_KEYSTORE_PASSWORD") ?: System.getenv("KEYSTORE_PASSWORD")
    val kAlias = System.getenv("CM_KEY_ALIAS") ?: System.getenv("KEY_ALIAS")
    val kPassword = System.getenv("CM_KEY_PASSWORD") ?: System.getenv("KEY_PASSWORD")
    val hasReleaseSigning = keystoreFile.exists() &&
        !ksPassword.isNullOrBlank() &&
        !kAlias.isNullOrBlank() &&
        !kPassword.isNullOrBlank()

    signingConfigs {
        create("release") {
            if (hasReleaseSigning) {
                storeFile = keystoreFile
                storePassword = ksPassword
                keyAlias = kAlias
                keyPassword = kPassword
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            if (hasReleaseSigning) {
                signingConfig = signingConfigs.getByName("release")
            }
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
        debug {
            applicationIdSuffix = ".debug"
            isDebuggable = true
        }
    }
}
```

---

## أوامر الرفع والبناء

### 1. الرفع إلى GitHub لبناء APK الموقّع تلقائياً:

```bash
git init
git add .
git commit -m "Initial release: Medical Encyclopedia Android 15"
git branch -M main
git remote add origin https://github.com/aboanasanam42-cpu/mowsooooo.git
git push -u origin main
```

بعد الرفع:
1. افتح تبويب **Actions** في المستودع لمتابعة سير البناء (`Build Signed Android 15 APK`).
2. بعد انتهاء البناء، انتقل إلى **Releases** أو أسفل صفحة الـ Workflow في **Artifacts** لتحميل:
   - `app-release.apk` (النسخة النهائية الموقّعة الجاهزة للتثبيت على Android 15)
   - `app-debug.apk` (نسخة التجربة)

### 2. البناء المحلي داخل Google IDX أو Android Studio:

```bash
cd android-app
gradle assembleDebug assembleRelease
```

### 3. تشغيل نسخة الويب والـ PWA محلياً:

```bash
npm install
npm run dev
npm run build
```

---

**تصميم وبرمجة الدكتور مالك الرميمة، رقم هاتف 771134103**
