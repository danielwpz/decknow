import { Window } from "happy-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe("lark-simulator plugin", () => {
  it("registers the official simulator element, styles, schema, and metadata", async () => {
    const env = installDom();
    const { createPluginRegistry, createLarkSimulatorPlugin } = await loadModules();
    const registry = createPluginRegistry(env, {
      officialPluginNames: ["lark-simulator"],
    });

    const summary = registry.registerBuiltInPlugin(createLarkSimulatorPlugin("test"));

    expect(summary).toMatchObject({
      name: "lark-simulator",
      trusted: true,
      elements: ["dk-lark-simulator"],
      styleIds: ["decknow-plugin-lark-simulator-simulator-styles"],
      meta: {
        templates: ["lark-chat-script"],
      },
    });
    expect(summary.selectable).toEqual(
      expect.arrayContaining([
        "dk-lark-simulator",
        "dk-lark-simulator .dk-lark-chat-item",
        "dk-lark-simulator .dk-lark-message",
        "dk-lark-simulator .dk-lark-bubble",
        "dk-lark-simulator .dk-lark-card-custom *",
      ])
    );
    expect(summary.schema.elements["dk-lark-simulator"].children).toEqual(["json"]);
    expect(env.customElements.get("dk-lark-simulator")).toBeDefined();
    expect(
      env.document.getElementById("decknow-plugin-lark-simulator-simulator-styles")
    ).not.toBeNull();
  });

  it("renders account, chat, and initial messages from inline JSON", async () => {
    const simulator = await createSimulator(`
      {
        "accounts": {
          "alice": {
            "name": "Alice",
            "avatar": { "text": "A", "from": "#3370ff", "to": "#1b4ecc" },
            "chats": [
              {
                "id": "ops",
                "name": "Ops Bot",
                "avatar": { "icon": "bot", "from": "#3370ff", "to": "#1b4ecc" },
                "preview": "Daily report is ready"
              }
            ]
          }
        },
        "initial": {
          "account": "alice",
          "chat": "ops",
          "messages": {
            "ops": [{ "from": "bot", "text": "Daily report is ready", "time": "09:00" }]
          }
        }
      }
    `);

    expect(simulator.querySelector(".dk-lark-account-name")?.textContent).toBe("Alice");
    expect(simulator.querySelector(".dk-lark-chat-name")?.textContent).toBe("Ops Bot");
    expect(simulator.querySelector(".dk-lark-bubble")?.textContent).toBe("Daily report is ready");
  });

  it("waits for parser-provided JSON children before initialization", async () => {
    const env = installDom();
    const { createPluginRegistry, createLarkSimulatorPlugin } = await loadModules();
    const registry = createPluginRegistry(env, {
      officialPluginNames: ["lark-simulator"],
    });
    registry.registerBuiltInPlugin(createLarkSimulatorPlugin("test"));

    const simulator = env.document.createElement("dk-lark-simulator");
    env.document.body.appendChild(simulator);
    simulator.innerHTML = `
      <script type="application/json">
        {
          "accounts": {
            "alex": {
              "name": "Alex",
              "avatar": { "text": "A", "from": "#3370ff", "to": "#1b4ecc" },
              "chats": [{ "id": "assistant", "name": "Assistant Bot" }]
            }
          },
          "initial": { "account": "alex", "chat": "assistant" }
        }
      </script>
    `;

    await flushTimers();

    expect(simulator.querySelector(".dk-lark-account-name")?.textContent).toBe("Alex");
    expect(simulator.querySelector(".dk-lark-header-title")?.textContent).toBe("Assistant Bot");
  });

  it("runs script actions through the public next API", async () => {
    const simulator = await createSimulator(`
      {
        "accounts": {
          "alice": {
            "name": "Alice",
            "avatar": { "text": "A", "from": "#3370ff", "to": "#1b4ecc" },
            "chats": [
              {
                "id": "assistant",
                "name": "Assistant Bot",
                "avatar": { "icon": "bot", "from": "#3370ff", "to": "#1b4ecc" }
              }
            ]
          }
        },
        "initial": { "account": "alice", "chat": "assistant" },
        "script": [
          { "do": [["type", "Send report"], ["send"], ["reply", "Report sent"]] }
        ]
      }
    `);

    await simulator.next({ instant: true });

    const bubbles = Array.from(simulator.querySelectorAll(".dk-lark-bubble"), textContent);
    expect(bubbles).toEqual(["Send report", "Report sent"]);
  });

  it("creates a new chat at runtime and highlights it without switching away", async () => {
    const simulator = await createSimulator(`
      {
        "accounts": {
          "alex": {
            "name": "Alex",
            "avatar": { "text": "A", "from": "#3370ff", "to": "#1b4ecc" },
            "chats": [
              {
                "id": "factory",
                "name": "Assistant Manager",
                "avatar": { "icon": "bot", "from": "#3370ff", "to": "#1b4ecc" }
              }
            ]
          }
        },
        "initial": { "account": "alex", "chat": "factory" },
        "script": [
          {
            "do": [
              [
                "createChat",
                {
                  "id": "task-bot",
                  "name": "Task Bot",
                  "avatar": { "text": "T", "color": "#21a67a" },
                  "preview": "How can I help?",
                  "highlight": 1,
                  "messages": [
                    {
                      "from": "bot",
                      "name": "Task Bot",
                      "text": "How can I help?",
                      "card": {
                        "title": "Skill selection",
                        "skills": [{ "name": "Web search", "status": "installed" }]
                      }
                    }
                  ]
                }
              ]
            ]
          }
        ]
      }
    `);

    const running = simulator.next();
    expect(simulator.querySelector(".dk-lark-header-title")?.textContent).toBe("Assistant Manager");
    expect(simulator.querySelector('[data-dk-lark-chat="task-bot"]')).not.toBeNull();
    expect(
      simulator
        .querySelector('[data-dk-lark-chat="task-bot"]')
        ?.classList.contains("dk-lark-highlight")
    ).toBe(true);

    await running;
    simulator.state.chatId = "task-bot";
    simulator.render();

    expect(
      simulator
        .querySelector('[data-dk-lark-chat="task-bot"]')
        ?.classList.contains("dk-lark-highlight")
    ).toBe(false);
    expect(simulator.querySelector(".dk-lark-bubble")?.textContent).toBe("How can I help?");
    expect(simulator.querySelector(".dk-lark-card-message")).not.toBeNull();
    expect(simulator.querySelector(".dk-lark-skill-card.installed")?.textContent).toContain(
      "Web search"
    );
  });

  it("lets card buttons show a pressed state before advancing the script", async () => {
    const simulator = await createSimulator(`
      {
        "accounts": {
          "alex": {
            "name": "Alex",
            "avatar": { "text": "A", "from": "#3370ff", "to": "#1b4ecc" },
            "chats": [{ "id": "factory", "name": "Assistant Manager" }]
          }
        },
        "initial": { "account": "alex", "chat": "factory" },
        "script": [
          {
            "do": [
              [
                "reply",
                "Create this bot?",
                {
                  "card": {
                    "title": "Create helper",
                    "html": "<button class='primary' data-dk-lark-action='next' data-dk-lark-instant='true' data-dk-lark-press-duration='1'>Create bot</button>"
                  }
                }
              ]
            ]
          },
          { "do": [["reply", "Created"]] }
        ]
      }
    `);

    await simulator.next({ instant: true });
    const button = simulator.querySelector(".dk-lark-card-custom button");
    button.click();

    expect(button.classList.contains("dk-lark-button-pressed")).toBe(true);
    await new Promise((resolve) => setTimeout(resolve, 4));

    const bubbles = Array.from(simulator.querySelectorAll(".dk-lark-bubble"), textContent);
    expect(bubbles).toEqual(["Create this bot?", "Created"]);
  });

  it("renders optional card banners above custom card content", async () => {
    const simulator = await createSimulator(`
      {
        "accounts": {
          "alex": {
            "name": "Alex",
            "avatar": { "text": "A" },
            "chats": [{ "id": "factory", "name": "Assistant Manager" }]
          }
        },
        "initial": { "account": "alex", "chat": "factory" },
        "script": [
          {
            "do": [
              [
                "reply",
                "",
                {
                  "card": {
                    "title": "Task complete",
                    "banner": {
                      "title": "Scheduled report",
                      "subtitle": "Task completed",
                      "tone": "success"
                    },
                    "html": "<h2>Generated report</h2>"
                  }
                }
              ]
            ]
          }
        ]
      }
    `);

    await simulator.next({ instant: true });

    expect(simulator.querySelector(".dk-lark-card-banner strong")?.textContent).toBe(
      "Scheduled report"
    );
    expect(simulator.querySelector(".dk-lark-card-banner span:last-child")?.textContent).toBe(
      "Task completed"
    );
    expect(simulator.querySelector(".dk-lark-card-custom h2")?.textContent).toBe(
      "Generated report"
    );
  });

  it("delays reply cards until streamed text finishes", async () => {
    const simulator = await createSimulator(`
      {
        "accounts": {
          "alex": {
            "name": "Alex",
            "avatar": { "text": "A", "from": "#3370ff", "to": "#1b4ecc" },
            "chats": [{ "id": "factory", "name": "Assistant Manager" }]
          }
        },
        "initial": { "account": "alex", "chat": "factory" },
        "script": [
          {
            "do": [
              [
                "reply",
                "Draft created",
                {
                  "card": {
                    "title": "Pending helper",
                    "html": "<button data-dk-lark-button='create-contact'>Create bot</button>"
                  }
                }
              ]
            ]
          }
        ]
      }
    `);

    const running = simulator.next();
    expect(simulator.querySelector(".dk-lark-bubble")?.textContent).toBe("D");
    expect(simulator.querySelector(".dk-lark-card-message")).toBeNull();

    await running;

    expect(simulator.querySelector(".dk-lark-bubble")?.textContent).toBe("Draft created");
    expect(simulator.querySelector(".dk-lark-card-message")).not.toBeNull();
  });

  it("can route replies to a specific chat without switching the active chat", async () => {
    const simulator = await createSimulator(`
      {
        "accounts": {
          "alex": {
            "name": "Alex",
            "avatar": { "text": "A" },
            "chats": [{ "id": "factory", "name": "Assistant Manager" }]
          }
        },
        "initial": { "account": "alex", "chat": "factory" },
        "script": [
          {
            "do": [
              ["createChat", { "id": "task-bot", "name": "Task Bot", "switch": true }],
              ["reply", "Created Task Bot", { "chatId": "factory" }]
            ]
          }
        ]
      }
    `);

    await simulator.next({ instant: true });

    expect(simulator.state.chatId).toBe("task-bot");
    expect(simulator.state.messages.factory.at(-1)?.text).toBe("Created Task Bot");
    expect(simulator.state.messages["task-bot"]).toEqual([]);
  });

  it("supports scripted card button press actions", async () => {
    const simulator = await createSimulator(`
      {
        "accounts": {
          "alex": {
            "name": "Alex",
            "avatar": { "text": "A", "from": "#3370ff", "to": "#1b4ecc" },
            "chats": [{ "id": "factory", "name": "Assistant Manager" }]
          }
        },
        "initial": { "account": "alex", "chat": "factory" },
        "script": [
          {
            "do": [
              [
                "reply",
                "Create this bot?",
                {
                  "card": {
                    "title": "Create helper",
                    "html": "<button data-dk-lark-button='create-contact'>Create bot</button>"
                  }
                }
              ]
            ]
          },
          { "do": [["pressButton", { "id": "create-contact", "duration": 1 }]] },
          { "do": [["reply", "Created"]] }
        ]
      }
    `);

    await simulator.next({ instant: true });
    const running = simulator.next();
    expect(
      simulator
        .querySelector('[data-dk-lark-button="create-contact"]')
        ?.classList.contains("dk-lark-button-pressed")
    ).toBe(true);

    await running;
    expect(
      simulator
        .querySelector('[data-dk-lark-button="create-contact"]')
        ?.classList.contains("dk-lark-button-pressed")
    ).toBe(false);

    await simulator.next({ instant: true });
    expect(Array.from(simulator.querySelectorAll(".dk-lark-bubble"), textContent)).toEqual([
      "Create this bot?",
      "Created",
    ]);
  });

  it("normalizes multiline text and falls back to sensible message avatars", async () => {
    const simulator = await createSimulator(`
      {
        "accounts": {
          "alice": {
            "name": "Alice",
            "avatar": { "text": "A", "from": "#3370ff", "to": "#1b4ecc" },
            "chats": [
              {
                "id": "room",
                "name": "Project Room",
                "announcement": { "text": "Line one\\\\nLine two" }
              }
            ]
          }
        },
        "initial": {
          "account": "alice",
          "chat": "room",
          "messages": {
            "room": [
              { "from": "other", "name": "Member One", "text": "Human message" },
              { "from": "bot", "name": "Helper Bot", "text": "Bot message" }
            ]
          }
        }
      }
    `);

    expect(simulator.querySelector(".dk-lark-announcement-body")?.textContent).toBe(
      "Line one\nLine two"
    );
    const avatars = Array.from(simulator.querySelectorAll(".dk-lark-message-avatar"));
    expect(avatars[0]?.textContent).toBe("M");
    expect(avatars[1]?.querySelector("svg")).not.toBeNull();
  });

  it("assigns stable distinct default avatar backgrounds from names", async () => {
    const simulator = await createSimulator(`
      {
        "accounts": {
          "alice": {
            "name": "Alice",
            "chats": [{ "id": "room", "name": "Project Room" }]
          }
        },
        "initial": {
          "account": "alice",
          "chat": "room",
          "messages": {
            "room": [
              { "from": "other", "name": "User One", "text": "First message" },
              { "from": "other", "name": "User Two", "text": "Second message" },
              { "from": "other", "name": "User One", "text": "Third message" }
            ]
          }
        }
      }
    `);

    const backgrounds = Array.from(
      simulator.querySelectorAll(".dk-lark-message-avatar"),
      (avatar) => avatar.style.background
    );

    expect(backgrounds[0]).toBe(backgrounds[2]);
    expect(backgrounds[0]).not.toBe(backgrounds[1]);
  });

  it("renders declared tags in the chat list, chat header, and message sender", async () => {
    const simulator = await createSimulator(`
      {
        "accounts": {
          "alice": {
            "name": "Alice",
            "avatar": { "text": "A" },
            "chats": [
              {
                "id": "agent",
                "name": "Task Bot",
                "tag": "Bot",
                "avatar": { "icon": "bot", "seed": "task-bot" }
              }
            ]
          }
        },
        "initial": {
          "account": "alice",
          "chat": "agent",
          "messages": {
            "agent": [{ "from": "bot", "text": "How can I help?" }]
          }
        }
      }
    `);

    const tags = Array.from(simulator.querySelectorAll(".dk-lark-name-tag"), textContent);

    expect(tags).toEqual(["Bot", "Bot", "Bot"]);
    expect(simulator.querySelector(".dk-lark-chat-name .dk-lark-name-tag")?.textContent).toBe(
      "Bot"
    );
    expect(simulator.querySelector(".dk-lark-header-title .dk-lark-name-tag")?.textContent).toBe(
      "Bot"
    );
    expect(simulator.querySelector(".dk-lark-message-sender .dk-lark-name-tag")?.textContent).toBe(
      "Bot"
    );
  });

  it("lets individual messages override the inherited sender tag", async () => {
    const simulator = await createSimulator(`
      {
        "accounts": {
          "alice": {
            "name": "Alice",
            "avatar": { "text": "A" },
            "chats": [{ "id": "agent", "name": "Task Bot", "tag": "Bot" }]
          }
        },
        "initial": {
          "account": "alice",
          "chat": "agent",
          "messages": {
            "agent": [{ "from": "other", "name": "Reviewer", "tag": "Guest", "text": "Needs review" }]
          }
        }
      }
    `);

    expect(simulator.querySelector(".dk-lark-message-sender .dk-lark-name-tag")?.textContent).toBe(
      "Guest"
    );
  });

  it("supports mobile rendering mode without showing the desktop sidebar", async () => {
    const simulator = await createSimulator("{}", { device: "mobile" });

    expect(simulator.getAttribute("device")).toBe("mobile");
    expect(simulator.querySelector(".dk-lark-window")).not.toBeNull();
    expect(simulator.querySelector(".dk-lark-sidebar")).not.toBeNull();
  });
});

async function createSimulator(json, attrs = {}) {
  const env = installDom();
  const { createPluginRegistry, createLarkSimulatorPlugin } = await loadModules();
  const registry = createPluginRegistry(env, {
    officialPluginNames: ["lark-simulator"],
  });
  registry.registerBuiltInPlugin(createLarkSimulatorPlugin("test"));

  const simulator = env.document.createElement("dk-lark-simulator");
  for (const [key, value] of Object.entries(attrs)) simulator.setAttribute(key, value);
  simulator.innerHTML = `<script type="application/json">${json}</script>`;
  env.document.body.appendChild(simulator);
  await flushTimers();
  return simulator;
}

async function loadModules() {
  const [{ createPluginRegistry }, { createLarkSimulatorPlugin }] = await Promise.all([
    import("../../../packages/runtime-standard/src/plugin-registry.js"),
    import("./index.js"),
  ]);
  return { createPluginRegistry, createLarkSimulatorPlugin };
}

function installDom() {
  const window = new Window();
  vi.stubGlobal("window", window);
  vi.stubGlobal("document", window.document);
  vi.stubGlobal("customElements", window.customElements);
  vi.stubGlobal("HTMLElement", window.HTMLElement);
  vi.stubGlobal("requestAnimationFrame", (callback) => {
    callback();
    return 1;
  });
  return {
    window,
    document: window.document,
    customElements: window.customElements,
    HTMLElement: window.HTMLElement,
  };
}

function textContent(element) {
  return element.textContent;
}

function flushTimers() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}
