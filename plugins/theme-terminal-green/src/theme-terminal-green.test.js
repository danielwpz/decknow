import { Window } from "happy-dom";
import { describe, expect, it } from "vitest";
import { createPluginRegistry } from "../../../packages/runtime-standard/src/plugin-registry.js";
import { createTerminalGreenThemePlugin } from "./index.js";

function createTestEnvironment() {
  const window = new Window();
  return {
    window,
    document: window.document,
    customElements: window.customElements,
  };
}

describe("terminal-green theme plugin", () => {
  it("registers the default theme through the plugin registry and injects theme tokens", () => {
    const env = createTestEnvironment();
    const registry = createPluginRegistry(env, {
      officialPluginNames: ["theme:terminal-green"],
    });

    const summary = registry.registerBuiltInPlugin(createTerminalGreenThemePlugin("test"));

    expect(summary).toMatchObject({
      name: "theme:terminal-green",
      version: "test",
      kind: "theme",
      trusted: true,
      elements: [],
      selectable: [],
      themes: ["terminal-green"],
      colorScheme: "dark",
      styleIds: ["decknow-plugin-theme-terminal-green-tokens-styles"],
    });
    expect(registry.getThemeNames()).toEqual(["terminal-green"]);
    expect(registry.getThemeColorScheme("terminal-green")).toBe("dark");

    const style = env.document.getElementById("decknow-plugin-theme-terminal-green-tokens-styles");
    expect(style).not.toBeNull();
    expect(style.dataset.dkPlugin).toBe("theme:terminal-green");
    expect(style.textContent).toContain('dk-deck[theme="terminal-green"]');
    expect(style.textContent).toContain("--dk-accent: #a7e86c");
    expect(style.textContent).toContain("--dk-accent-2: #67d5e5");
    expect(style.textContent).toContain("--dk-accent-warm: #f2aa60");
    expect(style.textContent).toContain('--dk-font-display: "SF Pro Display"');
    expect(style.textContent).toContain("--dk-title-size: clamp(46px, 7.6cqw, 110px)");
    expect(style.textContent).toContain(
      'dk-deck[theme="terminal-green"] dk-region[frame] > dk-heading:first-child'
    );
    expect(style.textContent).toContain(
      'dk-grid[columns="3"]:has(> dk-region[frame]:nth-child(3):last-child)'
    );
    expect(style.textContent).toContain(
      'dk-deck[theme="terminal-green"] dk-list[ordered] dk-item::before'
    );
    expect(style.textContent).toContain("@media (prefers-reduced-motion: reduce)");
    expect(style.textContent).toContain("@keyframes dk-terminal-content-in");
  });
});
