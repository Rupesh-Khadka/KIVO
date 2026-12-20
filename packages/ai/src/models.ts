export const AI_MODELS = {
  classifier: { model: "gpt-5-4-nano", reasoningEffort: "none" },
  shortReply: { model: "gpt-5-4-nano", reasoningEffort: "none" },
  answer: { model: "gpt-5-6-terra", reasoningEffort: "none" },
  suggestedQuestions: { model: "gpt-5-6-terra", reasoningEffort: "medium" },
  embedding: { model: "qwen3-embedding-0-6b", dimensions: 1024 },
} as const;
