export const larkBaseStyles = `
  dk-lark-simulator {
    --dk-lark-window: #ffffff;
    --dk-lark-rail: #eef3fb;
    --dk-lark-sidebar: #f7f9fc;
    --dk-lark-main: #ffffff;
    --dk-lark-card: #f1f3f6;
    --dk-lark-border: #dfe4eb;
    --dk-lark-divider: #edf0f5;
    --dk-lark-hover: #eef4ff;
    --dk-lark-selected: #e6f0ff;
    --dk-lark-accent: #3370ff;
    --dk-lark-text: #1f2329;
    --dk-lark-muted: #646a73;
    --dk-lark-faint: #8f959e;
    --dk-lark-bubble: #eff1f4;
    --dk-lark-self-bubble: #e9efff;
    --dk-lark-input: #ffffff;
    --dk-lark-radius: 10px;
    container-type: inline-size;
    position: relative;
    z-index: 1;
    display: block;
    flex: 1 1 auto;
    align-self: stretch;
    width: 100%;
    min-height: 0;
    color: var(--dk-lark-text);
    font-family:
      "PingFang SC",
      "Microsoft YaHei UI",
      -apple-system,
      BlinkMacSystemFont,
      "Segoe UI",
      sans-serif;
  }

  dk-lark-simulator[appearance="dark"] {
    --dk-lark-window: #1f1f1f;
    --dk-lark-rail: #20242b;
    --dk-lark-sidebar: #191b20;
    --dk-lark-main: #1f1f1f;
    --dk-lark-card: #2a2c31;
    --dk-lark-border: rgba(255, 255, 255, 0.08);
    --dk-lark-divider: rgba(255, 255, 255, 0.055);
    --dk-lark-hover: rgba(255, 255, 255, 0.06);
    --dk-lark-selected: rgba(51, 112, 255, 0.17);
    --dk-lark-text: #e8e8e8;
    --dk-lark-muted: #a6abb3;
    --dk-lark-faint: #737982;
    --dk-lark-bubble: #2f3137;
    --dk-lark-self-bubble: #3a3f4e;
    --dk-lark-input: #24262b;
  }

  dk-lark-simulator *,
  dk-lark-simulator *::before,
  dk-lark-simulator *::after {
    box-sizing: border-box;
  }

  dk-lark-simulator button {
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
  }

  .dk-lark-window {
    position: relative;
    width: 100%;
    height: 100%;
    min-height: 520px;
    overflow: hidden;
    border: 1px solid var(--dk-lark-border);
    border-radius: var(--dk-lark-radius);
    background: var(--dk-lark-window);
    box-shadow: 0 22px 66px -28px rgba(24, 31, 44, 0.38);
  }

  .dk-lark-shell {
    height: 100%;
    min-height: 0;
    display: grid;
    grid-template-columns: 66px minmax(250px, 294px) minmax(0, 1fr);
  }

  .dk-lark-avatar,
  .dk-lark-account-avatar,
  .dk-lark-nav-avatar,
  .dk-lark-chat-avatar,
  .dk-lark-header-avatar,
  .dk-lark-message-avatar {
    display: grid;
    place-items: center;
    flex: 0 0 auto;
    overflow: hidden;
    color: white;
    font-weight: 700;
    letter-spacing: 0;
  }

  .dk-lark-chat-avatar,
  .dk-lark-message-avatar {
    width: 38px;
    height: 38px;
    border-radius: 50%;
    font-size: 13px;
  }

  .dk-lark-account-avatar,
  .dk-lark-nav-avatar,
  .dk-lark-header-avatar {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    font-size: 12px;
  }

  .dk-lark-chat-avatar svg,
  .dk-lark-message-avatar svg {
    width: 24px;
    height: 24px;
  }

  .dk-lark-account-avatar svg,
  .dk-lark-nav-avatar svg,
  .dk-lark-header-avatar svg {
    width: 22px;
    height: 22px;
  }

  .dk-lark-icon-button svg,
  .dk-lark-header-actions svg,
  .dk-lark-composer button svg,
  .dk-lark-rail-round svg,
  .dk-lark-nav-item svg {
    width: 16px;
    height: 16px;
  }

  .dk-lark-highlight {
    outline: 2px solid rgba(255, 166, 0, 0.95);
    outline-offset: 2px;
    box-shadow: 0 0 0 6px rgba(255, 166, 0, 0.16);
  }

  .dk-lark-controls {
    position: absolute;
    right: 22px;
    bottom: 56px;
    z-index: 5;
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 6px;
    border: 1px solid var(--dk-lark-border);
    border-radius: 999px;
    background: color-mix(in srgb, var(--dk-lark-input) 90%, transparent);
    box-shadow: 0 8px 24px rgba(31, 35, 41, 0.14);
    backdrop-filter: blur(10px);
  }

  .dk-lark-controls button {
    height: 28px;
    padding: 0 10px;
    border-radius: 999px;
    color: var(--dk-lark-accent);
    font-size: 12px;
    font-weight: 700;
  }

  .dk-lark-controls button:disabled {
    color: var(--dk-lark-faint);
    opacity: 0.55;
  }

  .dk-lark-controls span {
    min-width: 34px;
    color: var(--dk-lark-muted);
    font-size: 12px;
    text-align: center;
  }
`;
