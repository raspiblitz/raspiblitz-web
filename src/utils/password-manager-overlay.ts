/**
 * KeePassXC-Browser appends its autocomplete menu to document.body, outside the
 * dialog. React Aria then marks every body child except the dialog as inert.
 * The menu stays visible (it uses the Popover top layer) but ignores clicks, so
 * they fall through it — and through the startup toast, which is inert too —
 * onto the modal backdrop.
 *
 * data-react-aria-top-layer is the supported exemption. The host is an empty
 * div whose inline style is exactly "all: unset;" — KeePassXC resets any other
 * style, and it does not add a class we can target.
 */
const KEEPASSXC_HOST_STYLE = "all: unset;";

const claimedHosts = new WeakSet<HTMLElement>();

export function isKeePassXCHost(node: Node): node is HTMLElement {
  if (!(node instanceof HTMLElement) || node.tagName !== "DIV") {
    return false;
  }
  if (node.parentElement !== document.body) {
    return false;
  }
  if (node.id || node.className || node.childElementCount !== 0) {
    return false;
  }

  const style = node.getAttribute("style") ?? "";
  // Appended as "all: unset; display: none;" until the extension stylesheet
  // loads, then forced back to "all: unset;".
  return style === KEEPASSXC_HOST_STYLE || style.startsWith(`${KEEPASSXC_HOST_STYLE} `);
}

function releaseHost(node: HTMLElement): void {
  node.dataset.reactAriaTopLayer = "true";
  // React Aria sets the IDL property. Removing the attribute covers browsers
  // where that is reflected, and test environments where it is not.
  node.inert = false;
  node.removeAttribute("inert");
}

function claimHost(node: HTMLElement, hostObservers: Set<MutationObserver>): void {
  releaseHost(node);
  if (claimedHosts.has(node)) {
    return;
  }

  claimedHosts.add(node);
  const observer = new MutationObserver(() => {
    if (node.inert || node.hasAttribute("inert")) {
      releaseHost(node);
    }
  });
  observer.observe(node, { attributes: true, attributeFilter: ["inert"] });
  hostObservers.add(observer);
}

function visit(node: Node, hostObservers: Set<MutationObserver>): void {
  if (isKeePassXCHost(node)) {
    claimHost(node, hostObservers);
  }
}

/** Keep KeePassXC menus clickable while a modal (Password C, unlock) is open. */
export function watchPasswordManagerOverlays(root: HTMLElement = document.body): () => void {
  const hostObservers = new Set<MutationObserver>();
  for (const child of root.children) {
    visit(child, hostObservers);
  }

  const observer = new MutationObserver((records) => {
    for (const record of records) {
      record.addedNodes.forEach((node) => visit(node, hostObservers));
    }
  });

  // Direct children only. KeePassXC sets the host style before appending it.
  observer.observe(root, { childList: true });

  return () => {
    observer.disconnect();
    for (const hostObserver of hostObservers) {
      hostObserver.disconnect();
    }
    hostObservers.clear();
  };
}
