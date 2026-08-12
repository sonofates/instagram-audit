# Following Audit

A local-first, safety-focused TypeScript/React application for reviewing the accounts an Instagram user follows, identifying confirmed non-followers, maintaining a persistent whitelist, exporting audit data, and optionally sending individually confirmed unfollow requests.

**Public launcher:** [sonofates.github.io/instagram-audit](https://sonofates.github.io/instagram-audit/). It provides a beginner-friendly four-step console guide, reviewed copyable launcher code, automatic Turkish/English selection, and the project’s safety boundaries.

[![Following Audit scan interface with profile photos](docs/screenshots/desktop-activity-light.jpg)](https://sonofates.github.io/instagram-audit/)

_Local preview with synthetic accounts. Click the image to open the public launcher._

The project was rebuilt from behavioral requirements rather than from bundled source. It intentionally treats unknown relationship data as **unknown**, stops on Instagram protection signals, and never reports an unfollow as successful unless the response explicitly confirms both `status: "ok"` and `friendship_status.following: false`.

> **Important:** Instagram’s private web APIs can change without notice. Automated actions may violate Instagram policies or trigger challenges, rate limits, temporary blocks, or account restrictions regardless of request pacing. This tool cannot guarantee account safety.

## Safety invariants

- A user whose `follows_viewer` value is missing or non-boolean is never classified as a non-follower.
- A whitelisted user is rejected again at the final destructive queue boundary.
- Scanning and unfollowing cannot run concurrently.
- Unfollow is unreachable until a scan reaches `scan_complete`.
- The selection is cleared when the active tab, filters, search, whitelist, or scan changes.
- HTTP errors, malformed JSON, changed API contracts, and unverified responses never become success.
- `401`, `403`, `429`, challenge/checkpoint signals, and contract changes stop the active workflow without automatic retry.
- Pauses, delays, requests, unmounts, and restarts are abortable.
- Cookies and CSRF values stay in the request adapter and are never persisted or logged.

## Architecture

```text
src/
├── api/          structured request errors, response validation, Instagram adapter
├── components/   accessible product UI, dialogs, lists, progress, error boundary
├── constants/    endpoint isolation, pacing bounds, limits
├── hooks/        scan/unfollow workflow runners and React controller
├── mocks/        localhost-only preview adapter and clearly synthetic users
├── state/        explicit state machine, pause controller, selectors, selection rules
├── storage/      versioned localStorage documents and whitelist normalization
├── styles/       isolated Shadow DOM design system and responsive UI
├── test/         shared test setup and fixtures
├── types/        domain and API contracts
└── utils/        cancelable sleep, settings validation, import/export
```

Long-running workflows are plain async functions with injected dependencies. React owns their lifecycle, while `AbortController` and an instance-scoped `PauseController` handle cancellation and pause/resume. Settings are copied when an operation starts, so editing settings affects only future operations.

## Local development

Requirements: Node.js 20.19 or newer and npm.

```bash
npm install
npm run dev
```

Open the Vite URL on `localhost`, `127.0.0.1`, or `::1`. These hosts always use the isolated demo adapter. Demo behavior cannot activate on `instagram.com`.

Useful checks:

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run format:check
```

## Build and local extension loading

```bash
npm run build
```

The `dist/` directory contains a Manifest V3 extension build. For local use in a Chromium browser:

1. Open the browser’s extensions page and enable Developer mode.
2. Choose **Load unpacked** and select `dist/`.
3. Sign in to Instagram normally, then open `https://www.instagram.com/`.
4. The app mounts in a style-isolated Shadow DOM overlay. Close it with the header close button.

The extension declares only the Instagram host permission and has no analytics, remote backend, or external image service. Review the built artifact and source before loading it. Browser extension behavior and private Instagram endpoints can change independently.

## Workflow

1. Start a scan. The adapter validates the local Instagram session before generating a request URL.
2. Pause, resume, or stop. A pause prevents the next page request; stop aborts pending requests and waits.
3. Review results. Search, relationship, privacy, verified, and pagination controls are non-destructive.
4. Add sensitive accounts to the whitelist. Imports are schema-validated, size-limited, normalized, and deduplicated by ID.
5. Manually select confirmed non-followers after the scan completes.
6. Review the exact recomputed queue and acknowledge the destructive warning.
7. Inspect per-account success and failure results. Protection responses stop the run immediately.

## Privacy model

All data processing occurs in the browser. The app does not include telemetry and does not send cookies, CSRF tokens, user IDs, scan results, selections, or whitelist contents to a project backend. The only live network requests are legitimate same-origin requests to Instagram made by `InstagramApiClient`.

Stored locally:

- versioned pacing settings;
- minimal whitelist entries (`id`, `username`, optional `fullName`).

Never stored:

- session cookies;
- CSRF tokens;
- full scan results;
- unfollow logs.

## Imports and exports

- Account exports use `Blob` and `URL.createObjectURL()` in JSON or UTF-8 CSV format.
- CSV fields correctly escape commas, quotes, newlines, and Unicode.
- Whitelist JSON accepts a legacy array or `{ "version": 1, "users": [...] }`.
- Imports are limited to 2 MB and 10,000 normalized entries.

## Browser compatibility

The interface targets current Chromium, Firefox, and Safari releases with support for ES2022, `AbortController`, Shadow DOM, `<dialog>`, `Blob`, and `URL.createObjectURL()`. The included unpacked extension manifest targets Chromium Manifest V3. Other browsers may require packaging changes.

## Known limitations

- The following query uses an isolated historical Instagram GraphQL query hash. If the contract changes, the scan stops with a contract error instead of guessing a replacement endpoint.
- Session cookie names and response shapes are private implementation details and may change.
- A relationship is only as current as the completed scan. The final queue is revalidated against scan state and whitelist state, but Instagram remains the authority.
- Instagram can reject, throttle, or challenge any request. Pacing settings are not an anti-detection mechanism.
- The app cannot prove account safety or policy compliance.

## Security reporting

Do not include cookies, tokens, private account data, or response payloads in public issues. Reproduce bugs with the localhost demo adapter whenever possible.

## License

MIT. See [LICENSE](LICENSE).
