# react-wordle

![Docker Pulls](https://img.shields.io/docker/pulls/modem7/wordle)
![Docker Image Size (tag)](https://img.shields.io/docker/image-size/modem7/wordle/latest)
[![CI](https://github.com/modem7/react-wordle/actions/workflows/ci.yml/badge.svg)](https://github.com/modem7/react-wordle/actions/workflows/ci.yml)
[![GitHub last commit](https://img.shields.io/github/last-commit/modem7/react-wordle)](https://github.com/modem7/react-wordle/commits/master)

Reactle, a Dockerised daily word game built with React, TypeScript, Vite and Tailwind CSS.

[**Play it online**](https://modem7.github.io/react-wordle/)

---

## Run with Docker

The image is [`modem7/wordle`](https://hub.docker.com/r/modem7/wordle). The game is served on port 8080.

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

Images are not currently published automatically, so the image on Docker Hub can be older than the code here. To run the current code, build it yourself:

```bash
docker build -f docker/Dockerfile -t wordle .
docker run --rm -p 8080:8080 wordle
```

A container built from this code runs as the non-root user with uid 101 (it was 1001 before).

The `modem7/wordle:legacy` tag is no longer updated.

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

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

---

## Licence and credits

[MIT](LICENSE). Based on [react-wordle](https://github.com/cwackerfuss/react-wordle) by cwackerfuss.
