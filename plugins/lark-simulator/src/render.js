import { displayText, h, icon, makeAvatar } from "./dom.js";
import { currentAccount, currentChat } from "./state.js";

export function renderSimulator(controller) {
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
      renderMain(controller),
    ]),
    renderControls(controller),
  ]);
}

function renderAppRail(controller) {
  const account = currentAccount(controller.scenario, controller.state);
  return h("aside", { class: "dk-lark-rail" }, [
    h("div", { class: "dk-lark-traffic", "aria-hidden": "true" }, [
      h("span", { class: "red" }),
      h("span", { class: "yellow" }),
      h("span", { class: "green" }),
    ]),
    h(
      "button",
      {
        class: "dk-lark-account",
        title: account.email || account.name || "account",
        "data-dk-lark-target": "account",
      },
      [
        makeAvatar(account.avatar || textAvatar(account.name), "dk-lark-account-avatar"),
        h("span", { class: "dk-lark-account-name", text: account.name || "User" }),
      ]
    ),
    h("button", { class: "dk-lark-rail-round", title: "搜索", html: icon("search") }),
    h("button", { class: "dk-lark-rail-round", title: "新建", html: icon("plus") }),
    h("nav", { class: "dk-lark-nav", "aria-label": "Lark navigation" }, [
      navItem("消息", "message", true, "1"),
      navItem("日历", "calendar"),
      navItem("云文档", "docs"),
      navItem("知识库", "docs"),
      navItem("更多", "more"),
      navItem("通讯录", "contact"),
      navItem("视频会议", "video"),
      navItem("工作台", "workbench"),
    ]),
  ]);
}

function renderConversationPanel(controller) {
  const account = currentAccount(controller.scenario, controller.state);
  return h("aside", { class: "dk-lark-sidebar" }, [
    h("header", { class: "dk-lark-sidebar-header" }, [
      h("div", { class: "dk-lark-sidebar-title" }, [
        h("span", { class: "dk-lark-sidebar-menu", html: icon("panel") }),
        h("span", { text: "消息" }),
      ]),
      h("div", { class: "dk-lark-workspaces" }, workspaceItems(account)),
    ]),
    h("section", { class: "dk-lark-chat-list" }, [
      h(
        "div",
        { class: "dk-lark-chat-items" },
        account.chats?.map((chat) => chatItem(controller, chat))
      ),
    ]),
  ]);
}

function navItem(label, iconName, active = false, badge = "") {
  return h("button", { class: `dk-lark-nav-item${active ? " active" : ""}`, title: label }, [
    h("span", { html: icon(iconName) }),
    h("span", { text: label }),
    badge ? h("span", { class: "dk-lark-nav-badge", text: badge }) : null,
  ]);
}

function workspaceItems(account) {
  const items = account.workspaces || [
    { text: "W", label: "Workspace", color: "#e58a2b" },
    { text: "O", label: "Operations", color: "#18b956" },
    { text: "N", label: "News", color: "#55c55a", badge: "1" },
    { text: "P", label: "Project", color: "#4185f4" },
  ];
  return items.map((item) =>
    h("button", { class: "dk-lark-workspace", title: item.label || item.text }, [
      h("span", { style: { background: item.color || "#5f9cff" }, text: item.text || "?" }),
      item.badge ? h("em", { text: item.badge }) : null,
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
      },
    },
    [
      makeAvatar(chat.avatar || textAvatar(chat.name), "dk-lark-chat-avatar"),
      h("span", { class: "dk-lark-chat-meta" }, [
        h("span", { class: "dk-lark-chat-row" }, [
          renderNameWithTag("span", "dk-lark-chat-name", chat.name, chat.tag),
          h("span", { class: "dk-lark-chat-time", text: chat.time || "" }),
        ]),
        h("span", { class: "dk-lark-chat-preview", text: chat.preview || chat.subtitle || "" }),
      ]),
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
    renderComposer(controller),
  ]);
}

function renderChatHeader(chat) {
  return h(
    "header",
    {
      class: "dk-lark-chat-header",
      "data-dk-lark-target": "chat-header",
    },
    [
      makeAvatar(chat.avatar || textAvatar(chat.name), "dk-lark-header-avatar"),
      h("div", { class: "dk-lark-header-text" }, [
        renderNameWithTag("div", "dk-lark-header-title", chat.name || "Chat", chat.tag),
        h("div", {
          class: "dk-lark-header-subtitle",
          text: chat.subtitle || `👥 ${chat.memberCount || "1987"} · 群聊`,
        }),
      ]),
      h("div", { class: "dk-lark-header-actions" }, [
        h("button", { title: "search", html: icon("search") }),
        h("button", { title: "video", html: icon("video") }),
        h("button", { title: "invite", html: icon("contact") }),
        h("button", { title: "calendar", html: icon("calendar") }),
        h("button", { title: "more", html: icon("more") }),
      ]),
    ]
  );
}

function renderRoomTabs(chat) {
  const tabs = chat.tabs || ["消息", "云文档", "群公告", "Pin", "文件"];
  return h("nav", { class: "dk-lark-room-tabs", "aria-label": "Chat tabs" }, [
    ...tabs.map((tab, index) => h("button", { class: index === 0 ? "active" : "", text: tab })),
    h("button", { class: "dk-lark-tab-add", html: icon("plus"), title: "add tab" }),
  ]);
}

function renderBanner(banner) {
  return h("div", { class: "dk-lark-banner", "data-dk-lark-target": "banner" }, [
    h("strong", { text: banner.title || "提示" }),
    h("span", { text: banner.body || "" }),
  ]);
}

function renderAnnouncement(chat) {
  const announcement = chat.announcement;
  if (!announcement) return null;
  return h("section", { class: "dk-lark-announcement", "data-dk-lark-target": "announcement" }, [
    h("div", { class: "dk-lark-announcement-author" }, [
      h("span", { class: "dk-lark-announcement-icon", text: announcement.icon || "📌" }),
      h("strong", { text: announcement.author || "群公告" }),
      h("span", { text: announcement.meta || "" }),
    ]),
    h("div", { class: "dk-lark-announcement-body", text: displayText(announcement.text) }),
    h("button", { class: "dk-lark-announcement-close", title: "close", text: "×" }),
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
      },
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
      "data-dk-lark-target": `message:${index}`,
    },
    [
      makeAvatar(avatar, "dk-lark-message-avatar"),
      h("div", { class: "dk-lark-message-body" }, [
        h("div", { class: "dk-lark-message-meta" }, [
          renderNameWithTag("span", "dk-lark-message-sender", name || "", tag),
          h("time", { text: message.time || "" }),
        ]),
        message.text
          ? h("div", { class: "dk-lark-bubble", text: displayText(message.text) })
          : null,
        message.card ? renderCard(controller, message.card) : null,
        message.attachment
          ? h("div", { class: "dk-lark-attachment", text: message.attachment })
          : null,
      ]),
    ]
  );
}

function renderNameWithTag(tagName, className, name, tag) {
  return h(tagName, { class: className }, [
    h("span", { class: "dk-lark-name-text", text: name || "" }),
    renderTag(tag),
  ]);
}

function renderTag(tag) {
  const normalized = normalizeTag(tag);
  if (!normalized) return null;
  return h("span", {
    class: `dk-lark-name-tag tone-${token(normalized.tone || "neutral")}`,
    text: normalized.text,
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
    `density-${token(card.density || "default")}`,
  ].join(" ");
  const content =
    card.html || card.contentHtml
      ? [renderCardHtml(controller, card.html || card.contentHtml)]
      : contentBlocks.map((block) => renderCardBlock(controller, block));
  const actions = actionBlocks.map((block) => renderCardBlock(controller, block));

  return h("section", { class: className, "data-dk-lark-target": card.target }, [
    renderCardHeader(card),
    ...content,
    ...actions,
  ]);
}

function renderCardHeader(card) {
  const banner = normalizeCardBanner(card);
  if (banner) return renderCardBanner(banner);
  return h("div", { class: "dk-lark-card-head" }, [
    card.icon ? h("span", { class: "dk-lark-card-icon", html: icon(card.icon) }) : null,
    h("div", { class: "dk-lark-card-title-block" }, [
      h("strong", { text: card.title || "卡片" }),
      card.subtitle ? h("span", { text: card.subtitle }) : null,
    ]),
    card.badge ? h("em", { text: card.badge }) : null,
  ]);
}

function normalizeCardBanner(card = {}) {
  if (!card.banner) return null;
  const banner = typeof card.banner === "string" ? { title: card.banner } : card.banner;
  return {
    title: banner.title || card.title || "卡片",
    subtitle: banner.subtitle || card.subtitle || "",
    icon: banner.icon || card.icon || "check",
    tone: banner.tone || card.tone || "success",
  };
}

function renderCardBanner(banner) {
  return h("div", { class: `dk-lark-card-banner tone-${token(banner.tone || "success")}` }, [
    h("span", { class: "dk-lark-card-banner-icon", html: icon(banner.icon || "check") }),
    h("div", { class: "dk-lark-card-banner-copy" }, [
      h("strong", { text: banner.title || "卡片" }),
      banner.subtitle ? h("span", { text: banner.subtitle }) : null,
    ]),
  ]);
}

function renderCardHtml(controller, value) {
  return h("div", {
    class: "dk-lark-card-custom",
    html: String(value || ""),
    onclick: (event) => clickCustomCardButton(controller, event),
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
    h("dd", { text: displayText(field.value) }),
  ]);
}

function renderSkillCard(controller, skill = {}) {
  const installed = skill.status === "installed";
  return h("article", { class: `dk-lark-skill-card${installed ? " installed" : ""}` }, [
    h("div", { class: "dk-lark-skill-card-head" }, [
      h("span", { html: icon(skill.icon || "docs") }),
      h("strong", { text: skill.name || "Skill" }),
    ]),
    h("p", { text: skill.description || "" }),
    h("button", {
      disabled: installed,
      onclick: (event) => clickCardButton(controller, event, skill),
      text: installed ? "已安装" : skill.action || "安装",
    }),
  ]);
}

function renderCardAction(controller, action = {}) {
  const state = action.state || "";
  return h("button", {
    class: [action.primary ? "primary" : action.style || "", state ? `state-${token(state)}` : ""]
      .filter(Boolean)
      .join(" "),
    disabled: action.disabled || state === "disabled",
    onclick: (event) => clickCardButton(controller, event, action),
    text: action.label || "确认",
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
      pressDuration: dataset.dkLarkPressDuration,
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
  return String(value || "default")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-");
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
    text:
      String(name || "?")
        .trim()
        .slice(0, 1) || "?",
    seed: name,
  };
}

function renderComposer(controller) {
  const active = controller.state.composer.trim().length > 0;
  return h("footer", { class: "dk-lark-composer", "data-dk-lark-target": "composer" }, [
    h("div", {
      class: "dk-lark-composer-input",
      text: controller.state.composer || "",
      "data-placeholder": "输入消息",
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
        html: icon("send"),
      }),
    ]),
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
      text: "上一步",
    }),
    h("span", { text: total ? `${current}/${total}` : "0/0" }),
    h("button", {
      class: "dk-lark-control-next",
      disabled: controller.state.stepIndex >= total - 1,
      onclick: () => controller.next(),
      text: "下一步",
    }),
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
  return (
    (id &&
      (button.dataset.dkLarkButton === id ||
        button.dataset.dkLarkId === id ||
        button.dataset.dkLarkAction === id ||
        button.getAttribute("data-dk-lark-target") === id)) ||
    (label && button.textContent.trim() === label)
  );
}

function scrollMessages(host) {
  requestAnimationFrame(() => {
    const messages = host.querySelector(".dk-lark-messages");
    if (messages) messages.scrollTop = messages.scrollHeight;
  });
}
