"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  UserRound,
  FlaskConical,
  Pill,
  UtensilsCrossed,
  Sparkles,
  Activity,
  Stethoscope,
  CalendarClock,
  CreditCard,
  Salad,
  LogOut,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { signOutAction } from "@/lib/auth-actions";

const NAV_GROUPS = [
  {
    label: "Overview",
    items: [{ href: "/dashboard", label: "Dashboard", icon: Home }],
  },
  {
    label: "Health",
    items: [
      { href: "/dashboard/profile", label: "Health profile", icon: UserRound },
      { href: "/dashboard/labs", label: "Lab results", icon: FlaskConical },
      { href: "/dashboard/medications", label: "Medications", icon: Pill },
      { href: "/dashboard/symptoms", label: "Symptoms", icon: Activity },
    ],
  },
  {
    label: "Nutrition",
    items: [
      { href: "/dashboard/meal-plans", label: "Meal plans", icon: UtensilsCrossed },
      { href: "/dashboard/generate", label: "Generate plan", icon: Sparkles },
    ],
  },
  {
    label: "Care",
    items: [
      { href: "/dashboard/dietitians", label: "Find a dietitian", icon: Stethoscope },
      { href: "/dashboard/bookings", label: "Bookings", icon: CalendarClock },
      { href: "/dashboard/subscription", label: "Subscription", icon: CreditCard },
    ],
  },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar>
      <SidebarHeader>
        <Link href="/" className="flex items-center gap-2 px-2 py-1.5 font-semibold">
          <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Salad className="size-4" />
          </span>
          FoodMed AI
        </Link>
      </SidebarHeader>
      <SidebarContent>
        {NAV_GROUPS.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      isActive={pathname === item.href}
                      render={<Link href={item.href} />}
                    >
                      <item.icon />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <form action={signOutAction}>
              <SidebarMenuButton type="submit">
                <LogOut />
                <span>Sign out</span>
              </SidebarMenuButton>
            </form>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
