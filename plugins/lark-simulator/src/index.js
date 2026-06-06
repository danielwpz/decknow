import { DKLarkSimulator, larkSimulatorSchema, larkSimulatorStyles } from "./lark-simulator.js";

const selectableTargets = [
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
  "dk-lark-simulator .dk-lark-composer",
];

export function createLarkSimulatorPlugin(version) {
  return {
    name: "lark-simulator",
    version,
    kind: "component",
    elements: {
      "dk-lark-simulator": DKLarkSimulator,
    },
    selectable: selectableTargets,
    styles: {
      id: "simulator",
      css: larkSimulatorStyles,
    },
    schema: {
      elements: larkSimulatorSchema,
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
        "wait",
      ],
    },
  };
}
