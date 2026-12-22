# Scripture Data Inspection

Inspection date: 2026-12-22

The original `LDS-Scriptures` files were copied into the project without modification. Nested JSON editions are the canonical sources for the application.

## Source documentation vs. actual files

`LDS-Scriptures/README.md` describes an older snapshot:

| Collection | README version | Nested file version | Nested last_modified | Flat / reference |
|---|---|---|---|---|
| Book of Mormon | 4 (bom-4) | 4 | 2016-10-02 | v2 / v2, 2016-10-02 |
| Doctrine and Covenants | 3 (dc-3) | **5** | **2025-05-08** | v2 / v2, 2016-10-02 |
| Pearl of Great Price | 3 (pgp-3) | **4** | **2025-05-08** | v2 / v2, 2016-10-02 |
| Old Testament | 1 (ot-1) | **2** | **2025-05-08** | v1 / v1, 2016-10-02 |
| New Testament | 1 (nt-1) | 1 | 2016-10-02 | v1 / v1, 2016-10-02 |

The nested Doctrine and Covenants, Pearl of Great Price, and Old Testament files are newer than both the README and the derived flat/reference editions.

## Canonical source decision

Use the nested files for every collection:

- `book-of-mormon.json`
- `doctrine-and-covenants.json`
- `new-testament.json`
- `old-testament.json`
- `pearl-of-great-price.json`

Reasons:

1. Nested files preserve books, chapters, sections, headings, signatures, and verse numbers.
2. Nested files contain the latest revisions present in this repository.
3. Flat and reference editions omit title pages, testimonies, signatures, and some later text revisions.
4. Doctrine and Covenants uses sections rather than books; only the nested file models that structure directly.

Flat and reference files remain useful as cross-checks. They are not loaded by the application.

## Available fields

### Book of Mormon (`books`)

Top level: `books`, `last_modified`, `lds_slug`, `subtitle`, `testimonies`, `title`, `title_page`, `version`

Book: `book`, `chapters`, `full_title`, `full_subtitle`, `heading` (some books), `lds_slug`

Chapter: `chapter`, `heading`, `reference`, `verses`

Verse: `reference`, `text`, `verse`

Also includes title page and the testimonies of the Three and Eight Witnesses. Those extra texts are preserved in processed metadata but are not used as verse trivia sources.

### Doctrine and Covenants (`sections`)

Top level: `last_modified`, `lds_slug`, `sections`, `subsubtitle`, `subtitle`, `title`, `version`

Section: `section`, `reference`, `verses`, optional `signature`

Verse: `reference`, `text`, `verse`

There are 138 sections and no Official Declarations. Section headings are not present. Signatures appear on sections 102, 127, and 128.

### Old Testament (`books`)

Top level: `books`, `last_modified`, `lds_slug`, `the_end`, `title`, `version`

Book: `book`, `chapters`, `full_title`, `full_subtitle`, `lds_slug`

Chapter: `chapter`, `reference`, `verses`, optional `note`

Verse: `reference`, `text`, `verse`, optional `heading`, `subheading`, `pilcrow`

Book names follow this dataset, including `Solomon's Song` and `Psalms`.

### New Testament (`books`)

Top level: `books`, `last_modified`, `lds_slug`, `title`, `title_page`, `version`

Book: `book`, `chapters`, `full_title`, `full_subtitle`, `lds_slug`, optional `note`

Chapter: `chapter`, `reference`, `verses`

Verse: `reference`, `text`, `verse`, optional `pilcrow`

No chapter headings.

### Pearl of Great Price (`books`)

Top level: `books`, `last_modified`, `lds_slug`, `subtitle`, `title`, `version`

Books: Moses, Abraham, Joseph Smith—Matthew, Joseph Smith—History, Articles of Faith

Abraham includes facsimile metadata with explanations and remote `image_url` values. The application does not load those remote images.

## Verse counts (canonical nested files)

| Collection | Books / sections | Verses |
|---|---|---|
| Book of Mormon | 15 books | 6,604 |
| Doctrine and Covenants | 138 sections | 3,654 |
| New Testament | 27 books | 7,957 |
| Old Testament | 39 books | 23,145 |
| Pearl of Great Price | 5 books | 635 |
| **Total** | | **41,995** |

## Discrepancies between editions

Verse references match across nested, flat, and reference editions for all five collections. Text differences are limited and come from later nested revisions:

1. **D&C 84:99–102** — Nested version 5 contains the full poetic lines. Flat and reference editions keep only the first line of each verse.
2. **Psalms 140:7** — Nested Old Testament version 2 reads `O GOD the Lord...`. Older flat/reference editions read `O God the Lord...`.
3. **Joseph Smith—History 1:3** — Nested Pearl of Great Price version 4 has a single space after the ellipsis. Older flat/reference editions have two spaces.

No missing or extra verse references were found. No empty verse texts or duplicate references were found in the nested files.

## Parsing strategy

- Book of Mormon, Old Testament, New Testament, Pearl of Great Price: iterate `books → chapters → verses`.
- Doctrine and Covenants: iterate `sections → verses`. Store `section`, leave `chapter` empty, and format references as `D&C {section}:{verse}` internally while displaying `Doctrine and Covenants {section}:{verse}` in the UI.
- Normalize text for search by lowercasing, stripping punctuation, and collapsing whitespace. Keep original `text` for quotations and Finish the Verse.
- Build lookup indexes by verse id, reference, book, chapter, and section.
- Do not ship the original 15 JSON files in the production browser bundle. Generate compact per-collection scripture files and question banks at build time.

## License and attribution

The scripture JSON repository identifies the files as public domain / CC0-1.0, compiled by Ben Crowder from Mormon Documentation Project text with later edition adjustments. Scripture Quest preserves that attribution and remains an independent educational game.
