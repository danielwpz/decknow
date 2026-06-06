export function h(tag, attrs = {}, children = []) {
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

const AVATAR_PALETTE = [
  ["#3370ff", "#1b4ecc"],
  ["#12b981", "#047857"],
  ["#f97316", "#c2410c"],
  ["#ec4899", "#be185d"],
  ["#8b5cf6", "#6d28d9"],
  ["#06b6d4", "#0e7490"],
  ["#84cc16", "#4d7c0f"],
  ["#f59e0b", "#b45309"],
  ["#64748b", "#334155"],
  ["#ef4444", "#b91c1c"],
];

export function icon(name) {
  const icons = {
    bot: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="8" width="14" height="10" rx="2.5"/><path d="M12 4v4M9.5 15.5h5"/><circle cx="9.5" cy="13" r="1" fill="currentColor" stroke="none"/><circle cx="14.5" cy="13" r="1" fill="currentColor" stroke="none"/></svg>',
    check:
      '<svg viewBox="0 0 18 18" fill="currentColor"><path d="M9 2.25a6.75 6.75 0 1 0 0 13.5 6.75 6.75 0 0 0 0-13.5Zm3.08 5.34-3.67 3.66a.7.7 0 0 1-.99 0L5.8 9.63a.7.7 0 1 1 .99-.99l1.13 1.13 3.17-3.17a.7.7 0 0 1 .99.99Z"/></svg>',
    message:
      '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 4.5A2.5 2.5 0 0 1 5.5 2h7A2.5 2.5 0 0 1 15 4.5v5A2.5 2.5 0 0 1 12.5 12H8l-4 3v-3.2A2.5 2.5 0 0 1 3 9.5z"/></svg>',
    calendar:
      '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.45"><rect x="3" y="4" width="12" height="11" rx="1.5"/><path d="M3 7h12M6 2.5v3M12 2.5v3"/></svg>',
    contact:
      '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.45"><circle cx="7" cy="6" r="3"/><path d="M2.5 15c0-3 2-5 4.5-5s4.5 2 4.5 5M13 5v4M11 7h4"/></svg>',
    cut: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.45"><circle cx="5" cy="5.5" r="2"/><circle cx="5" cy="12.5" r="2"/><path d="M6.7 6.7 15 15M6.7 11.3 15 3"/></svg>',
    docs: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.45"><path d="M5 2.5h5l3 3V15a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1z"/><path d="M10 2.5v3h3M6.5 9h5M6.5 12h5"/></svg>',
    emoji:
      '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.45"><circle cx="9" cy="9" r="6.5"/><circle cx="7" cy="8" r=".7" fill="currentColor" stroke="none"/><circle cx="11" cy="8" r=".7" fill="currentColor" stroke="none"/><path d="M6.5 11c.7 1 1.5 1.5 2.5 1.5s1.8-.5 2.5-1.5"/></svg>',
    expand:
      '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.45"><path d="M6.5 3H3v3.5M11.5 3H15v3.5M6.5 15H3v-3.5M11.5 15H15v-3.5"/></svg>',
    panel:
      '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.45"><path d="M4 5h10M4 9h10M4 13h7"/></svg>',
    search:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="7" cy="7" r="4.4"/><path d="m10.2 10.2 3.2 3.2"/></svg>',
    send: '<svg viewBox="0 0 18 18" fill="currentColor"><path d="M3 14.5 16 9 3 3.5v4L11 9l-8 1.5z"/></svg>',
    video:
      '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.45"><rect x="2.5" y="5" width="10" height="8" rx="1.5"/><path d="M12.5 8 16 6v6l-3.5-2"/></svg>',
    workbench:
      '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.45"><path d="M3 7h12v8H3zM6 7V4.5A1.5 1.5 0 0 1 7.5 3h3A1.5 1.5 0 0 1 12 4.5V7"/></svg>',
    plus: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M8 3v10M3 8h10"/></svg>',
    more: '<svg viewBox="0 0 16 16" fill="currentColor"><circle cx="4" cy="8" r="1.2"/><circle cx="8" cy="8" r="1.2"/><circle cx="12" cy="8" r="1.2"/></svg>',
  };
  return icons[name] || icons.message;
}

export function makeAvatar(avatar = {}, className = "dk-lark-avatar") {
  const resolved = avatar || {};
  const style = avatarStyle(resolved);
  if (resolved.textColor) style.color = resolved.textColor;
  return h("div", { class: className, style, html: resolved.icon ? icon(resolved.icon) : null }, [
    resolved.icon ? null : resolved.text || "?",
  ]);
}

export function displayText(value) {
  return String(value || "").replace(/\\n/g, "\n");
}

function avatarStyle(avatar) {
  if (avatar.from) {
    return {
      background: `linear-gradient(140deg, ${avatar.from}, ${avatar.to || avatar.from})`,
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
