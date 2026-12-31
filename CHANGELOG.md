# Changelog

All notable public changes to Titimangsa are documented in this file.

## 0.2.0 - 2026-12-31

### Added

- Verified 2027 Indonesia holiday dataset (`data/sources/2027.yaml` and
  `data/generated/id-2027.json`) based on SKB 3 Menteri Nomor 1205 Tahun 2026,
  Nomor 3 Tahun 2026, and Nomor 2 Tahun 2026 (18 national holidays and 8
  collective leave days).
- Interactive 12-month Indonesia holiday calendar (`2025–2027`), automatic
  long-weekend finder, and live workday calculator on the docs landing page and
  dedicated `/kalender` route.

### Changed

- Updated `@sangkan-dev/titimangsa` and the public `/v1` API to bundle and serve
  the 2027 dataset alongside 2025 and 2026.
- Redesigned the VitePress docs theme and landing page.

### Notes

- Titimangsa is not an official government API.

## 0.1.1 - 2026-06-13

### Added

- Publish-ready `@sangkan-dev/titimangsa` package with ESM, CommonJS, and
  TypeScript declaration outputs.
- npm Trusted Publishing workflow with provenance.
- Draft-only dataset automation schema, validation command, and safety guide.

### Notes

- Automation output remains unverified until reviewed against original official
  documents.
- Titimangsa is not an official government API.

## 0.1.0 - 2026-06-08

Initial MVP release candidate.

### Added

- Curated Indonesia holiday datasets for 2025 and 2026.
- Official public source metadata for every dataset.
- Dataset validation and JSON generation scripts.
- Framework-independent core package for holiday and business-day logic.
- Hono API for Cloudflare Workers under `/v1`.
- Public endpoints for health, holidays, holiday checks, workday checks,
  workday addition, workday diffs, and source metadata.
- VitePress documentation site.
- GitHub Actions workflows for API deploy, docs deploy, and validation.
- Governance templates for issues and pull requests.

### Notes

- Titimangsa is not an official government API.
- API response shape is considered stable for MVP `/v1`.
- Breaking changes after public launch should use `/v2`.
