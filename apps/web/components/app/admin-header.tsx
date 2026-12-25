"use client";

import { usePathname } from "next/navigation";
import { ADMIN_NAV } from "@/components/app/admin-nav";
import { ModeToggle } from "@/components/mode-toggle";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";

export function AdminHeader() {
  const pathname = usePathname();
  const title = ADMIN_NAV.find((item) => item.href === pathname)?.title;

  return (
    <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4 lg:px-6">
      <SidebarTrigger className="-ml-1" />
      <Separator
        orientation="vertical"
        className="mx-1 data-vertical:h-4 data-vertical:self-center"
      />
      <h1 className="text-base font-medium">{title}</h1>
      <div className="ml-auto">
        <ModeToggle />
      </div>
    </header>
  );
}
