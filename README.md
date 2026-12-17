<div align="center">
  <img src="docs/bookplate.svg" width="232" alt="">
  <h1>Orthodox Horologion</h1>
  <p><em>The daily Hours and the Psalter, gathered in a pocket prayer book.</em></p>
  <p>
    <a href="https://github.com/schoolboynq/orthodox-horologion-android/releases/download/v1.2.0/Orthodox-Horologion-1.2.0.apk"><strong>Download the signed Android APK (1.2.0)</strong></a>
    &nbsp; · &nbsp;
    <a href="https://github.com/schoolboynq/orthodox-horologion-android/releases">Releases</a>
    &nbsp; · &nbsp;
    <a href="https://github.com/schoolboynq/orthodox-horologion-android/releases/download/v1.2.0/Orthodox-Horologion-1.2.0.apk.sha256">SHA-256</a>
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

- **Psalter** · Read Psalms 1–150 in Brenton’s English Septuagint. Choose one of twenty Kathismata or tap an appointment for the day.
- **Daily Lectionary** · Read the KJV passages offline on either calendar from January 2018 through December 2046. Tap a heading to expand or collapse the passage.
- **Menaion & Saints** · Browse all 366 fixed dates, troparia and available service hymns. See [coverage and attribution](MENAION.md). The Hours use reader prayers.
- **Calendar** · Tap the date to change the day and time or switch between the Old and New Calendars. The reader displays commemorations and the weekly tone.
- **Reading** · Choose parchment, light or night mode. Adjust text size, verse layout and rubrics. The focus button simplifies the page.
- **Offline** · The Android app bundles the reading text and calendar logic. It declares no Internet permission, blocks WebView network loads and saves display preferences on the device.

## Install

Download the APK from [Releases](https://github.com/schoolboynq/orthodox-horologion-android/releases) and open it on Android. If Android asks for permission, allow installation from the app you used to open this file. You can turn that permission off again afterward.

If you already have the signed 1.0.0 release, open the new APK and choose **Update** to keep your settings. The workflow builds a debug APK for testing with a different signing key. Android requires the original signing identity for updates.

## Build from source

The project includes Gradle 8.14.9 with a pinned distribution checksum. Use JDK 17 or 21 and Android SDK Platform 36 with Build Tools 35.0.0. Point `ANDROID_HOME` to the SDK or set `sdk.dir` in a local `local.properties` file.

```sh
./gradlew assembleDebug
./gradlew assembleRelease lintRelease
```

On Windows use `gradlew.bat`. Find the test APK at `app/build/outputs/apk/debug/app-debug.apk`. The release build produces an unsigned APK. Keep private signing material outside the repository.

The app uses package `io.horologion.offline`. Its native shell is in [MainActivity.kt](app/src/main/java/io/horologion/offline/MainActivity.kt) and the bundled reader is in [index.html](app/src/main/assets/index.html). The [web edition](pwa/) can be served from an HTTPS static host. It caches its own files after the first visit.

## Version 1.2.0 · Android version code 4

Check the version of the signed download before installing. The bundled data uses the local civil date as its key. Changing calendars switches the reading table and fixed feasts. No server, clock synchronization or separate Bible download is required.

- **New Calendar, 2018–2027** uses [GOARCH citations collected by Orthocal](https://github.com/brianglass/orthocal-python/blob/312e9277494533ef8f41059e79fbf8e1e41eb4cf/data/goarch_readings_2018_2027.json). The KJV ends 3 John at verse 14 and 1 Corinthians 13 at verse 13. The index uses those boundaries and normalizes punctuation.
- **New Calendar, 2028–2046 and Old Calendar, 2018–2046** use the [Orthocal Greek cycle](https://github.com/brianglass/orthocal-python/tree/312e9277494533ef8f41059e79fbf8e1e41eb4cf) calculated with Gregorian or Julian fixed dates and Orthodox Pascha. The main pair uses the abbreviated readings with major fixed feast propers. The full list supplies Matins and collapsed additional Epistles and Gospels. Holy Monday through Pascha use the corresponding GOARCH 2026 sequence except when Annunciation coincides. Annual decisions, transfers and local usage can differ. Check the parish calendar for the final order.
- **Comparison** before substituting the published New Calendar dates, 6,636 of 6,696 published Epistle and Gospel assignments had an identical ordered verse list among the calculated readings on that date, including alternatives. This measures inclusion, not precedence or future accuracy.
- **Scripture** comes from [Brenton](https://github.com/ctatum20/brenton-septuagint-data/tree/01fd3f66dc44da3cff1c85319410dc3213867774) and [Arul John’s KJV](https://github.com/aruljohn/Bible-kjv/tree/a9aa4e55afbb3e095f57e4b14cd1f22c5ee8d7c9). The Psalter omits web footers and notes, separates Psalm 115’s second vow line as verse 5 and keeps 144’s additional line with verse 13. MIT notices are in days.js.
- **Services** use the [Psalter tables](https://oleb.bible/read/psalter) for the ordinary week, Lent and Holy Week, with the Bright Week pause. Local transfers, full seasonal services and vigil exceptions are outside the fixed-date reader. See [Menaion sources and coverage](MENAION.md).

Run `node tests/reader.cjs` from the repository root. This checks both bundles, every supported date, all twenty Kathismata, Pascha readings, calendar switching and reader prayers. Keep the six shared scripts identical in both asset directories and bump the service worker cache when updating the data.


## Signing and publishing 1.2.0

On the original signing computer, use a clean checkout of main with the Android SDK, ANDROID_HOME, JDK 17, Python 3.10+, Node and an authenticated GitHub CLI. Run `python tools/release.py PATH_TO_KEYSTORE` to build and verify locally. Add `--alias ALIAS` for a keystore with multiple keys. The signing tool prompts for passwords locally.

Add `--publish` to create the GitHub release after the package, version and signing certificate match. The tool generates SHA-256 and downloads the published assets to verify their contents. The certificate fingerprint is pinned to the signed 1.0.1 APK. Keep the keystore outside the checkout.
