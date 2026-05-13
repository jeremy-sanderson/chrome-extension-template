// Example DOM mutator: walks text nodes under document.body, finds matches of
// `regex`, and replaces each match with an <a> element whose href is built by
// `urlFor`. Re-runs on a debounced MutationObserver to keep up with SPA churn.
//
// The processed-attribute guard (`data-linkified`) prevents the observer from
// re-processing our own insertions on subsequent scans.

const PROCESSED_ATTR = "data-linkified";
const SKIP_TAGS = new Set([
  "A",
  "SCRIPT",
  "STYLE",
  "NOSCRIPT",
  "TEXTAREA",
  "INPUT",
  "CODE",
  "PRE",
]);
const DEBOUNCE_MS = 500;

function isInsideSkippedAncestor(node: Node): boolean {
  let current: Element | null = node.parentElement;
  while (current) {
    if (SKIP_TAGS.has(current.tagName)) return true;
    if (current.hasAttribute(PROCESSED_ATTR)) return true;
    if (current instanceof HTMLElement && current.isContentEditable)
      return true;
    current = current.parentElement;
  }
  return false;
}

function linkifyTextNode(
  textNode: Text,
  regex: RegExp,
  urlFor: (match: string) => string
): boolean {
  const text = textNode.textContent;
  if (!text) return false;

  regex.lastIndex = 0;
  const matches: Array<{ index: number; length: number; value: string }> = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    matches.push({
      index: match.index,
      length: match[0].length,
      value: match[0],
    });
  }
  if (matches.length === 0) return false;

  const parent = textNode.parentNode;
  if (!parent) return false;

  const fragment = document.createDocumentFragment();
  let cursor = 0;
  for (const m of matches) {
    if (m.index > cursor) {
      fragment.appendChild(
        document.createTextNode(text.slice(cursor, m.index))
      );
    }
    const link = document.createElement("a");
    link.href = urlFor(m.value);
    link.textContent = m.value;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute(PROCESSED_ATTR, "true");
    fragment.appendChild(link);
    cursor = m.index + m.length;
  }
  if (cursor < text.length) {
    fragment.appendChild(document.createTextNode(text.slice(cursor)));
  }

  parent.replaceChild(fragment, textNode);
  return true;
}

function unlinkifyAll(root: ParentNode): void {
  const links = root.querySelectorAll<HTMLAnchorElement>(
    `a[${PROCESSED_ATTR}]`
  );
  const parents = new Set<Node>();
  for (const link of links) {
    const parent = link.parentNode;
    if (!parent) continue;
    parent.replaceChild(document.createTextNode(link.textContent ?? ""), link);
    parents.add(parent);
  }
  for (const parent of parents) parent.normalize();
}

function scanAndLinkify(
  root: Node,
  regex: RegExp,
  urlFor: (match: string) => string
): void {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node: Node): number {
      const text = node.textContent;
      if (!text || text.trim().length === 0) return NodeFilter.FILTER_REJECT;
      if (isInsideSkippedAncestor(node)) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });

  const textNodes: Text[] = [];
  let current: Node | null;
  while ((current = walker.nextNode())) textNodes.push(current as Text);
  for (const textNode of textNodes) linkifyTextNode(textNode, regex, urlFor);
}

export type LinkifierHandle = {
  rescan(): void;
  dispose(): void;
};

export function startLinkifier(
  regex: RegExp,
  urlFor: (match: string) => string
): LinkifierHandle {
  let disposed = false;
  let debounceTimer: number | null = null;

  const runScan = () => {
    if (disposed || !document.body) return;
    scanAndLinkify(document.body, regex, urlFor);
  };

  const scheduleScan = () => {
    if (debounceTimer !== null) window.clearTimeout(debounceTimer);
    debounceTimer = window.setTimeout(() => {
      debounceTimer = null;
      runScan();
    }, DEBOUNCE_MS);
  };

  const observer = new MutationObserver(() => scheduleScan());
  observer.observe(document.body, { childList: true, subtree: true });

  const onPop = () => scheduleScan();
  window.addEventListener("popstate", onPop);

  const wrapHistory = (name: "pushState" | "replaceState") => {
    const orig = history[name];
    history[name] = function (this: History, ...args: Parameters<typeof orig>) {
      const r = orig.apply(this, args);
      queueMicrotask(scheduleScan);
      return r;
    } as typeof orig;
    return orig;
  };
  const origPush = wrapHistory("pushState");
  const origReplace = wrapHistory("replaceState");

  runScan();

  return {
    rescan: scheduleScan,
    dispose() {
      if (disposed) return;
      disposed = true;
      observer.disconnect();
      window.removeEventListener("popstate", onPop);
      if (debounceTimer !== null) window.clearTimeout(debounceTimer);
      history.pushState = origPush;
      history.replaceState = origReplace;
      if (document.body) unlinkifyAll(document.body);
    },
  };
}
