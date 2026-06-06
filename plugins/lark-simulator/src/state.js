export function createRuntimeState(scenario) {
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
    script: Array.isArray(scenario.script) ? scenario.script : [],
  };
}

export function currentAccount(scenario, state) {
  return (
    state.accounts?.[state.accountId] ||
    scenario.accounts?.[state.accountId] ||
    firstValue(state.accounts) ||
    firstValue(scenario.accounts) ||
    {}
  );
}

export function currentChat(scenario, state) {
  const account = currentAccount(scenario, state);
  return account.chats?.find((chat) => chat.id === state.chatId) || account.chats?.[0] || {};
}

export function ensureChatMessages(state, chatId = state.chatId) {
  state.messages[chatId] ||= [];
  return state.messages[chatId];
}

export function resetRuntimeState(scenario) {
  return createRuntimeState(scenario);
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
      chats: Array.isArray(account.chats) ? account.chats.map((chat) => ({ ...chat })) : [],
    };
  }
  return normalized;
}

function firstValue(record = {}) {
  return Object.values(record)[0];
}
