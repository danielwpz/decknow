export const larkChromeStyles = `
  .dk-lark-rail {
    min-height: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    padding: 10px 8px 12px;
    border-right: 1px solid var(--dk-lark-border);
    background: var(--dk-lark-rail);
  }

  .dk-lark-traffic {
    display: flex;
    gap: 6px;
    align-self: flex-start;
    margin-left: 0;
    margin-bottom: 4px;
  }

  .dk-lark-traffic span {
    width: 10px;
    height: 10px;
    border-radius: 999px;
    background: #8f959e;
  }

  .dk-lark-traffic .red { background: #ff5f56; }
  .dk-lark-traffic .yellow { background: #ffbd2e; }
  .dk-lark-traffic .green { background: #27c93f; }

  .dk-lark-account,
  .dk-lark-rail-round {
    width: 38px;
    height: 38px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    color: var(--dk-lark-muted);
  }

  .dk-lark-account-name {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }

  .dk-lark-rail-round {
    background: var(--dk-lark-input);
    box-shadow: 0 1px 2px rgba(31, 35, 41, 0.08);
  }

  .dk-lark-account:hover,
  .dk-lark-rail-round:hover,
  .dk-lark-nav-item:hover,
  .dk-lark-header-actions button:hover,
  .dk-lark-composer button:hover {
    background: var(--dk-lark-hover);
  }

  .dk-lark-nav {
    width: 100%;
    min-height: 0;
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 3px;
    align-items: stretch;
    padding-top: 2px;
  }

  .dk-lark-nav-item {
    position: relative;
    display: grid;
    gap: 3px;
    justify-items: center;
    min-height: 46px;
    padding: 5px 3px;
    border-radius: 9px;
    color: var(--dk-lark-muted);
    font-size: 10px;
    line-height: 1;
  }

  .dk-lark-nav-item.active {
    background: var(--dk-lark-input);
    color: var(--dk-lark-accent);
    box-shadow: 0 1px 2px rgba(31, 35, 41, 0.08);
  }

  .dk-lark-nav-badge {
    position: absolute;
    top: 2px;
    right: 7px;
    min-width: 14px;
    height: 14px;
    display: grid;
    place-items: center;
    padding: 0 4px;
    border-radius: 999px;
    background: #f54a45;
    color: white;
    font-size: 9px;
    font-weight: 700;
  }

  .dk-lark-icon-button,
  .dk-lark-header-actions button,
  .dk-lark-composer button {
    width: 30px;
    height: 30px;
    display: grid;
    place-items: center;
    border-radius: 7px;
    color: var(--dk-lark-muted);
  }
`;
