import { cloneScenario, DEFAULT_SCENARIO } from "./data.js";

export function readScenario(host) {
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
    messages: {},
  };
}
