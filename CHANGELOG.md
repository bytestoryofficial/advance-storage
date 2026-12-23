# Changelog

All notable changes to this project are documented here.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and the project follows [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.1.0] - 2026-12-23

### Added

- Prismatic rarity: a ninth tier above Legendary, with an iridescent tag, border and glow
- Catalog order: Recommended, Rarity and Newest, kept in the URL;
- "Reset (N)" button that clears search, case, rarity, type and order at once
- Case name on item cards, with "+N" when an item drops from more than one case
- Search field with an icon, a clear button, Esc to clear and `/` to focus
- Cases: Кейс Святого Валентина and Пасхальный кролик
- Hand-picked rarities and case contents in the seed (`item-rarities.json`, `page-cases.json`)
- Domain: https://advance-storage.live with its own certificate; the bare IP redirects to it
- Favicon and app icon
- Off-server backups to Backblaze B2 with restic
- Error tracking with Sentry for the API and the web app

### Changed

- Rate limits: separate limits for reads (600 a minute) and writes (60 a minute)
- Case select: check mark on the current case, item counts in the menu
- Item details load when the pointer rests on a card, not when it passes over

### Fixed

- The add button on item cards now shows its loading and "Added" states, and a double click adds one copy
- The search box clears when filters are reset
- Infinite scroll keeps the order when sorting by rarity

[Unreleased]: https://github.com/bytestoryofficial/advance-storage/compare/v1.1.0...HEAD
[1.1.0]: https://github.com/bytestoryofficial/advance-storage/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/bytestoryofficial/advance-storage/compare/v0.1.0...v1.0.0
[0.1.0]: https://github.com/bytestoryofficial/advance-storage/releases/tag/v0.1.0
