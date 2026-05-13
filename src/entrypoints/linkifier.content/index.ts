import { startLinkifier, type LinkifierHandle } from "@/utils/linkifier";
import {
  DEFAULTS,
  STORAGE_KEYS,
  getBoolean,
  onBooleanChanged,
} from "@/utils/storage";

// Example pattern: a Jira-style issue key like `ABC-123`. Replace the regex
// and `urlFor` to linkify whatever pattern is interesting on the target site.
const ISSUE_KEY_RE = /\b[A-Z]{2,}-\d+\b/g;
const urlFor = (key: string) => `https://example.com/issues/${key}`;

export default defineContentScript({
  matches: ["https://example.com/*"],
  runAt: "document_idle",
  async main() {
    let handle: LinkifierHandle | null = null;
    let enabled = await getBoolean(
      STORAGE_KEYS.linkifierEnabled,
      DEFAULTS[STORAGE_KEYS.linkifierEnabled]
    );

    const sync = () => {
      if (enabled && !handle) {
        handle = startLinkifier(ISSUE_KEY_RE, urlFor);
      } else if (!enabled && handle) {
        handle.dispose();
        handle = null;
      }
    };

    sync();
    onBooleanChanged(
      STORAGE_KEYS.linkifierEnabled,
      DEFAULTS[STORAGE_KEYS.linkifierEnabled],
      next => {
        enabled = next;
        sync();
      }
    );
  },
});
