# Contributing

Thank you for contributing to `web-themes`.

## Principles
- Zero runtime dependencies, zero global CSS resets, zero external font/network requests.
- Keep `src/css/themes/*.css` single-source (`scripts/build.mjs` generates `@media (prefers-color-scheme: dark)` parity).
- Every color theme must pass the automated WCAG 2.2 AA contrast audit across both light and dark modes.

## Development Workflow
1. Fork and create a feature branch from `main`.
2. Make focused changes in `src/`, `showcase/`, `examples/`, or `docs/`.
3. Rebuild and verify:
   ```bash
   npm test
   npm run test:e2e
   ```
4. Commit with a concise conventional commit message and open a pull request describing the change and test results.

See [docs/EXTENDING.md](docs/EXTENDING.md) for adding new themes or design styles.
