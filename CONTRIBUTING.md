# Contributing

## Stack

- [WXT](https://wxt.dev/) — builds Chrome (MV3) and Firefox (MV2) from the same source.
- React 19 + TypeScript for UI surfaces (popup, options page, content-script overlays).
- Tailwind CSS v4 via `@tailwindcss/vite`.
- Vitest + jsdom for unit tests.
- Node version pinned in `.nvmrc`.

## Repo layout

See the top of `README.md` for an overview. The four entrypoints are deliberately small so the patterns are easy to copy.

### `src/entrypoints/`

- `background.ts` — service worker / background script. Empty by default; add message handlers here.
- `popup/` — React app shown when clicking the extension icon.
- `options/` — full-page React app reachable from `chrome://extensions` → **Details** → **Extension options**.
- `linkifier.content/` — text-node mutator. Walks the DOM and wraps regex matches in `<a>` elements. Uses a debounced `MutationObserver` to keep up with SPA churn.
- `overlay.content/` — mounts a React UI inside a shadow root via WXT's `createShadowRootUi`. Style-isolated from the host page.

A `*.content/` folder typically contains:

- `index.ts` or `index.tsx` — the `defineContentScript({...})` entrypoint with `matches`, `runAt`, and `main()`.
- Site-specific React components.
- `style.css` if the content script needs styles.

### `src/components/`

Cross-entrypoint React components. The template ships one: `Toggle.tsx`, a checkbox bound to `chrome.storage.sync` via `useSyncStorage`.

### `src/utils/`

Framework-agnostic helpers (no React, no DOM mounting).

- `storage.ts` — storage keys, defaults, and typed getters / subscribers.
- `useSyncStorage.ts` — React hook for `chrome.storage.sync`-backed state.
- `linkifier.ts` — pure DOM-walking linkify logic, covered by the co-located `linkifier.test.ts`.

### Tests

Vitest suites use the jsdom environment and live next to the code they cover (`*.test.ts(x)`). Vitest picks them up via `src/**/*.test.ts(x)` in `vitest.config.ts`, and the `@` alias maps to `src/` so absolute imports work the same way as in the rest of the source.

## Conventions

- TypeScript strict — keep `npm run typecheck` and `npm run lint` clean. `npm run checks` runs format, lint, typecheck, and tests in one go.
- Host permissions are narrow by default — every new host needs a `matches` entry in the relevant content script (and possibly `host_permissions` in `wxt.config.ts` for cross-origin fetches).
- Don't commit anything from `.gitignore` (`.env`, `*.pem`, build output, etc.).
