export class DKFlow extends HTMLElement {
  static get observedAttributes() {
    return ["direction", "marker", "responsive"];
  }

  connectedCallback() {
    if (!this.hasAttribute("role")) this.setAttribute("role", "list");
    this.ensureStepLabels();
    this.ensureConnectors();
    this.syncOrientation();
    if (!this._dkFlowResizeObserver) {
      this._dkFlowResizeObserver = new ResizeObserver(() => this.syncOrientation());
      this._dkFlowResizeObserver.observe(this);
      if (this.parentElement) this._dkFlowResizeObserver.observe(this.parentElement);
    }
    if (!this._dkFlowMutationObserver) {
      this._dkFlowMutationObserver = new MutationObserver(() => {
        this.ensureStepLabels();
        this.ensureConnectors();
        this.syncOrientation();
      });
      this._dkFlowMutationObserver.observe(this, { childList: true, subtree: true });
    }
  }

  disconnectedCallback() {
    this._dkFlowResizeObserver?.disconnect();
    this._dkFlowResizeObserver = null;
    this._dkFlowMutationObserver?.disconnect();
    this._dkFlowMutationObserver = null;
  }

  attributeChangedCallback() {
    this.syncOrientation();
  }

  ensureStepLabels() {
    for (const step of this.querySelectorAll(":scope > dk-flow-step")) {
      ensureFlowStepLabel(step);
    }
  }

  ensureConnectors() {
    ensureFlowConnectors(this);
  }

  syncOrientation() {
    const steps = Array.from(this.querySelectorAll(":scope > dk-flow-step"));
    const forcedDirection = this.getAttribute("direction");
    if (forcedDirection === "horizontal" || forcedDirection === "vertical") {
      this.dataset.dkOrientation = forcedDirection;
      this.syncStepBasis(steps, forcedDirection);
      return;
    }
    if (this.getAttribute("responsive") === "none") {
      this.dataset.dkOrientation = "horizontal";
      this.syncStepBasis(steps, "horizontal");
      return;
    }

    if (steps.length <= 1) {
      this.dataset.dkOrientation = "horizontal";
      this.syncStepBasis(steps, "horizontal");
      return;
    }

    const hostRect = this.getBoundingClientRect();
    const parentRect = this.parentElement?.getBoundingClientRect() || hostRect;
    const gap = parseFloat(getComputedStyle(this).columnGap || "0") || 0;
    const connectors = Array.from(this.querySelectorAll(":scope > dk-flow-connector"));
    const connectorWidth = connectors.reduce(
      (total, connector) => total + connector.getBoundingClientRect().width,
      0
    );
    const itemCount = steps.length + connectors.length;
    const requiredWidth =
      steps.reduce((total, step) => total + measureFlowStepWidth(step), 0) +
      connectorWidth +
      gap * Math.max(0, itemCount - 1);
    const hasVerticalRoom = parentRect.height > parentRect.width * 1.08;
    const lacksHorizontalRoom = hostRect.width < requiredWidth;

    const orientation = hasVerticalRoom || lacksHorizontalRoom ? "vertical" : "horizontal";
    this.dataset.dkOrientation = orientation;
    this.syncStepBasis(steps, orientation);
  }

  syncStepBasis(steps, orientation) {
    if (orientation !== "horizontal" || !steps.length) {
      this.style.removeProperty("--dk-flow-step-basis");
      return;
    }

    this.style.setProperty("--dk-flow-step-basis", "0px");
    const style = getComputedStyle(this);
    const gap = parseFloat(style.columnGap || "0") || 0;
    const connectors = Array.from(this.querySelectorAll(":scope > dk-flow-connector"));
    const connectorWidth = connectors.reduce(
      (total, connector) => total + connector.getBoundingClientRect().width,
      0
    );
    const itemCount = steps.length + connectors.length;
    const availableWidth =
      this.getBoundingClientRect().width - connectorWidth - gap * Math.max(0, itemCount - 1);
    const naturalBasis = Math.max(...steps.map((step) => measureFlowStepWidth(step)));
    const equalBasis = Math.floor(availableWidth / steps.length);
    const basis = Math.max(0, Math.min(naturalBasis, equalBasis));
    this.style.setProperty("--dk-flow-step-basis", `${basis}px`);
  }
}

export class DKFlowStep extends HTMLElement {
  connectedCallback() {
    if (!this.hasAttribute("role")) this.setAttribute("role", "listitem");
    ensureFlowStepLabel(this);
  }
}

export class DKFlowConnector extends HTMLElement {
  connectedCallback() {
    if (!this.hasAttribute("role")) this.setAttribute("role", "presentation");
    if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", "Flow connector");
  }
}

export const flowSchema = {
  "dk-flow": {
    description: "Semantic process flow. Runtime owns node spacing and connectors.",
  },
  "dk-flow-step": {
    description: "One step inside a dk-flow.",
  },
  "dk-flow-connector": {
    description: "Runtime-generated connector between dk-flow-step elements.",
  },
};

function ensureFlowStepLabel(step) {
  let label = step.querySelector(":scope > .dk-flow-step-label");
  if (!label) {
    label = document.createElement("div");
    label.className = "dk-flow-step-label";
    step.appendChild(label);
  }

  for (const child of Array.from(step.childNodes)) {
    if (child === label) continue;
    label.appendChild(child);
  }

  step.dataset.dkRichContent = hasFlowStepRichContent(label) ? "true" : "false";
}

function hasFlowStepRichContent(label) {
  return Boolean(
    label.querySelector(
      ":scope > dk-heading, :scope > dk-text, :scope > dk-list, :scope > dk-table, :scope > dk-grid, :scope > dk-region, :scope > dk-stack, :scope > dk-quote, :scope > dk-flow, :scope > dk-pyramid"
    )
  );
}

function ensureFlowConnectors(flow) {
  const steps = Array.from(flow.querySelectorAll(":scope > dk-flow-step"));
  const managedConnectors = new Set();

  for (const [index, step] of steps.entries()) {
    if (index === steps.length - 1) continue;

    let connector = step.nextElementSibling;
    if (connector?.tagName.toLowerCase() !== "dk-flow-connector") {
      connector = document.createElement("dk-flow-connector");
      step.after(connector);
    }

    connector.dataset.dkManaged = "true";
    connector.setAttribute("aria-label", `Flow connector ${index + 1}`);
    managedConnectors.add(connector);
  }

  for (const connector of flow.querySelectorAll(":scope > dk-flow-connector")) {
    if (!managedConnectors.has(connector)) connector.remove();
  }
}

function measureFlowStepWidth(step) {
  const style = getComputedStyle(step);
  const label = step.querySelector(":scope > .dk-flow-step-label");
  const labelWidth = label ? measureLabelNaturalWidth(label) : step.scrollWidth || 0;
  const padding =
    (parseFloat(style.paddingLeft) || 0) +
    (parseFloat(style.paddingRight) || 0) +
    (parseFloat(style.columnGap) || 0);
  const markerWidth =
    step.closest("dk-flow")?.getAttribute("marker") === "none"
      ? 0
      : parseFloat(getComputedStyle(step, "::before").width || "0") || 36;
  return Math.ceil(labelWidth + padding + markerWidth + 4);
}

function measureLabelNaturalWidth(label) {
  const previousWhiteSpace = label.style.whiteSpace;
  label.style.whiteSpace = "nowrap";
  const width = label.scrollWidth || label.getBoundingClientRect().width || 0;
  label.style.whiteSpace = previousWhiteSpace;
  return width;
}

export const flowStyles = `
  dk-flow {
    --dk-flow-gap-local: var(--dk-grid-gap-lg);
    --dk-flow-node-gap: clamp(6px, 0.7cqw, 12px);
    --dk-flow-connector-length: clamp(44px, 4.8cqw, 84px);
    --dk-flow-arrow-head: clamp(7px, 0.7cqw, 11px);
    --dk-flow-arrow-stroke: clamp(1.5px, 0.16cqw, 2px);
    --dk-flow-track-thickness: clamp(1.5px, 0.16cqw, 2px);
    --dk-flow-connector-thickness: clamp(10px, 1cqw, 15px);
    --dk-flow-connector-color: var(--dk-accent);
    --dk-flow-connector-fade: rgba(57, 211, 83, 0.12);
    --dk-flow-connector-bg-horizontal: linear-gradient(
      90deg,
      var(--dk-flow-connector-fade),
      var(--dk-flow-connector-color)
    );
    --dk-flow-connector-bg-vertical: linear-gradient(
      180deg,
      var(--dk-flow-connector-fade),
      var(--dk-flow-connector-color)
    );
    --dk-flow-connector-radius: 0;
    --dk-flow-connector-opacity: 0.86;
    --dk-flow-connector-clip-horizontal: polygon(
      0 38%,
      calc(100% - var(--dk-flow-arrow-head)) 38%,
      calc(100% - var(--dk-flow-arrow-head)) 10%,
      100% 50%,
      calc(100% - var(--dk-flow-arrow-head)) 90%,
      calc(100% - var(--dk-flow-arrow-head)) 62%,
      0 62%
    );
    --dk-flow-connector-clip-vertical: polygon(
      38% 0,
      62% 0,
      62% calc(100% - var(--dk-flow-arrow-head)),
      90% calc(100% - var(--dk-flow-arrow-head)),
      50% 100%,
      10% calc(100% - var(--dk-flow-arrow-head)),
      38% calc(100% - var(--dk-flow-arrow-head))
    );
    position: relative;
    z-index: 1;
    display: flex;
    width: 100%;
    max-width: min(100%, 1120px);
    align-items: stretch;
    gap: var(--dk-flow-node-gap);
    counter-reset: dk-flow-step;
  }

  dk-flow[data-dk-orientation="vertical"] {
    max-width: min(100%, 760px);
    flex-direction: column;
  }

  dk-flow[data-dk-orientation="horizontal"] {
    max-width: 100%;
  }

  dk-flow[align="center"] {
    margin-inline: auto;
  }

  dk-flow[data-dk-orientation="horizontal"][align="center"] {
    justify-content: center;
  }

  dk-flow[density="high"] {
    --dk-flow-gap-local: var(--dk-grid-gap);
    --dk-flow-connector-length: clamp(34px, 3.6cqw, 62px);
  }

  dk-flow[density="low"] {
    --dk-flow-gap-local: calc(var(--dk-grid-gap-lg) * 1.25);
    --dk-flow-connector-length: clamp(58px, 6cqw, 104px);
  }

  dk-flow-step {
    counter-increment: dk-flow-step;
    position: relative;
    display: flex;
    flex: 1 1 0;
    min-width: 0;
    align-items: center;
    gap: clamp(10px, 1.2cqw, 18px);
    padding: clamp(14px, 1.8cqw, 26px);
    border: 1px solid var(--dk-flow-step-border, var(--dk-panel-border));
    border-radius: var(--dk-radius);
    background: var(--dk-flow-step-surface, var(--dk-panel-surface));
    color: var(--dk-slide-ink);
    box-shadow: var(--dk-panel-shadow);
    font-size: var(--dk-text-size);
    line-height: 1.25;
    overflow-wrap: anywhere;
  }

  dk-flow[data-dk-orientation="horizontal"] dk-flow-step {
    min-width: 0;
    flex: 1 1 var(--dk-flow-step-basis, 0);
  }

  .dk-flow-step-label {
    display: block;
    flex: 1 1 auto;
    min-width: 0;
    white-space: normal;
    overflow-wrap: anywhere;
  }

  dk-flow-step dk-heading,
  dk-flow-step dk-text {
    max-width: 100%;
  }

  dk-flow-step dk-heading {
    font-size: var(--dk-heading-4-size);
    line-height: 1.12;
  }

  dk-flow-step dk-heading::before {
    content: none;
  }

  dk-flow-step dk-text {
    margin-top: clamp(4px, 0.7cqw, 8px);
    color: var(--dk-muted);
    font-size: 0.84em;
    line-height: 1.3;
  }

  dk-flow-step::before {
    content: counter(dk-flow-step);
    display: grid;
    width: clamp(28px, 2.8cqw, 42px);
    height: clamp(28px, 2.8cqw, 42px);
    flex: 0 0 auto;
    place-items: center;
    border-radius: 999px;
    background: var(--dk-flow-step-accent, var(--dk-accent));
    color: var(--dk-panel-ink-strong);
    font-size: 0.76em;
    font-weight: 850;
  }

  dk-flow-connector {
    position: relative;
    display: block;
    flex: 0 0 var(--dk-flow-connector-length);
    align-self: center;
    width: var(--dk-flow-connector-length);
    height: var(--dk-flow-connector-thickness);
    background: transparent;
    clip-path: none;
    opacity: var(--dk-flow-connector-opacity);
  }

  dk-flow-connector::before {
    content: "";
    position: absolute;
    top: 50%;
    right: calc(var(--dk-flow-arrow-head) * 0.55);
    left: 0;
    height: var(--dk-flow-track-thickness);
    background: var(--dk-flow-connector-bg-horizontal);
    transform: translateY(-50%);
    transform-origin: left center;
  }

  dk-flow-connector::after {
    content: "";
    position: absolute;
    top: 50%;
    right: 1px;
    width: var(--dk-flow-arrow-head);
    height: var(--dk-flow-arrow-head);
    box-sizing: border-box;
    border-top: var(--dk-flow-arrow-stroke) solid var(--dk-flow-connector-color);
    border-right: var(--dk-flow-arrow-stroke) solid var(--dk-flow-connector-color);
    transform: translateY(-50%) rotate(45deg);
    transform-origin: center;
  }

  dk-flow[arrows="none"] dk-flow-connector {
    display: none;
  }

  dk-flow[marker="none"] dk-flow-step::before {
    content: none;
    display: none;
  }

  dk-flow[data-dk-orientation="vertical"] dk-flow-step {
    flex-basis: auto;
  }

  dk-flow[data-dk-orientation="vertical"] dk-flow-connector {
    flex-basis: var(--dk-flow-connector-length);
    width: var(--dk-flow-connector-thickness);
    height: var(--dk-flow-connector-length);
    background: transparent;
    clip-path: none;
  }

  dk-flow[data-dk-orientation="vertical"] dk-flow-connector::before {
    top: 0;
    right: auto;
    bottom: calc(var(--dk-flow-arrow-head) * 0.55);
    left: 50%;
    width: var(--dk-flow-track-thickness);
    height: auto;
    background: var(--dk-flow-connector-bg-vertical);
    transform: translateX(-50%);
    transform-origin: center top;
  }

  dk-flow[data-dk-orientation="vertical"] dk-flow-connector::after {
    top: auto;
    right: auto;
    bottom: 1px;
    left: 50%;
    border: 0;
    border-right: var(--dk-flow-arrow-stroke) solid var(--dk-flow-connector-color);
    border-bottom: var(--dk-flow-arrow-stroke) solid var(--dk-flow-connector-color);
    transform: translateX(-50%) rotate(45deg);
  }

  dk-flow[data-dk-orientation="vertical"] .dk-flow-step-label {
    white-space: normal;
  }

  dk-flow-step[tone="muted"] {
    --dk-flow-step-accent: var(--dk-muted);
    --dk-flow-step-border: var(--dk-border);
    --dk-flow-step-surface: var(--dk-panel-surface-muted);
  }

  dk-flow-step[tone="accent"] {
    --dk-flow-step-surface: var(--dk-panel-surface-accent);
    --dk-flow-step-border: rgba(57, 211, 83, 0.34);
  }

  dk-flow-step[tone="strong"],
  dk-flow-step[emphasis] {
    --dk-flow-step-accent: var(--dk-accent-2);
    --dk-flow-step-border: rgba(57, 211, 83, 0.52);
    --dk-flow-step-surface: rgba(57, 211, 83, 0.16);
  }

  @container dk-slide (max-width: 760px) {
    dk-flow:not([responsive="none"]) dk-flow-connector {
      flex-basis: var(--dk-flow-connector-length);
      width: var(--dk-flow-connector-thickness);
      height: var(--dk-flow-connector-length);
      background: transparent;
      clip-path: none;
    }

    dk-flow[data-dk-orientation="horizontal"] dk-flow-connector {
      flex-basis: var(--dk-flow-connector-length);
      width: var(--dk-flow-connector-length);
      height: var(--dk-flow-connector-thickness);
      background: transparent;
      clip-path: none;
    }

    dk-flow-step {
      font-size: var(--dk-text-size-tablet);
    }

    dk-flow[data-dk-orientation="vertical"] .dk-flow-step-label {
      white-space: normal;
    }
  }

  @container dk-slide (max-width: 560px) {
    dk-flow {
      --dk-flow-gap-local: var(--dk-grid-gap);
    }

    dk-flow-step {
      padding: clamp(10px, 2.8cqw, 15px);
      font-size: var(--dk-text-size-phone);
    }

    dk-flow-step::before {
      width: clamp(22px, 7cqw, 30px);
      height: clamp(22px, 7cqw, 30px);
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    dk-slide[data-active="true"]
      dk-flow[data-dk-orientation="horizontal"]
      dk-flow-connector::before {
      animation: dk-flow-track-horizontal-in 380ms cubic-bezier(0.22, 1, 0.36, 1) both;
    }

    dk-slide[data-active="true"]
      dk-flow[data-dk-orientation="vertical"]
      dk-flow-connector::before {
      animation: dk-flow-track-vertical-in 380ms cubic-bezier(0.22, 1, 0.36, 1) both;
    }

    dk-slide[data-active="true"] dk-flow-connector::after {
      animation: dk-flow-arrow-in 260ms 240ms ease-out both;
    }
  }

  @keyframes dk-flow-track-horizontal-in {
    from {
      opacity: 0;
      transform: translateY(-50%) scaleX(0);
    }
    to {
      opacity: 1;
      transform: translateY(-50%) scaleX(1);
    }
  }

  @keyframes dk-flow-track-vertical-in {
    from {
      opacity: 0;
      transform: translateX(-50%) scaleY(0);
    }
    to {
      opacity: 1;
      transform: translateX(-50%) scaleY(1);
    }
  }

  @keyframes dk-flow-arrow-in {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
`;
