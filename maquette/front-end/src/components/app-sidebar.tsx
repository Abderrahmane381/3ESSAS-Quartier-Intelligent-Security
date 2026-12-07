import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Bot,
  Car,
  IdCard,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  TriangleAlert,
  Users,
  type LucideIcon,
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
  useSidebar,
} from "@/components/ui/sidebar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ModuleTagBadge } from "@/components/status-badge";
import { useDemoWithRole } from "@/lib/demo-store";
import { MODULES, ROLES, homePathForRole, isRoleId, modulesForRole, type ModuleId } from "@/lib/roles";

const ICONS: Record<ModuleId, LucideIcon> = {
  dashboard: LayoutDashboard,
  incidents: TriangleAlert,
  agents: Users,
  parking: Car,
  residents: IdCard,
  assistant: Bot,
};

export function AppSidebar() {
  const { role, setRole, logout } = useDemoWithRole();
  const { state, setOpenMobile } = useSidebar();
  const collapsed = state === "collapsed";
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <Sidebar collapsible="icon" className="top-(--banner-h)! h-[calc(100svh-var(--banner-h))]!">
      <SidebarHeader className="border-b border-sidebar-border">
        <div className="flex items-center gap-2.5 px-1 py-1.5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
            <ShieldCheck className="size-4.5" />
          </div>
          {!collapsed && (
            <div className="min-w-0 leading-tight">
              <p className="font-semibold tracking-wide text-sidebar-primary">3ESSAS</p>
              <p className="truncate text-[11px] text-sidebar-foreground/70">Sécurité intelligente de quartier</p>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-foreground/60">Modules</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {modulesForRole(role).map((id) => {
                const mod = MODULES[id];
                const Icon = ICONS[id];
                const active = pathname === mod.path || pathname.startsWith(mod.path + "/");
                return (
                  <SidebarMenuItem key={id}>
                    <SidebarMenuButton asChild isActive={active} tooltip={mod.label}>
                      <Link to={mod.path} onClick={() => setOpenMobile(false)}>
                        <Icon />
                        <span>{mod.label}</span>
                        {mod.tag && !collapsed && (
                          <ModuleTagBadge tag={mod.tag} className="ml-auto px-1.5 py-0 text-[10px]" />
                        )}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border">
        {!collapsed && (
          <div className="space-y-1.5 px-1 pb-1">
            <label htmlFor="role-switch" className="text-[11px] font-medium uppercase tracking-wider text-sidebar-foreground/60">
              Rôle simulé
            </label>
            <Select
              value={role}
              onValueChange={(v) => {
                if (!isRoleId(v)) return;
                void setRole(v).then(() => navigate({ to: homePathForRole(v) }));
              }}
            >
              <SelectTrigger id="role-switch" className="h-8 border-sidebar-border bg-sidebar-accent text-sidebar-accent-foreground">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ROLES.map((r) => (
                  <SelectItem key={r.id} value={r.id}>
                    {r.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Se déconnecter"
              onClick={() => {
                logout();
                navigate({ to: "/" });
              }}
            >
              <LogOut />
              <span>Se déconnecter</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
