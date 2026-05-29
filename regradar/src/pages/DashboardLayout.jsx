import React, { useState, useEffect, useRef } from 'react';
import { Outlet, Link } from 'react-router-dom';
import supabase from '../integrations/supabase/client';
import Sidebar from '../components/Sidebar';
import ChatbotWidget from '../components/ChatbotWidget';
import { 
  Menu, 
  Search, 
  CircleHelp, 
  Bell, 
  Activity,
  X,
  ArrowRight,
  AlertTriangle,
  Info,
  CheckCircle
} from 'lucide-react';

// Map severity to colour class & icon
function severityMeta(severity) {
  switch (severity) {
    case 'Critical': return { color: 'text-red-500', bg: 'bg-red-500/10', icon: AlertTriangle };
    case 'High': return { color: 'text-orange-400', bg: 'bg-orange-400/10', icon: AlertTriangle };
    case 'Medium': return { color: 'text-yellow-400', bg: 'bg-yellow-400/10', icon: Info };
    default: return { color: 'text-green-400', bg: 'bg-green-400/10', icon: CheckCircle };
  }
}

export default function DashboardLayout() {
  const [bdStatus, setBdStatus] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [alerts, setAlerts] = useState([]);
  const [searchVal, setSearchVal] = useState('');
  const bellRef = useRef(null);
  const panelRef = useRef(null);

  useEffect(() => {
    // Check Bright Data Status via mock client
    supabase.functions.invoke("bright-data", { body: { action: "status" } }).then(({ data }) => {
      setBdStatus(data);
    });

    // Fetch alerts for notification panel
    fetchAlerts();
  }, []);

  async function fetchAlerts() {
    const { data } = await supabase.from('alerts').select('*').order('created_at', { ascending: false });
    if (data) setAlerts(data);
  }

  // Close panel when clicking outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (
        panelRef.current && !panelRef.current.contains(e.target) &&
        bellRef.current && !bellRef.current.contains(e.target)
      ) {
        setNotifOpen(false);
      }
    }
    if (notifOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [notifOpen]);

  const unreadAlerts = alerts.filter(a => a.status === 'Unread');
  const isBdReady = bdStatus?.configured;

  return (
    <div className="min-h-screen flex w-full bg-background relative">
      {/* Sidebar on Desktop */}
      <div className="hidden md:block">
        <Sidebar />
      </div>

      {/* Mobile Drawer Menu (overlay) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity" 
            onClick={() => setMobileMenuOpen(false)}
          />
          {/* Drawer content */}
          <div className="relative w-60 max-w-xs bg-sidebar flex-col z-50 flex shadow-xl animate-in fade-in slide-in-from-left">
            <div className="absolute top-3.5 right-3.5">
              <button 
                onClick={() => setMobileMenuOpen(false)} 
                className="p-1 text-sidebar-foreground hover:text-white"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <Sidebar onNavigate={() => setMobileMenuOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Header */}
        <header className="h-14 border-b border-border bg-card flex items-center gap-3 px-3 md:px-5 shrink-0">
          {/* Mobile menu trigger */}
          <button 
            onClick={() => setMobileMenuOpen(true)}
            className="md:hidden p-2 -ml-2 text-muted-foreground hover:text-foreground cursor-pointer"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Search Bar */}
          <div className="flex-1 max-w-xl relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input 
              placeholder="Search updates, sources, jurisdictions…" 
              value={searchVal}
              onChange={e => setSearchVal(e.target.value)}
              className="w-full h-9 pl-8 pr-3 rounded border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/40"
            />
          </div>

          {/* Status Indicators */}
          <div className="hidden sm:flex items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded border border-border bg-secondary">
              <span className={`h-1.5 w-1.5 rounded-full animate-pulse ${isBdReady ? "bg-success" : "bg-warning"}`} />
              {isBdReady ? "Bright Data ready" : "Demo mode"}
            </span>
            <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded border border-border text-muted-foreground">
              <Activity className="h-3 w-3" />
              Live
            </span>
          </div>

          {/* Help */}
          <button className="p-2 text-muted-foreground hover:text-foreground cursor-pointer" aria-label="Help">
            <CircleHelp className="h-4 w-4" />
          </button>
          
          {/* 🔔 Notification Bell — now interactive */}
          <div className="relative">
            <button 
              ref={bellRef}
              onClick={() => { setNotifOpen(v => !v); fetchAlerts(); }}
              className="relative p-2 text-muted-foreground hover:text-foreground cursor-pointer transition-colors" 
              aria-label="Notifications"
            >
              <Bell className={`h-4 w-4 ${notifOpen ? 'text-foreground' : ''}`} />
              {unreadAlerts.length > 0 && (
                <span className="absolute top-1 right-1 h-4 w-4 rounded-full bg-critical text-destructive-foreground text-[9px] font-bold grid place-items-center">
                  {unreadAlerts.length > 9 ? '9+' : unreadAlerts.length}
                </span>
              )}
            </button>

            {/* Dropdown Panel */}
            {notifOpen && (
              <div 
                ref={panelRef}
                className="absolute right-0 top-full mt-2 w-80 bg-card border border-border rounded-lg shadow-xl z-50 overflow-hidden"
              >
                {/* Panel Header */}
                <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                  <div className="font-semibold text-sm text-foreground">Notifications</div>
                  {unreadAlerts.length > 0 && (
                    <span className="text-xs bg-critical/10 text-critical border border-critical/20 px-2 py-0.5 rounded-full font-medium">
                      {unreadAlerts.length} unread
                    </span>
                  )}
                </div>

                {/* Alert Items */}
                <div className="max-h-72 overflow-y-auto divide-y divide-border">
                  {alerts.length === 0 ? (
                    <div className="px-4 py-8 text-center text-sm text-muted-foreground">
                      No notifications yet
                    </div>
                  ) : (
                    alerts.slice(0, 6).map(alert => {
                      const meta = severityMeta(alert.severity);
                      const Icon = meta.icon;
                      return (
                        <div 
                          key={alert.id}
                          className={`px-4 py-3 flex items-start gap-3 hover:bg-secondary/40 transition-colors ${alert.status === 'Unread' ? 'bg-secondary/20' : ''}`}
                        >
                          <div className={`mt-0.5 p-1.5 rounded ${meta.bg} shrink-0`}>
                            <Icon className={`h-3 w-3 ${meta.color}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className={`text-xs font-semibold ${meta.color}`}>{alert.severity}</div>
                            <div className="text-sm font-medium text-foreground leading-tight line-clamp-2 mt-0.5">
                              {alert.title}
                            </div>
                            <div className="text-xs text-muted-foreground mt-0.5">{alert.source}</div>
                          </div>
                          {alert.status === 'Unread' && (
                            <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-critical shrink-0" />
                          )}
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Footer Link */}
                <div className="px-4 py-2.5 border-t border-border">
                  <Link 
                    to="/app/alerts"
                    onClick={() => setNotifOpen(false)}
                    className="text-xs text-accent hover:underline inline-flex items-center gap-1 font-medium"
                  >
                    View all alerts <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Dynamic Outlet */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
      <ChatbotWidget />
    </div>
  );
}


