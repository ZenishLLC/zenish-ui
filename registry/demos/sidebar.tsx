"use client";

import { BarChart3Icon, FolderIcon, InboxIcon, LifeBuoyIcon, SettingsIcon, UsersIcon } from "lucide-react";
import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty-state";
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarHeader, SidebarInset, SidebarItem, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";

export default function SidebarDemo() {
  const [page, setPage] = useState("Inbox");
  const link = (name: string) => ({ children: name, active: page === name, href: "#", onClick: () => setPage(name) });
  return (
    <SidebarProvider className="h-dvh max-h-180">
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2.5 px-1.5 py-1">
            <Avatar name="Northwind" size="sm" shape="square" />
            <span className="truncate text-[13px] font-medium">Northwind</span>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarItem icon={<InboxIcon />} trailing="12" {...link("Inbox")} />
            <SidebarItem icon={<BarChart3Icon />} {...link("Reports")} />
            <SidebarItem icon={<UsersIcon />} {...link("Customers")} />
          </SidebarGroup>
          <SidebarGroup label="Workspace">
            <SidebarItem
              icon={<FolderIcon />}
              defaultOpen
              items={
                <>
                  <SidebarItem {...link("Website")} />
                  <SidebarItem {...link("Mobile app")} />
                </>
              }
            >
              Projects
            </SidebarItem>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarItem icon={<LifeBuoyIcon />} {...link("Help")} />
          <SidebarItem icon={<SettingsIcon />} {...link("Settings")} />
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <div className="flex items-center gap-2 border-b border-border p-2.5">
          <SidebarTrigger />
          <h1 className="text-[13px] font-medium">{page}</h1>
        </div>
        <EmptyState className="my-auto" icon={<InboxIcon />} title={`${page} is up to date`} description="New work shows up here. Press Command or Control and B to fold the sidebar." />
      </SidebarInset>
    </SidebarProvider>
  );
}
