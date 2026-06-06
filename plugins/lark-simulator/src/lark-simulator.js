import { runScriptToStep, runStep } from "./actions.js";
import { readScenario } from "./json.js";
import { renderSimulator } from "./render.js";
import { createRuntimeState } from "./state.js";
import { larkSimulatorStyles } from "./styles/index.js";

export { larkSimulatorStyles };

export class DKLarkSimulator extends HTMLElement {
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
}

export const larkSimulatorSchema = {
  "dk-lark-simulator": {
    description:
      "Scripted Lark-style UI simulator. Authors provide JSON state and action scripts; runtime owns responsive desktop/mobile rendering.",
    attributes: {
      device: ["auto", "desktop", "mobile"],
      appearance: ["auto", "light", "dark"],
      step: "integer",
      autoplay: "boolean",
    },
    children: ["json"],
  },
};

function clampStep(script, value) {
  if (!script.length) return -1;
  return Math.max(0, Math.min(script.length - 1, Number(value) || 0));
}
