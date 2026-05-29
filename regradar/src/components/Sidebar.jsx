import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { _x } from '../context/AuthContext';
import { 
  Radar, 
  LayoutDashboard, 
  Plug, 
  Radio, 
  Bell, 
  FileText, 
  Briefcase, 
  Settings, 
  LogOut 
} from 'lucide-react';

// Sidebar Menu Mappings matching original uW
const menuItems = [
  { to: "/app", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/app/connectors", label: "Connectors", icon: Plug },
  { to: "/app/sources", label: "Sources", icon: Radio },
  { to: "/app/alerts", label: "Alerts", icon: Bell, badge: 3 },
  { to: "/app/reports", label: "Reports", icon: FileText },
  { to: "/app/executive", label: "Executive Briefs", icon: Briefcase },
  { to: "/app/settings", label: "Settings", icon: Settings }
];

export default function Sidebar({ onNavigate }) {
  const { signOut } = _x();
  const navigate = useNavigate();

  // Mock Workspace and User data matching original O0 and vg
  const org = { name: "Acme Compliance", plan: "Free workspace" };
  const user = { name: "Jane Doe", role: "Head of Compliance", initials: "JD" };

  async function handleSignOut() {
    await signOut();
    navigate("/");
  }

  return (
    <aside className="h-full w-60 shrink-0 bg-sidebar text-sidebar-foreground flex flex-col border-r border-sidebar-border">
      {/* Title / Logo block */}
      <div className="px-4 h-14 flex items-center gap-2 border-b border-sidebar-border">
        <div className="h-7 w-7 rounded bg-sidebar-primary text-sidebar-primary-foreground grid place-items-center">
          <Radar className="h-4 w-4" />
        </div>
        <div className="font-semibold tracking-tight text-sidebar-accent-foreground">RegRadar</div>
      </div>

      {/* Organization info card */}
      <div className="px-3 py-3 border-b border-sidebar-border">
        <div className="text-[11px] uppercase tracking-wide text-sidebar-foreground/60">Organization</div>
        <div className="mt-1 text-sm font-medium text-sidebar-accent-foreground">{org.name}</div>
        <div className="text-xs text-sidebar-foreground/70">{org.plan}</div>
      </div>

      {/* Navigation menu */}
      <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) => 
                `flex items-center gap-2.5 px-2.5 py-2 rounded text-sm transition-colors ${
                  isActive 
                    ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" 
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
                }`
              }
            >
              <Icon className="h-4 w-4" />
              <span className="flex-1">{item.label}</span>
              {item.badge && (
                <span className="bg-critical text-destructive-foreground text-[10px] font-semibold px-1.5 py-0.5 rounded-full">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer User Info card */}
      <div className="p-3 border-t border-sidebar-border flex items-center gap-2.5">
        <div className="h-8 w-8 rounded-full bg-sidebar-primary text-sidebar-primary-foreground grid place-items-center text-xs font-semibold">
          {user.initials}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium text-sidebar-accent-foreground truncate">{user.name}</div>
          <div className="text-xs text-sidebar-foreground/60 truncate">{user.role}</div>
        </div>
        <button 
          onClick={handleSignOut} 
          className="text-sidebar-foreground/60 hover:text-sidebar-accent-foreground cursor-pointer" 
          aria-label="Sign out"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </aside>
  );
}
