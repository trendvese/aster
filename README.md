# Antar — your personal astrology space

A fullstack, personal-use Vedic astrology workspace built with Next.js App Router, React, PostgreSQL, and Drizzle ORM. The interface uses locally hosted DM Sans and Lora fonts, original SVG celestial artwork, responsive layouts, accessible dialogs, and print styles.

## Getting started

Open the app and choose **New birth chart**. The initial Aarav Sharma chart is explicitly a sample, not your personal data. Enter a name, birth date, local birth time, and birthplace. Listed cities fill in coordinates and historical IANA timezone rules; custom places support manually verified coordinates and timezones.

The date picker in the top bar changes the date used by daily insights, dashas, transits, and the default panchang view. Use the avatar to create, edit, delete, or switch saved profiles.

## Implemented features

- Database-backed birth profiles with browser-workspace isolation.
- D1 Rashi, D9 Navamsa, and Moon-reference charts, in North or South Indian layouts.
- SVG chart downloads, natal planetary tables, retrograde and proximity-to-Sun flags, sign dignity, nakshatras, padas, and expanded placement interpretations.
- Transparent basic Mangal, lunar-node-enclosure/Kaal Sarp, and Gaja Kesari configuration screens, with limitations and no fear-based verdicts.
- Nine detailed rule-based reports: personality, career, relationships, finances, wellbeing, home/family, learning, spirituality, and birth nakshatra. Each connects ascendant, house rulers, actual placements, dasha, and Jupiter transit, with practical prompts.
- Vimshottari mahadasha and antardasha dates, a selectable major-period timeline, and chart-specific interpretations.
- Date-specific sidereal transits, ascendant- and Moon-relative houses, and current Sade Sati phase classification.
- Six relationship-reflection lenses: Moon elements, Gana, Nadi, directional Tara counts, relative Moon signs, and Venus symbolism.
- Location-aware panchang sampled at local noon: tithi, nakshatra, yoga, karana, weekday, Moon phase, illumination, sunrise, sunset, Rahu Kaal, solar-midday/Abhijit interval, and conventional Brahma Muhurta.
- Optional low-cost rituals, locally stored daily practice tracking, a clearly labeled Lal Kitab-inspired house lens, and informational planet–gemstone associations.
- Solar-return timing, sidereal annual ascendant, Muntha progression, and twelve mid-month transit checkpoints.
- Nakshatra/pada naming syllables, spelling-based name ideas, and locally saved name shortlists.
- Single-digit birth, life-path, personal-year, and Latin-letter Pythagorean name numerology.
- PostgreSQL journal creation, editing, deletion, mood filters, search, and text export.
- Saved report snapshots, daily bookmarks, profile filtering, downloads, and browser Print / Save as PDF.
- Workspace search, keyboard shortcut (Ctrl/Cmd+K), mobile navigation, and keyboard-accessible dialogs.

## Calculation scope and limits

Astronomy Engine supplies apparent geocentric positions. The app uses a linear mean Lahiri ayanamsa approximation, a mean-obliquity geometric ascendant, whole-sign houses, and mean lunar nodes. D9 uses the ninefold sidereal-longitude mapping. This is not a Swiss Ephemeris-certified implementation. Verify results near sign, nakshatra, or pada boundaries with a precision ephemeris and reliable birth records.

Birth clock times are converted using historical IANA rules through Intl. Nonexistent DST times are rejected; repeated times select the earlier matching instant. For the later occurrence, enter an appropriate fixed-offset IANA zone after verifying the record. Vimshottari uses a 365.2425-day year and the traditional 120-year sequence.

The relationship view is **not** a full 36-point Ashtakoota score or marriage certification. The annual tool is **not** a complete Tajika Varshphal: Mudda dashas, Panchadhikari, and Tajika aspects are not implemented. The panchang is **not** a sunrise-based festival calendar and does not calculate tithi transitions or a comprehensive electional muhurta. Pattern screens do not exhaustively evaluate cancellations or all classical qualifications. The Lal Kitab view is an inspired reflective lens, not a comprehensive reproduction of classical prescriptions.

Interpretations are local, deterministic, rule-based texts, not external AI predictions. Astrology and numerology are cultural traditions, not scientifically validated forecasting or diagnostic methods. No health, fertility, death, investment, or relationship-safety determinations are made. No expensive purchases, unsafe fasting, ingestion of stones, animal harm, or environmentally harmful rituals are recommended.

## Privacy and persistence

Data is stored in PostgreSQL. Every read and mutation is scoped to a random browser workspace ID held in a one-year, HttpOnly, same-site cookie (Secure in production). No birth data is sent to an external astrology or AI API. There is no account login, recovery flow, or cross-device sync. Clearing the cookie loses access; export important material. Anyone using the same browser profile can open the workspace. This is not an authenticated system for sensitive records.

Deleting a birth profile cascades its saved reports; journal entries are retained without their former profile association. Individual journal entries and reports can be deleted in their collection views. Practice checklists and naming shortlists live in localStorage for the current browser.

## Development and verification

The PostgreSQL connection uses `DATABASE_URL` through `src/db/index.ts`; all database interactions use Drizzle.

- Install dependencies using the project environment.
- Apply tables with `npx drizzle-kit push` once PostgreSQL is available.
- Develop with `npm run dev`.
- Calculation checks: `npx tsx scripts/test-calculations.ts`.
- Browser checks: install Chromium with `npx playwright install --with-deps chromium`, start the preview, then run `node scripts/smoke-test.mjs`. Set `TEST_BASE_URL` to override localhost:3000.
- Validate with `npx next typegen`, `npm exec tsc -- --noEmit --pretty false`, and `npm run build`.

The browser test checks chart layouts, reports, persistence, editing, compatibility, historical panchang, daily practices, names, isolated browser workspaces, and mobile overflow. Captures are written to the non-public `artifacts/` folder.

## Acknowledgments

Astronomy Engine by Don Cross (MIT) supplies the astronomical calculations. DM Sans and Lora are distributed under the SIL Open Font License. Lucide supplies interface icons. The requested AstroSage feature list was used as a product reference; Antar has an original interface, implementation, artwork, and interpretation text.
