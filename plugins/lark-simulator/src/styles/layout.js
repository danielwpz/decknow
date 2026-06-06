export const larkLayoutStyles = `
  .dk-lark-sidebar {
    min-width: 0;
    min-height: 0;
    display: grid;
    grid-template-rows: auto 1fr;
    border-right: 1px solid var(--dk-lark-border);
    background: var(--dk-lark-sidebar);
  }

  .dk-lark-sidebar-header {
    padding: 12px 8px 8px;
    border-bottom: 1px solid var(--dk-lark-divider);
  }

  .dk-lark-sidebar-title {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 0 2px 10px;
    color: var(--dk-lark-text);
    font-size: 15px;
    font-weight: 700;
  }

  .dk-lark-sidebar-menu {
    display: inline-flex;
    color: var(--dk-lark-muted);
  }

  .dk-lark-workspaces {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 6px;
    align-items: start;
  }

  .dk-lark-workspace {
    position: relative;
    display: grid;
    justify-items: center;
    gap: 4px;
    min-width: 0;
    color: var(--dk-lark-muted);
    font-size: 10px;
  }

  .dk-lark-workspace span {
    width: 34px;
    height: 34px;
    display: grid;
    place-items: center;
    overflow: hidden;
    border: 1px solid rgba(31, 35, 41, 0.1);
    border-radius: 50%;
    color: white;
    font-size: 11px;
    font-weight: 700;
  }

  .dk-lark-workspace em {
    position: absolute;
    top: -4px;
    right: 6px;
    min-width: 15px;
    height: 15px;
    display: grid;
    place-items: center;
    border: 1px solid var(--dk-lark-sidebar);
    border-radius: 999px;
    background: #f54a45;
    color: white;
    font-size: 9px;
    font-style: normal;
    font-weight: 700;
  }

  .dk-lark-chat-list {
    min-height: 0;
    overflow: hidden;
  }

  .dk-lark-chat-items {
    height: 100%;
    min-height: 0;
    overflow: auto;
    padding: 7px 6px 12px;
  }

  .dk-lark-chat-item {
    width: 100%;
    display: grid;
    grid-template-columns: 40px minmax(0, 1fr);
    gap: 9px;
    align-items: center;
    min-height: 58px;
    margin: 1px 0;
    padding: 7px 8px;
    border-radius: 7px;
    text-align: left;
    transition:
      background 180ms ease,
      box-shadow 180ms ease;
  }

  .dk-lark-chat-item:hover {
    background: var(--dk-lark-hover);
  }

  .dk-lark-chat-item.active {
    background: var(--dk-lark-selected);
  }

  .dk-lark-chat-item.dk-lark-highlight {
    outline: 0;
    background: #fff1c2;
    box-shadow: inset 0 0 0 1px rgba(245, 184, 64, 0.42);
  }

  dk-lark-simulator[appearance="dark"] .dk-lark-chat-item.dk-lark-highlight {
    background: rgba(245, 184, 64, 0.2);
  }

  .dk-lark-chat-meta,
  .dk-lark-header-text,
  .dk-lark-message-body {
    min-width: 0;
  }

  .dk-lark-chat-row {
    display: flex;
    gap: 8px;
    align-items: baseline;
    justify-content: space-between;
  }

  .dk-lark-chat-name,
  .dk-lark-header-title {
    min-width: 0;
    display: inline-flex;
    gap: 6px;
    align-items: center;
    overflow: hidden;
    color: var(--dk-lark-text);
    font-weight: 700;
  }

  .dk-lark-chat-name {
    font-size: 13px;
  }

  .dk-lark-name-text {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .dk-lark-name-tag {
    height: 16px;
    display: inline-flex;
    flex: 0 0 auto;
    align-items: center;
    padding: 0 5px;
    border-radius: 4px;
    background: #e8f1ff;
    color: var(--dk-lark-accent);
    font-size: 10px;
    font-weight: 700;
    line-height: 16px;
  }

  .dk-lark-name-tag.tone-success {
    background: #e8f8f0;
    color: #0f8f63;
  }

  .dk-lark-name-tag.tone-warning {
    background: #fff4dc;
    color: #b87500;
  }

  dk-lark-simulator[appearance="dark"] .dk-lark-name-tag {
    background: rgba(51, 112, 255, 0.18);
  }

  .dk-lark-chat-time,
  .dk-lark-chat-preview,
  .dk-lark-header-subtitle,
  .dk-lark-message-meta,
  .dk-lark-banner span {
    color: var(--dk-lark-muted);
    font-size: 12px;
  }

  .dk-lark-chat-preview {
    display: block;
    overflow: hidden;
    margin-top: 3px;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;
