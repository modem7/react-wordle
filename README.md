# react-wordle

![Docker Pulls](https://img.shields.io/docker/pulls/modem7/wordle)
![Docker Image Size (tag)](https://img.shields.io/docker/image-size/modem7/wordle/latest)
[![CI](https://github.com/modem7/react-wordle/actions/workflows/ci.yml/badge.svg)](https://github.com/modem7/react-wordle/actions/workflows/ci.yml)
[![GitHub last commit](https://img.shields.io/github/last-commit/modem7/react-wordle)](https://github.com/modem7/react-wordle/commits/master)

Reactle, a Dockerised daily word game built with React, TypeScript, Vite and CSS Modules.

[**Play it online**](https://modem7.github.io/react-wordle/)

---

## Run with Docker

The image is [`modem7/wordle`](https://hub.docker.com/r/modem7/wordle), also published as `ghcr.io/modem7/wordle`, for amd64 and arm64. The game is served on port 8080.

```yaml
services:
  wordle:
    image: modem7/wordle:latest
    container_name: wordle
    ports:
      - 8080:8080
    restart: unless-stopped
```

Then open <http://localhost:8080>. Sharing results needs the game to be served over HTTPS (or from `localhost`).

`latest` is the newest release, and each release also has its version as a tag, such as `2.0.0`. To run unreleased code, build it yourself:

```bash
docker build -f docker/Dockerfile -t wordle .
docker run --rm -p 8080:8080 wordle
```

A container built from this code runs as the non-root user with uid 101 (it was 1001 before).

The `modem7/wordle:legacy` tag is no longer updated.

### Check the signature

Each release is signed with [cosign](https://docs.sigstore.dev/cosign/system_config/installation/) by the release workflow, and carries an SBOM and build provenance. Checking it needs cosign 3 or newer.

```bash
cosign verify modem7/wordle:latest \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com \
  --certificate-identity-regexp '^https://github\.com/modem7/react-wordle/\.github/workflows/release\.yml@refs/tags/v'
```

---

## Build settings

These are read when the app is built, not when the container starts. Set them in the `.env` file in the repo root before building, or as environment variables for `npm run build`. `.env` is committed to this public repo, so never put a secret in it.

| Variable | Purpose | When unset |
|---|---|---|
| `REACT_APP_GAME_NAME` | Game title | `Reactle` |
| `REACT_APP_GAME_DESCRIPTION` | Page description | `A daily word puzzle` |
| `REACT_APP_LOCALE_STRING` | Locale used to change the case of letters | The default case rules |
| `REACT_APP_GOOGLE_MEASUREMENT_ID` | Google Analytics measurement ID | No Google Analytics |
| `REACT_APP_PLAUSIBLE_DOMAIN` | Plausible Analytics domain | No Plausible |

The analytics settings apply to production builds only.

---

## Develop

You need Node.js 26.

```bash
npm ci
npm run dev
```

The development server serves the game under `/react-wordle/`.

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm test` | Run the tests |
| `npm run typecheck` | Check types |
| `npm run lint` | Check formatting |
| `npm run fix` | Fix formatting |
| `npm run build` | Build into `build/` |
| `npm run preview` | Serve the built app |

---

## Release

Push a tag named `v<version>`, such as `v2.0.1`. The release workflow runs the checks, builds the image and pushes it without a tag, scans it with Trivy and stops on a high or critical vulnerability that has a fix (except those listed in `.trivyignore`), then signs it, tags it and updates the Docker Hub description. A tag with a suffix, such as `v2.1.0-rc.1`, or a version older than the newest one, leaves `latest` and the description as they are.

It needs two repository secrets: `DOCKER_USERNAME`, and `DOCKER_PASSWORD`, a Docker Hub access token with read, write and delete access (updating the description needs all three).

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

---

## Licence and credits

[MIT](LICENSE). Based on [react-wordle](https://github.com/cwackerfuss/react-wordle) by cwackerfuss.
