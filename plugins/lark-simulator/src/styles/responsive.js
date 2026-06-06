export const larkResponsiveStyles = `
  dk-lark-simulator[device="mobile"] .dk-lark-window {
    min-height: 640px;
    border-radius: 20px;
  }

  dk-lark-simulator[device="mobile"] .dk-lark-shell {
    grid-template-columns: minmax(0, 1fr);
  }

  dk-lark-simulator[device="mobile"] .dk-lark-rail,
  dk-lark-simulator[device="mobile"] .dk-lark-sidebar {
    display: none;
  }

  dk-lark-simulator[device="mobile"] .dk-lark-chat-header {
    min-height: 52px;
    padding-inline: 12px;
  }

  dk-lark-simulator[device="mobile"] .dk-lark-main {
    --dk-lark-composer-box-height: 82px;
    --dk-lark-composer-dock-height: 100px;
  }

  dk-lark-simulator[device="mobile"] .dk-lark-header-subtitle {
    display: none;
  }

  dk-lark-simulator[device="mobile"] .dk-lark-room-tabs {
    padding-inline: 10px;
    overflow-x: auto;
  }

  dk-lark-simulator[device="mobile"] .dk-lark-announcement {
    margin-inline: 10px;
  }

  dk-lark-simulator[device="mobile"] .dk-lark-messages {
    padding: 22px 12px 18px;
  }

  dk-lark-simulator[device="mobile"] .dk-lark-message {
    max-width: 92%;
  }

  dk-lark-simulator[device="mobile"] .dk-lark-skill-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  dk-lark-simulator[device="mobile"] .dk-lark-composer {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: 30px 28px;
    gap: 6px;
    align-content: center;
    margin: 0 10px 10px;
    padding: 8px 10px;
  }

  dk-lark-simulator[device="mobile"] .dk-lark-composer-input {
    block-size: 30px;
    min-block-size: 30px;
    max-block-size: 30px;
  }

  dk-lark-simulator[device="mobile"] .dk-lark-composer-tools {
    justify-content: flex-end;
  }

  dk-lark-simulator[device="mobile"] .dk-lark-controls {
    right: 14px;
    bottom: 86px;
  }

  @container (max-width: 760px) {
    dk-lark-simulator:not([device="desktop"]) .dk-lark-window {
      min-height: 620px;
      border-radius: 20px;
    }

    dk-lark-simulator:not([device="desktop"]) .dk-lark-shell {
      grid-template-columns: minmax(0, 1fr);
    }

    dk-lark-simulator:not([device="desktop"]) .dk-lark-rail,
    dk-lark-simulator:not([device="desktop"]) .dk-lark-sidebar {
      display: none;
    }

    dk-lark-simulator:not([device="desktop"]) .dk-lark-chat-header {
      min-height: 52px;
      padding-inline: 12px;
    }

    dk-lark-simulator:not([device="desktop"]) .dk-lark-main {
      --dk-lark-composer-box-height: 82px;
      --dk-lark-composer-dock-height: 100px;
    }

    dk-lark-simulator:not([device="desktop"]) .dk-lark-header-subtitle {
      display: none;
    }

    dk-lark-simulator:not([device="desktop"]) .dk-lark-room-tabs {
      padding-inline: 10px;
      overflow-x: auto;
    }

    dk-lark-simulator:not([device="desktop"]) .dk-lark-announcement {
      margin-inline: 10px;
    }

    dk-lark-simulator:not([device="desktop"]) .dk-lark-messages {
      padding: 22px 12px 18px;
    }

    dk-lark-simulator:not([device="desktop"]) .dk-lark-message {
      max-width: 92%;
    }

    dk-lark-simulator:not([device="desktop"]) .dk-lark-skill-grid {
      grid-template-columns: minmax(0, 1fr);
    }

    dk-lark-simulator:not([device="desktop"]) .dk-lark-composer {
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: 30px 28px;
      gap: 6px;
      align-content: center;
      margin: 0 10px 10px;
      padding: 8px 10px;
    }

    dk-lark-simulator:not([device="desktop"]) .dk-lark-composer-input {
      block-size: 30px;
      min-block-size: 30px;
      max-block-size: 30px;
    }

    dk-lark-simulator:not([device="desktop"]) .dk-lark-composer-tools {
      justify-content: flex-end;
    }

    dk-lark-simulator:not([device="desktop"]) .dk-lark-controls {
      right: 14px;
      bottom: 86px;
    }
  }
`;
