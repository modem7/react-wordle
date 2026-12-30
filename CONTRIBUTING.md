# Contributing to react-wordle

## Issues

- Search existing issues before opening a new one.
- Use the provided templates for bug reports and feature requests.

## Pull Requests

- Fork the repo and create your branch from `master`.
- Keep PRs focused — one change per PR.
- Ensure your changes don't break existing functionality.
- Update documentation if needed.

## Checks

Use Node.js 26. Run these before opening a pull request:

```bash
npm ci
npm run lint
npm run typecheck
npm test
npm run build
```

`npm run fix` corrects formatting.

CI also lints `docker/Dockerfile` with [hadolint](https://github.com/hadolint/hadolint) and builds the image.

## Code Style

- Follow the `.editorconfig` settings (LF line endings, UTF-8, trailing newline).
- Shell scripts should be POSIX-compatible where possible, or explicitly target bash.
