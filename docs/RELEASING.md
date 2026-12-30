# Releasing & Updating Consuming Projects

## Publishing a New Release

1. Update version in `package.json` and add release notes to `CHANGELOG.md`.
2. Verify everything passes locally:
   ```bash
   npm test
   npm run test:e2e
   ```
3. Commit the release changes and create a new tag for that version. Pushing a
   release tag triggers the workflow below. Obtain approval for the specific tag
   and publication destinations before pushing it.
4. GitHub Actions (`.github/workflows/release.yml`) automatically:
   - Builds and tests the package
   - Checks that the tag matches the package version and the build matches the
     checked-in bundles
   - Creates a GitHub Release with the `.tgz`, standalone assets, license and
     third-party notices
   - Publishes that same archive to npm only when the repository variable
     `NPM_PUBLISH_TAG` matches the approved tag and `NPM_TOKEN` is configured

## Safely Updating Consuming Projects

- **Pinned Git dependency:** bump `#v1.0.1` → `#v1.1.0` in `package.json`, reinstall, and check `CHANGELOG.md` for any schema changes.
- **Self-hosted dist files:** replace `web-themes-init.js`, `web-themes.min.css` (or `core`), and `web-themes-element.js` together from the same release tag.
- Verify your app still uses `--wt-*` semantic tokens and its unique `namespace`.
