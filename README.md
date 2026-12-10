# Tagamer Pelican Eggs

Generic Node.js eggs for Pelican.

Each egg pins one Node.js major. The install container and the runtime image use
the same major, so native modules are built and loaded with a compatible ABI.

## Eggs

| Egg                | Node.js | Path                 |
| ------------------ | ------- | -------------------- |
| Tagamer Node.js 24 | 24      | `nodejs-24/egg.yaml` |
| Tagamer Node.js 26 | 26      | `nodejs-26/egg.yaml` |

## Import

Import `egg.yaml` from the Pelican Eggs page. The egg update URL points to the
raw file in this repository, so the panel can check for updates.

## Install behavior

- Clones the configured Git repository, or updates an existing checkout.
- Uses `git fetch` and `git reset --hard` for deterministic updates.
- Uses `npm ci` when a lockfile exists, otherwise `npm install`.
- Installs development dependencies only when the application defines a build
  script, because the build runs at start.
- Never runs `npm run build`. The start command owns the build.
- Supports additional packages through `NODE_PACKAGES` without changing the
  lockfile.

## Build contract

The installer only provisions code and dependencies. If the application needs a
build, its start command must run it. The start command can build
conditionally, so restarts without a new commit do not rebuild:

```json
{
  "scripts": {
    "start": "node index.js"
  }
}
```

`index.js` is application-specific. It should compare the current Git commit
with the last successful build and run `npm run build` only when needed.

## Startup behavior

- If `AUTO_UPDATE=1`, the startup checks the configured branch, updates the
  checkout and reinstalls dependencies when the commit changes.
- The start command is responsible for building the application when needed.
- Starts with `npm start` when the application defines a start script.
- Otherwise starts `MAIN_FILE` with `node`, or with `ts-node` for TypeScript.
- The main process listens on the Pelican allocation through the application's
  own `SERVER_PORT`/`PORT` handling.

## Variables

| Variable                    | Description                                                     |
| --------------------------- | --------------------------------------------------------------- |
| `GIT_ADDRESS`               | Repository to clone                                             |
| `BRANCH`                    | Branch to install and update                                    |
| `USERNAME` / `ACCESS_TOKEN` | Private repository credentials                                  |
| `AUTO_UPDATE`               | Update the checkout and dependencies on restart when set to `1` |
| `MAIN_FILE`                 | Fallback entrypoint when there is no `start` script             |
| `NODE_ARGS`                 | Extra arguments for the fallback entrypoint                     |
| `NODE_PACKAGES`             | Additional packages installed without changing the lockfile     |
| `USER_UPLOAD`               | Skip Git and install steps when set to `1`                      |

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
