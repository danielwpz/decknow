import { createRuntimeState, currentAccount, ensureChatMessages } from "./state.js";

export async function runScriptToStep(controller, targetStep, options = {}) {
  controller.state = createRuntimeState(controller.scenario);
  controller.render();

  const max = Math.min(Number(targetStep) || 0, controller.state.script.length - 1);
  for (let index = 0; index <= max; index += 1) {
    controller.state.stepIndex = index;
    await runStep(controller, controller.state.script[index], options);
  }
  controller.render();
}

export async function runStep(controller, step, options = {}) {
  for (const action of step?.do || []) {
    await runAction(controller, action, options);
  }
}

export async function runAction(controller, action, options = {}) {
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

  if (
    !fast &&
    !["type", "reply", "highlight", "pressButton", "wait", "createChat"].includes(name)
  ) {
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
    clearMessages: "clear",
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
  const chat =
    typeof value === "string"
      ? {
          id: value,
          name: value,
        }
      : { ...value };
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
    message: cleanMessage,
  };
}

async function pressButton(controller, target = {}, duration, fast) {
  if (fast) return;
  const config =
    typeof target === "string"
      ? {
          label: target,
        }
      : { ...target };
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
    controller.state.banner = value === true ? { title: "账号已停用", body: "" } : value;
  }
}
