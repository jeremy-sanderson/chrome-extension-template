import {
  DEFAULTS,
  STORAGE_KEYS,
  getBoolean,
  onBooleanChanged,
} from "@/utils/storage";
import ReactDOM from "react-dom/client";
import { Overlay } from "./Overlay";
import "./style.css";

export default defineContentScript({
  matches: ["https://example.com/*"],
  cssInjectionMode: "ui",
  async main(ctx) {
    const ui = await createShadowRootUi(ctx, {
      name: "extension-overlay",
      position: "overlay",
      anchor: "body",
      onMount(container) {
        const wrapper = document.createElement("div");
        container.append(wrapper);
        const root = ReactDOM.createRoot(wrapper);
        root.render(<Overlay />);
        return root;
      },
      onRemove(root) {
        root?.unmount();
      },
    });

    let enabled = await getBoolean(
      STORAGE_KEYS.overlayEnabled,
      DEFAULTS[STORAGE_KEYS.overlayEnabled]
    );

    const sync = () => {
      if (enabled) ui.mount();
      else ui.remove();
    };

    sync();
    onBooleanChanged(
      STORAGE_KEYS.overlayEnabled,
      DEFAULTS[STORAGE_KEYS.overlayEnabled],
      next => {
        enabled = next;
        sync();
      }
    );
  },
});
