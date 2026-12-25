"use client";

import { useQuery } from "@tanstack/react-query";
import { ChevronsUpDownIcon, LogOutIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";
import { ADMIN_NAV } from "@/components/app/admin-nav";
import { KivoMark } from "@/components/landing/kivo-mark";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { useSignOut } from "@/hooks/use-sign-out";
import { initials } from "@/lib/initials";
import { orpc } from "@/lib/orpc/client";

type User = { name: string; email: string; image: string | null };

/** Owner sidebar, filled from `me.get` (hydrated from SSR). */
export function AdminSidebar(props: ComponentProps<typeof Sidebar>) {
  const { data } = useQuery(orpc.me.get.queryOptions());
  return (
    <AdminSidebarFrame
      workspaceName={data?.workspace.name}
      user={data?.user}
      {...props}
    />
  );
}

/** The sidebar without data; also the loading state of `AdminSidebar`. */
export function AdminSidebarFrame({
  workspaceName,
  user,
  ...props
}: ComponentProps<typeof Sidebar> & { workspaceName?: string; user?: User }) {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();

  return (
    <Sidebar collapsible="icon" variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              render={
                <Link href="/home" onClick={() => setOpenMobile(false)} />
              }
            >
              <span className="bg-sidebar-primary text-sidebar-primary-foreground flex size-8 shrink-0 items-center justify-center rounded-lg">
                <KivoMark className="size-5" />
              </span>
              <span className="grid flex-1 text-left leading-tight">
                <span className="font-semibold tracking-tight">KIVO</span>
                {workspaceName ? (
                  <span className="text-muted-foreground truncate text-xs">
                    {workspaceName}
                  </span>
                ) : (
                  <Skeleton className="mt-1 h-3 w-24" />
                )}
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <nav aria-label="Main">
              <SidebarMenu>
                {ADMIN_NAV.map(({ title, href, icon: Icon }) => (
                  <SidebarMenuItem key={href}>
                    <SidebarMenuButton
                      tooltip={title}
                      isActive={pathname === href}
                      render={
                        <Link
                          href={href}
                          aria-current={pathname === href ? "page" : undefined}
                          onClick={() => setOpenMobile(false)}
                        />
                      }
                    >
                      <Icon />
                      <span>{title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </nav>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <UserMenu user={user} />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

function UserMenu({ user }: { user?: User }) {
  const { isMobile } = useSidebar();
  const { signOut, pending } = useSignOut();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<SidebarMenuButton size="lg" aria-label="Account menu" />}
      >
        <Avatar className="rounded-lg after:rounded-lg">
          {user?.image && (
            <AvatarImage src={user.image} alt="" className="rounded-lg" />
          )}
          <AvatarFallback className="bg-sidebar-accent text-sidebar-accent-foreground rounded-lg text-xs font-medium">
            {user ? initials(user.name || user.email) : null}
          </AvatarFallback>
        </Avatar>
        {user ? (
          <span className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-medium">{user.name}</span>
            <span className="text-muted-foreground truncate text-xs">
              {user.email}
            </span>
          </span>
        ) : (
          <span className="grid flex-1 gap-1.5">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-3 w-32" />
          </span>
        )}
        <ChevronsUpDownIcon className="ml-auto" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side={isMobile ? "top" : "right"}
        align="end"
        className="min-w-48"
      >
        <DropdownMenuItem onClick={signOut} disabled={pending}>
          <LogOutIcon />
          {pending ? "Signing out…" : "Sign out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
