import type * as React from "react"
import {
  Settings2,
  UsersRound,
  ClockArrowUp,
  ChartColumn,
  Files, 
} from "lucide-react"
import { NavMain } from "@/components/nav-main"
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import logo from "@/assets/logo.png"

const data = {
  navMain: [
    {
      title: "Clienti",
      url: "/clienti",
      icon: UsersRound,
    },
    {
      title: "Documenti",
      url: "/documenti",
      icon: Files,
    },
    {
      title: "Schede",
      url: "/schede",
      icon: ClockArrowUp,
    },
    {
      title: "Analytics",
      url: "/analytics",
      icon: ChartColumn,
    },
    {
      title: "Impostazioni",
      url: "/impostazioni",
      icon: Settings2,
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <div className="grid flex-1 text-left text-sm leading-tight">
                <img src={logo} alt="Gym Logo" />
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}
