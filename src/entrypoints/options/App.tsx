import { Toggle } from "@/components/Toggle";
import { DEFAULTS, STORAGE_KEYS } from "@/utils/storage";

export default function App() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="text-2xl font-semibold mb-2">Chrome Extension Template</h1>
      <p className="text-slate-600 mb-8">
        Toggle which content scripts should run on the target pages.
      </p>
      <ul className="space-y-3">
        <li>
          <Toggle
            storageKey={STORAGE_KEYS.linkifierEnabled}
            label="Linkifier"
            description="Walks text nodes on the page and turns issue-key patterns into links."
            defaultEnabled={DEFAULTS[STORAGE_KEYS.linkifierEnabled]}
          />
        </li>
        <li>
          <Toggle
            storageKey={STORAGE_KEYS.overlayEnabled}
            label="Overlay"
            description="Mounts a small React UI inside a shadow root, anchored to the page body."
            defaultEnabled={DEFAULTS[STORAGE_KEYS.overlayEnabled]}
          />
        </li>
      </ul>
    </main>
  );
}
