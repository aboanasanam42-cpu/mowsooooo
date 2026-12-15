import JSZip from 'jszip';

import readmeMd from '../../README.md?raw';
import buildApkWorkflow from '../../.github/workflows/build-apk.yml?raw';
import settingsGradle from '../../android-app/settings.gradle.kts?raw';
import rootBuildGradle from '../../android-app/build.gradle.kts?raw';
import gradleProperties from '../../android-app/gradle.properties?raw';
import libsVersionsToml from '../../android-app/gradle/libs.versions.toml?raw';
import gradleWrapperProps from '../../android-app/gradle/wrapper/gradle-wrapper.properties?raw';
import appBuildGradle from '../../android-app/app/build.gradle.kts?raw';
import androidManifest from '../../android-app/app/src/main/AndroidManifest.xml?raw';
import stringsXml from '../../android-app/app/src/main/res/values/strings.xml?raw';
import themesXml from '../../android-app/app/src/main/res/values/themes.xml?raw';
import icLauncherBg from '../../android-app/app/src/main/res/drawable/ic_launcher_background.xml?raw';
import icLauncherFg from '../../android-app/app/src/main/res/drawable/ic_launcher_foreground.xml?raw';
import icLauncherXml from '../../android-app/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml?raw';
import icLauncherRoundXml from '../../android-app/app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml?raw';
import proguardRules from '../../android-app/app/proguard-rules.pro?raw';
import mainActivityKt from '../../android-app/app/src/main/java/com/malik/medicalencyclopedia/MainActivity.kt?raw';
import medicalRepoKt from '../../android-app/app/src/main/java/com/malik/medicalencyclopedia/MedicalRepository.kt?raw';
import medicalDbJson from '../../android-app/app/src/main/assets/medical_database.json?raw';

export function downloadReadmeFile(): void {
  const blob = new Blob([readmeMd], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'README.md';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function downloadAndroid15ProjectZip(): Promise<void> {
  const zip = new JSZip();

  zip.file('README.md', readmeMd);
  zip.file('.github/workflows/build-apk.yml', buildApkWorkflow);
  zip.file('settings.gradle.kts', settingsGradle);
  zip.file('build.gradle.kts', rootBuildGradle);
  zip.file('gradle.properties', gradleProperties);
  zip.file('gradle/libs.versions.toml', libsVersionsToml);
  zip.file('gradle/wrapper/gradle-wrapper.properties', gradleWrapperProps);
  zip.file('app/build.gradle.kts', appBuildGradle);
  zip.file('app/proguard-rules.pro', proguardRules);
  zip.file('app/src/main/AndroidManifest.xml', androidManifest);
  zip.file('app/src/main/res/values/strings.xml', stringsXml);
  zip.file('app/src/main/res/values/themes.xml', themesXml);
  zip.file('app/src/main/res/drawable/ic_launcher_background.xml', icLauncherBg);
  zip.file('app/src/main/res/drawable/ic_launcher_foreground.xml', icLauncherFg);
  zip.file('app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml', icLauncherXml);
  zip.file(
    'app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml',
    icLauncherRoundXml
  );
  zip.file(
    'app/src/main/java/com/malik/medicalencyclopedia/MainActivity.kt',
    mainActivityKt
  );
  zip.file(
    'app/src/main/java/com/malik/medicalencyclopedia/MedicalRepository.kt',
    medicalRepoKt
  );
  zip.file('app/src/main/assets/medical_database.json', medicalDbJson);

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'AlRumaimehMedicalEncyclopedia-Android15-SDK35.zip';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
