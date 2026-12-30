import type { Category } from "./types.ts";
export const agents: Category = {
  slug: "agents",
  title: "AI and agents",
  description: "Chat, tool use, approvals and everything around a running agent.",
  items: [
    {
      name: "streaming-text",
      title: "Streaming text",
      description: "Reserves space for an answer and announces the finished text once.",
      use: "token streams in a conversation.",
    },
    {
      name: "message",
      title: "Message",
      description: "Pairs an author and optional avatar with a chat turn.",
      use: "user prompts and streaming assistant replies.",
    },
    {
      name: "attachment",
      title: "Attachment",
      description: "Shows a file with metadata, a download link and a remove action.",
      use: "files attached to a prompt.",
    },
    {
      name: "prompt-input",
      title: "Prompt input",
      description: "An expanding composer with file selection, model and voice slots and a stop action.",
      use: "sending messages with Shift+Enter for a new line.",
    },
    {
      name: "message-scroller",
      title: "Message scroller",
      description: "Follows growing messages until the reader scrolls away.",
      use: "long conversations with a jump to latest button.",
    },
    {
      name: "response-feedback",
      title: "Response feedback",
      description: "A reversible helpful or unhelpful vote.",
      use: "rating a single answer.",
    },
    {
      name: "message-actions",
      title: "Message actions",
      description: "Copy feedback and named actions with keyboard tooltips.",
      use: "retrying, sharing or saving a response.",
    },
    {
      name: "suggestion-chips",
      title: "Suggestion chips",
      description: "Wrapping prompt shortcuts with optional icons.",
      use: "starting a conversation or suggesting follow-up questions.",
    },
    {
      name: "chat-history",
      title: "Chat history",
      description: "Searchable threads grouped by recency with a current marker.",
      use: "returning to earlier conversations.",
    },
  ],
};
