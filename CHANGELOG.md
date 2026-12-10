# Changelog

## 2026-12-10

- Added Node.js 24 and Node.js 26 eggs.
- Pinned each egg to a single runtime that matches its install container.
- Added non-interactive Git updates and deterministic `npm ci` installs.
- Added optional build support and `NODE_PACKAGES` handling.
- Added local YAML validation.

### Build ownership

- The installation script no longer runs the application build.
- The startup update path no longer runs the application build.
- The start command is responsible for building the application when needed.
- Removed the installer's `.build-version` write; the application owns its
  build marker.
