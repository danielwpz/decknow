(() => {
  // plugins/diagram-basic/src/flow.js
  var DKFlow = class extends HTMLElement {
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
      const requiredWidth = steps.reduce((total, step) => total + measureFlowStepWidth(step), 0) + connectorWidth + gap * Math.max(0, itemCount - 1);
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
      const availableWidth = this.getBoundingClientRect().width - connectorWidth - gap * Math.max(0, itemCount - 1);
      const naturalBasis = Math.max(...steps.map((step) => measureFlowStepWidth(step)));
      const equalBasis = Math.floor(availableWidth / steps.length);
      const basis = Math.max(0, Math.min(naturalBasis, equalBasis));
      this.style.setProperty("--dk-flow-step-basis", `${basis}px`);
    }
  };
  var DKFlowStep = class extends HTMLElement {
    connectedCallback() {
      if (!this.hasAttribute("role")) this.setAttribute("role", "listitem");
      ensureFlowStepLabel(this);
    }
  };
  var DKFlowConnector = class extends HTMLElement {
    connectedCallback() {
      if (!this.hasAttribute("role")) this.setAttribute("role", "presentation");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", "Flow connector");
    }
  };
  var flowSchema = {
    "dk-flow": {
      description: "Semantic process flow. Runtime owns node spacing and connectors."
    },
    "dk-flow-step": {
      description: "One step inside a dk-flow."
    },
    "dk-flow-connector": {
      description: "Runtime-generated connector between dk-flow-step elements."
    }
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
    const managedConnectors = /* @__PURE__ */ new Set();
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
    const padding = (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0) + (parseFloat(style.columnGap) || 0);
    const markerWidth = step.closest("dk-flow")?.getAttribute("marker") === "none" ? 0 : parseFloat(getComputedStyle(step, "::before").width || "0") || 36;
    return Math.ceil(labelWidth + padding + markerWidth + 4);
  }
  function measureLabelNaturalWidth(label) {
    const previousWhiteSpace = label.style.whiteSpace;
    label.style.whiteSpace = "nowrap";
    const width = label.scrollWidth || label.getBoundingClientRect().width || 0;
    label.style.whiteSpace = previousWhiteSpace;
    return width;
  }
  var flowStyles = `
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

  // plugins/diagram-basic/src/pyramid.js
  var DKPyramid = class extends HTMLElement {
    static get observedAttributes() {
      return ["label-placement", "tip-ratio"];
    }
    connectedCallback() {
      this.syncLevels();
      requestAnimationFrame(() => this.syncLevels());
      if (this._dkPyramidObserver) return;
      this._dkPyramidObserver = new MutationObserver(() => this.syncLevels());
      this._dkPyramidObserver.observe(this, { childList: true, subtree: true, characterData: true });
      this._dkPyramidResizeObserver = new ResizeObserver(() => this.syncLevels());
      this._dkPyramidResizeObserver.observe(this);
    }
    disconnectedCallback() {
      this._dkPyramidObserver?.disconnect();
      this._dkPyramidObserver = null;
      this._dkPyramidResizeObserver?.disconnect();
      this._dkPyramidResizeObserver = null;
    }
    attributeChangedCallback() {
      this.syncLevels();
    }
    syncLevels() {
      const levels = Array.from(this.querySelectorAll(":scope > dk-pyramid-level"));
      const count = Math.max(1, levels.length);
      const tipRatio = clampRatio(Number(this.getAttribute("tip-ratio") ?? 0.18), 0, 0.72);
      const placement = normalizePlacement(this.getAttribute("label-placement"));
      const width = this.getBoundingClientRect().width;
      const decisions = levels.map((level, index) => {
        ensurePyramidLevelParts(level);
        return decideLabelPlacement(level, index, count, width, tipRatio, placement, 1);
      });
      const hasSideLabels = decisions.some((decision) => decision.placement !== "inside");
      const shapeRatio = hasSideLabels ? 0.68 : 1;
      this.dataset.dkHasSideLabels = hasSideLabels ? "true" : "false";
      for (const [index, level] of levels.entries()) {
        const topRatio = pyramidBoundaryRatio(index, count, tipRatio);
        const bottomRatio = pyramidBoundaryRatio(index + 1, count, tipRatio);
        const decision = decideLabelPlacement(
          level,
          index,
          count,
          width,
          tipRatio,
          placement,
          shapeRatio
        );
        level.style.setProperty("--dk-pyramid-left-top", toEdgePercent(topRatio, "left"));
        level.style.setProperty("--dk-pyramid-right-top", toEdgePercent(topRatio, "right"));
        level.style.setProperty("--dk-pyramid-left-bottom", toEdgePercent(bottomRatio, "left"));
        level.style.setProperty("--dk-pyramid-right-bottom", toEdgePercent(bottomRatio, "right"));
        level.style.setProperty("--dk-pyramid-level-index", String(index + 1));
        level.style.setProperty("--dk-pyramid-level-count", String(count));
        level.style.setProperty(
          "--dk-pyramid-label-left",
          toLevelEdgePercent(bottomRatio, "left", shapeRatio)
        );
        level.style.setProperty(
          "--dk-pyramid-label-right",
          toLevelEdgePercent(bottomRatio, "right", shapeRatio)
        );
        level.style.setProperty(
          "--dk-pyramid-label-scale",
          String(Math.round(decision.scale * 1e3) / 1e3)
        );
        level.dataset.dkLabelPlacement = decision.placement;
      }
    }
  };
  var DKPyramidLevel = class extends HTMLElement {
    connectedCallback() {
      ensurePyramidLevelParts(this);
    }
  };
  var pyramidSchema = {
    "dk-pyramid": {
      description: "Semantic layered pyramid. Runtime owns level sizing."
    },
    "dk-pyramid-level": {
      description: "One level inside a dk-pyramid."
    }
  };
  function clampRatio(value, min, max) {
    if (!Number.isFinite(value)) return min;
    return Math.min(max, Math.max(min, value));
  }
  function toEdgePercent(ratio, side) {
    const halfSpan = ratio * 50;
    const value = side === "left" ? 50 - halfSpan : 50 + halfSpan;
    return `${Math.round(value * 1e3) / 1e3}%`;
  }
  function toLevelEdgePercent(ratio, side, shapeRatio) {
    const halfSpan = ratio * 50;
    const shapePercent = side === "left" ? 50 - halfSpan : 50 + halfSpan;
    const value = shapePercent * shapeRatio;
    return `${Math.round(value * 1e3) / 1e3}%`;
  }
  function pyramidBoundaryRatio(boundaryIndex, count, tipRatio) {
    if (boundaryIndex <= 0) return tipRatio;
    if (boundaryIndex >= count) return 1;
    const progress = boundaryIndex / count;
    return tipRatio + progress * (1 - tipRatio);
  }
  function normalizePlacement(value) {
    return value === "inside" || value === "side" || value === "callout" ? value : "auto";
  }
  function ensurePyramidLevelParts(level) {
    let shape = level.querySelector(":scope > .dk-pyramid-level-shape");
    let label = level.querySelector(":scope > .dk-pyramid-level-label");
    if (!shape) {
      shape = document.createElement("span");
      shape.className = "dk-pyramid-level-shape";
      shape.setAttribute("aria-hidden", "true");
      level.prepend(shape);
    }
    if (!label) {
      label = document.createElement("span");
      label.className = "dk-pyramid-level-label";
      level.appendChild(label);
    }
    for (const child of Array.from(level.childNodes)) {
      if (child === shape || child === label) continue;
      label.appendChild(child);
    }
  }
  function decideLabelPlacement(level, index, count, width, tipRatio, placement, shapeRatio) {
    if (placement === "side" || placement === "callout") {
      return { placement, scale: 1 };
    }
    const bottomRatio = pyramidBoundaryRatio(index + 1, count, tipRatio);
    const labelWidth = width * shapeRatio * bottomRatio - 16;
    const textWidth = measureTextWidth(level.textContent, getLevelFont(level));
    const scale = labelWidth > 0 ? clampRatio(labelWidth / Math.max(1, textWidth), 0.64, 1) : 1;
    const tooLongForInside = textWidth * 0.64 > labelWidth * 1.95;
    return {
      placement: placement === "auto" && tooLongForInside ? "side" : "inside",
      scale
    };
  }
  function getLevelFont(level) {
    const style = getComputedStyle(level);
    return style.font || `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  }
  function measureTextWidth(text, font) {
    const value = String(text || "").trim();
    if (!value) return 0;
    if (!document.body) return value.length * 12;
    const probe = document.createElement("span");
    probe.textContent = value;
    probe.style.position = "fixed";
    probe.style.left = "-10000px";
    probe.style.top = "-10000px";
    probe.style.visibility = "hidden";
    probe.style.whiteSpace = "nowrap";
    probe.style.font = font;
    document.body.appendChild(probe);
    const width = probe.getBoundingClientRect().width;
    probe.remove();
    return width;
  }
  var pyramidStyles = `
  dk-pyramid {
    --dk-pyramid-shape-width: 100%;
    --dk-pyramid-side-gap: clamp(12px, 2cqw, 24px);
    position: relative;
    z-index: 1;
    display: flex;
    width: 100%;
    max-width: min(100%, 980px);
    flex-direction: column;
    align-items: center;
    gap: clamp(8px, 1.1cqh, 13px);
    margin-inline: auto;
    filter: none;
  }

  dk-pyramid[data-dk-has-side-labels="true"] {
    --dk-pyramid-shape-width: 68%;
    align-items: flex-start;
  }

  dk-pyramid[density="high"] {
    gap: clamp(6px, 0.8cqh, 10px);
  }

  dk-pyramid[density="low"] {
    gap: clamp(12px, 1.5cqh, 18px);
  }

  dk-pyramid[fit="fill"] {
    flex: 1 1 auto;
    min-height: min(92%, clamp(280px, 38cqh, 470px));
  }

  dk-pyramid-level {
    display: block;
    position: relative;
    width: 100%;
    min-height: clamp(58px, 9cqh, 118px);
    box-sizing: border-box;
    border: 0;
    color: var(--dk-slide-ink);
    font-size: var(--dk-text-size);
    font-weight: 760;
    line-height: 1.18;
    overflow: visible;
  }

  dk-pyramid[fit="fill"] dk-pyramid-level {
    flex: 1 1 0;
    min-height: 0;
  }

  .dk-pyramid-level-shape {
    position: absolute;
    inset-block: 0;
    left: 0;
    width: var(--dk-pyramid-shape-width);
    clip-path: polygon(
      var(--dk-pyramid-left-top, 40%) 0,
      var(--dk-pyramid-right-top, 60%) 0,
      var(--dk-pyramid-right-bottom, 100%) calc(100% - 5px),
      calc(var(--dk-pyramid-right-bottom, 100%) - 5px) 100%,
      calc(var(--dk-pyramid-left-bottom, 0%) + 5px) 100%,
      var(--dk-pyramid-left-bottom, 0) calc(100% - 5px)
    );
    background: var(--dk-pyramid-level-border, var(--dk-panel-border));
    filter: drop-shadow(0 10px 18px rgba(0, 0, 0, 0.16));
  }

  .dk-pyramid-level-shape::before {
    content: "";
    position: absolute;
    inset: 1px;
    clip-path: inherit;
    background:
      linear-gradient(110deg, rgba(255, 255, 255, 0.055), transparent 38%),
      var(--dk-pyramid-level-surface, var(--dk-panel-surface)),
      var(--dk-slide-solid-surface, #0b0f10);
  }

  .dk-pyramid-level-label {
    position: absolute;
    z-index: 1;
    inset-block: 0;
    left: var(--dk-pyramid-label-left, 0);
    right: calc(100% - var(--dk-pyramid-label-right, 100%));
    display: flex;
    width: auto;
    min-width: 0;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    padding-inline: clamp(4px, 0.8cqw, 10px);
    color: var(--dk-slide-ink);
    font-size: calc(1em * var(--dk-pyramid-label-scale, 1));
    text-align: center;
    text-wrap: balance;
    overflow-wrap: anywhere;
  }

  dk-pyramid-level[data-dk-label-placement="side"]::after,
  dk-pyramid-level[data-dk-label-placement="callout"]::after {
    content: "";
    position: absolute;
    top: 50%;
    left: var(--dk-pyramid-shape-width);
    width: var(--dk-pyramid-side-gap);
    height: 1px;
    background: linear-gradient(90deg, var(--dk-accent), transparent);
  }

  dk-pyramid-level[data-dk-label-placement="side"] .dk-pyramid-level-label,
  dk-pyramid-level[data-dk-label-placement="callout"] .dk-pyramid-level-label {
    left: calc(var(--dk-pyramid-shape-width) + var(--dk-pyramid-side-gap));
    right: auto;
    width: calc(100% - var(--dk-pyramid-shape-width) - var(--dk-pyramid-side-gap));
    justify-content: flex-start;
    padding-inline: 0;
    text-align: left;
    text-wrap: pretty;
  }

  dk-pyramid-level[data-dk-label-placement="callout"] .dk-pyramid-level-label {
    inset-block: 10%;
    padding: 0.35em 0.6em;
    border: 1px solid var(--dk-pyramid-level-border, var(--dk-panel-border));
    border-radius: calc(var(--dk-radius) * 0.6);
    background: var(--dk-panel-surface-muted);
  }

  dk-pyramid-level[tone="muted"] {
    --dk-pyramid-level-border: var(--dk-border);
    --dk-pyramid-level-surface: var(--dk-panel-surface-muted);
  }

  dk-pyramid-level[tone="accent"] {
    --dk-pyramid-level-border: rgba(57, 211, 83, 0.34);
    --dk-pyramid-level-surface: var(--dk-panel-surface-accent);
  }

  dk-pyramid-level[tone="strong"],
  dk-pyramid-level[emphasis] {
    --dk-pyramid-level-border: rgba(57, 211, 83, 0.52);
    --dk-pyramid-level-surface: rgba(57, 211, 83, 0.18);
  }

  @container dk-slide (max-width: 760px) {
    dk-pyramid-level {
      font-size: var(--dk-text-size-tablet);
    }
  }

  @container dk-slide (max-width: 560px) {
    dk-pyramid {
      gap: clamp(5px, 1.4cqw, 8px);
    }

    dk-pyramid[fit="fill"] {
      flex: 0 0 auto;
      min-height: clamp(130px, 25cqh, 180px);
    }

    dk-pyramid-level {
      min-height: clamp(36px, 9cqh, 58px);
      font-size: var(--dk-text-size-phone);
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    dk-slide[data-active="true"] .dk-pyramid-level-shape {
      animation: dk-pyramid-slice-in 380ms cubic-bezier(0.22, 1, 0.36, 1) both;
      animation-delay: calc(var(--dk-pyramid-level-index, 1) * 36ms);
      transform-origin: center bottom;
    }

    dk-slide[data-active="true"] .dk-pyramid-level-label {
      animation: dk-pyramid-label-in 280ms ease-out both;
      animation-delay: calc(80ms + var(--dk-pyramid-level-index, 1) * 36ms);
    }
  }

  @keyframes dk-pyramid-slice-in {
    from {
      opacity: 0;
      transform: translate3d(0, 10px, 0) scaleX(0.965);
    }
    to {
      opacity: 1;
      transform: translate3d(0, 0, 0) scaleX(1);
    }
  }

  @keyframes dk-pyramid-label-in {
    from {
      opacity: 0;
      transform: translate3d(0, 5px, 0);
    }
    to {
      opacity: 1;
      transform: translate3d(0, 0, 0);
    }
  }
`;

  // plugins/diagram-basic/src/index.js
  function createDiagramBasicPlugin(version) {
    return {
      name: "diagram-basic",
      version,
      kind: "component",
      elements: {
        "dk-flow": DKFlow,
        "dk-flow-step": DKFlowStep,
        "dk-flow-connector": DKFlowConnector,
        "dk-pyramid": DKPyramid,
        "dk-pyramid-level": DKPyramidLevel
      },
      selectable: ["dk-flow", "dk-flow-step", "dk-flow-connector", "dk-pyramid", "dk-pyramid-level"],
      styles: [
        {
          id: "flow",
          css: flowStyles
        },
        {
          id: "pyramid",
          css: pyramidStyles
        }
      ],
      schema: {
        elements: {
          ...flowSchema,
          ...pyramidSchema
        }
      },
      meta: {
        templates: ["flow", "pyramid"]
      }
    };
  }

  // plugins/lark-simulator/src/state.js
  function createRuntimeState(scenario) {
    const accountId = scenario.initial?.account || Object.keys(scenario.accounts || {})[0];
    const account = scenario.accounts?.[accountId] || {};
    const chatId = scenario.initial?.chat || account.botChatId || account.chats?.[0]?.id || "";
    return {
      accountId,
      chatId,
      accounts: normalizeAccounts(scenario.accounts),
      messages: normalizeMessages(scenario.initial?.messages),
      composer: "",
      banner: scenario.initial?.banner || null,
      highlight: null,
      pressedButton: null,
      stepIndex: -1,
      script: Array.isArray(scenario.script) ? scenario.script : []
    };
  }
  function currentAccount(scenario, state) {
    return state.accounts?.[state.accountId] || scenario.accounts?.[state.accountId] || firstValue(state.accounts) || firstValue(scenario.accounts) || {};
  }
  function currentChat(scenario, state) {
    const account = currentAccount(scenario, state);
    return account.chats?.find((chat) => chat.id === state.chatId) || account.chats?.[0] || {};
  }
  function ensureChatMessages(state, chatId = state.chatId) {
    state.messages[chatId] ||= [];
    return state.messages[chatId];
  }
  function normalizeMessages(messages) {
    const normalized = {};
    for (const [chatId, entries] of Object.entries(messages || {})) {
      normalized[chatId] = Array.isArray(entries) ? entries.map((entry) => ({ ...entry })) : [];
    }
    return normalized;
  }
  function normalizeAccounts(accounts) {
    const normalized = {};
    for (const [accountId, account] of Object.entries(accounts || {})) {
      normalized[accountId] = {
        ...account,
        chats: Array.isArray(account.chats) ? account.chats.map((chat) => ({ ...chat })) : []
      };
    }
    return normalized;
  }
  function firstValue(record = {}) {
    return Object.values(record)[0];
  }

  // plugins/lark-simulator/src/actions.js
  async function runScriptToStep(controller, targetStep, options = {}) {
    controller.state = createRuntimeState(controller.scenario);
    controller.render();
    const max = Math.min(Number(targetStep) || 0, controller.state.script.length - 1);
    for (let index = 0; index <= max; index += 1) {
      controller.state.stepIndex = index;
      await runStep(controller, controller.state.script[index], options);
    }
    controller.render();
  }
  async function runStep(controller, step, options = {}) {
    for (const action of step?.do || []) {
      await runAction(controller, action, options);
    }
  }
  async function runAction(controller, action, options = {}) {
    if (!Array.isArray(action)) return;
    const [rawName, ...args] = action;
    const name = normalizeActionName(rawName);
    const fast = Boolean(options.instant);
    if (name === "account") switchAccount(controller, args[0]);
    else if (name === "chat") switchChat(controller, args[0]);
    else if (name === "createChat") await createChat(controller, args[0], fast);
    else if (name === "clear") clearMessages(controller);
    else if (name === "msg") addMessage(controller, args[0]);
    else if (name === "type") await typeComposer(controller, args[0], fast);
    else if (name === "send") sendComposer(controller);
    else if (name === "reply") await reply(controller, args[0], args[1], fast);
    else if (name === "pressButton") await pressButton(controller, args[0], args[1], fast);
    else if (name === "banner") setBanner(controller, args[0], args[1]);
    else if (name === "highlight") await controller.highlight(args[0], args[1], fast);
    else if (name === "wait" && !fast) await controller.sleep(Number(args[0]) || 0);
    if (!fast && !["type", "reply", "highlight", "pressButton", "wait", "createChat"].includes(name)) {
      controller.render();
    }
  }
  function normalizeActionName(name) {
    const aliases = {
      ai: "reply",
      focus: "chat",
      createBot: "createChat",
      addChat: "createChat",
      clickButton: "pressButton",
      tapButton: "pressButton",
      userType: "type",
      clearMessages: "clear"
    };
    return aliases[name] || name;
  }
  function switchAccount(controller, accountId) {
    if (!controller.state.accounts?.[accountId]) return;
    controller.state.accountId = accountId;
    const account = currentAccount(controller.scenario, controller.state);
    controller.state.chatId = account.botChatId || account.chats?.[0]?.id || controller.state.chatId;
    controller.state.composer = "";
  }
  function switchChat(controller, target) {
    if (controller.state.accounts?.[target]) {
      switchAccount(controller, target);
      return;
    }
    const account = currentAccount(controller.scenario, controller.state);
    if (account.chats?.some((chat) => chat.id === target)) controller.state.chatId = target;
    controller.state.composer = "";
  }
  async function createChat(controller, value = {}, fast) {
    const account = currentAccount(controller.scenario, controller.state);
    const chat = normalizeChat(value);
    if (!chat.id) return;
    const existingIndex = account.chats?.findIndex((entry) => entry.id === chat.id) ?? -1;
    if (existingIndex >= 0) {
      account.chats[existingIndex] = { ...account.chats[existingIndex], ...chat };
    } else {
      account.chats ||= [];
      account.chats.unshift(chat);
    }
    if (Array.isArray(value.messages)) {
      controller.state.messages[chat.id] = value.messages.map((message) => ({ ...message }));
    } else {
      ensureChatMessages(controller.state, chat.id);
    }
    if (value.switch === true) controller.state.chatId = chat.id;
    controller.render();
    if (value.highlight !== false) {
      await controller.highlight(`chat:${chat.id}`, value.highlight || 1400, fast);
    }
  }
  function normalizeChat(value) {
    const chat = typeof value === "string" ? {
      id: value,
      name: value
    } : { ...value };
    delete chat.messages;
    delete chat.switch;
    delete chat.highlight;
    return chat;
  }
  function clearMessages(controller) {
    controller.state.messages[controller.state.chatId] = [];
  }
  function addMessage(controller, message = {}) {
    const normalized = normalizeMessage(message, controller.state.chatId);
    ensureChatMessages(controller.state, normalized.chatId).push(normalized.message);
  }
  async function typeComposer(controller, text = "", fast) {
    const value = String(text);
    if (fast) {
      controller.state.composer = value;
      return;
    }
    controller.state.composer = "";
    for (const char of value) {
      controller.state.composer += char;
      controller.render();
      await controller.sleep(18);
    }
  }
  function sendComposer(controller) {
    const text = controller.state.composer.trim();
    if (!text) return;
    addMessage(controller, { from: "user", text, time: "now" });
    controller.state.composer = "";
  }
  async function reply(controller, text = "", options = {}, fast) {
    const normalized = normalizeMessage(
      { from: "bot", text: fast ? String(text) : "", ...options },
      controller.state.chatId
    );
    const message = normalized.message;
    const deferredCard = !fast ? message.card : null;
    if (deferredCard) delete message.card;
    ensureChatMessages(controller.state, normalized.chatId).push(message);
    if (fast) return;
    for (const char of String(text)) {
      message.text += char;
      controller.render();
      await controller.sleep(12);
    }
    if (deferredCard) {
      message.card = deferredCard;
      controller.render();
    }
  }
  function normalizeMessage(message, fallbackChatId) {
    const { chat, chatId, to, ...cleanMessage } = message || {};
    return {
      chatId: chatId || chat || to || fallbackChatId,
      message: cleanMessage
    };
  }
  async function pressButton(controller, target = {}, duration, fast) {
    if (fast) return;
    const config = typeof target === "string" ? {
      label: target
    } : { ...target };
    controller.state.pressedButton = config;
    controller.render();
    await controller.sleep(Number(config.duration ?? duration) || 650);
    controller.state.pressedButton = null;
    controller.render();
  }
  function setBanner(controller, value, body) {
    if (value === false || value == null) {
      controller.state.banner = null;
    } else if (typeof value === "string") {
      controller.state.banner = { title: value, body: body || "" };
    } else {
      controller.state.banner = value === true ? { title: "\u8D26\u53F7\u5DF2\u505C\u7528", body: "" } : value;
    }
  }

  // plugins/lark-simulator/src/data.js
  var DEFAULT_SCENARIO = {
    accounts: {
      alice: {
        name: "Alice",
        subtitle: "Product Ops",
        email: "alice@example.com",
        avatar: { text: "A", from: "#3370ff", to: "#1b4ecc" },
        chats: [
          {
            id: "assistant",
            name: "AI Assistant",
            subtitle: "Enterprise bot",
            avatar: { icon: "bot", from: "#3370ff", to: "#1b4ecc" },
            pinned: true,
            time: "14:20",
            preview: "Ready for your next request."
          }
        ]
      }
    },
    initial: {
      account: "alice",
      chat: "assistant",
      messages: {
        assistant: [
          {
            from: "bot",
            text: "Hi, I can help demonstrate a scripted Lark workflow.",
            time: "14:20"
          }
        ]
      }
    },
    script: []
  };
  function cloneScenario(value) {
    return JSON.parse(JSON.stringify(value));
  }

  // plugins/lark-simulator/src/json.js
  function readScenario(host) {
    const inline = host.querySelector(':scope > script[type="application/json"]');
    const raw = inline?.textContent?.trim();
    if (!raw) return cloneScenario(DEFAULT_SCENARIO);
    try {
      return mergeScenario(DEFAULT_SCENARIO, JSON.parse(raw));
    } catch (error) {
      host.dataset.dkLarkError = error?.message || "Invalid simulator JSON";
      return cloneScenario(DEFAULT_SCENARIO);
    }
  }
  function mergeScenario(defaults, value) {
    const scenario = cloneScenario(defaults);
    if (!value || typeof value !== "object") return scenario;
    if (value.accounts) {
      scenario.accounts = value.accounts;
      scenario.initial = defaultInitialForAccounts(value.accounts);
    }
    if (value.initial) scenario.initial = { ...scenario.initial, ...value.initial };
    if (Array.isArray(value.script)) scenario.script = value.script;
    return scenario;
  }
  function defaultInitialForAccounts(accounts) {
    const accountId = Object.keys(accounts || {})[0] || "";
    const account = accounts?.[accountId] || {};
    return {
      account: accountId,
      chat: account.botChatId || account.chats?.[0]?.id || "",
      messages: {}
    };
  }

  // plugins/lark-simulator/src/dom.js
  function h(tag, attrs = {}, children = []) {
    const element = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs || {})) {
      if (value == null || value === false) continue;
      if (key === "class") element.className = value;
      else if (key === "text") element.textContent = value;
      else if (key === "html") element.innerHTML = value;
      else if (key === "style") Object.assign(element.style, value);
      else if (key.startsWith("on") && typeof value === "function") {
        element.addEventListener(key.slice(2), value);
      } else if (value === true) {
        element.setAttribute(key, "");
      } else {
        element.setAttribute(key, value);
      }
    }
    for (const child of Array.isArray(children) ? children : [children]) {
      if (child == null) continue;
      element.append(child.nodeType ? child : document.createTextNode(String(child)));
    }
    return element;
  }
  var AVATAR_PALETTE = [
    ["#3370ff", "#1b4ecc"],
    ["#12b981", "#047857"],
    ["#f97316", "#c2410c"],
    ["#ec4899", "#be185d"],
    ["#8b5cf6", "#6d28d9"],
    ["#06b6d4", "#0e7490"],
    ["#84cc16", "#4d7c0f"],
    ["#f59e0b", "#b45309"],
    ["#64748b", "#334155"],
    ["#ef4444", "#b91c1c"]
  ];
  function icon(name) {
    const icons = {
      bot: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="8" width="14" height="10" rx="2.5"/><path d="M12 4v4M9.5 15.5h5"/><circle cx="9.5" cy="13" r="1" fill="currentColor" stroke="none"/><circle cx="14.5" cy="13" r="1" fill="currentColor" stroke="none"/></svg>',
      check: '<svg viewBox="0 0 18 18" fill="currentColor"><path d="M9 2.25a6.75 6.75 0 1 0 0 13.5 6.75 6.75 0 0 0 0-13.5Zm3.08 5.34-3.67 3.66a.7.7 0 0 1-.99 0L5.8 9.63a.7.7 0 1 1 .99-.99l1.13 1.13 3.17-3.17a.7.7 0 0 1 .99.99Z"/></svg>',
      message: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 4.5A2.5 2.5 0 0 1 5.5 2h7A2.5 2.5 0 0 1 15 4.5v5A2.5 2.5 0 0 1 12.5 12H8l-4 3v-3.2A2.5 2.5 0 0 1 3 9.5z"/></svg>',
      calendar: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.45"><rect x="3" y="4" width="12" height="11" rx="1.5"/><path d="M3 7h12M6 2.5v3M12 2.5v3"/></svg>',
      contact: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.45"><circle cx="7" cy="6" r="3"/><path d="M2.5 15c0-3 2-5 4.5-5s4.5 2 4.5 5M13 5v4M11 7h4"/></svg>',
      cut: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.45"><circle cx="5" cy="5.5" r="2"/><circle cx="5" cy="12.5" r="2"/><path d="M6.7 6.7 15 15M6.7 11.3 15 3"/></svg>',
      docs: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.45"><path d="M5 2.5h5l3 3V15a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1z"/><path d="M10 2.5v3h3M6.5 9h5M6.5 12h5"/></svg>',
      emoji: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.45"><circle cx="9" cy="9" r="6.5"/><circle cx="7" cy="8" r=".7" fill="currentColor" stroke="none"/><circle cx="11" cy="8" r=".7" fill="currentColor" stroke="none"/><path d="M6.5 11c.7 1 1.5 1.5 2.5 1.5s1.8-.5 2.5-1.5"/></svg>',
      expand: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.45"><path d="M6.5 3H3v3.5M11.5 3H15v3.5M6.5 15H3v-3.5M11.5 15H15v-3.5"/></svg>',
      panel: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.45"><path d="M4 5h10M4 9h10M4 13h7"/></svg>',
      search: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="7" cy="7" r="4.4"/><path d="m10.2 10.2 3.2 3.2"/></svg>',
      send: '<svg viewBox="0 0 18 18" fill="currentColor"><path d="M3 14.5 16 9 3 3.5v4L11 9l-8 1.5z"/></svg>',
      video: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.45"><rect x="2.5" y="5" width="10" height="8" rx="1.5"/><path d="M12.5 8 16 6v6l-3.5-2"/></svg>',
      workbench: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.45"><path d="M3 7h12v8H3zM6 7V4.5A1.5 1.5 0 0 1 7.5 3h3A1.5 1.5 0 0 1 12 4.5V7"/></svg>',
      plus: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M8 3v10M3 8h10"/></svg>',
      more: '<svg viewBox="0 0 16 16" fill="currentColor"><circle cx="4" cy="8" r="1.2"/><circle cx="8" cy="8" r="1.2"/><circle cx="12" cy="8" r="1.2"/></svg>'
    };
    return icons[name] || icons.message;
  }
  function makeAvatar(avatar = {}, className = "dk-lark-avatar") {
    const resolved = avatar || {};
    const style = avatarStyle(resolved);
    if (resolved.textColor) style.color = resolved.textColor;
    return h("div", { class: className, style, html: resolved.icon ? icon(resolved.icon) : null }, [
      resolved.icon ? null : resolved.text || "?"
    ]);
  }
  function displayText(value) {
    return String(value || "").replace(/\\n/g, "\n");
  }
  function avatarStyle(avatar) {
    if (avatar.from) {
      return {
        background: `linear-gradient(140deg, ${avatar.from}, ${avatar.to || avatar.from})`
      };
    }
    if (avatar.color) return { background: avatar.color };
    const [from, to] = AVATAR_PALETTE[hashSeed(avatar.seed || avatar.text || avatar.icon || "?")];
    return { background: `linear-gradient(140deg, ${from}, ${to})` };
  }
  function hashSeed(value) {
    let hash = 2166136261;
    for (const char of String(value || "?")) {
      hash ^= char.codePointAt(0);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0) % AVATAR_PALETTE.length;
  }

  // plugins/lark-simulator/src/render.js
  function renderSimulator(controller) {
    const host = controller.host;
    host.replaceChildren(renderWindow(controller));
    markHighlighted(host, controller.state.highlight);
    markPressedButton(host, controller.state.pressedButton);
    scrollMessages(host);
  }
  function renderWindow(controller) {
    return h("div", { class: "dk-lark-window" }, [
      h("div", { class: "dk-lark-shell" }, [
        renderAppRail(controller),
        renderConversationPanel(controller),
        renderMain(controller)
      ]),
      renderControls(controller)
    ]);
  }
  function renderAppRail(controller) {
    const account = currentAccount(controller.scenario, controller.state);
    return h("aside", { class: "dk-lark-rail" }, [
      h("div", { class: "dk-lark-traffic", "aria-hidden": "true" }, [
        h("span", { class: "red" }),
        h("span", { class: "yellow" }),
        h("span", { class: "green" })
      ]),
      h(
        "button",
        {
          class: "dk-lark-account",
          title: account.email || account.name || "account",
          "data-dk-lark-target": "account"
        },
        [
          makeAvatar(account.avatar || textAvatar(account.name), "dk-lark-account-avatar"),
          h("span", { class: "dk-lark-account-name", text: account.name || "User" })
        ]
      ),
      h("button", { class: "dk-lark-rail-round", title: "\u641C\u7D22", html: icon("search") }),
      h("button", { class: "dk-lark-rail-round", title: "\u65B0\u5EFA", html: icon("plus") }),
      h("nav", { class: "dk-lark-nav", "aria-label": "Lark navigation" }, [
        navItem("\u6D88\u606F", "message", true, "1"),
        navItem("\u65E5\u5386", "calendar"),
        navItem("\u4E91\u6587\u6863", "docs"),
        navItem("\u77E5\u8BC6\u5E93", "docs"),
        navItem("\u66F4\u591A", "more"),
        navItem("\u901A\u8BAF\u5F55", "contact"),
        navItem("\u89C6\u9891\u4F1A\u8BAE", "video"),
        navItem("\u5DE5\u4F5C\u53F0", "workbench")
      ])
    ]);
  }
  function renderConversationPanel(controller) {
    const account = currentAccount(controller.scenario, controller.state);
    return h("aside", { class: "dk-lark-sidebar" }, [
      h("header", { class: "dk-lark-sidebar-header" }, [
        h("div", { class: "dk-lark-sidebar-title" }, [
          h("span", { class: "dk-lark-sidebar-menu", html: icon("panel") }),
          h("span", { text: "\u6D88\u606F" })
        ]),
        h("div", { class: "dk-lark-workspaces" }, workspaceItems(account))
      ]),
      h("section", { class: "dk-lark-chat-list" }, [
        h(
          "div",
          { class: "dk-lark-chat-items" },
          account.chats?.map((chat) => chatItem(controller, chat))
        )
      ])
    ]);
  }
  function navItem(label, iconName, active = false, badge = "") {
    return h("button", { class: `dk-lark-nav-item${active ? " active" : ""}`, title: label }, [
      h("span", { html: icon(iconName) }),
      h("span", { text: label }),
      badge ? h("span", { class: "dk-lark-nav-badge", text: badge }) : null
    ]);
  }
  function workspaceItems(account) {
    const items = account.workspaces || [
      { text: "W", label: "Workspace", color: "#e58a2b" },
      { text: "O", label: "Operations", color: "#18b956" },
      { text: "N", label: "News", color: "#55c55a", badge: "1" },
      { text: "P", label: "Project", color: "#4185f4" }
    ];
    return items.map(
      (item) => h("button", { class: "dk-lark-workspace", title: item.label || item.text }, [
        h("span", { style: { background: item.color || "#5f9cff" }, text: item.text || "?" }),
        item.badge ? h("em", { text: item.badge }) : null
      ])
    );
  }
  function chatItem(controller, chat) {
    const active = chat.id === controller.state.chatId;
    return h(
      "button",
      {
        class: `dk-lark-chat-item${active ? " active" : ""}`,
        "data-dk-lark-chat": chat.id,
        "data-dk-lark-target": `chat:${chat.id}`,
        onclick: () => {
          controller.state.chatId = chat.id;
          controller.state.composer = "";
          controller.render();
        }
      },
      [
        makeAvatar(chat.avatar || textAvatar(chat.name), "dk-lark-chat-avatar"),
        h("span", { class: "dk-lark-chat-meta" }, [
          h("span", { class: "dk-lark-chat-row" }, [
            renderNameWithTag("span", "dk-lark-chat-name", chat.name, chat.tag),
            h("span", { class: "dk-lark-chat-time", text: chat.time || "" })
          ]),
          h("span", { class: "dk-lark-chat-preview", text: chat.preview || chat.subtitle || "" })
        ])
      ]
    );
  }
  function renderMain(controller) {
    const chat = currentChat(controller.scenario, controller.state);
    return h("main", { class: "dk-lark-main" }, [
      renderChatHeader(chat),
      renderRoomTabs(chat),
      controller.state.banner ? renderBanner(controller.state.banner) : renderAnnouncement(chat),
      renderMessages(controller),
      renderComposer(controller)
    ]);
  }
  function renderChatHeader(chat) {
    return h(
      "header",
      {
        class: "dk-lark-chat-header",
        "data-dk-lark-target": "chat-header"
      },
      [
        makeAvatar(chat.avatar || textAvatar(chat.name), "dk-lark-header-avatar"),
        h("div", { class: "dk-lark-header-text" }, [
          renderNameWithTag("div", "dk-lark-header-title", chat.name || "Chat", chat.tag),
          h("div", {
            class: "dk-lark-header-subtitle",
            text: chat.subtitle || `\u{1F465} ${chat.memberCount || "1987"} \xB7 \u7FA4\u804A`
          })
        ]),
        h("div", { class: "dk-lark-header-actions" }, [
          h("button", { title: "search", html: icon("search") }),
          h("button", { title: "video", html: icon("video") }),
          h("button", { title: "invite", html: icon("contact") }),
          h("button", { title: "calendar", html: icon("calendar") }),
          h("button", { title: "more", html: icon("more") })
        ])
      ]
    );
  }
  function renderRoomTabs(chat) {
    const tabs = chat.tabs || ["\u6D88\u606F", "\u4E91\u6587\u6863", "\u7FA4\u516C\u544A", "Pin", "\u6587\u4EF6"];
    return h("nav", { class: "dk-lark-room-tabs", "aria-label": "Chat tabs" }, [
      ...tabs.map((tab, index) => h("button", { class: index === 0 ? "active" : "", text: tab })),
      h("button", { class: "dk-lark-tab-add", html: icon("plus"), title: "add tab" })
    ]);
  }
  function renderBanner(banner) {
    return h("div", { class: "dk-lark-banner", "data-dk-lark-target": "banner" }, [
      h("strong", { text: banner.title || "\u63D0\u793A" }),
      h("span", { text: banner.body || "" })
    ]);
  }
  function renderAnnouncement(chat) {
    const announcement = chat.announcement;
    if (!announcement) return null;
    return h("section", { class: "dk-lark-announcement", "data-dk-lark-target": "announcement" }, [
      h("div", { class: "dk-lark-announcement-author" }, [
        h("span", { class: "dk-lark-announcement-icon", text: announcement.icon || "\u{1F4CC}" }),
        h("strong", { text: announcement.author || "\u7FA4\u516C\u544A" }),
        h("span", { text: announcement.meta || "" })
      ]),
      h("div", { class: "dk-lark-announcement-body", text: displayText(announcement.text) }),
      h("button", { class: "dk-lark-announcement-close", title: "close", text: "\xD7" })
    ]);
  }
  function renderMessages(controller) {
    const messages = controller.state.messages[controller.state.chatId] || [];
    return h(
      "section",
      {
        class: "dk-lark-messages",
        "data-dk-lark-target": "messages",
        onclick: (event) => {
          if (event.target.closest("button")) return;
          controller.next();
        }
      },
      messages.map((message, index) => renderMessage(controller, message, index))
    );
  }
  function renderMessage(controller, message, index) {
    if (message.type === "divider") {
      return h("div", { class: "dk-lark-divider", text: message.text || message.label || "" });
    }
    const account = currentAccount(controller.scenario, controller.state);
    const chat = currentChat(controller.scenario, controller.state);
    const fromUser = message.from === "user";
    const name = message.name || (fromUser ? account.name : chat.name);
    const tag = message.tag || (fromUser ? account.tag : chat.tag);
    const avatar = avatarForMessage(message, { account, chat, fromUser, name });
    return h(
      "article",
      {
        class: `dk-lark-message ${fromUser ? "from-user" : "from-bot"}`,
        "data-dk-lark-target": `message:${index}`
      },
      [
        makeAvatar(avatar, "dk-lark-message-avatar"),
        h("div", { class: "dk-lark-message-body" }, [
          h("div", { class: "dk-lark-message-meta" }, [
            renderNameWithTag("span", "dk-lark-message-sender", name || "", tag),
            h("time", { text: message.time || "" })
          ]),
          message.text ? h("div", { class: "dk-lark-bubble", text: displayText(message.text) }) : null,
          message.card ? renderCard(controller, message.card) : null,
          message.attachment ? h("div", { class: "dk-lark-attachment", text: message.attachment }) : null
        ])
      ]
    );
  }
  function renderNameWithTag(tagName, className, name, tag) {
    return h(tagName, { class: className }, [
      h("span", { class: "dk-lark-name-text", text: name || "" }),
      renderTag(tag)
    ]);
  }
  function renderTag(tag) {
    const normalized = normalizeTag(tag);
    if (!normalized) return null;
    return h("span", {
      class: `dk-lark-name-tag tone-${token(normalized.tone || "neutral")}`,
      text: normalized.text
    });
  }
  function normalizeTag(tag) {
    if (!tag) return null;
    if (typeof tag === "string") return { text: tag };
    const text = tag.text || tag.label || tag.name;
    return text ? { ...tag, text } : null;
  }
  function renderCard(controller, card = {}) {
    const blocks = normalizeCardBlocks(card);
    const contentBlocks = blocks.filter((block) => block.type !== "actions");
    const actionBlocks = blocks.filter((block) => block.type === "actions");
    const className = [
      "dk-lark-card-message",
      `variant-${token(card.variant || "default")}`,
      `tone-${token(card.tone || "neutral")}`,
      `density-${token(card.density || "default")}`
    ].join(" ");
    const content = card.html || card.contentHtml ? [renderCardHtml(controller, card.html || card.contentHtml)] : contentBlocks.map((block) => renderCardBlock(controller, block));
    const actions = actionBlocks.map((block) => renderCardBlock(controller, block));
    return h("section", { class: className, "data-dk-lark-target": card.target }, [
      renderCardHeader(card),
      ...content,
      ...actions
    ]);
  }
  function renderCardHeader(card) {
    const banner = normalizeCardBanner(card);
    if (banner) return renderCardBanner(banner);
    return h("div", { class: "dk-lark-card-head" }, [
      card.icon ? h("span", { class: "dk-lark-card-icon", html: icon(card.icon) }) : null,
      h("div", { class: "dk-lark-card-title-block" }, [
        h("strong", { text: card.title || "\u5361\u7247" }),
        card.subtitle ? h("span", { text: card.subtitle }) : null
      ]),
      card.badge ? h("em", { text: card.badge }) : null
    ]);
  }
  function normalizeCardBanner(card = {}) {
    if (!card.banner) return null;
    const banner = typeof card.banner === "string" ? { title: card.banner } : card.banner;
    return {
      title: banner.title || card.title || "\u5361\u7247",
      subtitle: banner.subtitle || card.subtitle || "",
      icon: banner.icon || card.icon || "check",
      tone: banner.tone || card.tone || "success"
    };
  }
  function renderCardBanner(banner) {
    return h("div", { class: `dk-lark-card-banner tone-${token(banner.tone || "success")}` }, [
      h("span", { class: "dk-lark-card-banner-icon", html: icon(banner.icon || "check") }),
      h("div", { class: "dk-lark-card-banner-copy" }, [
        h("strong", { text: banner.title || "\u5361\u7247" }),
        banner.subtitle ? h("span", { text: banner.subtitle }) : null
      ])
    ]);
  }
  function renderCardHtml(controller, value) {
    return h("div", {
      class: "dk-lark-card-custom",
      html: String(value || ""),
      onclick: (event) => clickCustomCardButton(controller, event)
    });
  }
  function normalizeCardBlocks(card = {}) {
    if (Array.isArray(card.blocks)) return card.blocks;
    const blocks = [];
    if (card.body) blocks.push({ type: "text", text: card.body });
    if (Array.isArray(card.fields)) blocks.push({ type: "fields", items: card.fields });
    if (Array.isArray(card.skills)) blocks.push({ type: "skill-grid", items: card.skills });
    if (Array.isArray(card.actions)) blocks.push({ type: "actions", items: card.actions });
    return blocks;
  }
  function renderCardBlock(controller, block = {}) {
    const type = block.type || "text";
    if (type === "text" || type === "markdown") {
      return h("p", { class: "dk-lark-card-body", text: displayText(block.text || block.body) });
    }
    if (type === "fields") {
      const fields = Array.isArray(block.items) ? block.items : [];
      return h(
        "dl",
        { class: "dk-lark-card-fields" },
        fields.map((field) => renderCardField(field))
      );
    }
    if (type === "skill-grid" || type === "skills") {
      const skills = Array.isArray(block.items) ? block.items : [];
      return h(
        "div",
        { class: "dk-lark-skill-grid" },
        skills.map((skill) => renderSkillCard(controller, skill))
      );
    }
    if (type === "actions") {
      const actions = Array.isArray(block.items) ? block.items : [];
      return h(
        "div",
        { class: "dk-lark-card-actions" },
        actions.map((action) => renderCardAction(controller, action))
      );
    }
    if (type === "divider") return h("div", { class: "dk-lark-card-divider" });
    return h("p", { class: "dk-lark-card-body", text: displayText(block.text || "") });
  }
  function renderCardField(field = {}) {
    return h("div", { class: "dk-lark-card-field" }, [
      h("dt", { text: field.label || "" }),
      h("dd", { text: displayText(field.value) })
    ]);
  }
  function renderSkillCard(controller, skill = {}) {
    const installed = skill.status === "installed";
    return h("article", { class: `dk-lark-skill-card${installed ? " installed" : ""}` }, [
      h("div", { class: "dk-lark-skill-card-head" }, [
        h("span", { html: icon(skill.icon || "docs") }),
        h("strong", { text: skill.name || "Skill" })
      ]),
      h("p", { text: skill.description || "" }),
      h("button", {
        disabled: installed,
        onclick: (event) => clickCardButton(controller, event, skill),
        text: installed ? "\u5DF2\u5B89\u88C5" : skill.action || "\u5B89\u88C5"
      })
    ]);
  }
  function renderCardAction(controller, action = {}) {
    const state = action.state || "";
    return h("button", {
      class: [action.primary ? "primary" : action.style || "", state ? `state-${token(state)}` : ""].filter(Boolean).join(" "),
      disabled: action.disabled || state === "disabled",
      onclick: (event) => clickCardButton(controller, event, action),
      text: action.label || "\u786E\u8BA4"
    });
  }
  function clickCustomCardButton(controller, event) {
    const button = event.target.closest("button[data-dk-lark-action], button[data-dk-lark-advance]");
    if (!button) return;
    const dataset = button.dataset;
    clickCardButton(
      controller,
      event,
      {
        advance: dataset.dkLarkAdvance !== "false",
        instant: dataset.dkLarkInstant === "true",
        pressDuration: dataset.dkLarkPressDuration
      },
      button
    );
  }
  async function clickCardButton(controller, event, config = {}, targetButton = null) {
    event.preventDefault();
    event.stopPropagation();
    const button = targetButton || event.currentTarget;
    if (button.disabled) return;
    button.classList.add("dk-lark-button-pressed");
    await controller.sleep(Number(config.pressDuration) || 220);
    if (config.advance === false) {
      button.classList.remove("dk-lark-button-pressed");
      return;
    }
    await controller.next({ instant: config.instant === true });
  }
  function token(value) {
    return String(value || "default").trim().toLowerCase().replace(/[^a-z0-9_-]+/g, "-");
  }
  function avatarForMessage(message, context) {
    if (message.avatar) return message.avatar;
    if (context.fromUser) return context.account.avatar || textAvatar(context.name);
    if (isBotMessage(message)) {
      return { icon: "bot", seed: context.name || message.name || message.from };
    }
    return textAvatar(context.name);
  }
  function isBotMessage(message) {
    return ["ai", "bot", "assistant"].includes(String(message.from || "").toLowerCase());
  }
  function textAvatar(name) {
    return {
      text: String(name || "?").trim().slice(0, 1) || "?",
      seed: name
    };
  }
  function renderComposer(controller) {
    const active = controller.state.composer.trim().length > 0;
    return h("footer", { class: "dk-lark-composer", "data-dk-lark-target": "composer" }, [
      h("div", {
        class: "dk-lark-composer-input",
        text: controller.state.composer || "",
        "data-placeholder": "\u8F93\u5165\u6D88\u606F"
      }),
      h("div", { class: "dk-lark-composer-tools" }, [
        h("button", { title: "format", text: "Aa" }),
        h("button", { title: "emoji", html: icon("emoji") }),
        h("button", { title: "mention", text: "@" }),
        h("button", { title: "cut", html: icon("cut") }),
        h("button", { title: "add", html: icon("plus") }),
        h("button", { title: "fullscreen", html: icon("expand") }),
        h("button", {
          class: active ? "dk-lark-send active" : "dk-lark-send",
          title: "send",
          html: icon("send")
        })
      ])
    ]);
  }
  function renderControls(controller) {
    const total = controller.state.script.length;
    const current = Math.max(0, controller.state.stepIndex + 1);
    return h("div", { class: "dk-lark-controls", onclick: (event) => event.stopPropagation() }, [
      h("button", {
        class: "dk-lark-control-prev",
        disabled: controller.state.stepIndex < 0,
        onclick: () => controller.prev(),
        text: "\u4E0A\u4E00\u6B65"
      }),
      h("span", { text: total ? `${current}/${total}` : "0/0" }),
      h("button", {
        class: "dk-lark-control-next",
        disabled: controller.state.stepIndex >= total - 1,
        onclick: () => controller.next(),
        text: "\u4E0B\u4E00\u6B65"
      })
    ]);
  }
  function markHighlighted(host, target) {
    if (!target) return;
    host.querySelectorAll(`[data-dk-lark-target="${target}"]`).forEach((element) => {
      element.classList.add("dk-lark-highlight");
    });
  }
  function markPressedButton(host, target) {
    if (!target) return;
    const config = typeof target === "string" ? { label: target } : target;
    for (const button of host.querySelectorAll(".dk-lark-card-message button")) {
      if (matchesPressedButton(button, config)) button.classList.add("dk-lark-button-pressed");
    }
  }
  function matchesPressedButton(button, config = {}) {
    const id = String(config.id || config.target || "").trim();
    const label = String(config.label || "").trim();
    return id && (button.dataset.dkLarkButton === id || button.dataset.dkLarkId === id || button.dataset.dkLarkAction === id || button.getAttribute("data-dk-lark-target") === id) || label && button.textContent.trim() === label;
  }
  function scrollMessages(host) {
    requestAnimationFrame(() => {
      const messages = host.querySelector(".dk-lark-messages");
      if (messages) messages.scrollTop = messages.scrollHeight;
    });
  }

  // plugins/lark-simulator/src/styles/base.js
  var larkBaseStyles = `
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

  // plugins/lark-simulator/src/styles/chat.js
  var larkChatStyles = `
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

  // plugins/lark-simulator/src/styles/chrome.js
  var larkChromeStyles = `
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

  // plugins/lark-simulator/src/styles/layout.js
  var larkLayoutStyles = `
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

  // plugins/lark-simulator/src/styles/responsive.js
  var larkResponsiveStyles = `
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

  // plugins/lark-simulator/src/styles/index.js
  var larkSimulatorStyles = [
    larkBaseStyles,
    larkChromeStyles,
    larkLayoutStyles,
    larkChatStyles,
    larkResponsiveStyles
  ].join("\n");

  // plugins/lark-simulator/src/lark-simulator.js
  var DKLarkSimulator = class extends HTMLElement {
    static get observedAttributes() {
      return ["step"];
    }
    connectedCallback() {
      if (this._dkLarkInitQueued) return;
      this._dkLarkInitQueued = true;
      setTimeout(() => {
        this._dkLarkInitQueued = false;
        if (this.isConnected) this.init();
      }, 0);
    }
    init() {
      if (this._dkLarkReady) return;
      this._dkLarkReady = true;
      this.host = this;
      this.scenario = readScenario(this);
      this.state = createRuntimeState(this.scenario);
      this.render();
      if (this.hasAttribute("step")) this.gotoStep(this.getAttribute("step"), { instant: true });
      if (this.hasAttribute("autoplay")) this.play();
    }
    attributeChangedCallback(name, oldValue, value) {
      if (!this._dkLarkReady || oldValue === value) return;
      if (name === "step") this.gotoStep(value, { instant: true });
    }
    render() {
      renderSimulator(this);
    }
    async gotoStep(step, options = {}) {
      const index = clampStep(this.state.script, step);
      await runScriptToStep(this, index, { instant: options.instant !== false });
    }
    async next(options = {}) {
      const target = clampStep(this.state.script, this.state.stepIndex + 1);
      if (target <= this.state.stepIndex) return;
      this.state.stepIndex = target;
      await runStep(this, this.state.script[target], { instant: Boolean(options.instant) });
      this.render();
    }
    async prev() {
      await this.gotoStep(Math.max(0, this.state.stepIndex - 1), { instant: true });
    }
    async restart() {
      this.state = createRuntimeState(this.scenario);
      this.render();
    }
    async play() {
      while (this.state.stepIndex < this.state.script.length - 1) {
        await this.next();
      }
    }
    async highlight(target, duration = 900, fast = false) {
      this.state.highlight = String(target || "");
      this.render();
      if (!fast && duration !== false) await this.sleep(Number(duration) || 900);
      this.state.highlight = null;
      this.render();
    }
    sleep(ms) {
      return new Promise((resolve) => setTimeout(resolve, Math.max(0, ms)));
    }
  };
  var larkSimulatorSchema = {
    "dk-lark-simulator": {
      description: "Scripted Lark-style UI simulator. Authors provide JSON state and action scripts; runtime owns responsive desktop/mobile rendering.",
      attributes: {
        device: ["auto", "desktop", "mobile"],
        appearance: ["auto", "light", "dark"],
        step: "integer",
        autoplay: "boolean"
      },
      children: ["json"]
    }
  };
  function clampStep(script, value) {
    if (!script.length) return -1;
    return Math.max(0, Math.min(script.length - 1, Number(value) || 0));
  }

  // plugins/lark-simulator/src/index.js
  var selectableTargets = [
    "dk-lark-simulator",
    "dk-lark-simulator .dk-lark-rail",
    "dk-lark-simulator .dk-lark-account",
    "dk-lark-simulator .dk-lark-nav-item",
    "dk-lark-simulator .dk-lark-sidebar",
    "dk-lark-simulator .dk-lark-workspace",
    "dk-lark-simulator .dk-lark-chat-item",
    "dk-lark-simulator .dk-lark-chat-header",
    "dk-lark-simulator .dk-lark-room-tabs",
    "dk-lark-simulator .dk-lark-announcement",
    "dk-lark-simulator .dk-lark-banner",
    "dk-lark-simulator .dk-lark-messages",
    "dk-lark-simulator .dk-lark-message",
    "dk-lark-simulator .dk-lark-bubble",
    "dk-lark-simulator .dk-lark-card-message",
    "dk-lark-simulator .dk-lark-card-custom *",
    "dk-lark-simulator .dk-lark-attachment",
    "dk-lark-simulator .dk-lark-composer"
  ];
  function createLarkSimulatorPlugin(version) {
    return {
      name: "lark-simulator",
      version,
      kind: "component",
      elements: {
        "dk-lark-simulator": DKLarkSimulator
      },
      selectable: selectableTargets,
      styles: {
        id: "simulator",
        css: larkSimulatorStyles
      },
      schema: {
        elements: larkSimulatorSchema
      },
      meta: {
        templates: ["lark-chat-script"],
        actions: [
          "account",
          "focus",
          "chat",
          "createChat",
          "createBot",
          "msg",
          "type",
          "send",
          "reply",
          "pressButton",
          "clickButton",
          "banner",
          "highlight",
          "wait"
        ]
      }
    };
  }

  // plugins/theme-paper-ink/src/index.js
  var paperInkThemeStyles = `
  dk-deck[theme="paper-ink"] {
    --dk-deck-bg: #efe8dc;
    --dk-deck-background:
      linear-gradient(rgba(39, 31, 24, 0.035) 1px, transparent 1px),
      linear-gradient(90deg, rgba(39, 31, 24, 0.026) 1px, transparent 1px),
      linear-gradient(135deg, #f7f1e7 0%, #eadfce 100%);
    --dk-slide-bg: #fffaf0;
    --dk-slide-surface:
      linear-gradient(180deg, rgba(255, 253, 248, 0.96), rgba(250, 243, 232, 0.98)),
      var(--dk-slide-bg);
    --dk-slide-solid-surface: #fffaf0;
    --dk-slide-overlay:
      linear-gradient(rgba(39, 31, 24, 0.04) 1px, transparent 1px);
    --dk-slide-overlay-size: 100% 22px;
    --dk-slide-overlay-opacity: 0.72;
    --dk-slide-strip: linear-gradient(90deg, #2a2119, var(--dk-accent), var(--dk-accent-2));
    --dk-slide-ink: #231c16;
    --dk-muted: #74685d;
    --dk-border: rgba(66, 52, 40, 0.18);
    --dk-slide-border: rgba(66, 52, 40, 0.22);
    --dk-accent: #b42318;
    --dk-accent-2: #9a6a1f;
    --dk-danger: #9f1d1d;
    --dk-danger-soft: rgba(159, 29, 29, 0.1);
    --dk-danger-line: rgba(159, 29, 29, 0.34);
    --dk-panel-surface: rgba(255, 253, 248, 0.78);
    --dk-panel-surface-muted: rgba(238, 226, 210, 0.72);
    --dk-panel-surface-accent:
      linear-gradient(135deg, rgba(180, 35, 24, 0.1), rgba(255, 253, 248, 0.84));
    --dk-panel-surface-strong:
      linear-gradient(135deg, #2a2119, #473524 62%, #6d3b24);
    --dk-panel-ink-strong: #fffaf0;
    --dk-panel-border: rgba(180, 35, 24, 0.22);
    --dk-panel-shadow: 0 18px 46px rgba(66, 52, 40, 0.14);
    --dk-code-bg: #2a2119;
    --dk-code-ink: #fff4df;
    --dk-inline-code-bg: rgba(180, 35, 24, 0.1);
    --dk-quote-surface: rgba(154, 106, 31, 0.1);
    --dk-table-surface: rgba(255, 253, 248, 0.72);
    --dk-table-header-surface: rgba(180, 35, 24, 0.12);
    --dk-shadow: 0 30px 80px rgba(66, 52, 40, 0.2);
    --dk-radius: 6px;
    --dk-deck-pad: clamp(12px, 2vw, 28px);
    --dk-stage-vh: 100vh;
    --dk-stage-aspect: 16 / 9;
    --dk-stage-fit-width: 16;
    --dk-stage-fit-height: 9;
    --dk-slide-pad: clamp(30px, 5cqw, 72px);
    --dk-slide-gap: clamp(14px, 2cqw, 28px);
    --dk-grid-gap: clamp(14px, 2cqw, 28px);
    --dk-grid-gap-sm: clamp(8px, 1.2cqw, 16px);
    --dk-grid-gap-lg: clamp(20px, 3cqw, 40px);
    --dk-stack-gap: clamp(10px, 1.5cqw, 22px);
    --dk-stack-gap-sm: clamp(6px, 1cqw, 14px);
    --dk-stack-gap-lg: clamp(18px, 2.4cqw, 34px);
    --dk-region-pad: clamp(14px, 2cqw, 28px);
    --dk-title-size: clamp(42px, 7.2cqw, 104px);
    --dk-title-size-tablet: clamp(34px, 6.3cqw, 68px);
    --dk-title-size-phone: clamp(28px, 7cqw, 42px);
    --dk-subtitle-size: clamp(17px, 1.85cqw, 28px);
    --dk-subtitle-size-tablet: clamp(14px, 1.8cqw, 20px);
    --dk-subtitle-size-phone: clamp(12px, 3.4cqw, 16px);
    --dk-heading-size: clamp(28px, 3.8cqw, 56px);
    --dk-heading-size-tablet: clamp(22px, 3.4cqw, 38px);
    --dk-heading-size-phone: clamp(18px, 5.2cqw, 26px);
    --dk-heading-3-size: clamp(22px, 2.7cqw, 38px);
    --dk-heading-3-size-tablet: clamp(18px, 2.6cqw, 28px);
    --dk-heading-3-size-phone: clamp(15px, 4.2cqw, 20px);
    --dk-heading-4-size: clamp(18px, 2cqw, 27px);
    --dk-heading-4-size-tablet: clamp(15px, 2.1cqw, 22px);
    --dk-heading-4-size-phone: clamp(13px, 3.6cqw, 17px);
    --dk-text-size: clamp(17px, 1.58cqw, 24px);
    --dk-text-size-tablet: clamp(13px, 1.5cqw, 18px);
    --dk-text-size-phone: clamp(11px, 3.1cqw, 14px);
    --dk-item-size: clamp(17px, 1.52cqw, 24px);
    --dk-item-size-tablet: clamp(13px, 1.45cqw, 18px);
    --dk-item-size-phone: clamp(11px, 3cqw, 14px);
    --dk-code-size: clamp(13px, 1.2cqw, 18px);
    --dk-code-size-tablet: clamp(11px, 1.16cqw, 15px);
    --dk-code-size-phone: clamp(10px, 2.7cqw, 12px);
    --dk-quote-size: clamp(24px, 3.1cqw, 46px);
    --dk-quote-size-tablet: clamp(18px, 2.7cqw, 30px);
    --dk-quote-size-phone: clamp(15px, 4.2cqw, 20px);
    --dk-cell-size: clamp(13px, 1.18cqw, 18px);
    --dk-cell-size-tablet: clamp(11px, 1.1cqw, 15px);
    --dk-cell-size-phone: clamp(10px, 2.6cqw, 12px);
    --dk-font-display: "Cormorant Garamond", "Iowan Old Style", Georgia, serif;
    --dk-font-body: "Source Serif 4", Georgia, "Times New Roman", serif;
    --dk-font-mono: "SFMono-Regular", Consolas, "Liberation Mono", monospace;
    --dk-title-prefix: "";
    --dk-heading-prefix: "";
    --dk-flow-arrow-head: clamp(8px, 0.8cqw, 13px);
    --dk-flow-connector-thickness: clamp(7px, 0.72cqw, 11px);
    --dk-flow-connector-color: rgba(154, 106, 31, 0.68);
    --dk-flow-connector-fade: rgba(154, 106, 31, 0.12);
    --dk-flow-connector-bg-horizontal: linear-gradient(
      90deg,
      var(--dk-flow-connector-color),
      var(--dk-flow-connector-fade)
    );
    --dk-flow-connector-bg-vertical: linear-gradient(
      180deg,
      var(--dk-flow-connector-color),
      var(--dk-flow-connector-fade)
    );
    --dk-flow-connector-radius: 2px;
    --dk-flow-connector-opacity: 0.78;
  }

  dk-deck[theme="paper-ink"] dk-title,
  dk-deck[theme="paper-ink"] dk-heading {
    font-family: var(--dk-font-display);
    font-weight: 700;
  }

  dk-deck[theme="paper-ink"] dk-code {
    border-color: rgba(42, 33, 25, 0.2);
  }

  dk-deck[theme="paper-ink"] dk-region[frame][tone="accent"] {
    --dk-region-border: rgba(180, 35, 24, 0.34);
  }

  dk-deck[theme="paper-ink"] dk-region[frame][tone="strong"] {
    color: var(--dk-panel-ink-strong);
    --dk-region-border: rgba(154, 106, 31, 0.36);
    --dk-region-accent: #e2b75d;
  }

  dk-deck[theme="paper-ink"] dk-region[frame][tone="strong"] dk-text,
  dk-deck[theme="paper-ink"] dk-region[frame][tone="strong"] dk-subtitle {
    color: rgba(255, 250, 240, 0.82);
  }

  dk-deck[theme="paper-ink"] dk-list[marker="status"] dk-item[tone="success"] {
    --dk-item-marker-bg: rgba(180, 35, 24, 0.1);
    --dk-item-marker-ink: var(--dk-accent);
    --dk-item-marker-border: rgba(180, 35, 24, 0.28);
  }

  dk-deck[theme="paper-ink"] dk-flow-step[tone="accent"] {
    --dk-flow-step-surface: rgba(180, 35, 24, 0.09);
    --dk-flow-step-border: rgba(180, 35, 24, 0.28);
  }

  dk-deck[theme="paper-ink"] dk-flow-step[emphasis],
  dk-deck[theme="paper-ink"] dk-flow-step[tone="strong"] {
    --dk-flow-step-accent: var(--dk-accent-2);
    --dk-flow-step-border: rgba(154, 106, 31, 0.36);
    --dk-flow-step-surface: rgba(154, 106, 31, 0.12);
  }

  dk-deck[theme="paper-ink"] dk-pyramid-level[tone="accent"] {
    --dk-pyramid-level-border: rgba(180, 35, 24, 0.32);
    --dk-pyramid-level-surface: rgba(180, 35, 24, 0.1);
  }

  dk-deck[theme="paper-ink"] dk-pyramid-level[tone="strong"],
  dk-deck[theme="paper-ink"] dk-pyramid-level[emphasis] {
    --dk-pyramid-level-border: rgba(154, 106, 31, 0.36);
    --dk-pyramid-level-surface: rgba(154, 106, 31, 0.14);
  }
`;
  function createPaperInkThemePlugin(version) {
    return {
      name: "theme:paper-ink",
      version,
      kind: "theme",
      themes: ["paper-ink"],
      colorScheme: "light",
      styles: {
        id: "tokens",
        css: paperInkThemeStyles
      }
    };
  }

  // plugins/theme-terminal-green/src/index.js
  var terminalGreenThemeStyles = `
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
  function createTerminalGreenThemePlugin(version) {
    return {
      name: "theme:terminal-green",
      version,
      kind: "theme",
      themes: ["terminal-green"],
      colorScheme: "dark",
      styles: {
        id: "tokens",
        css: terminalGreenThemeStyles
      }
    };
  }

  // packages/runtime-standard/src/plugin-registry.js
  var PLUGIN_NAME_PATTERN = /^[a-z0-9][a-z0-9-:.]*$/;
  var ELEMENT_PREFIX_PATTERN = /^[a-z0-9][a-z0-9-]*-$/;
  var COLOR_SCHEMES = /* @__PURE__ */ new Set(["dark", "light"]);
  var RESERVED_META_KEYS = /* @__PURE__ */ new Set(["builtin", "official", "trusted"]);
  function createPluginRegistry(environment = {}, options = {}) {
    const env = resolveEnvironment(environment);
    const officialPluginNames = new Set(options.officialPluginNames || []);
    const officialElementPrefix = options.officialElementPrefix || "dk-";
    const plugins = /* @__PURE__ */ new Map();
    const elementOwners = /* @__PURE__ */ new Map();
    const selectableSelectors = /* @__PURE__ */ new Set();
    const themeOwners = /* @__PURE__ */ new Map();
    const themeColorSchemes = /* @__PURE__ */ new Map();
    function registerPlugin(plugin) {
      const record = normalizePlugin(plugin, { trusted: false });
      assertCanRegister(record);
      assertPublicPluginPolicy(record);
      return applyRegistration(record);
    }
    function registerBuiltInPlugin(plugin) {
      const record = normalizePlugin(plugin, { trusted: true });
      if (!officialPluginNames.has(record.name)) {
        throw new Error(`Built-in Decknow plugin "${record.name}" is not in the official allowlist.`);
      }
      assertCanRegister(record);
      return applyRegistration(record);
    }
    function applyRegistration(record) {
      for (const [name, klass] of Object.entries(record.elements)) {
        registerElement(name, klass, record.name);
      }
      for (const selector of record.selectable) {
        selectableSelectors.add(selector);
      }
      for (const theme of record.themes) {
        if (themeOwners.has(theme)) {
          throw new Error(
            `Decknow theme "${theme}" is already provided by plugin "${themeOwners.get(theme)}".`
          );
        }
        themeOwners.set(theme, record.name);
        if (record.colorScheme) themeColorSchemes.set(theme, record.colorScheme);
      }
      const styleIds = injectPluginStyles(record);
      record.styleIds = styleIds;
      plugins.set(record.name, record);
      return pluginSummary(record);
    }
    function assertCanRegister(record) {
      if (plugins.has(record.name)) {
        throw new Error(`Decknow plugin "${record.name}" is already registered.`);
      }
      for (const [name, klass] of Object.entries(record.elements)) {
        if (!name.includes("-")) {
          throw new Error(
            `Custom element "${name}" from plugin "${record.name}" must include a hyphen.`
          );
        }
        if (typeof klass !== "function") {
          throw new Error(
            `Custom element "${name}" from plugin "${record.name}" must be a constructor.`
          );
        }
        if (elementOwners.has(name)) {
          throw new Error(
            `Custom element "${name}" is already registered by plugin "${elementOwners.get(name)}".`
          );
        }
        if (env.customElements?.get(name)) {
          throw new Error(`Custom element "${name}" is already defined outside Decknow plugins.`);
        }
      }
      for (const theme of record.themes) {
        if (themeOwners.has(theme)) {
          throw new Error(
            `Decknow theme "${theme}" is already provided by plugin "${themeOwners.get(theme)}".`
          );
        }
      }
    }
    function assertPublicPluginPolicy(record) {
      const elementNames = Object.keys(record.elements);
      if (!elementNames.length) return;
      if (!record.elementPrefix) {
        throw new Error(`Plugin "${record.name}" must declare elementPrefix for public elements.`);
      }
      if (!ELEMENT_PREFIX_PATTERN.test(record.elementPrefix)) {
        throw new Error(
          `Plugin "${record.name}" has invalid elementPrefix "${record.elementPrefix}". It must be a lowercase custom-element prefix ending with "-".`
        );
      }
      if (record.elementPrefix === officialElementPrefix) {
        throw new Error(
          `Plugin "${record.name}" cannot use reserved Decknow element prefix "${officialElementPrefix}".`
        );
      }
      for (const name of elementNames) {
        if (name.startsWith(officialElementPrefix)) {
          throw new Error(
            `Plugin "${record.name}" cannot register official Decknow element "${name}".`
          );
        }
        if (!name.startsWith(record.elementPrefix)) {
          throw new Error(
            `Plugin "${record.name}" element "${name}" must use declared prefix "${record.elementPrefix}".`
          );
        }
      }
    }
    function registerElement(name, klass, pluginName) {
      env.customElements?.define(name, klass);
      elementOwners.set(name, pluginName);
    }
    function injectPluginStyles(record) {
      if (!record.styles.length || !env.document) return [];
      const ids = [];
      const host = env.document.head || env.document.documentElement;
      for (const styleEntry of record.styles) {
        const id = pluginStyleId(record.name, styleEntry.id);
        ids.push(id);
        if (env.document.getElementById(id)) continue;
        const style = env.document.createElement("style");
        style.id = id;
        style.dataset.dkPlugin = record.name;
        style.textContent = styleEntry.css;
        host.appendChild(style);
      }
      return ids;
    }
    function getPlugin(name) {
      const record = plugins.get(name);
      return record ? pluginSummary(record) : null;
    }
    function getPlugins() {
      return Array.from(plugins.values(), pluginSummary);
    }
    function getSelectableSelectors() {
      return Array.from(selectableSelectors);
    }
    function getElementNames() {
      return Array.from(elementOwners.keys());
    }
    function getThemeNames() {
      return Array.from(themeOwners.keys());
    }
    function getThemeColorScheme(themeName) {
      return themeColorSchemes.get(themeName) || null;
    }
    function getManifest() {
      return {
        plugins: getPlugins(),
        elements: getElementNames(),
        selectable: getSelectableSelectors(),
        themes: getThemeNames(),
        themeColorSchemes: Object.fromEntries(themeColorSchemes)
      };
    }
    return {
      registerPlugin,
      registerBuiltInPlugin,
      getPlugin,
      getPlugins,
      getSelectableSelectors,
      getElementNames,
      getThemeNames,
      getThemeColorScheme,
      getManifest
    };
  }
  function normalizePlugin(plugin, options = {}) {
    if (!plugin || typeof plugin !== "object") {
      throw new Error("Decknow plugin must be an object.");
    }
    if (!plugin.name || typeof plugin.name !== "string") {
      throw new Error("Decknow plugin requires a string name.");
    }
    if (!PLUGIN_NAME_PATTERN.test(plugin.name)) {
      throw new Error(
        `Decknow plugin name "${plugin.name}" must use lowercase letters, numbers, hyphens, colons, or dots.`
      );
    }
    const elements = normalizeElements(plugin.elements);
    const colorScheme = normalizeColorScheme(plugin.colorScheme);
    return {
      name: plugin.name,
      version: plugin.version || "0.0.0",
      kind: plugin.kind || "component",
      trusted: Boolean(options.trusted),
      elementPrefix: plugin.elementPrefix || null,
      elements,
      selectable: normalizeStringList(plugin.selectable, Object.keys(elements)),
      themes: normalizeStringList(plugin.themes, []),
      colorScheme,
      styles: normalizeStyles(plugin.styles),
      schema: plugin.schema || null,
      meta: sanitizeMeta(plugin.meta)
    };
  }
  function normalizeElements(elements = {}) {
    if (Array.isArray(elements)) {
      return Object.fromEntries(elements);
    }
    if (!elements || typeof elements !== "object") return {};
    return { ...elements };
  }
  function normalizeStyles(styles) {
    if (!styles) return [];
    const entries = Array.isArray(styles) ? styles : [styles];
    return entries.map((entry, index) => {
      if (typeof entry === "string")
        return { id: index === 0 ? "default" : String(index), css: entry };
      if (!entry || typeof entry !== "object") return null;
      return {
        id: entry.id || (index === 0 ? "default" : String(index)),
        css: String(entry.css || "")
      };
    }).filter((entry) => entry?.css);
  }
  function normalizeStringList(value, fallback) {
    if (value === void 0 || value === null) return [...fallback];
    if (Array.isArray(value)) return value.map(String).filter(Boolean);
    if (typeof value === "object") return Object.keys(value);
    return [String(value)].filter(Boolean);
  }
  function normalizeColorScheme(value) {
    if (value === void 0 || value === null || value === "") return null;
    const scheme = String(value).toLowerCase();
    if (!COLOR_SCHEMES.has(scheme)) {
      throw new Error('Decknow plugin colorScheme must be "dark" or "light".');
    }
    return scheme;
  }
  function sanitizeMeta(meta) {
    if (!meta || typeof meta !== "object" || Array.isArray(meta)) return {};
    return Object.fromEntries(Object.entries(meta).filter(([key]) => !RESERVED_META_KEYS.has(key)));
  }
  function pluginSummary(record) {
    return {
      name: record.name,
      version: record.version,
      kind: record.kind,
      trusted: record.trusted,
      elementPrefix: record.elementPrefix,
      elements: Object.keys(record.elements),
      selectable: [...record.selectable],
      themes: [...record.themes],
      colorScheme: record.colorScheme,
      styleIds: [...record.styleIds || []],
      schema: record.schema,
      meta: record.meta
    };
  }
  function pluginStyleId(pluginName, styleId) {
    return `decknow-plugin-${safeId(pluginName)}-${safeId(styleId || "default")}-styles`;
  }
  function safeId(value) {
    return String(value).replace(/[^a-zA-Z0-9_-]/g, "-");
  }
  function resolveEnvironment(environment) {
    return {
      document: environment.document || globalThis.document,
      customElements: environment.customElements || globalThis.customElements
    };
  }

  // packages/runtime-standard/src/decknow.js
  var DECKNOW_VERSION = "0.0.1";
  var RUNTIME_KEY = "__DECKNOW__";
  var runtimeState = {
    decks: [],
    activeDeck: null,
    resolveReady: null
  };
  var runtimeReady = new Promise((resolve) => {
    runtimeState.resolveReady = resolve;
  });
  var pluginRegistry = createPluginRegistry(
    {},
    {
      officialPluginNames: [
        "core",
        "theme:terminal-green",
        "theme:paper-ink",
        "diagram-basic",
        "lark-simulator"
      ]
    }
  );
  function isDebugEnabled() {
    return new URLSearchParams(window.location.search).has("debug") || window.location.hash.includes("debug=1") || window.localStorage?.getItem("decknow:debug") === "1" || document.querySelector("dk-deck[debug]") !== null;
  }
  function formatDebugValue(value) {
    if (typeof value === "string") return value;
    try {
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  }
  function appendDebugLine(...args) {
    const panel = document.getElementById("decknow-debug-panel");
    if (!panel) return;
    const line = document.createElement("div");
    line.textContent = args.map(formatDebugValue).join(" ");
    panel.appendChild(line);
    while (panel.childNodes.length > 18) panel.removeChild(panel.firstChild);
    panel.scrollTop = panel.scrollHeight;
  }
  function debugLog(...args) {
    if (!isDebugEnabled()) return;
    window.__DECKNOW_DEBUG__ ||= [];
    window.__DECKNOW_DEBUG__.push(args);
    console.debug("[decknow]", ...args);
    appendDebugLine("[decknow]", ...args);
  }
  function exportDebugText() {
    return JSON.stringify(
      {
        debug: window.__DECKNOW_DEBUG__ || [],
        state: window.__DECKNOW__?.screenshotState?.() || null,
        url: window.location.href,
        userAgent: navigator.userAgent
      },
      null,
      2
    );
  }
  window.__DECKNOW_DEBUG_TEXT__ = exportDebugText;
  window.__DECKNOW_COPY_DEBUG__ = async () => {
    const text = exportDebugText();
    await navigator.clipboard?.writeText(text);
    return text;
  };
  function canUseHistoryState() {
    return window.location.protocol !== "file:";
  }
  function createRuntimeApi() {
    return {
      version: DECKNOW_VERSION,
      ready: runtimeReady,
      get decks() {
        return runtimeState.decks;
      },
      get activeDeck() {
        return runtimeState.activeDeck;
      },
      getSlideCount() {
        return runtimeState.activeDeck?.getSlideCount() ?? 0;
      },
      goToSlide(index) {
        return runtimeState.activeDeck?.goToSlide(index) ?? Promise.resolve();
      },
      setStep(step) {
        return runtimeState.activeDeck?.setStep(step) ?? Promise.resolve();
      },
      screenshotState() {
        return runtimeState.activeDeck?.screenshotState() ?? null;
      },
      registerPlugin(plugin) {
        return pluginRegistry.registerPlugin(plugin);
      },
      getPlugin(name) {
        return pluginRegistry.getPlugin(name);
      },
      getPlugins() {
        return pluginRegistry.getPlugins();
      },
      getSelectableSelectors() {
        return pluginRegistry.getSelectableSelectors();
      },
      getThemeColorScheme(themeName) {
        return pluginRegistry.getThemeColorScheme(themeName);
      },
      getColorScheme() {
        return runtimeState.activeDeck?.getColorScheme?.() || "dark";
      },
      getRuntimeManifest() {
        return pluginRegistry.getManifest();
      }
    };
  }
  if (!window[RUNTIME_KEY]) {
    window[RUNTIME_KEY] = createRuntimeApi();
  }
  var coreRuntimeStyles = `
    html,
    body {
      height: 100%;
      min-height: 100%;
      margin: 0;
      overflow: hidden;
    }

    body {
      background: var(--dk-deck-bg);
      overscroll-behavior: none;
    }

    @supports (height: 100svh) {
      dk-deck,
      dk-deck[theme] {
        --dk-stage-vh: 100svh;
      }
    }

    @supports (height: 100dvh) {
      dk-deck,
      dk-deck[theme] {
        --dk-stage-vh: 100dvh;
      }
    }

    dk-deck {
      width: 100%;
      min-height: var(--dk-stage-vh);
      height: var(--dk-stage-vh);
      display: grid;
      place-items: center;
      position: relative;
      padding: var(--dk-deck-pad);
      box-sizing: border-box;
      overflow: hidden;
      background: var(--dk-deck-background);
      font-family: var(--dk-font-body);
      color: var(--dk-slide-ink);
      outline: none;
      user-select: text;
      -webkit-user-select: text;
      overscroll-behavior: none;
      touch-action: none;
    }

    dk-slide {
      width: min(
        calc(100vw - var(--dk-deck-pad) - var(--dk-deck-pad)),
        calc(
          (var(--dk-stage-vh) - var(--dk-deck-pad) - var(--dk-deck-pad)) *
          var(--dk-stage-fit-width) /
          var(--dk-stage-fit-height)
        )
      );
      max-height: calc(var(--dk-stage-vh) - var(--dk-deck-pad) - var(--dk-deck-pad));
      aspect-ratio: var(--dk-stage-aspect);
      display: none;
      flex-direction: column;
      justify-content: center;
      gap: var(--dk-slide-gap);
      box-sizing: border-box;
      overflow: hidden;
      position: relative;
      isolation: isolate;
      container-name: dk-slide;
      container-type: size;
      padding: var(--dk-slide-pad);
      background: var(--dk-slide-surface);
      color: var(--dk-slide-ink);
      border: 1px solid var(--dk-slide-border);
      border-radius: var(--dk-radius);
      box-shadow: var(--dk-shadow);
      user-select: text;
      -webkit-user-select: text;
    }

    @media (max-width: 1180px) {
      dk-deck,
      dk-deck[theme] {
        --dk-deck-pad: clamp(10px, 2vw, 22px);
      }
    }

    @media (max-width: 820px) and (orientation: portrait) {
      dk-deck,
      dk-deck[theme] {
        --dk-deck-pad: clamp(10px, 2vw, 16px);
      }
    }

    @media (min-width: 641px) and (orientation: portrait) {
      dk-deck,
      dk-deck[theme] {
        --dk-deck-pad: clamp(14px, 2.2vw, 24px);
        --dk-stage-aspect: 3 / 4;
        --dk-stage-fit-width: 3;
        --dk-stage-fit-height: 4;
      }
    }

    @media (min-width: 900px) and (orientation: landscape) and (max-aspect-ratio: 1.45) {
      dk-deck,
      dk-deck[theme] {
        --dk-deck-pad: clamp(14px, 2.2vw, 24px);
        --dk-stage-aspect: 4 / 3;
        --dk-stage-fit-width: 4;
        --dk-stage-fit-height: 3;
      }
    }

    dk-slide[surface="none"] {
      --dk-slide-surface: transparent;
      --dk-slide-border: transparent;
      --dk-shadow: none;
      --dk-slide-overlay-opacity: 0;
      --dk-slide-strip: transparent;
    }

    dk-slide[surface="solid"] {
      --dk-slide-surface: var(--dk-slide-solid-surface);
    }

    dk-slide[data-active="true"] {
      display: flex;
    }

    dk-slide::before {
      content: "";
      position: absolute;
      inset: 0;
      border: 1px solid var(--dk-border);
      border-radius: calc(var(--dk-radius) - 1px);
      background-image: var(--dk-slide-overlay);
      background-size: var(--dk-slide-overlay-size);
      opacity: var(--dk-slide-overlay-opacity);
      pointer-events: none;
    }

    dk-slide::after {
      content: "";
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 6px;
      background: var(--dk-slide-strip);
      pointer-events: none;
    }

    dk-slide[layout="hero"] {
      align-items: flex-start;
      justify-content: center;
    }

    dk-slide[layout="center"] {
      align-items: center;
      text-align: center;
    }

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
    dk-raw {
      position: relative;
      z-index: 1;
      --dk-auto-width: min(100%, 1120px);
      max-width: var(--dk-width, var(--dk-auto-width));
    }

    dk-slide[content-width="auto"] > :is(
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
      dk-raw
    ),
    dk-region[content-width="auto"] > :is(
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
      dk-raw
    ),
    dk-stack[content-width="auto"] > :is(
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
      dk-raw
    ),
    :is(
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
      dk-raw
    )[width="auto"] {
      --dk-width: var(--dk-auto-width);
    }

    dk-slide[content-width="prose"] > :is(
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
      dk-raw
    ),
    dk-region[content-width="prose"] > :is(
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
      dk-raw
    ),
    dk-stack[content-width="prose"] > :is(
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
      dk-raw
    ),
    :is(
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
      dk-raw
    )[width="prose"] {
      --dk-width: min(100%, 68ch);
    }

    dk-slide[content-width="wide"] > :is(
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
      dk-raw
    ),
    dk-region[content-width="wide"] > :is(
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
      dk-raw
    ),
    dk-stack[content-width="wide"] > :is(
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
      dk-raw
    ),
    :is(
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
      dk-raw
    )[width="wide"] {
      --dk-width: min(100%, 1320px);
    }

    dk-slide[content-width="full"] > :is(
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
      dk-raw
    ),
    dk-region[content-width="full"] > :is(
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
      dk-raw
    ),
    dk-stack[content-width="full"] > :is(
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
      dk-raw
    ),
    :is(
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
      dk-raw
    )[width="full"] {
      --dk-width: 100%;
    }

    dk-slide[align="center"],
    dk-region[align="center"],
    dk-stack[align="center"] {
      text-align: center;
      align-items: center;
    }

    dk-slide[align="right"],
    dk-region[align="right"],
    dk-stack[align="right"] {
      text-align: right;
      align-items: flex-end;
    }

    dk-heading[align="center"],
    dk-text[align="center"],
    dk-cell[align="center"] {
      text-align: center;
    }

    dk-heading[align="right"],
    dk-text[align="right"],
    dk-cell[align="right"] {
      text-align: right;
    }

    dk-title {
      display: block;
      --dk-title-line-width: 22ch;
      --dk-auto-width: min(100%, var(--dk-title-line-width));
      font-family: var(--dk-font-display);
      font-size: var(--dk-title-size);
      line-height: 0.96;
      letter-spacing: 0;
      font-weight: 800;
      color: var(--dk-slide-ink);
      text-wrap: balance;
      overflow-wrap: break-word;
      word-break: normal;
      text-shadow: 0 0 36px rgba(57, 211, 83, 0.12);
    }

    dk-title::before {
      content: var(--dk-title-prefix);
      color: var(--dk-accent);
    }

    dk-subtitle {
      display: block;
      --dk-auto-width: 56ch;
      color: var(--dk-muted);
      font-size: var(--dk-subtitle-size);
      line-height: 1.34;
      font-weight: 500;
      overflow-wrap: anywhere;
    }

    dk-heading {
      display: block;
      font-family: var(--dk-font-display);
      font-size: var(--dk-heading-size);
      line-height: 1.08;
      font-weight: 780;
      text-wrap: balance;
      overflow-wrap: anywhere;
    }

    dk-heading[level="2"]::before {
      content: var(--dk-heading-prefix);
      color: var(--dk-accent);
      font-weight: 700;
    }

    dk-heading[level="3"] {
      font-size: var(--dk-heading-3-size);
    }

    dk-heading[level="4"] {
      font-size: var(--dk-heading-4-size);
    }

    dk-text {
      display: block;
      --dk-auto-width: 68ch;
      font-size: var(--dk-text-size);
      line-height: 1.48;
      color: var(--dk-slide-ink);
      overflow-wrap: anywhere;
    }

    dk-text[tone="muted"] {
      color: var(--dk-muted);
    }

    dk-text[tone="accent"] {
      color: var(--dk-accent);
    }

    dk-list {
      display: flex;
      flex-direction: column;
      gap: var(--dk-stack-gap);
      margin: 0;
      padding: 0;
      counter-reset: dk-list;
    }

    dk-item {
      display: flex;
      align-items: start;
      gap: clamp(8px, 1.2cqw, 18px);
      font-size: var(--dk-item-size);
      line-height: 1.38;
      overflow-wrap: anywhere;
    }

    .dk-item__body {
      display: block;
      flex: 1 1 auto;
      min-width: 0;
    }

    dk-item::before {
      content: ">";
      width: 1.1em;
      margin-top: 0;
      color: var(--dk-accent);
      font-weight: 800;
      flex: 0 0 auto;
    }

    dk-list[ordered] dk-item {
      counter-increment: dk-list;
    }

    dk-list[ordered] dk-item::before {
      content: counter(dk-list);
      width: clamp(24px, 2.2cqw, 34px);
      height: clamp(24px, 2.2cqw, 34px);
      margin-top: -0.1em;
      display: grid;
      place-items: center;
      color: var(--dk-panel-ink-strong);
      font-size: 0.78em;
      font-weight: 800;
      border-radius: 999px;
      background: var(--dk-accent);
    }

    dk-list[marker="none"] dk-item {
      gap: 0;
    }

    dk-list[marker="none"] dk-item::before {
      display: none;
    }

    dk-list[marker="status"] dk-item {
      --dk-item-marker-content: "*";
      --dk-item-marker-bg: var(--dk-panel-surface-muted);
      --dk-item-marker-ink: var(--dk-slide-ink);
      --dk-item-marker-border: var(--dk-border);
    }

    dk-list[marker="status"] dk-item[tone="success"] {
      --dk-item-marker-content: "\\2713";
      --dk-item-marker-bg: rgba(57, 211, 83, 0.18);
      --dk-item-marker-ink: var(--dk-accent);
      --dk-item-marker-border: rgba(57, 211, 83, 0.38);
    }

    dk-list[marker="status"] dk-item[tone="danger"] {
      --dk-item-marker-content: "\\00d7";
      --dk-item-marker-bg: var(--dk-danger-soft);
      --dk-item-marker-ink: var(--dk-danger);
      --dk-item-marker-border: var(--dk-danger-line);
    }

    dk-list[marker="status"] dk-item[tone="warning"] {
      --dk-item-marker-content: "!";
      --dk-item-marker-bg: rgba(255, 143, 61, 0.16);
      --dk-item-marker-ink: var(--dk-accent-2);
      --dk-item-marker-border: rgba(255, 143, 61, 0.4);
    }

    dk-list[marker="status"] dk-item::before {
      content: var(--dk-item-marker-content);
      width: clamp(24px, 2.2cqw, 34px);
      height: clamp(24px, 2.2cqw, 34px);
      margin-top: -0.08em;
      display: grid;
      place-items: center;
      border: 1px solid var(--dk-item-marker-border);
      border-radius: 999px;
      background: var(--dk-item-marker-bg);
      color: var(--dk-item-marker-ink);
      font-size: 0.78em;
      font-weight: 850;
      line-height: 1;
      flex: 0 0 auto;
    }

    dk-code {
      display: block;
    }

    dk-code[inline] {
      display: inline;
    }

    dk-code pre {
      margin: 0;
      padding: clamp(16px, 2cqw, 28px);
      max-height: min(46cqh, 420px);
      overflow: auto;
      border-radius: 8px;
      background: var(--dk-code-bg);
      color: var(--dk-code-ink);
      border: 1px solid rgba(57, 211, 83, 0.22);
      font-family: var(--dk-font-mono);
      font-size: var(--dk-code-size);
      line-height: 1.55;
      white-space: pre-wrap;
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06);
    }

    dk-code code,
    dk-code[inline] code {
      font-family: var(--dk-font-mono);
    }

    dk-code[inline] code {
      padding: 0.08em 0.34em;
      border-radius: 5px;
      background: var(--dk-inline-code-bg);
      color: var(--dk-accent);
      border: 1px solid rgba(57, 211, 83, 0.2);
      font-size: 0.9em;
      white-space: nowrap;
    }

    dk-quote {
      display: block;
      max-width: 54ch;
      padding: clamp(14px, 2.4cqw, 34px);
      border-left: clamp(5px, 0.75cqw, 10px) solid var(--dk-accent-2);
      background: var(--dk-quote-surface);
      border-radius: 0 8px 8px 0;
      font-family: var(--dk-font-display);
      font-size: var(--dk-quote-size);
      line-height: 1.13;
    }

    dk-quote[cite]::after {
      content: attr(cite);
      display: block;
      margin-top: clamp(12px, 1.4cqw, 20px);
      font-family: var(--dk-font-body);
      color: var(--dk-muted);
      font-size: clamp(13px, 1.2cqw, 18px);
      line-height: 1.3;
    }

    dk-link {
      display: inline;
    }

    dk-link a {
      color: var(--dk-accent);
      text-decoration-thickness: 0.12em;
      text-underline-offset: 0.18em;
      font-weight: 700;
      overflow-wrap: anywhere;
    }

    dk-table {
      display: block;
      overflow: hidden;
      border: 1px solid var(--dk-border);
      border-radius: 8px;
      background: var(--dk-table-surface);
    }

    dk-row,
    dk-tr {
      display: grid;
      grid-template-columns: repeat(var(--dk-table-columns, 2), minmax(0, 1fr));
      border-bottom: 1px solid var(--dk-border);
    }

    dk-row:last-child,
    dk-tr:last-child {
      border-bottom: 0;
    }

    dk-row[header],
    dk-tr[header] {
      background: var(--dk-table-header-surface);
      color: var(--dk-accent);
      font-weight: 800;
    }

    dk-cell,
    dk-th,
    dk-td {
      display: block;
      min-width: 0;
      padding: clamp(10px, 1.25cqw, 18px);
      border-right: 1px solid var(--dk-border);
      font-size: var(--dk-cell-size);
      line-height: 1.35;
    }

    dk-cell:last-child,
    dk-th:last-child,
    dk-td:last-child {
      border-right: 0;
    }

    dk-strong {
      display: inline;
      font-weight: 850;
    }

    dk-em {
      display: inline;
      font-style: italic;
      color: var(--dk-accent);
    }

    dk-grid {
      --dk-grid-columns: 2;
      --dk-grid-rows: auto;
      --dk-region-span: 1;
      --dk-auto-width: 100%;
      display: grid;
      width: 100%;
      max-width: var(--dk-width, var(--dk-auto-width));
      min-height: 0;
      --dk-grid-layout-columns: var(--dk-grid-columns);
      grid-template-columns: repeat(var(--dk-grid-layout-columns), minmax(0, 1fr));
      grid-auto-rows: minmax(0, 1fr);
      gap: var(--dk-grid-gap);
      align-items: stretch;
    }

    dk-grid[gap="none"] {
      gap: 0;
    }

    dk-grid[gap="sm"] {
      gap: var(--dk-grid-gap-sm);
    }

    dk-grid[gap="lg"] {
      gap: var(--dk-grid-gap-lg);
    }

    dk-grid[align="start"] {
      align-items: start;
    }

    dk-grid[align="center"] {
      align-items: center;
    }

    dk-grid[align="end"] {
      align-items: end;
    }

    dk-region {
      display: flex;
      min-width: 0;
      min-height: 0;
      flex-direction: column;
      justify-content: center;
      gap: var(--dk-stack-gap);
      grid-column: span var(--dk-region-span);
    }

    dk-region[frame] {
      padding: var(--dk-region-pad);
      border: 1px solid var(--dk-region-border, var(--dk-panel-border));
      border-left: 4px solid var(--dk-region-accent, var(--dk-accent));
      border-radius: 8px;
      background: var(--dk-region-surface, var(--dk-panel-surface));
      box-shadow: var(--dk-region-shadow, var(--dk-panel-shadow));
      backdrop-filter: blur(10px);
    }

    dk-region[frame][tone="muted"] {
      --dk-region-accent: var(--dk-muted);
      --dk-region-border: var(--dk-border);
      --dk-region-surface: var(--dk-panel-surface-muted);
    }

    dk-region[frame][tone="accent"] {
      --dk-region-surface: var(--dk-panel-surface-accent);
      --dk-region-border: rgba(57, 211, 83, 0.34);
    }

    dk-region[frame][tone="strong"] {
      --dk-region-surface: var(--dk-panel-surface-strong);
      --dk-region-border: rgba(255, 143, 61, 0.42);
      --dk-region-accent: var(--dk-accent-2);
      color: var(--dk-slide-ink);
    }

    dk-region[frame][tone="strong"] dk-text,
    dk-region[frame][tone="strong"] dk-subtitle {
      color: rgba(240, 246, 252, 0.78);
    }

    dk-region[frame][tone="strong"] dk-item::before {
      color: var(--dk-accent);
    }

    dk-region[frame][tone="strong"] dk-list[ordered] dk-item::before {
      color: var(--dk-panel-ink-strong);
    }

    dk-region[frame][surface="none"] {
      --dk-region-surface: transparent;
      --dk-region-border: transparent;
      --dk-region-accent: transparent;
      --dk-region-shadow: none;
      backdrop-filter: none;
    }

    dk-region[frame][surface="solid"] {
      --dk-region-surface: var(--dk-slide-solid-surface);
    }

    dk-region[frame][surface="glass"] {
      --dk-region-surface: rgba(13, 17, 23, 0.46);
      --dk-region-border: rgba(240, 246, 252, 0.16);
    }

    dk-region[valign="top"],
    dk-stack[valign="top"] {
      justify-content: flex-start;
    }

    dk-region[valign="center"],
    dk-stack[valign="center"] {
      justify-content: center;
    }

    dk-region[valign="bottom"],
    dk-stack[valign="bottom"] {
      justify-content: flex-end;
    }

    dk-region[valign="stretch"],
    dk-stack[valign="stretch"] {
      justify-content: stretch;
    }

    dk-stack {
      display: flex;
      min-width: 0;
      min-height: 0;
      flex-direction: column;
      gap: var(--dk-stack-gap);
    }

    dk-stack[direction="horizontal"] {
      flex-direction: row;
      align-items: stretch;
    }

    dk-stack[gap="none"] {
      gap: 0;
    }

    dk-stack[gap="sm"] {
      gap: var(--dk-stack-gap-sm);
    }

    dk-stack[gap="lg"] {
      gap: var(--dk-stack-gap-lg);
    }

    dk-stack[align="start"],
    dk-stack[align="left"] {
      align-items: flex-start;
      text-align: left;
    }

    dk-stack[align="end"],
    dk-stack[align="right"] {
      align-items: flex-end;
      text-align: right;
    }

    dk-stack[align="stretch"] {
      align-items: stretch;
    }

    dk-image {
      display: block;
      width: 100%;
      min-width: 0;
      min-height: 0;
      color: var(--dk-muted);
      overflow: hidden;
    }

    dk-image[frame] {
      padding: var(--dk-region-pad);
      border: 1px solid var(--dk-panel-border);
      border-radius: 8px;
      background: var(--dk-panel-surface-muted);
      box-shadow: var(--dk-panel-shadow);
    }

    dk-image > img {
      display: block;
      width: 100%;
      height: auto;
      max-width: 100%;
      max-height: 100%;
      object-fit: contain;
      border-radius: 6px;
    }

    dk-image[fit="cover"] > img {
      height: 100%;
      object-fit: cover;
    }

    dk-raw {
      display: block;
      min-width: 0;
      min-height: 0;
      color: var(--dk-slide-ink);
      font-family: var(--dk-font-body);
      font-size: var(--dk-text-size);
      line-height: 1.42;
    }

    dk-raw[frame] {
      padding: var(--dk-region-pad);
      border: 1px dashed var(--dk-border);
      border-radius: 8px;
      background: var(--dk-panel-surface-muted);
    }

    dk-raw > :first-child {
      margin-top: 0;
    }

    dk-raw > :last-child {
      margin-bottom: 0;
    }

    dk-raw :is(p, ul, ol, blockquote, pre, table, figure) {
      margin-block: 0 var(--dk-stack-gap-sm);
    }

    dk-raw :is(ul, ol) {
      padding-inline-start: 1.25em;
    }

    dk-raw li {
      margin-block: 0.34em;
      padding-inline-start: 0.15em;
    }

    dk-raw a {
      color: var(--dk-accent);
      font-weight: 700;
      text-decoration-thickness: 0.12em;
      text-underline-offset: 0.18em;
      overflow-wrap: anywhere;
    }

    dk-raw :is(strong, b) {
      font-weight: 850;
    }

    dk-raw :is(em, i) {
      color: var(--dk-accent);
    }

    dk-raw code {
      padding: 0.08em 0.34em;
      border: 1px solid var(--dk-border);
      border-radius: 5px;
      background: var(--dk-inline-code-bg);
      color: var(--dk-accent);
      font-family: var(--dk-font-mono);
      font-size: 0.9em;
    }

    dk-raw pre {
      padding: clamp(14px, 1.8cqw, 24px);
      overflow: auto;
      border: 1px solid var(--dk-border);
      border-radius: 8px;
      background: var(--dk-code-bg);
      color: var(--dk-code-ink);
      font-family: var(--dk-font-mono);
      font-size: var(--dk-code-size);
      line-height: 1.55;
      white-space: pre-wrap;
    }

    dk-raw pre code {
      padding: 0;
      border: 0;
      background: transparent;
      color: inherit;
      font-size: inherit;
    }

    dk-raw blockquote {
      margin-inline: 0;
      padding: clamp(12px, 1.8cqw, 24px);
      border-left: clamp(4px, 0.6cqw, 8px) solid var(--dk-accent-2);
      border-radius: 0 8px 8px 0;
      background: var(--dk-quote-surface);
    }

    dk-raw table {
      width: 100%;
      overflow: hidden;
      border: 1px solid var(--dk-border);
      border-collapse: collapse;
      border-radius: 8px;
      background: var(--dk-table-surface);
      font-size: var(--dk-cell-size);
      line-height: 1.35;
    }

    dk-raw :is(th, td) {
      padding: clamp(8px, 1.1cqw, 15px);
      border: 1px solid var(--dk-border);
      vertical-align: top;
    }

    dk-raw th {
      background: var(--dk-table-header-surface);
      color: var(--dk-accent);
      font-weight: 800;
    }

    dk-raw hr {
      width: 100%;
      margin-block: var(--dk-stack-gap);
      border: 0;
      border-top: 1px solid var(--dk-border);
    }

    dk-raw :is(input, button, textarea, select) {
      color: inherit;
      font: inherit;
      accent-color: var(--dk-accent);
    }

    dk-slide[layout="grid"] > dk-grid,
    dk-slide[layout="split"] > dk-grid {
      flex: 1;
    }

    .dk-slide-dots {
      --dk-chrome-dots-bg: rgba(1, 4, 9, 0.38);
      --dk-chrome-dots-bg-visible: rgba(1, 4, 9, 0.56);
      --dk-chrome-dots-border: rgba(139, 148, 158, 0.18);
      --dk-chrome-dots-border-visible: rgba(139, 148, 158, 0.28);
      --dk-chrome-dot-bg: rgba(139, 148, 158, 0.42);
      --dk-chrome-dot-ring: rgba(240, 246, 252, 0.08);
      --dk-chrome-dot-active-bg: linear-gradient(180deg, #39d353, #ff8f3d);
      --dk-chrome-dot-active-shadow: 0 0 18px rgba(57, 211, 83, 0.34);
      position: fixed;
      top: 50%;
      right: clamp(14px, 2vw, 28px);
      transform: translateY(-50%) translateX(8px);
      z-index: 50;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: clamp(8px, 1.1vh, 14px);
      padding: 10px 8px;
      border: 1px solid var(--dk-chrome-dots-border);
      border-radius: 999px;
      background: var(--dk-chrome-dots-bg);
      backdrop-filter: blur(10px);
      opacity: 0.14;
      filter: saturate(0.7);
      pointer-events: none;
      transition:
        opacity 260ms ease,
        transform 260ms ease,
        filter 260ms ease,
        background 260ms ease,
        border-color 260ms ease;
    }

    .dk-slide-dots[data-visible="true"] {
      transform: translateY(-50%) translateX(0);
      opacity: 1;
      filter: saturate(1);
      border-color: var(--dk-chrome-dots-border-visible);
      background: var(--dk-chrome-dots-bg-visible);
    }

    .dk-slide-dot {
      width: clamp(6px, 0.72vw, 9px);
      height: clamp(6px, 0.72vw, 9px);
      border-radius: 999px;
      background: var(--dk-chrome-dot-bg);
      box-shadow: 0 0 0 1px var(--dk-chrome-dot-ring);
      opacity: 0.72;
      transition:
        width 180ms ease,
        height 180ms ease,
        background 180ms ease,
        box-shadow 180ms ease,
        opacity 180ms ease;
    }

    .dk-slide-dot[aria-current="true"] {
      height: clamp(18px, 2.6vh, 30px);
      background: var(--dk-chrome-dot-active-bg);
      box-shadow: var(--dk-chrome-dot-active-shadow);
      opacity: 1;
    }

    dk-deck[data-dk-color-scheme="light"] .dk-slide-dots {
      --dk-chrome-dots-bg: rgba(255, 250, 240, 0.48);
      --dk-chrome-dots-bg-visible: rgba(255, 250, 240, 0.82);
      --dk-chrome-dots-border: rgba(66, 52, 40, 0.16);
      --dk-chrome-dots-border-visible: rgba(66, 52, 40, 0.26);
      --dk-chrome-dot-bg: rgba(66, 52, 40, 0.28);
      --dk-chrome-dot-ring: rgba(255, 255, 255, 0.72);
      --dk-chrome-dot-active-bg: linear-gradient(180deg, #e3d8c4, #c9b79b);
      --dk-chrome-dot-active-shadow: 0 0 0 1px rgba(255, 250, 240, 0.88),
        0 0 0 2px rgba(154, 106, 31, 0.16),
        0 8px 18px rgba(66, 52, 40, 0.14);
    }

    .dk-slide-dot__text {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
    }

    @container dk-slide (max-width: 900px) {
      dk-title {
        font-size: var(--dk-title-size-tablet);
      }

      dk-subtitle {
        font-size: var(--dk-subtitle-size-tablet);
        line-height: 1.32;
      }

      dk-heading {
        font-size: var(--dk-heading-size-tablet);
      }

      dk-heading[level="3"] {
        font-size: var(--dk-heading-3-size-tablet);
      }

      dk-heading[level="4"] {
        font-size: var(--dk-heading-4-size-tablet);
      }

      dk-text {
        font-size: var(--dk-text-size-tablet);
        line-height: 1.42;
      }

      dk-item {
        font-size: var(--dk-item-size-tablet);
        line-height: 1.32;
      }

      dk-raw {
        font-size: var(--dk-text-size-tablet);
      }

      dk-code pre {
        font-size: var(--dk-code-size-tablet);
        line-height: 1.44;
        max-height: 34cqh;
      }

      dk-raw pre {
        font-size: var(--dk-code-size-tablet);
      }

      dk-quote {
        font-size: var(--dk-quote-size-tablet);
      }

      dk-cell,
      dk-th,
      dk-td,
      dk-raw table {
        font-size: var(--dk-cell-size-tablet);
      }

      dk-grid:not([responsive="none"])[columns="5"],
      dk-grid:not([responsive="none"])[columns="6"] {
        --dk-grid-layout-columns: 3;
      }

      dk-grid:not([responsive="none"])[columns="4"] {
        --dk-grid-layout-columns: 2;
      }
    }

    @container dk-slide (max-width: 560px) {
      dk-title {
        max-width: 100%;
        font-size: var(--dk-title-size-phone);
      }

      dk-subtitle {
        max-width: 100%;
        font-size: var(--dk-subtitle-size-phone);
        line-height: 1.28;
      }

      dk-heading {
        font-size: var(--dk-heading-size-phone);
        line-height: 1.05;
      }

      dk-heading[level="3"] {
        font-size: var(--dk-heading-3-size-phone);
      }

      dk-heading[level="4"] {
        font-size: var(--dk-heading-4-size-phone);
      }

      dk-text {
        font-size: var(--dk-text-size-phone);
        line-height: 1.32;
      }

      dk-list {
        gap: clamp(5px, 1.2cqw, 10px);
      }

      dk-item {
        gap: clamp(5px, 1.2cqw, 10px);
        font-size: var(--dk-item-size-phone);
        line-height: 1.24;
      }

      dk-raw {
        font-size: var(--dk-text-size-phone);
        line-height: 1.32;
      }

      dk-code pre {
        padding: clamp(8px, 2.4cqw, 14px);
        font-size: var(--dk-code-size-phone);
        line-height: 1.34;
        max-height: 30cqh;
      }

      dk-raw pre {
        padding: clamp(8px, 2.4cqw, 14px);
        font-size: var(--dk-code-size-phone);
        line-height: 1.34;
      }

      dk-code[inline] code {
        white-space: normal;
        word-break: break-word;
      }

      dk-quote {
        padding: clamp(10px, 2.4cqw, 16px);
        font-size: var(--dk-quote-size-phone);
      }

      dk-table {
        overflow-x: auto;
      }

      dk-cell,
      dk-th,
      dk-td {
        padding: clamp(6px, 1.6cqw, 10px);
        font-size: var(--dk-cell-size-phone);
        line-height: 1.24;
      }

      dk-raw table {
        font-size: var(--dk-cell-size-phone);
        line-height: 1.24;
      }

      dk-raw :is(th, td) {
        padding: clamp(6px, 1.6cqw, 10px);
      }

      dk-stack[direction="horizontal"]:not([responsive="none"]) {
        flex-direction: column;
      }
    }

    @media (max-width: 640px) and (orientation: portrait) {
      dk-deck,
      dk-deck[theme] {
        --dk-deck-pad: 12px;
        --dk-stage-aspect: 9 / 16;
        --dk-stage-fit-width: 9;
        --dk-stage-fit-height: 16;
      }

      dk-slide {
        --dk-slide-pad: clamp(22px, 7cqw, 30px);
        --dk-slide-gap: clamp(8px, 2.2cqw, 14px);
        --dk-grid-gap: clamp(8px, 2.2cqw, 14px);
        --dk-grid-gap-lg: clamp(10px, 2.8cqw, 18px);
        --dk-region-pad: clamp(8px, 2.2cqw, 14px);
        border-radius: 6px;
      }

      dk-grid:not([responsive="none"]) {
        --dk-grid-layout-columns: 1;
        grid-template-rows: none !important;
        grid-auto-rows: minmax(0, auto);
      }

      dk-grid:not([responsive="none"]) > dk-region {
        grid-column: auto;
      }

      dk-grid:not([responsive="none"])[phone-columns="2"] {
        --dk-grid-layout-columns: 2;
      }

      dk-grid:not([responsive="none"])[phone-columns="2"]
        > dk-region:is([span="2"], [span="3"], [span="4"], [span="5"], [span="6"]) {
        grid-column: span 2;
      }

      .dk-slide-dots {
        top: auto;
        right: 50%;
        bottom: max(10px, env(safe-area-inset-bottom));
        flex-direction: row;
        transform: translateX(50%) translateY(8px);
      }

      .dk-slide-dots[data-visible="true"] {
        transform: translateX(50%) translateY(0);
      }

      .dk-slide-dot[aria-current="true"] {
        width: clamp(18px, 7vw, 30px);
        height: clamp(6px, 1.8vw, 9px);
      }
    }

    @media (max-height: 620px) {
      dk-slide::before {
        inset: 0;
      }

      dk-slide {
        gap: clamp(8px, 1.6cqw, 18px);
      }

      dk-code pre {
        max-height: 38cqh;
      }

      .dk-slide-dots {
        gap: 6px;
        padding: 8px 6px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      *,
      *::before,
      *::after {
        transition-duration: 0.01ms !important;
      animation-duration: 0.01ms !important;
      }
    }

    .dk-debug-panel {
      display: flex;
      flex-direction: column;
      gap: 4px;
      position: fixed;
      right: 10px;
      bottom: 10px;
      z-index: 99999;
      width: min(560px, calc(100vw - 20px));
      max-height: 220px;
      overflow: auto;
      padding: 10px 12px;
      border: 1px solid rgba(255, 255, 255, 0.24);
      border-radius: 8px;
      background: rgba(0, 0, 0, 0.82);
      color: #d9ffe9;
      font: 12px/1.4 var(--dk-font-mono);
      box-shadow: 0 12px 40px rgba(0, 0, 0, 0.38);
      pointer-events: auto;
      user-select: text;
      white-space: pre-wrap;
    }
`;
  function afterChildrenParsed(element, callback) {
    if (element.dataset.dkRenderScheduled === "true") return;
    element.dataset.dkRenderScheduled = "true";
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback, { once: true });
      return;
    }
    queueMicrotask(callback);
  }
  function isEditableOrInteractiveTarget(target) {
    return Boolean(
      target?.closest?.(
        'a, button, input, textarea, select, summary, [contenteditable="true"], [data-dk-swipe="ignore"]'
      )
    );
  }
  function hasTextSelection() {
    const selection = window.getSelection?.();
    return Boolean(selection && !selection.isCollapsed && selection.toString().trim());
  }
  function normalizeColorScheme2(value) {
    return value === "light" ? "light" : "dark";
  }
  var DKDeck = class extends HTMLElement {
    static get observedAttributes() {
      return ["theme"];
    }
    attributeChangedCallback() {
      this.syncColorScheme();
    }
    connectedCallback() {
      if (this.dataset.dkScheduled === "true") return;
      this.dataset.dkScheduled = "true";
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => this.mount(), { once: true });
      } else {
        this.mount();
      }
    }
    mount() {
      if (this.dataset.dkMounted === "true") return;
      this.dataset.dkMounted = "true";
      this.currentSlide = 0;
      this.currentStep = 0;
      this.slides = Array.from(this.querySelectorAll(":scope > dk-slide"));
      if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "0");
      this.syncColorScheme();
      this.ensureSlideDots();
      this.ensureDebugPanel();
      this.setupKeyboard();
      this.setupPointerNavigation();
      this.goToSlide(this.readInitialSlide(), { silent: true });
      this.focusDeck();
      runtimeState.decks.push(this);
      runtimeState.activeDeck = this;
      this.syncColorScheme();
      runtimeState.resolveReady?.(this);
      document.dispatchEvent(new CustomEvent("decknow:ready", { detail: { deck: this } }));
      debugLog("ready", this.screenshotState());
    }
    getColorScheme() {
      const theme = this.getAttribute("theme") || "terminal-green";
      return normalizeColorScheme2(pluginRegistry.getThemeColorScheme(theme));
    }
    syncColorScheme() {
      const scheme = this.getColorScheme();
      this.dataset.dkColorScheme = scheme;
      this.style.colorScheme = scheme;
      if (!runtimeState.activeDeck || runtimeState.activeDeck === this) {
        document.documentElement.dataset.dkColorScheme = scheme;
        document.body.dataset.dkColorScheme = scheme;
      }
      return scheme;
    }
    readInitialSlide() {
      const hash = window.location.hash.match(/slide-(\d+)/);
      if (!hash) return 0;
      return Math.max(0, Number(hash[1]) - 1);
    }
    ensureSlideDots() {
      this.refreshSlides();
      const existing = this.querySelector(":scope > .dk-slide-dots");
      const dots = existing || document.createElement("nav");
      dots.className = "dk-slide-dots";
      dots.setAttribute("aria-label", "Slide progress");
      dots.innerHTML = "";
      this.slides.forEach((_, index) => {
        const dot = document.createElement("span");
        dot.className = "dk-slide-dot";
        dot.setAttribute("aria-label", `Slide ${index + 1} of ${this.slides.length}`);
        const text = document.createElement("span");
        text.className = "dk-slide-dot__text";
        text.textContent = `Slide ${index + 1} of ${this.slides.length}`;
        dot.appendChild(text);
        dots.appendChild(dot);
      });
      if (!existing) this.appendChild(dots);
    }
    showSlideDots() {
      const dots = this.querySelector(":scope > .dk-slide-dots");
      if (!dots) return;
      dots.dataset.visible = "true";
      clearTimeout(this._slideDotsTimer);
      this._slideDotsTimer = setTimeout(() => {
        dots.dataset.visible = "false";
      }, 1200);
    }
    setupKeyboard() {
      if (this._keyboardReady) return;
      this._keyboardReady = true;
      const handleKey = (event) => {
        if (runtimeState.activeDeck && runtimeState.activeDeck !== this) return;
        const tagName = event.target?.tagName?.toLowerCase();
        debugLog("keydown", {
          key: event.key,
          code: event.code,
          keyCode: event.keyCode || event.which,
          metaKey: event.metaKey,
          ctrlKey: event.ctrlKey,
          altKey: event.altKey,
          target: tagName,
          defaultPrevented: event.defaultPrevented,
          slide: this.currentSlide + 1
        });
        if (event.defaultPrevented) return;
        if (event.metaKey || event.ctrlKey || event.altKey) {
          debugLog("keydown ignored modifier shortcut");
          return;
        }
        if (["input", "textarea", "select", "button", "a"].includes(tagName)) {
          debugLog("keydown ignored target", tagName);
          return;
        }
        const key = event.key || "";
        const code = event.code || "";
        const keyCode = event.keyCode || event.which;
        const isNext = key === "ArrowRight" || key === "ArrowDown" || key === "Right" || key === "Down" || key === "PageDown" || key === " " || key === "Spacebar" || code === "ArrowRight" || code === "ArrowDown" || code === "PageDown" || code === "Space" || keyCode === 39 || keyCode === 40 || keyCode === 34 || keyCode === 32;
        const isPrevious = key === "ArrowLeft" || key === "ArrowUp" || key === "Left" || key === "Up" || key === "PageUp" || code === "ArrowLeft" || code === "ArrowUp" || code === "PageUp" || keyCode === 37 || keyCode === 38 || keyCode === 33;
        if (isNext) {
          event.preventDefault();
          debugLog("nav next");
          this.next();
          return;
        }
        if (isPrevious) {
          event.preventDefault();
          debugLog("nav previous");
          this.previous();
          return;
        }
        debugLog("keydown no match");
      };
      window.addEventListener("keydown", handleKey, { capture: true, passive: false });
    }
    setupPointerNavigation() {
      if (this._pointerNavigationReady) return;
      this._pointerNavigationReady = true;
      if (this.getAttribute("swipe") === "none") return;
      const swipe = {
        active: false,
        pointerId: null,
        startX: 0,
        startY: 0,
        lastX: 0,
        lastY: 0,
        intent: null,
        startedAt: 0
      };
      const resetSwipe = () => {
        swipe.active = false;
        swipe.pointerId = null;
        swipe.intent = null;
      };
      this.addEventListener(
        "pointerdown",
        (event) => {
          if (event.pointerType && !["touch", "pen"].includes(event.pointerType)) return;
          if (!event.isPrimary || isEditableOrInteractiveTarget(event.target)) return;
          if (hasTextSelection()) return;
          swipe.active = true;
          swipe.pointerId = event.pointerId;
          swipe.startX = event.clientX;
          swipe.startY = event.clientY;
          swipe.lastX = event.clientX;
          swipe.lastY = event.clientY;
          swipe.intent = null;
          swipe.startedAt = performance.now();
        },
        { passive: true }
      );
      this.addEventListener(
        "pointermove",
        (event) => {
          if (!swipe.active || event.pointerId !== swipe.pointerId) return;
          swipe.lastX = event.clientX;
          swipe.lastY = event.clientY;
          const dx = swipe.lastX - swipe.startX;
          const dy = swipe.lastY - swipe.startY;
          const absX = Math.abs(dx);
          const absY = Math.abs(dy);
          if (!swipe.intent && (absX > 10 || absY > 10)) {
            swipe.intent = absX > absY * 1.25 ? "horizontal" : "vertical";
          }
          if (swipe.intent && event.cancelable) {
            event.preventDefault();
          }
        },
        { passive: false }
      );
      this.addEventListener(
        "pointerup",
        (event) => {
          if (!swipe.active || event.pointerId !== swipe.pointerId) return;
          const dx = event.clientX - swipe.startX;
          const dy = event.clientY - swipe.startY;
          const absX = Math.abs(dx);
          const absY = Math.abs(dy);
          const elapsed = performance.now() - swipe.startedAt;
          const threshold = Math.max(
            44,
            Math.min(96, Math.min(window.innerWidth, window.innerHeight) * 0.12)
          );
          const isHorizontal = absX >= threshold && absX > absY * 1.25;
          const isVertical = absY >= threshold && absY > absX * 1.25;
          const isSwipe = (isHorizontal || isVertical) && elapsed < 1200;
          const direction = isHorizontal ? dx < 0 ? "next" : "previous" : dy < 0 ? "next" : "previous";
          resetSwipe();
          if (!isSwipe || hasTextSelection()) return;
          debugLog("swipe", {
            axis: isHorizontal ? "horizontal" : "vertical",
            direction,
            dx: Math.round(dx),
            dy: Math.round(dy),
            elapsed: Math.round(elapsed),
            threshold: Math.round(threshold)
          });
          if (direction === "next") {
            this.next();
          } else {
            this.previous();
          }
        },
        { passive: true }
      );
      this.addEventListener("pointercancel", resetSwipe, { passive: true });
      this.addEventListener("lostpointercapture", resetSwipe, { passive: true });
    }
    focusDeck() {
      requestAnimationFrame(() => {
        this.focus({ preventScroll: true });
        document.body?.setAttribute("tabindex", "-1");
        debugLog("focus", document.activeElement?.tagName);
      });
    }
    ensureDebugPanel() {
      if (!isDebugEnabled() || document.getElementById("decknow-debug-panel")) return;
      const panel = document.createElement("div");
      panel.id = "decknow-debug-panel";
      panel.className = "dk-debug-panel";
      panel.setAttribute("role", "log");
      panel.setAttribute("aria-live", "polite");
      const title = document.createElement("div");
      title.textContent = "[decknow] debug enabled";
      const hint = document.createElement("div");
      hint.textContent = "Press ArrowRight / ArrowLeft. In console run: __DECKNOW_DEBUG_TEXT__()";
      panel.append(title, hint);
      document.body.appendChild(panel);
    }
    getSlideCount() {
      this.refreshSlides();
      return this.slides.length;
    }
    refreshSlides() {
      this.slides = Array.from(this.querySelectorAll(":scope > dk-slide"));
    }
    next() {
      return this.goToSlide(this.currentSlide + 1);
    }
    previous() {
      return this.goToSlide(this.currentSlide - 1);
    }
    async goToSlide(index, options = {}) {
      this.refreshSlides();
      if (!this.slides.length) return;
      const target = Math.max(0, Math.min(this.slides.length - 1, Number(index) || 0));
      this.currentSlide = target;
      this.currentStep = 0;
      this.syncColorScheme();
      this.slides.forEach((slide, slideIndex) => {
        const active = slideIndex === target;
        if (active) {
          slide.setAttribute("data-active", "true");
        } else {
          slide.removeAttribute("data-active");
        }
        slide.setAttribute("aria-hidden", active ? "false" : "true");
      });
      this.updateSlideDots();
      if (!options.silent) this.showSlideDots();
      if (!options.silent && canUseHistoryState()) {
        try {
          history.replaceState(null, "", `#slide-${target + 1}`);
        } catch (error) {
          debugLog("history update failed", error?.message || String(error));
        }
      }
      if (document.activeElement === document.body || document.activeElement === null) {
        this.focusDeck();
      }
      await this.settle();
    }
    async setStep(step) {
      this.currentStep = Math.max(0, Number(step) || 0);
      await this.settle();
    }
    async settle() {
      await document.fonts?.ready;
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    }
    updateSlideDots() {
      const dots = Array.from(this.querySelectorAll(":scope > .dk-slide-dots .dk-slide-dot"));
      if (dots.length !== this.slides.length) {
        this.ensureSlideDots();
        return this.updateSlideDots();
      }
      dots.forEach((dot, index) => {
        const active = index === this.currentSlide;
        dot.setAttribute("aria-current", active ? "true" : "false");
        dot.dataset.active = active ? "true" : "false";
      });
    }
    screenshotState() {
      return {
        version: DECKNOW_VERSION,
        slideIndex: this.currentSlide,
        slideNumber: this.currentSlide + 1,
        step: this.currentStep,
        slideCount: this.getSlideCount(),
        theme: this.getAttribute("theme") || "terminal-green",
        colorScheme: this.getColorScheme(),
        fit: this.getAttribute("fit") || "contain",
        viewport: {
          width: window.innerWidth,
          height: window.innerHeight,
          orientation: window.innerWidth >= window.innerHeight ? "landscape" : "portrait"
        }
      };
    }
  };
  var DKSlide = class extends HTMLElement {
    connectedCallback() {
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-roledescription")) {
        this.setAttribute("aria-roledescription", "slide");
      }
    }
  };
  var DKLink = class extends HTMLElement {
    connectedCallback() {
      afterChildrenParsed(this, () => this.render());
    }
    render() {
      if (this.dataset.dkRendered === "true") return;
      this.dataset.dkRendered = "true";
      const anchor = document.createElement("a");
      anchor.href = this.getAttribute("href") || "#";
      anchor.target = this.getAttribute("target") || "_blank";
      anchor.rel = this.getAttribute("rel") || "noopener noreferrer";
      while (this.firstChild) anchor.appendChild(this.firstChild);
      this.appendChild(anchor);
    }
  };
  var DKCode = class extends HTMLElement {
    connectedCallback() {
      afterChildrenParsed(this, () => this.render());
    }
    render() {
      if (this.dataset.dkRendered === "true") return;
      this.dataset.dkRendered = "true";
      const text = this.hasAttribute("inline") ? this.textContent.trim() : this.textContent.replace(/^\n/, "").replace(/\n\s*$/, "");
      this.textContent = "";
      const code = document.createElement("code");
      code.textContent = text;
      const language = this.getAttribute("language");
      if (language) code.className = `language-${language}`;
      if (this.hasAttribute("inline")) {
        this.appendChild(code);
        return;
      }
      const pre = document.createElement("pre");
      pre.appendChild(code);
      this.appendChild(pre);
    }
  };
  var DKItem = class extends HTMLElement {
    connectedCallback() {
      afterChildrenParsed(this, () => this.render());
    }
    render() {
      if (this.dataset.dkRendered === "true") return;
      this.dataset.dkRendered = "true";
      if (this.querySelector(":scope > .dk-item__body")) return;
      const body = document.createElement("span");
      body.className = "dk-item__body";
      while (this.firstChild) body.appendChild(this.firstChild);
      this.appendChild(body);
    }
  };
  var DKTable = class extends HTMLElement {
    connectedCallback() {
      afterChildrenParsed(this, () => this.updateColumns());
    }
    updateColumns() {
      const rows = Array.from(this.querySelectorAll(":scope > dk-row, :scope > dk-tr"));
      const maxColumns = rows.reduce((max, row) => {
        const count = row.querySelectorAll(":scope > dk-cell, :scope > dk-th, :scope > dk-td").length;
        return Math.max(max, count);
      }, 1);
      this.style.setProperty("--dk-table-columns", String(maxColumns));
    }
  };
  var DKGrid = class extends HTMLElement {
    static observedAttributes = ["columns", "rows", "gap"];
    connectedCallback() {
      this.syncGrid();
    }
    attributeChangedCallback() {
      this.syncGrid();
    }
    syncGrid() {
      const columns = clampInteger(this.getAttribute("columns"), 1, 6, 2);
      const rows = clampInteger(this.getAttribute("rows"), 1, 6, null);
      this.style.setProperty("--dk-grid-columns", String(columns));
      if (rows) {
        this.style.gridTemplateRows = `repeat(${rows}, minmax(0, 1fr))`;
      }
    }
  };
  var DKRegion = class extends HTMLElement {
    static observedAttributes = ["span"];
    connectedCallback() {
      this.syncRegion();
    }
    attributeChangedCallback() {
      this.syncRegion();
    }
    syncRegion() {
      const span = clampInteger(this.getAttribute("span"), 1, 6, 1);
      this.style.setProperty("--dk-region-span", String(span));
    }
  };
  var DKImage = class extends HTMLElement {
    static observedAttributes = ["src", "alt"];
    connectedCallback() {
      this.render();
    }
    attributeChangedCallback() {
      this.render();
    }
    render() {
      let image = this.querySelector(":scope > img[data-dk-image-media='true']");
      if (!image) {
        image = document.createElement("img");
        image.dataset.dkImageMedia = "true";
        image.decoding = "async";
        image.loading = "lazy";
        this.appendChild(image);
      }
      image.src = this.getAttribute("src") || "";
      image.alt = this.getAttribute("alt") || "";
    }
  };
  function clampInteger(value, min, max, fallback) {
    if (value === null || value === void 0 || value === "") return fallback;
    const parsed = Number.parseInt(value, 10);
    if (Number.isNaN(parsed)) return fallback;
    return Math.max(min, Math.min(max, parsed));
  }
  var coreElements = {
    "dk-deck": DKDeck,
    "dk-slide": DKSlide,
    "dk-title": plainElementClass(),
    "dk-subtitle": plainElementClass(),
    "dk-heading": plainElementClass(),
    "dk-text": plainElementClass(),
    "dk-list": plainElementClass(),
    "dk-item": DKItem,
    "dk-code": DKCode,
    "dk-quote": plainElementClass(),
    "dk-link": DKLink,
    "dk-table": DKTable,
    "dk-grid": DKGrid,
    "dk-region": DKRegion,
    "dk-stack": plainElementClass(),
    "dk-image": DKImage,
    "dk-raw": plainElementClass(),
    "dk-row": plainElementClass(),
    "dk-cell": plainElementClass(),
    "dk-tr": plainElementClass(),
    "dk-th": plainElementClass(),
    "dk-td": plainElementClass(),
    "dk-strong": plainElementClass(),
    "dk-em": plainElementClass()
  };
  var coreSelectableElements = [
    "dk-slide",
    "dk-title",
    "dk-subtitle",
    "dk-heading",
    "dk-text",
    "dk-strong",
    "dk-em",
    "dk-list",
    "dk-item",
    "dk-code",
    "dk-quote",
    "dk-link",
    "dk-table",
    "dk-row",
    "dk-cell",
    "dk-grid",
    "dk-region",
    "dk-stack",
    "dk-image",
    "dk-raw"
  ];
  pluginRegistry.registerBuiltInPlugin(createTerminalGreenThemePlugin(DECKNOW_VERSION));
  pluginRegistry.registerBuiltInPlugin(createPaperInkThemePlugin(DECKNOW_VERSION));
  pluginRegistry.registerBuiltInPlugin({
    name: "core",
    version: DECKNOW_VERSION,
    kind: "core",
    elements: coreElements,
    selectable: coreSelectableElements,
    styles: {
      id: "runtime",
      css: coreRuntimeStyles
    }
  });
  pluginRegistry.registerBuiltInPlugin(createDiagramBasicPlugin(DECKNOW_VERSION));
  pluginRegistry.registerBuiltInPlugin(createLarkSimulatorPlugin(DECKNOW_VERSION));
  function plainElementClass() {
    return class extends HTMLElement {
    };
  }
})();
