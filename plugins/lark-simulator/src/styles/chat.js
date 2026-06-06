export const larkChatStyles = `
  .dk-lark-main {
    --dk-lark-composer-box-height: 48px;
    --dk-lark-composer-dock-height: 68px;
    min-width: 0;
    min-height: 0;
    display: grid;
    grid-template-rows: auto auto auto minmax(0, 1fr) var(--dk-lark-composer-dock-height);
    background: var(--dk-lark-main);
  }

  .dk-lark-chat-header {
    grid-row: 1;
    min-width: 0;
    display: grid;
    grid-template-columns: 34px minmax(0, 1fr) auto;
    gap: 10px;
    align-items: center;
    min-height: 54px;
    padding: 8px 18px 6px;
    border-bottom: 1px solid var(--dk-lark-divider);
  }

  .dk-lark-header-title {
    font-size: 15px;
    line-height: 1.25;
  }

  .dk-lark-header-subtitle {
    margin-top: 2px;
    font-size: 11px;
  }

  .dk-lark-header-actions {
    display: flex;
    gap: 2px;
    align-items: center;
  }

  .dk-lark-room-tabs {
    grid-row: 2;
    display: flex;
    align-items: center;
    gap: 4px;
    min-height: 32px;
    padding: 0 18px;
    border-bottom: 1px solid var(--dk-lark-divider);
    background: var(--dk-lark-main);
  }

  .dk-lark-room-tabs button {
    height: 28px;
    display: inline-flex;
    align-items: center;
    padding: 0 8px;
    border-radius: 6px;
    color: var(--dk-lark-muted);
    font-size: 12px;
    font-weight: 600;
  }

  .dk-lark-room-tabs button.active {
    background: #e8f1ff;
    color: var(--dk-lark-accent);
  }

  dk-lark-simulator[appearance="dark"] .dk-lark-room-tabs button.active {
    background: rgba(51, 112, 255, 0.16);
  }

  .dk-lark-tab-add svg {
    width: 13px;
    height: 13px;
  }

  .dk-lark-announcement,
  .dk-lark-banner {
    grid-row: 3;
    align-self: start;
    position: relative;
    display: grid;
    gap: 4px;
    margin: 8px 16px 0;
    padding: 10px 44px 10px 12px;
    border: 1px solid var(--dk-lark-border);
    border-radius: 8px;
    background: var(--dk-lark-card);
    color: var(--dk-lark-text);
  }

  .dk-lark-announcement-author {
    display: flex;
    gap: 6px;
    align-items: center;
    color: var(--dk-lark-muted);
    font-size: 12px;
  }

  .dk-lark-announcement-author strong {
    color: var(--dk-lark-text);
    font-weight: 700;
  }

  .dk-lark-announcement-body {
    color: var(--dk-lark-accent);
    font-size: 13px;
    font-weight: 650;
    line-height: 1.52;
    white-space: pre-wrap;
  }

  .dk-lark-announcement-close {
    position: absolute;
    top: 8px;
    right: 10px;
    color: var(--dk-lark-muted);
    font-size: 20px;
    line-height: 1;
  }

  .dk-lark-messages {
    grid-row: 4;
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 20px;
    overflow: auto;
    padding: 34px clamp(18px, 3.2cqw, 58px) 24px;
  }

  .dk-lark-divider {
    display: grid;
    grid-template-columns: 1fr max-content 1fr;
    gap: 14px;
    align-items: center;
    color: var(--dk-lark-accent);
    font-size: 12px;
    font-weight: 650;
  }

  .dk-lark-divider::before,
  .dk-lark-divider::after {
    content: "";
    height: 1px;
    background: var(--dk-lark-accent);
  }

  .dk-lark-message {
    display: grid;
    grid-template-columns: 38px minmax(0, 1fr);
    gap: 10px;
    align-items: start;
    max-width: min(74ch, 76%);
  }

  .dk-lark-message.from-user {
    align-self: end;
    grid-template-columns: minmax(0, 1fr) 38px;
  }

  .dk-lark-message.from-user .dk-lark-message-avatar {
    grid-column: 2;
  }

  .dk-lark-message.from-user .dk-lark-message-body {
    grid-row: 1;
    text-align: right;
  }

  .dk-lark-message-meta {
    display: flex;
    gap: 8px;
    align-items: center;
    margin-bottom: 5px;
  }

  .dk-lark-message-sender {
    min-width: 0;
    display: inline-flex;
    gap: 6px;
    align-items: center;
  }

  .dk-lark-message.from-user .dk-lark-message-meta {
    justify-content: flex-end;
  }

  .dk-lark-bubble {
    display: inline-block;
    max-width: 100%;
    padding: 9px 12px;
    border-radius: 7px;
    background: var(--dk-lark-bubble);
    color: var(--dk-lark-text);
    font-size: 13px;
    line-height: 1.48;
    overflow-wrap: anywhere;
    text-align: left;
    white-space: pre-wrap;
  }

  .dk-lark-message.from-user .dk-lark-bubble {
    background: var(--dk-lark-self-bubble);
  }

  .dk-lark-attachment {
    width: max-content;
    max-width: 100%;
    margin-top: 7px;
    padding: 7px 9px;
    border: 1px solid var(--dk-lark-border);
    border-radius: 7px;
    background: var(--dk-lark-card);
    color: var(--dk-lark-muted);
    font-size: 12px;
  }

  .dk-lark-card-message {
    width: min(430px, 100%);
    display: grid;
    gap: 10px;
    margin-top: 7px;
    padding: 12px;
    border: 1px solid var(--dk-lark-border);
    border-radius: 8px;
    background: var(--dk-lark-input);
    box-shadow: 0 8px 24px rgba(31, 35, 41, 0.08);
    text-align: left;
  }

  .dk-lark-card-message:has(.dk-lark-card-banner) {
    gap: 0;
    overflow: hidden;
    padding: 0;
  }

  .dk-lark-card-message.variant-compact {
    width: min(360px, 100%);
  }

  .dk-lark-card-message.variant-wide {
    width: min(560px, 100%);
  }

  .dk-lark-card-message.density-compact {
    gap: 8px;
    padding: 10px;
  }

  .dk-lark-card-message.tone-success {
    border-color: rgba(18, 184, 129, 0.42);
  }

  .dk-lark-card-message.tone-warning {
    border-color: rgba(245, 184, 64, 0.54);
  }

  .dk-lark-card-banner {
    display: grid;
    grid-template-columns: 18px minmax(0, 1fr);
    gap: 8px;
    align-items: start;
    padding: 12px 14px 14px;
    background: linear-gradient(90deg, #dff5d9, #f0fbef);
    color: #1d6f37;
  }

  .dk-lark-card-banner.tone-neutral {
    background: linear-gradient(90deg, #e8f1ff, #f5f8ff);
    color: var(--dk-lark-accent);
  }

  .dk-lark-card-banner.tone-warning {
    background: linear-gradient(90deg, #fff2cf, #fff8e6);
    color: #a05a00;
  }

  .dk-lark-card-banner-icon {
    width: 16px;
    height: 16px;
    display: inline-flex;
    align-items: center;
    margin-top: 1px;
  }

  .dk-lark-card-banner-icon svg {
    width: 16px;
    height: 16px;
  }

  .dk-lark-card-banner-copy {
    min-width: 0;
    display: grid;
    gap: 4px;
  }

  .dk-lark-card-banner-copy strong {
    overflow: hidden;
    font-size: 13px;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .dk-lark-card-banner-copy span {
    font-size: 12px;
    line-height: 1.35;
  }

  .dk-lark-card-message:has(.dk-lark-card-banner) .dk-lark-card-custom,
  .dk-lark-card-message:has(.dk-lark-card-banner) .dk-lark-card-body,
  .dk-lark-card-message:has(.dk-lark-card-banner) .dk-lark-card-fields,
  .dk-lark-card-message:has(.dk-lark-card-banner) .dk-lark-skill-grid,
  .dk-lark-card-message:has(.dk-lark-card-banner) .dk-lark-card-actions {
    margin: 12px;
  }

  .dk-lark-card-message:has(.dk-lark-card-banner) .dk-lark-card-custom + .dk-lark-card-actions {
    margin-top: 0;
  }

  .dk-lark-card-head {
    display: grid;
    grid-template-columns: 28px minmax(0, 1fr) auto;
    gap: 9px;
    align-items: center;
  }

  .dk-lark-card-icon {
    width: 28px;
    height: 28px;
    display: grid;
    place-items: center;
    border-radius: 7px;
    background: #e8f1ff;
    color: var(--dk-lark-accent);
  }

  .dk-lark-card-icon svg {
    width: 16px;
    height: 16px;
  }

  .dk-lark-card-title-block {
    min-width: 0;
    display: grid;
    gap: 2px;
  }

  .dk-lark-card-title-block strong {
    overflow: hidden;
    color: var(--dk-lark-text);
    font-size: 13px;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .dk-lark-card-title-block span,
  .dk-lark-card-head em,
  .dk-lark-card-body,
  .dk-lark-card-field dt,
  .dk-lark-skill-card p {
    color: var(--dk-lark-muted);
    font-size: 12px;
  }

  .dk-lark-card-head em {
    padding: 2px 6px;
    border-radius: 999px;
    background: #eef4ff;
    color: var(--dk-lark-accent);
    font-style: normal;
    font-weight: 700;
  }

  .dk-lark-card-body {
    margin: 0;
    line-height: 1.45;
    white-space: pre-wrap;
  }

  .dk-lark-card-custom {
    min-width: 0;
    color: var(--dk-lark-text);
    font-size: 12px;
    line-height: 1.45;
  }

  .dk-lark-card-custom * {
    max-width: 100%;
  }

  .dk-lark-card-divider {
    height: 1px;
    background: var(--dk-lark-divider);
  }

  .dk-lark-card-fields {
    display: grid;
    gap: 7px;
    margin: 0;
  }

  .dk-lark-card-field {
    display: grid;
    grid-template-columns: 74px minmax(0, 1fr);
    gap: 8px;
  }

  .dk-lark-card-field dt,
  .dk-lark-card-field dd {
    margin: 0;
  }

  .dk-lark-card-field dd {
    color: var(--dk-lark-text);
    font-size: 12px;
    line-height: 1.45;
    white-space: pre-wrap;
  }

  .dk-lark-skill-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }

  .dk-lark-skill-card {
    min-width: 0;
    display: grid;
    gap: 7px;
    padding: 9px;
    border: 1px solid var(--dk-lark-border);
    border-radius: 7px;
    background: var(--dk-lark-card);
  }

  .dk-lark-skill-card.installed {
    border-color: rgba(51, 112, 255, 0.5);
    background: #eef4ff;
  }

  .dk-lark-skill-card-head {
    display: flex;
    gap: 6px;
    align-items: center;
    min-width: 0;
  }

  .dk-lark-skill-card-head svg {
    width: 14px;
    height: 14px;
    color: var(--dk-lark-accent);
  }

  .dk-lark-skill-card-head strong {
    overflow: hidden;
    color: var(--dk-lark-text);
    font-size: 12px;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .dk-lark-skill-card p {
    margin: 0;
    line-height: 1.38;
  }

  .dk-lark-skill-card button,
  .dk-lark-card-actions button,
  .dk-lark-card-custom button {
    width: max-content;
    height: 26px;
    padding: 0 9px;
    border: 1px solid transparent;
    border-radius: 6px;
    background: var(--dk-lark-input);
    color: var(--dk-lark-accent);
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
    transition:
      background 140ms ease,
      border-color 140ms ease,
      box-shadow 140ms ease,
      color 140ms ease,
      transform 140ms ease;
  }

  .dk-lark-skill-card button:hover,
  .dk-lark-card-actions button:hover,
  .dk-lark-card-custom button:hover {
    border-color: rgba(51, 112, 255, 0.45);
    background: #eef4ff;
  }

  .dk-lark-skill-card button:focus-visible,
  .dk-lark-card-actions button:focus-visible,
  .dk-lark-card-custom button:focus-visible,
  .dk-lark-skill-card button.dk-lark-button-pressed,
  .dk-lark-card-actions button.dk-lark-button-pressed,
  .dk-lark-card-custom button.dk-lark-button-pressed {
    border-color: var(--dk-lark-accent);
    box-shadow: 0 0 0 3px rgba(51, 112, 255, 0.18);
    transform: translateY(-1px);
  }

  .dk-lark-skill-card button:disabled,
  .dk-lark-card-actions button:disabled,
  .dk-lark-card-custom button:disabled {
    cursor: default;
    border-color: transparent;
    color: var(--dk-lark-muted);
    opacity: 0.72;
    transform: none;
    box-shadow: none;
  }

  .dk-lark-card-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .dk-lark-card-actions button.primary,
  .dk-lark-card-custom button.primary {
    background: var(--dk-lark-accent);
    color: white;
  }

  .dk-lark-card-actions button.primary.dk-lark-button-pressed,
  .dk-lark-card-custom button.primary.dk-lark-button-pressed {
    background: #1d5cff;
  }

  .dk-lark-card-actions button.danger,
  .dk-lark-card-custom button.danger {
    color: #d92d20;
  }

  .dk-lark-card-actions button.state-selected,
  .dk-lark-skill-card button.state-selected {
    border-color: var(--dk-lark-accent);
    background: #eef4ff;
  }

  .dk-lark-composer {
    grid-row: 5;
    align-self: end;
    justify-self: stretch;
    min-width: 0;
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 10px;
    align-items: center;
    block-size: var(--dk-lark-composer-box-height);
    min-block-size: var(--dk-lark-composer-box-height);
    max-block-size: var(--dk-lark-composer-box-height);
    margin: 0 20px 12px;
    padding: 7px 8px 7px 14px;
    border: 1px solid var(--dk-lark-border);
    border-radius: 8px;
    background: var(--dk-lark-input);
    box-shadow:
      0 10px 30px rgba(31, 35, 41, 0.08),
      0 1px 2px rgba(31, 35, 41, 0.08);
    overflow: hidden;
  }

  .dk-lark-composer-input {
    block-size: 30px;
    min-block-size: 30px;
    max-block-size: 30px;
    display: flex;
    align-items: center;
    overflow: hidden auto;
    color: var(--dk-lark-text);
    font-size: 13px;
    line-height: 1.45;
    white-space: pre-wrap;
  }

  .dk-lark-composer-input:empty::before {
    content: attr(data-placeholder);
    color: var(--dk-lark-faint);
  }

  .dk-lark-composer-tools {
    display: flex;
    flex-wrap: nowrap;
    gap: 1px;
    align-items: center;
    overflow: hidden;
  }

  .dk-lark-composer button {
    width: 27px;
    height: 27px;
    color: var(--dk-lark-muted);
    font-size: 13px;
  }

  .dk-lark-composer .dk-lark-send {
    margin-left: 4px;
    background: #e7f0ff;
    color: var(--dk-lark-accent);
  }

  .dk-lark-composer .dk-lark-send.active {
    background: var(--dk-lark-accent);
    color: white;
  }
`;
