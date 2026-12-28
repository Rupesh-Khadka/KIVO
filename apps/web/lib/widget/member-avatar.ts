import { Avatar, Style } from "@dicebear/core";
import initials from "@dicebear/styles/initials.json";

const memberStyle = new Style(initials);

/** Avatar of a person on the team who has no photo (PRD W-7). */
export function generatedMemberAvatarUrl(name: string): string {
  return new Avatar(memberStyle, { seed: name.trim() }).toDataUri();
}
