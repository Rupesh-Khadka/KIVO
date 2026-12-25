import { Avatar, Style } from "@dicebear/core";
import glass from "@dicebear/styles/glass.json";

const agentStyle = new Style(glass);

/** Default agent avatar: a DiceBear glass orb in the widget's accent color. */
export function generatedAgentAvatarUrl(
  agentName: string,
  accentHex: string,
): string {
  return new Avatar(agentStyle, {
    seed: agentName.trim().toLowerCase(),
    backgroundColor: accentHex,
  }).toDataUri();
}
