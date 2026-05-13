import { Toggle } from "@/components/Toggle";
import { DEFAULTS, STORAGE_KEYS } from "@/utils/storage";

export default function App() {
  return (
    <main className="w-80 px-4 py-4">
      <h1 className="text-base font-semibold mb-3">
        Chrome Extension Template
      </h1>
      <ul className="space-y-2">
        <li>
          <Toggle
            storageKey={STORAGE_KEYS.linkifierEnabled}
            label="Linkifier"
            defaultEnabled={DEFAULTS[STORAGE_KEYS.linkifierEnabled]}
          />
        </li>
        <li>
          <Toggle
            storageKey={STORAGE_KEYS.overlayEnabled}
            label="Overlay"
            defaultEnabled={DEFAULTS[STORAGE_KEYS.overlayEnabled]}
          />
        </li>
      </ul>
      <button
        type="button"
        onClick={() => chrome.runtime.openOptionsPage()}
        className="mt-4 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
      >
        Open full options
      </button>
    </main>
  );
}
