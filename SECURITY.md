# Security Policy

## Supported Versions

| Version | Supported |
| :--- | :--- |
| `1.x` | Yes |

## Reporting a Vulnerability

Please do not open a public GitHub issue for security vulnerabilities.
Instead, report suspected issues privately via GitHub Security Advisories on this repository (`Security` → `Report a vulnerability`).

Include a concise description, affected version/file, reproduction steps, and potential impact. We aim to acknowledge reports within 7 days.

## Security Design Notes
- `web-themes` has **zero runtime dependencies** and makes **no network requests**.
- `dist/web-themes-init.js` is an external synchronous script compatible with strict Content Security Policies (`script-src 'self'; style-src 'self'`) without inline script execution.
- Saved `localStorage` data is parsed defensively and validated against an explicit allowlist of theme, mode, and style IDs.
