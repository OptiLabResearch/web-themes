# STATUS.md — web-themes

## State
- v1.0.0 complete and verified in `/srv/projects/shared/web-themes`.
- Build passes (`dist/web-themes-core.min.css` 34.50 KB, `dist/web-themes.min.css` 50.22 KB, `dist/web-themes-element.js` 37.44 KB, `dist/web-themes-init.js` 2.95 KB).
- WCAG 2.2 AA audit: 224/224 checks passed across all 14 palettes.
- Unit tests: 8/8 passed. Playwright E2E: all 56 combinations, persistence, Escape focus, vanilla example, reduced-motion, forced-colors, and mobile bottom sheet passed with zero console errors.
- Screenshots inspected visually and saved in `docs/assets/`.

## In Progress
- GitHub repository creation, v1.0.0 release push, and Agent Skill installation into Codex & Antigravity.

## Next Action
- Optionally configure `NPM_TOKEN` repo secret if publishing to the public npm registry.

## Key Files
- `src/css/tokens.css`, `src/css/themes/*.css`, `src/css/styles/*.css`, `src/css/components.css`, `src/css/picker.css`
- `src/js/core.js`, `src/js/init.js`, `src/js/picker.js`, `src/js/element.js`, `src/js/schema.js`
- `showcase/`, `examples/`, `scripts/build.mjs`, `scripts/wcag-audit.mjs`
- `skills/web-themes/SKILL.md`, `docs/*.md`

## Blockers
- None (npm registry login is not configured locally; GitHub Release is used instead).
