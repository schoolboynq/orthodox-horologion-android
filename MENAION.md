# Fixed-cycle English Menaion

Open **Menaion & Saints** to read the hymns for the selected church date. The month and day picker browses any of the 366 entries without changing the active service. The Old Calendar uses Julian month and day, including February 29 in a Julian leap year.

## Coverage

This is a reader’s collection for the full fixed calendar. It includes 18,711 entries after removing repeated texts within a day. Each day has at least one dismissal hymn. Where a dedicated English dismissal hymn was unavailable, the compiler selects a shared feast hymn or a common for the saint’s rank. The reader labels these separately. The 213 dates with a common include some with a shared feast hymn too.

Open the individual services to read additional texts. The collection includes available stichera, aposticha, sessional hymns, canons, kontakia, oikoi and other hymns. The English sources have gaps, including missing odes and kontakia. A hymn repeated across offices appears once on the day. The reader does not determine local transfers, vigil precedence, Sunday combinations or the full seasonal order. Consult the parish typikon. The individual selections and inserted names have not received ecclesiastical review.

## Attribution and redistribution

The files in both **menaion** asset directories are an adaptation of the English [AGES Initiatives](https://github.com/AGES-Initiatives) libraries. This collection is licensed under [Creative Commons Attribution–NonCommercial–ShareAlike 4.0 International](https://creativecommons.org/licenses/by-nc-sa/4.0/). Preserve author credits and the license when sharing. Adaptations of this material must be distributed under the same terms. This license applies to the collection independently of the app code. CC0 material retains its original dedication.

Horologion follows the public English resource references, resolves cross-references, selects other available English translations for empty slots, and omits missing lines, media placeholders and redundant variants. It groups texts by service and adds readable labels. The general dismissal hymns include inserted names. April 11 uses an editorial heading for Antipas. Related feasts supply shared hymns on the dates listed in the compiler. The texts retain source typography and musical phrasing marks. Service navigation and common-hymn choices are editorial. No endorsement is implied.

The following links identify the exact editions, copyright holders and licensing. Source files retain their original licenses in the linked repositories.

- [ages-alwb-library-client-enpublic](https://github.com/AGES-Initiatives/ages-alwb-library-client-enpublic/tree/cac19344becf5b5dec461796f1d382497037268a) · © Fr. Seraphim Dedes · CC BY-NC-SA 4.0
- [ages-alwb-library-en-uk-ware](https://github.com/AGES-Initiatives/ages-alwb-library-en-uk-ware/tree/1cf0da8f13e58a4769d3153b9099569701aaf1ad) · © Kallistos Ware · CC BY-NC-SA 4.0
- [ages-alwb-library-en-us-acook](https://github.com/AGES-Initiatives/ages-alwb-library-en-us-acook/tree/ad6060c5409c06ece589e2d0117e9a5ea2d66eec) · © Anthony Cook · CC BY-NC-SA 4.0
- [ages-alwb-library-en-us-andronache](https://github.com/AGES-Initiatives/ages-alwb-library-en-us-andronache/tree/85e8d484667fb4314b53d05b60f9a0ef23e106df) · © Virgil Fr. Peter Andronache · CC BY-NC-SA 4.0
- [ages-alwb-library-en-us-barrett](https://github.com/AGES-Initiatives/ages-alwb-library-en-us-barrett/tree/cb95d8d5e3804b4a85489a64ef06e76aef0e29e2) · © Richard Barrett · CC BY-NC-SA 4.0
- [ages-alwb-library-en-us-carroll](https://github.com/AGES-Initiatives/ages-alwb-library-en-us-carroll/tree/a37c6045fffc33b4c946b2fdbf59bda5140cc52b) · CC0 1.0
- [ages-alwb-library-en-us-dedes](https://github.com/AGES-Initiatives/ages-alwb-library-en-us-dedes/tree/3b8de5fefbfee135141948c9f39fb9e2c0072c88) · © Fr. Seraphim Dedes · CC BY-NC-SA 4.0
- [ages-alwb-library-en-us-duvall](https://github.com/AGES-Initiatives/ages-alwb-library-en-us-duvall/tree/11b1d3ed7b62df0adb002e8253ae378b3547001c) · © George K. Duvall · CC BY-NC-SA 4.0
- [ages-alwb-library-en-us-goa](https://github.com/AGES-Initiatives/ages-alwb-library-en-us-goa/tree/29c506f67d75e7cfd8640909ea58bb8992e26567) · © Greek Orthodox Archdiocese of America · CC BY-NC-SA 4.0
- [ages-alwb-library-en-us-oca](https://github.com/AGES-Initiatives/ages-alwb-library-en-us-oca/tree/f824d39fee170bc92dbf6bbde520aa6067b0299d) · © Orthodox Church in America · CC BY-NC-SA 4.0
- [ages-alwb-library-en-us-unknown](https://github.com/AGES-Initiatives/ages-alwb-library-en-us-unknown/tree/1cbc915d75fb383161a4785d08fe94c730aaf721) · CC0 1.0
- [ages-alwb-library-lash](https://github.com/AGES-Initiatives/ages-alwb-library-lash/tree/ce3fec87fe327270f0e9db5c09cbbd6e099b2a0d) · © Archimandrite Ephrem Lash · CC BY-NC-SA 4.0
- [alwb-library-en-us-goadedes](https://github.com/AGES-Initiatives/alwb-library-en-us-goadedes/tree/a14b0268d81a9cc488fadbeebd587e6b10a7f102) · CC0 1.0
- [library-en-us-mlgs](https://github.com/AGES-Initiatives/library-en-us-mlgs/tree/11770f22fc63fe5ebdd9b3d0a908bfce7cdc8987) · CC0 1.0

## Rebuilding

Run `python tools/menaion.py` from the repository root with Python 3.10 or newer. The compiler downloads the archives pinned in [ages.json](tools/ages.json) into the ignored build directory, verifies their embedded commit identifiers and writes both asset trees. Run `node tests/reader.cjs` and bump the cache version before distributing changes.
