export const DEFAULT_SCENARIO = {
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
          preview: "Ready for your next request.",
        },
      ],
    },
  },
  initial: {
    account: "alice",
    chat: "assistant",
    messages: {
      assistant: [
        {
          from: "bot",
          text: "Hi, I can help demonstrate a scripted Lark workflow.",
          time: "14:20",
        },
      ],
    },
  },
  script: [],
};

export function cloneScenario(value) {
  return JSON.parse(JSON.stringify(value));
}
