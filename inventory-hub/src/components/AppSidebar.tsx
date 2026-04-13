import { ChartBar, Package, ArrowsClockwise, Buildings, SignOut, UsersThree, UserCircleGear } from '@phosphor-icons/react';
import { NavLink } from '@/components/NavLink';
import { useLocation, useNavigate } from 'react-router-dom';
import { authStorage, getCurrentRole, hasAnyRole, type UserRole } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  useSidebar,
} from '@/components/ui/sidebar';

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  const location = useLocation();
  const navigate = useNavigate();
  const username = authStorage.getUsername();
  const role = getCurrentRole();
  const navItems = [
    { title: 'Dashboard', url: '/', icon: ChartBar },
    { title: 'Products', url: '/products', icon: Package },
    ...(hasAnyRole('ADMIN', 'MANAGER') ? [{ title: 'Suppliers', url: '/suppliers', icon: Buildings }] : []),
    ...(hasAnyRole('ADMIN') ? [{ title: 'Users', url: '/users', icon: UsersThree }] : []),
    { title: 'Stock Movements', url: '/stock-movements', icon: ArrowsClockwise },
    { title: 'Account', url: '/account', icon: UserCircleGear },
  ];

  const handleLogout = () => {
    authStorage.clearSession();
    navigate('/auth', { replace: true });
  };

  const roleBadgeClass: Record<UserRole, string> = {
    ADMIN: 'bg-rose-500/12 text-rose-500 border-rose-500/30',
    MANAGER: 'bg-sky-500/12 text-sky-500 border-sky-500/30',
    STAFF: 'bg-emerald-500/12 text-emerald-500 border-emerald-500/30',
  };

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <Package weight="bold" className="w-6 h-6 text-primary flex-shrink-0" />
          {!collapsed && (
            <span className="font-heading font-bold text-lg tracking-tight text-foreground">
              INVENTORY
            </span>
          )}
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-muted-foreground uppercase text-xs tracking-widest font-mono">
            {!collapsed && 'Navigation'}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end={item.url === '/'}
                      className="hover:bg-accent"
                      activeClassName="bg-primary/10 text-primary border-l-2 border-primary"
                    >
                      <item.icon weight={location.pathname === item.url ? 'fill' : 'regular'} className="w-5 h-5 mr-3 flex-shrink-0" />
                      {!collapsed && <span className="font-medium">{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-border p-2">
        {!collapsed && username && (
          <div className="px-2 pb-2">
            <div className="truncate text-xs text-muted-foreground">
              Logged in as <span className="text-foreground font-medium">{username}</span>
            </div>
            {role && (
              <Badge variant="outline" className={`mt-2 ${roleBadgeClass[role]}`}>
                {role}
              </Badge>
            )}
          </div>
        )}
        <Button variant="outline" size="sm" className="justify-start" onClick={handleLogout}>
          <SignOut size={14} weight="bold" className="mr-2" />
          {!collapsed && 'Logout'}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
