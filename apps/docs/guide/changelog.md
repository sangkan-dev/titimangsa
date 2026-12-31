# Changelog

This page tracks public-facing documentation and API milestones.

## v0.2.0 - 2026-12-31

- Added the verified 2027 Indonesia holiday dataset (18 national holidays and 8
  collective leave days from SKB 3 Menteri Nomor 1205/2026, Nomor 3/2026, and
  Nomor 2/2026).
- Redesigned the documentation landing page with an interactive 12-month
  calendar, long-weekend finder, and live workday calculator.
- Added a dedicated `/kalender` view for browsing 2025–2027 holidays directly.

## v0.1.0 - 2026-06-08

- Prepared the first MVP release candidate.
- Stabilized `/v1` API contract for public launch.
- Added CI and governance checks for data, API, core package, and docs.
- Added SEO metadata, sitemap, and `robots.txt` for the docs site.

## 2026-06-08

- Public API MVP deployed to Cloudflare Workers at
  `https://titimangsa.sangkan.dev`.
- Added endpoint documentation for holidays, workdays, and sources.
- Added dataset documentation for official public source metadata.
- Added contribution guidance for validating and generating datasets.

## Early MVP

- Added 2025 and 2026 Indonesian holiday datasets.
- Added core package for holiday and business day calculations.
- Added Hono API under `/v1`.
