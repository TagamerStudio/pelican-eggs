# Tagamer Pelican Eggs

Generic Node.js eggs for Pelican.

Each egg pins one Node.js major. The install container and the runtime image use
the same major, so native modules are built and loaded with a compatible ABI.

## Eggs

| Egg | Node.js | Path |
| --- | --- | --- |
| Tagamer Node.js 24 | 24 | `nodejs-24/egg.yaml` |
| Tagamer Node.js 26 | 26 | `nodejs-26/egg.yaml` |

## Import

Import `egg.yaml` from the Pelican Eggs page. The egg update URL points to the
raw file in this repository, so the panel can check for updates.

## Install behavior

- Clones the configured Git repository, or updates an existing checkout.
- Uses `git fetch` and `git reset --hard` for deterministic updates.
- Uses `npm ci` when a lockfile exists, otherwise `npm install`.
- Installs development dependencies only when the application defines a build
  script.
- Runs the build when present.
- Supports additional packages through `NODE_PACKAGES` without changing the
  lockfile.

## Startup behavior

- If `AUTO_UPDATE=1`, the startup checks the configured branch, updates the
  checkout and rebuilds when the commit changes.
- Starts with `npm start` when the application defines a start script.
- Otherwise starts `MAIN_FILE` with `node`, or with `ts-node` for TypeScript.
- The main process listens on the Pelican allocation through the application's
  own `SERVER_PORT`/`PORT` handling.

## Variables

| Variable | Description |
| --- | --- |
| `GIT_ADDRESS` | Repository to clone |
| `BRANCH` | Branch to install and update |
| `USERNAME` / `ACCESS_TOKEN` | Private repository credentials |
| `AUTO_UPDATE` | Update and rebuild on restart when set to `1` |
| `MAIN_FILE` | Fallback entrypoint when there is no `start` script |
| `NODE_ARGS` | Extra arguments for the fallback entrypoint |
| `NODE_PACKAGES` | Additional packages installed without changing the lockfile |
| `USER_UPLOAD` | Skip Git and install steps when set to `1` |

## Security

- Never commit secrets, `.env` files or credentials.
- Configure repository tokens and application secrets in the Pelican panel, not
  in this repository.
- The `ACCESS_TOKEN` variable is only referenced by the install and startup
  scripts; its value is provided by the server owner.

## Development

```bash
npm install
npm run validate
```

Based on the Pelican generic Node.js egg from `pelican-eggs/generic` (MIT).
