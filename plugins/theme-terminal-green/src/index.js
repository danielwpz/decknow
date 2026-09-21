const terminalGreenThemeStyles = `
  :root,
  dk-deck,
  dk-deck[theme="terminal-green"] {
    --dk-deck-bg: #050709;
    --dk-deck-background:
      radial-gradient(circle at 12% 8%, rgba(167, 232, 108, 0.075), transparent 27%),
      radial-gradient(circle at 88% 14%, rgba(103, 213, 229, 0.055), transparent 25%),
      linear-gradient(145deg, #080b0d 0%, #030405 74%);
    --dk-slide-bg: #0a0d0f;
    --dk-slide-surface:
      radial-gradient(circle at 92% 4%, rgba(103, 213, 229, 0.035), transparent 28%),
      radial-gradient(circle at 5% 96%, rgba(167, 232, 108, 0.028), transparent 24%),
      linear-gradient(180deg, #0d1112 0%, #090c0d 100%);
    --dk-slide-solid-surface: #0b0f10;
    --dk-slide-overlay: none;
    --dk-slide-overlay-size: 0;
    --dk-slide-overlay-opacity: 0;
    --dk-slide-strip: linear-gradient(90deg, var(--dk-accent), var(--dk-accent-2));
    --dk-slide-ink: #f0f4f3;
    --dk-muted: #9ba7a5;
    --dk-border: rgba(224, 236, 234, 0.115);
    --dk-slide-border: rgba(224, 236, 234, 0.14);
    --dk-accent: #a7e86c;
    --dk-accent-2: #67d5e5;
    --dk-accent-warm: #f2aa60;
    --dk-danger: #f27f86;
    --dk-danger-soft: rgba(255, 116, 116, 0.08);
    --dk-danger-line: rgba(255, 116, 116, 0.34);
    --dk-panel-surface: rgba(238, 245, 243, 0.026);
    --dk-panel-surface-muted: rgba(103, 213, 229, 0.045);
    --dk-panel-surface-accent: rgba(167, 232, 108, 0.052);
    --dk-panel-surface-strong: rgba(242, 170, 96, 0.06);
    --dk-panel-ink-strong: #0a0d0b;
    --dk-panel-border: rgba(224, 236, 234, 0.13);
    --dk-panel-shadow: none;
    --dk-code-bg: #050706;
    --dk-code-ink: #eaf1ec;
    --dk-inline-code-bg: rgba(167, 232, 108, 0.085);
    --dk-quote-surface: transparent;
    --dk-table-surface: rgba(244, 248, 245, 0.018);
    --dk-table-header-surface: rgba(103, 213, 229, 0.055);
    --dk-shadow: 0 32px 100px rgba(0, 0, 0, 0.36);
    --dk-radius: 10px;
    --dk-deck-pad: clamp(12px, 2vw, 28px);
    --dk-stage-vh: 100vh;
    --dk-stage-aspect: 16 / 9;
    --dk-stage-fit-width: 16;
    --dk-stage-fit-height: 9;
    --dk-slide-pad: clamp(30px, 4cqw, 60px);
    --dk-slide-gap: clamp(16px, 2.05cqw, 30px);
    --dk-grid-gap: clamp(16px, 1.9cqw, 28px);
    --dk-grid-gap-sm: clamp(9px, 1.1cqw, 16px);
    --dk-grid-gap-lg: clamp(21px, 2.8cqw, 42px);
    --dk-stack-gap: clamp(11px, 1.45cqw, 21px);
    --dk-stack-gap-sm: clamp(7px, 0.9cqw, 13px);
    --dk-stack-gap-lg: clamp(18px, 2.2cqw, 32px);
    --dk-region-pad: clamp(17px, 1.95cqw, 28px);
    --dk-title-size: clamp(46px, 7.6cqw, 110px);
    --dk-title-size-tablet: clamp(38px, 7cqw, 72px);
    --dk-title-size-phone: clamp(30px, 8.2cqw, 46px);
    --dk-subtitle-size: clamp(18px, 1.8cqw, 27px);
    --dk-subtitle-size-tablet: clamp(15px, 1.75cqw, 20px);
    --dk-subtitle-size-phone: clamp(12px, 3.4cqw, 16px);
    --dk-heading-size: clamp(32px, 4.25cqw, 62px);
    --dk-heading-size-tablet: clamp(25px, 3.8cqw, 40px);
    --dk-heading-size-phone: clamp(20px, 5.4cqw, 28px);
    --dk-heading-3-size: clamp(23px, 2.55cqw, 36px);
    --dk-heading-3-size-tablet: clamp(19px, 2.65cqw, 28px);
    --dk-heading-3-size-phone: clamp(16px, 4.4cqw, 21px);
    --dk-heading-4-size: clamp(18px, 1.9cqw, 27px);
    --dk-heading-4-size-tablet: clamp(16px, 2.1cqw, 22px);
    --dk-heading-4-size-phone: clamp(14px, 3.8cqw, 18px);
    --dk-text-size: clamp(17px, 1.5cqw, 23px);
    --dk-text-size-tablet: clamp(14px, 1.5cqw, 18px);
    --dk-text-size-phone: clamp(12px, 3.2cqw, 15px);
    --dk-item-size: clamp(17px, 1.5cqw, 23px);
    --dk-item-size-tablet: clamp(14px, 1.5cqw, 18px);
    --dk-item-size-phone: clamp(12px, 3.2cqw, 15px);
    --dk-code-size: clamp(13px, 1.16cqw, 18px);
    --dk-code-size-tablet: clamp(11px, 1.16cqw, 15px);
    --dk-code-size-phone: clamp(10px, 2.7cqw, 12px);
    --dk-quote-size: clamp(26px, 3.2cqw, 46px);
    --dk-quote-size-tablet: clamp(20px, 2.8cqw, 30px);
    --dk-quote-size-phone: clamp(16px, 4.2cqw, 21px);
    --dk-cell-size: clamp(13px, 1.16cqw, 18px);
    --dk-cell-size-tablet: clamp(11px, 1.12cqw, 15px);
    --dk-cell-size-phone: clamp(10px, 2.6cqw, 12px);
    --dk-font-display: "SF Pro Display", "Aptos Display", "Segoe UI Variable Display",
      "Helvetica Neue", "PingFang SC", "Hiragino Sans GB", sans-serif;
    --dk-font-body: "SF Pro Text", Aptos, "Segoe UI Variable Text", "Helvetica Neue",
      "PingFang SC", "Hiragino Sans GB", sans-serif;
    --dk-font-mono: "SFMono-Regular", "JetBrains Mono", "IBM Plex Mono", Consolas,
      "Liberation Mono", monospace;
    --dk-title-prefix: "";
    --dk-heading-prefix: "";
    --dk-flow-arrow-head: clamp(7px, 0.68cqw, 10px);
    --dk-flow-connector-thickness: clamp(10px, 0.9cqw, 14px);
    --dk-flow-connector-color: rgba(103, 213, 229, 0.68);
    --dk-flow-connector-fade: rgba(103, 213, 229, 0.12);
    --dk-flow-connector-radius: 1px;
    --dk-flow-connector-opacity: 0.9;
  }

  dk-deck[theme="terminal-green"] dk-slide {
    display: flex;
    grid-area: 1 / 1;
    border-color: rgba(224, 236, 234, 0.14);
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
    transform: translate3d(0, 12px, 0) scale(0.992);
    filter: saturate(0.78);
    transition:
      opacity 220ms cubic-bezier(0.22, 1, 0.36, 1),
      transform 380ms cubic-bezier(0.22, 1, 0.36, 1),
      filter 320ms ease,
      visibility 0s linear 380ms;
  }

  dk-deck[theme="terminal-green"] dk-slide[data-active="true"] {
    z-index: 2;
    opacity: 1;
    visibility: visible;
    pointer-events: auto;
    transform: translate3d(0, 0, 0) scale(1);
    filter: saturate(1);
    transition-delay: 42ms, 42ms, 42ms, 0s;
  }

  dk-deck[theme="terminal-green"] dk-slide::before {
    border-color: rgba(224, 236, 234, 0.045);
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.018), transparent 36%);
    opacity: 1;
  }

  dk-deck[theme="terminal-green"] dk-slide::after {
    right: auto;
    width: clamp(82px, 15cqw, 220px);
    height: 2px;
  }

  dk-deck[theme="terminal-green"] dk-title {
    max-width: min(100%, 14ch);
    color: var(--dk-slide-ink);
    font-family: var(--dk-font-display);
    font-weight: 800;
    line-height: 0.92;
    letter-spacing: -0.048em;
    text-wrap: balance;
    text-shadow: none;
  }

  dk-deck[theme="terminal-green"] dk-title::before {
    content: "";
    display: block;
    width: 0.72em;
    height: 0.075em;
    margin-bottom: 0.22em;
    border-radius: 1px;
    background: linear-gradient(90deg, var(--dk-accent), var(--dk-accent-2));
  }

  dk-deck[theme="terminal-green"] dk-subtitle {
    max-width: 48ch;
    color: var(--dk-muted);
    font-family: var(--dk-font-body);
    font-weight: 430;
    line-height: 1.42;
    letter-spacing: -0.012em;
  }

  dk-deck[theme="terminal-green"] dk-heading {
    font-family: var(--dk-font-display);
    font-weight: 740;
    letter-spacing: -0.035em;
    text-wrap: balance;
  }

  dk-deck[theme="terminal-green"] dk-heading[level="2"] {
    line-height: 0.98;
  }

  dk-deck[theme="terminal-green"] dk-heading[level="2"]::before {
    content: "";
    display: inline-block;
    width: 0.105em;
    height: 0.72em;
    margin-right: 0.28em;
    border-radius: 1px;
    background: var(--dk-accent);
    transform: translateY(0.055em);
  }

  dk-deck[theme="terminal-green"] dk-heading[level="3"] {
    font-weight: 700;
    letter-spacing: -0.025em;
  }

  dk-deck[theme="terminal-green"] dk-heading[level="4"] {
    font-weight: 650;
    letter-spacing: -0.018em;
  }

  dk-deck[theme="terminal-green"] dk-text {
    line-height: 1.48;
    letter-spacing: -0.008em;
  }

  dk-deck[theme="terminal-green"] dk-list {
    gap: 0;
  }

  dk-deck[theme="terminal-green"] dk-item {
    gap: clamp(12px, 1.3cqw, 19px);
    padding-block: clamp(8px, 0.72cqw, 12px);
    border-top: 1px solid rgba(224, 236, 234, 0.1);
    line-height: 1.36;
  }

  dk-deck[theme="terminal-green"] dk-item::before {
    content: "";
    width: clamp(14px, 1.5cqw, 22px);
    height: 2px;
    margin-top: 0.66em;
    border-radius: 1px;
    background: var(--dk-accent);
  }

  dk-deck[theme="terminal-green"] dk-list[marker="none"] dk-item {
    padding-block: clamp(6px, 0.55cqw, 9px);
  }

  dk-deck[theme="terminal-green"] dk-list[ordered] dk-item::before {
    content: counter(dk-list, decimal-leading-zero);
    display: block;
    width: 2.25em;
    height: auto;
    margin-top: 0.15em;
    border: 0;
    border-radius: 0;
    background: transparent;
    color: var(--dk-accent);
    font-family: var(--dk-font-mono);
    font-size: 0.7em;
    font-weight: 650;
    line-height: 1.2;
  }

  dk-deck[theme="terminal-green"] dk-list[marker="status"] dk-item::before {
    width: 1.45em;
    height: 1.45em;
    margin-top: -0.02em;
    border-radius: 2px;
    background: transparent;
    font-family: var(--dk-font-mono);
    font-size: 0.66em;
    font-weight: 700;
  }

  dk-deck[theme="terminal-green"] dk-list[marker="status"] dk-item[tone="success"] {
    --dk-item-marker-bg: transparent;
    --dk-item-marker-ink: var(--dk-accent);
    --dk-item-marker-border: rgba(167, 232, 108, 0.42);
  }

  dk-deck[theme="terminal-green"] dk-list[marker="status"] dk-item[tone="warning"] {
    --dk-item-marker-bg: transparent;
    --dk-item-marker-ink: var(--dk-accent-warm);
    --dk-item-marker-border: rgba(242, 170, 96, 0.42);
  }

  dk-deck[theme="terminal-green"] dk-grid {
    column-gap: var(--dk-grid-gap);
    row-gap: clamp(16px, 1.9cqw, 28px);
  }

  dk-deck[theme="terminal-green"] dk-slide[layout="grid"] > dk-grid:not([rows]) {
    grid-auto-rows: max-content;
    align-content: center;
  }

  dk-deck[theme="terminal-green"] dk-grid[columns="2"] {
    column-gap: clamp(28px, 4cqw, 58px);
  }

  dk-deck[theme="terminal-green"] dk-grid[columns="3"] {
    column-gap: clamp(18px, 2.25cqw, 32px);
  }

  dk-deck[theme="terminal-green"] dk-grid:is([columns="4"], [columns="5"], [columns="6"]) {
    column-gap: clamp(12px, 1.45cqw, 22px);
  }

  dk-deck[theme="terminal-green"] dk-region[frame] {
    padding: var(--dk-region-pad);
    border: 1px solid var(--dk-region-border, var(--dk-panel-border));
    border-radius: var(--dk-radius);
    background:
      linear-gradient(145deg, var(--dk-region-surface, var(--dk-panel-surface)), transparent 72%),
      rgba(10, 14, 15, 0.76);
    box-shadow:
      inset 0 1px 0 var(--dk-region-highlight, rgba(255, 255, 255, 0.06)),
      0 18px 54px rgba(0, 0, 0, 0.12);
    backdrop-filter: none;
  }

  dk-deck[theme="terminal-green"] dk-region[frame][tone="muted"] {
    --dk-region-accent: var(--dk-accent-2);
    --dk-region-border: rgba(103, 213, 229, 0.18);
    --dk-region-surface: rgba(103, 213, 229, 0.055);
    --dk-region-highlight: rgba(103, 213, 229, 0.22);
  }

  dk-deck[theme="terminal-green"] dk-region[frame][tone="accent"] {
    --dk-region-accent: var(--dk-accent);
    --dk-region-border: rgba(167, 232, 108, 0.19);
    --dk-region-surface: rgba(167, 232, 108, 0.052);
    --dk-region-highlight: rgba(167, 232, 108, 0.24);
  }

  dk-deck[theme="terminal-green"] dk-region[frame][tone="strong"] {
    --dk-region-accent: var(--dk-accent-warm);
    --dk-region-border: rgba(242, 170, 96, 0.2);
    --dk-region-surface: rgba(242, 170, 96, 0.055);
    --dk-region-highlight: rgba(242, 170, 96, 0.24);
  }

  dk-deck[theme="terminal-green"] dk-region[frame] > dk-heading:first-child {
    width: 100%;
    max-width: 100%;
    align-self: stretch;
    padding: 0 0 clamp(12px, 1.15cqw, 17px);
    border: 0;
    border-bottom: 1px solid var(--dk-border);
    border-radius: 0;
    background: transparent;
    color: var(--dk-region-accent, var(--dk-accent));
    box-shadow: none;
  }

  dk-deck[theme="terminal-green"] dk-region[frame][align="center"] > dk-heading:first-child {
    align-self: stretch;
  }

  dk-deck[theme="terminal-green"] dk-code pre {
    padding: clamp(18px, 2.1cqw, 30px);
    border: 1px solid rgba(224, 236, 234, 0.12);
    border-top: 2px solid rgba(167, 232, 108, 0.58);
    border-radius: var(--dk-radius);
    box-shadow: none;
  }

  dk-deck[theme="terminal-green"] dk-code[inline] code {
    border-color: rgba(167, 232, 108, 0.18);
    border-radius: 2px;
  }

  dk-deck[theme="terminal-green"] dk-quote {
    padding: clamp(18px, 2.4cqw, 34px) 0 0;
    border: 0;
    border-top: 2px solid var(--dk-accent-warm);
    border-radius: 0;
    background: transparent;
    font-family: var(--dk-font-display);
    font-weight: 680;
    letter-spacing: -0.035em;
  }

  dk-deck[theme="terminal-green"] dk-table {
    border-radius: var(--dk-radius);
  }

  dk-deck[theme="terminal-green"] dk-row[header],
  dk-deck[theme="terminal-green"] dk-tr[header] {
    color: var(--dk-slide-ink);
    font-weight: 700;
  }

  dk-deck[theme="terminal-green"] dk-row[header] dk-cell:first-child,
  dk-deck[theme="terminal-green"] dk-tr[header] dk-cell:first-child {
    box-shadow: inset 3px 0 0 var(--dk-accent);
  }

  dk-deck[theme="terminal-green"] dk-image[frame] {
    border-radius: var(--dk-radius);
    box-shadow: none;
  }

  dk-deck[theme="terminal-green"] dk-image > img {
    border-radius: calc(var(--dk-radius) - 2px);
  }

  dk-deck[theme="terminal-green"] dk-flow-step {
    border-color: rgba(224, 236, 234, 0.13);
    border-radius: var(--dk-radius);
    background: rgba(244, 248, 245, 0.025);
    box-shadow: none;
  }

  dk-deck[theme="terminal-green"] dk-flow {
    --dk-flow-arrow-head: clamp(10px, 0.9cqw, 14px);
    --dk-flow-arrow-stroke: clamp(1.75px, 0.18cqw, 2.25px);
    --dk-flow-track-thickness: clamp(1.5px, 0.16cqw, 2px);
    --dk-flow-connector-thickness: clamp(10px, 0.9cqw, 14px);
    --dk-flow-connector-color: rgba(103, 213, 229, 0.96);
    --dk-flow-connector-fade: rgba(103, 213, 229, 0.16);
  }

  dk-deck[theme="terminal-green"] dk-flow-step::before {
    border: 1px solid rgba(167, 232, 108, 0.34);
    border-radius: 2px;
    background: transparent;
    color: var(--dk-accent);
    font-family: var(--dk-font-mono);
    font-size: 0.68em;
  }

  dk-deck[theme="terminal-green"] dk-flow-step[tone="accent"] {
    --dk-flow-step-surface: rgba(167, 232, 108, 0.045);
    --dk-flow-step-border: rgba(167, 232, 108, 0.2);
  }

  dk-deck[theme="terminal-green"] dk-flow-step[tone="strong"],
  dk-deck[theme="terminal-green"] dk-flow-step[emphasis] {
    --dk-flow-step-accent: var(--dk-accent-warm);
    --dk-flow-step-border: rgba(242, 170, 96, 0.26);
    --dk-flow-step-surface: rgba(242, 170, 96, 0.055);
  }

  dk-deck[theme="terminal-green"] dk-flow-step[tone="strong"]::before,
  dk-deck[theme="terminal-green"] dk-flow-step[emphasis]::before {
    border-color: rgba(242, 170, 96, 0.42);
    color: var(--dk-accent-warm);
  }

  dk-deck[theme="terminal-green"] dk-pyramid {
    filter: none;
  }

  dk-deck[theme="terminal-green"] dk-pyramid-level:not([tone]) {
    --dk-pyramid-level-border: rgba(224, 236, 234, 0.14);
    --dk-pyramid-level-surface: linear-gradient(
      100deg,
      rgba(224, 236, 234, 0.075),
      rgba(224, 236, 234, 0.025)
    );
  }

  dk-deck[theme="terminal-green"] dk-pyramid-level[tone="muted"] {
    --dk-pyramid-level-border: rgba(103, 213, 229, 0.24);
    --dk-pyramid-level-surface: linear-gradient(
      100deg,
      rgba(103, 213, 229, 0.12),
      rgba(103, 213, 229, 0.035)
    );
  }

  dk-deck[theme="terminal-green"] dk-pyramid-level[tone="accent"] {
    --dk-pyramid-level-border: rgba(167, 232, 108, 0.34);
    --dk-pyramid-level-surface: linear-gradient(
      100deg,
      rgba(167, 232, 108, 0.15),
      rgba(167, 232, 108, 0.045)
    );
  }

  dk-deck[theme="terminal-green"] dk-pyramid-level[tone="strong"],
  dk-deck[theme="terminal-green"] dk-pyramid-level[emphasis] {
    --dk-pyramid-level-border: rgba(242, 170, 96, 0.36);
    --dk-pyramid-level-surface: linear-gradient(
      100deg,
      rgba(242, 170, 96, 0.16),
      rgba(242, 170, 96, 0.045)
    );
  }

  dk-deck[theme="terminal-green"] dk-link a {
    text-decoration-color: rgba(167, 232, 108, 0.34);
    transition:
      color 160ms ease,
      text-decoration-color 160ms ease,
      text-underline-offset 160ms ease;
  }

  dk-deck[theme="terminal-green"] dk-link a:hover {
    text-decoration-color: var(--dk-accent);
    text-underline-offset: 0.3em;
  }

  dk-deck[theme="terminal-green"] > .dk-slide-dots {
    gap: clamp(7px, 0.9vh, 11px);
    padding: 7px 5px;
    border: 0;
    border-radius: 3px;
    background: rgba(5, 7, 9, 0.5);
    backdrop-filter: blur(14px);
    filter: none;
  }

  dk-deck[theme="terminal-green"] > .dk-slide-dots[data-visible="true"] {
    border: 0;
    background: rgba(5, 7, 9, 0.72);
  }

  dk-deck[theme="terminal-green"] .dk-slide-dot {
    width: 3px;
    height: clamp(8px, 1.1vh, 13px);
    border-radius: 1px;
    background: rgba(224, 236, 234, 0.24);
    box-shadow: none;
  }

  dk-deck[theme="terminal-green"] .dk-slide-dot[aria-current="true"] {
    width: 3px;
    height: clamp(24px, 3.5vh, 38px);
    background: var(--dk-accent);
    box-shadow: none;
  }

  @media (prefers-reduced-motion: no-preference) {
    dk-deck[theme="terminal-green"] dk-slide[data-active="true"] > :is(
      dk-title,
      dk-subtitle,
      dk-heading,
      dk-text,
      dk-list,
      dk-code,
      dk-quote,
      dk-table,
      dk-grid,
      dk-region,
      dk-stack,
      dk-image,
      dk-raw
    ) {
      animation: dk-terminal-content-in 460ms cubic-bezier(0.22, 1, 0.36, 1) both;
    }

    dk-deck[theme="terminal-green"] dk-slide[data-active="true"] > :nth-child(2) {
      animation-delay: 55ms;
    }

    dk-deck[theme="terminal-green"] dk-slide[data-active="true"] > :nth-child(3) {
      animation-delay: 105ms;
    }

    dk-deck[theme="terminal-green"]
      dk-slide[data-active="true"]
      dk-grid
      > dk-region:nth-child(1) {
      animation: dk-terminal-panel-in 440ms 90ms cubic-bezier(0.22, 1, 0.36, 1) both;
    }

    dk-deck[theme="terminal-green"]
      dk-slide[data-active="true"]
      dk-grid
      > dk-region:nth-child(2) {
      animation: dk-terminal-panel-in 440ms 145ms cubic-bezier(0.22, 1, 0.36, 1) both;
    }

    dk-deck[theme="terminal-green"]
      dk-slide[data-active="true"]
      dk-grid
      > dk-region:nth-child(3) {
      animation: dk-terminal-panel-in 440ms 200ms cubic-bezier(0.22, 1, 0.36, 1) both;
    }
  }

  @keyframes dk-terminal-content-in {
    from {
      opacity: 0;
      transform: translate3d(0, 12px, 0);
    }
    to {
      opacity: 1;
      transform: translate3d(0, 0, 0);
    }
  }

  @keyframes dk-terminal-panel-in {
    from {
      opacity: 0;
      transform: translate3d(0, 14px, 0) scale(0.994);
    }
    to {
      opacity: 1;
      transform: translate3d(0, 0, 0) scale(1);
    }
  }

  @container dk-slide (min-width: 901px) {
    dk-deck[theme="terminal-green"]
      dk-grid[columns="2"]:has(> dk-region:not([frame]) + dk-region[frame]) {
      grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr);
    }

    dk-deck[theme="terminal-green"]
      dk-grid[columns="3"]:has(> dk-region[frame]:nth-child(3):last-child) {
      grid-template-columns: minmax(0, 1.06fr) minmax(0, 0.94fr) minmax(0, 1.02fr);
    }
  }

  @container dk-slide (max-width: 900px) {
    dk-deck[theme="terminal-green"] dk-slide[layout="grid"] > dk-grid:not([rows]) {
      align-content: start;
    }

    dk-deck[theme="terminal-green"] dk-grid[columns] {
      column-gap: var(--dk-grid-gap);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    dk-deck[theme="terminal-green"] dk-slide,
    dk-deck[theme="terminal-green"] dk-link a,
    dk-deck[theme="terminal-green"] .dk-slide-dot {
      transition: none;
    }
  }
`;

export function createTerminalGreenThemePlugin(version) {
  return {
    name: "theme:terminal-green",
    version,
    kind: "theme",
    themes: ["terminal-green"],
    colorScheme: "dark",
    styles: {
      id: "tokens",
      css: terminalGreenThemeStyles,
    },
  };
}
