import { isKeePassXCHost, watchPasswordManagerOverlays } from "../password-manager-overlay";

function host(style: string): HTMLDivElement {
  const node = document.createElement("div");
  node.setAttribute("style", style);
  document.body.append(node);
  return node;
}

describe("password manager overlays", () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  test("recognizes the KeePassXC autocomplete host", () => {
    const node = host("all: unset;");
    expect(isKeePassXCHost(node)).toBe(true);
    expect(isKeePassXCHost(host("all: unset; display: none;"))).toBe(true);
  });

  test("ignores ordinary body children", () => {
    const labeled = host("all: unset;");
    labeled.id = "toast";
    const classed = host("all: unset;");
    classed.className = "Toastify";
    const filled = host("all: unset;");
    filled.append(document.createElement("span"));

    expect(isKeePassXCHost(labeled)).toBe(false);
    expect(isKeePassXCHost(classed)).toBe(false);
    expect(isKeePassXCHost(filled)).toBe(false);
    expect(isKeePassXCHost(host("display: none;"))).toBe(false);
  });

  test("keeps a host added while a modal is open from being inert", async () => {
    const stop = watchPasswordManagerOverlays();
    const node = host("all: unset;");
    await Promise.resolve();

    expect(node.dataset.reactAriaTopLayer).toBe("true");
    expect(node.hasAttribute("inert")).toBe(false);

    node.setAttribute("inert", "");
    await Promise.resolve();
    expect(node.hasAttribute("inert")).toBe(false);

    stop();
    node.setAttribute("inert", "");
    await Promise.resolve();
    expect(node.hasAttribute("inert")).toBe(true);
  });
});
