import { larkBaseStyles } from "./base.js";
import { larkChatStyles } from "./chat.js";
import { larkChromeStyles } from "./chrome.js";
import { larkLayoutStyles } from "./layout.js";
import { larkResponsiveStyles } from "./responsive.js";

export const larkSimulatorStyles = [
  larkBaseStyles,
  larkChromeStyles,
  larkLayoutStyles,
  larkChatStyles,
  larkResponsiveStyles,
].join("\n");
