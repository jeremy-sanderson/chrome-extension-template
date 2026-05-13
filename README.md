# Chrome Extension Template

A minimal starter for building browser extensions with [WXT](https://wxt.dev/), React 19, TypeScript, and Tailwind CSS v4. It ships four example entrypoints that cover the most common surfaces of a Chromium / Firefox extension:

- **Popup** — toolbar React UI.
- **Options page** — full-tab React UI.
- **Content script that mutates the target page** — see `entrypoints/linkifier.content/`.
- **Content script that injects a shadow-DOM React app** — see `entrypoints/overlay.content/`.

Toggles in the popup and options page are wired up through `chrome.storage.sync` so the content scripts react to changes in real time.

## Quick start

```sh
nvm use            # picks up .nvmrc
npm install
npm run dev        # Chrome dev build with auto-reload
npm run dev:firefox
```

Other scripts:

| Command                           | Purpose                                     |
| --------------------------------- | ------------------------------------------- |
| `npm run build` / `build:firefox` | Production build into `.output/<browser>/`. |
| `npm run zip` / `zip:firefox`     | Build and zip a release artifact.           |
| `npm run typecheck`               | TypeScript typecheck (`tsc --noEmit`).      |
| `npm run lint` / `lint:fix`       | ESLint (flat config, type-aware).           |
| `npm test` / `test:watch`         | Run Vitest.                                 |
| `npm run format` / `format:check` | Prettier.                                   |
| `npm run checks`                  | Run format, lint, typecheck, and tests.     |

## Layout

```
.
├── wxt.config.ts                # extension manifest (name, permissions, srcDir)
├── src/                         # all extension source — `~` import alias points here
│   ├── entrypoints/
│   │   ├── background.ts        # service worker (placeholder)
│   │   ├── popup/               # toolbar React app
│   │   ├── options/             # full-page React app
│   │   ├── linkifier.content/   # text-node mutator example
│   │   └── overlay.content/     # shadow-DOM React example
│   ├── components/
│   │   └── Toggle.tsx           # storage-backed checkbox
│   ├── utils/
│   │   ├── linkifier.ts         # pure DOM-walking linkifier (covered by tests)
│   │   ├── storage.ts           # chrome.storage keys + helpers
│   │   └── useSyncStorage.ts    # React hook bound to chrome.storage.sync
│   └── assets/tailwind.css      # Tailwind entrypoint — Vitest specs live next to the
│                                #   code they test (`*.test.ts(x)` co-located in src/)
└── .github/workflows/           # CI: typecheck + tests on PRs
```

## Adapting the template

1. **Pick your host pages.** Both content scripts currently match `https://example.com/*`. Update the `matches` arrays in `src/entrypoints/linkifier.content/index.ts` and `src/entrypoints/overlay.content/index.tsx`, and rename the manifest in `wxt.config.ts`.
2. **Replace the linkifier pattern.** `src/entrypoints/linkifier.content/index.ts` exports a regex and a `urlFor` function — swap them for whatever you want to detect on the page. `src/utils/linkifier.ts` itself is fully generic and shouldn't need changes.
3. **Replace the overlay UI.** `src/entrypoints/overlay.content/Overlay.tsx` is a tiny React component rendered inside a shadow root. WXT's `createShadowRootUi` handles style isolation; just edit the component.
4. **Add storage-backed settings.** Add a new key to `src/utils/storage.ts`, then drop a `<Toggle>` into the popup or options page. Content scripts can read and subscribe via `getBoolean` / `onBooleanChanged`.

## Loading the unpacked extension

```sh
npm run build
```

Then open `chrome://extensions`, toggle **Developer mode**, click **Load unpacked**, and select `.output/chrome-mv3/`. Firefox: `about:debugging#/runtime/this-firefox` → **Load Temporary Add-on…** → pick `.output/firefox-mv2/manifest.json`.
