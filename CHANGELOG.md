# Changelog

All notable changes to this project are documented here.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and the project follows [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.0.0] - 2026-12-22

### Added

- Redesign: new dark and light themes, design tokens, preloader, page transitions, designed 404 page
- English, Russian and Ukrainian, with theme and language saved per account
- Catalog: infinite scroll, search, case, rarity and type filters, empty states
- Item page: 3D stage with full screen, names in their in-game colours, rarity meter, drops, more from the case
- Inventory: quick add from the catalog, listing for sale, removal, inspect panel with the 3D model
- Collection progress per case
- Seeds from in-game `/give` dumps: cases, items, drop chances, rarities, name colours
- 3D view for flat items, vanilla icons as a fallback
- "Remember me" sign-in
- Deployment: Docker images, Nginx with TLS for the server IP, separate prod and dev stacks on one VPS
- CI/CD: every push to `dev` deploys dev, every merge to `main` deploys prod, through a locked-down deploy key
- Nightly database backups, copying prod data to dev without sessions or invites

### Changed

- Item rarities follow the server's eight tiers, from Unknown to Legendary

[Unreleased]: https://github.com/bytestoryofficial/advance-storage/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/bytestoryofficial/advance-storage/compare/v0.1.0...v1.0.0
[0.1.0]: https://github.com/bytestoryofficial/advance-storage/releases/tag/v0.1.0
