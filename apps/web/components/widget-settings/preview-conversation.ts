import type { WidgetMessage } from "@/components/widget/types";

/** Made-up exchange that shows a chat with the agent off in the preview. */
export const previewConversation = (ownerName: string): WidgetMessage[] => [
  { id: "visitor-1", author: "visitor", body: "Do you ship to Canada?" },
  { id: "handed-off", author: "system", event: "handed_off", body: "" },
  {
    id: "taken-over",
    author: "system",
    event: "taken_over",
    body: "",
    senderName: ownerName,
  },
  {
    id: "member-1",
    author: "member",
    body: "Yes, we do. Orders usually arrive within 5 to 8 business days.",
    senderName: ownerName,
  },
];
