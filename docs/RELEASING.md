# Releasing & Updating Consuming Projects

## Publishing a New Release

1. Update version in `package.json` and add release notes to `CHANGELOG.md`.
2. Verify everything passes locally:
   ```bash
   npm test
   npm run test:e2e
   ```
3. Commit and tag:
   ```bash
   git tag -a v1.0.1 -m "web-themes v1.0.1"
   git push origin main --tags
   ```
4. GitHub Actions (`.github/workflows/release.yml`) automatically:
   - Builds and tests the package
   - Creates a GitHub Release with attached `.tgz` and standalone `dist/` files
   - Publishes to npm if `NPM_TOKEN` is configured in repository secrets

## Safely Updating Consuming Projects

- **Pinned Git dependency:** bump `#v1.0.0` → `#v1.0.1` in `package.json`, reinstall, and check `CHANGELOG.md` for any schema changes.
- **Self-hosted dist files:** replace `web-themes-init.js`, `web-themes.min.css` (or `core`), and `web-themes-element.js` together from the same release tag.
- Verify your app still uses `--wt-*` semantic tokens and its unique `namespace`.
