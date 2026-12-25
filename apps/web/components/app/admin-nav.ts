import { HouseIcon, InboxIcon } from "lucide-react";

/** Pages in the admin sidebar, in order. */
export const ADMIN_NAV = [
  { title: "Home", href: "/home", icon: HouseIcon },
  { title: "Inbox", href: "/inbox", icon: InboxIcon },
] as const;
