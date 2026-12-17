<div align="center">
  <img src="docs/bookplate.svg" width="232" alt="">
  <h1>Orthodox Horologion</h1>
  <p><em>The daily Hours and the Psalter, gathered in a pocket prayer book.</em></p>
  <p>
    <a href="https://github.com/schoolboynq/orthodox-horologion-android/releases/download/v1.0.1/Orthodox-Horologion-1.0.1.apk"><strong>Download the signed Android APK</strong></a>
    &nbsp; · &nbsp;
    <a href="https://github.com/schoolboynq/orthodox-horologion-android/releases">Releases</a>
    &nbsp; · &nbsp;
    <a href="https://github.com/schoolboynq/orthodox-horologion-android/releases/download/v1.0.1/Orthodox-Horologion-1.0.1.apk.sha256">SHA-256</a>
  </p>
  <p>Android 7.0 and up &nbsp; · &nbsp; Offline reading &nbsp; · &nbsp; No account</p>
</div>

<p align="center">
  <img src="docs/matins.png" width="30%" alt="Matins in the parchment theme">
  <img src="docs/psalter.png" width="30%" alt="Psalter with the twenty Kathismata">
  <img src="docs/night.png" width="30%" alt="The night reading theme">
</p>

## Open the book

The app opens at the Hour appointed for the time on your device. Use the menu to move between the Midnight Service, Matins, First, Third, Sixth and Ninth Hours, Vespers and Small Compline. Tap the cross beside the menu to return to the current Hour.

- **Psalter** · Read the 150 Psalms in the King James Version, mapped to Septuagint numbering and arranged into twenty Kathismata.
- **Calendar** · Tap the date to change the day and time or switch between the Old and New Calendars. The reader displays commemorations and the weekly tone.
- **Reading** · Choose parchment, light or night mode. Adjust text size, verse layout and rubrics. The focus button simplifies the page.
- **Offline** · The Android app bundles the reading text and calendar logic. It declares no Internet permission, blocks WebView network loads and saves display preferences on the device.

## Install

Download the APK from [Releases](https://github.com/schoolboynq/orthodox-horologion-android/releases) and open it on Android. If Android asks for permission, allow installation from the app you used to open this file. You can turn that permission off again afterward.

If you already have the signed 1.0.0 release, open the new APK and choose **Update** to keep your settings. The workflow builds a debug APK for testing with a different signing key. Android requires the original signing identity for updates.

## Build from source

The project includes Gradle 8.9 with a pinned distribution checksum. Use JDK 17 or 21 and Android SDK Platform 35 with Build Tools 34.0.0. Point `ANDROID_HOME` to the SDK or set `sdk.dir` in a local `local.properties` file.

```sh
./gradlew assembleDebug
./gradlew assembleRelease lintRelease
```

On Windows use `gradlew.bat`. Find the test APK at `app/build/outputs/apk/debug/app-debug.apk`. The release build produces an unsigned APK. Keep private signing material outside the repository.

The app uses package `io.horologion.offline`. Its native shell is in [MainActivity.kt](app/src/main/java/io/horologion/offline/MainActivity.kt) and the bundled reader is in [index.html](app/src/main/assets/index.html). The [web edition](pwa/) can be served from an HTTPS static host. It caches its own files after the first visit.
