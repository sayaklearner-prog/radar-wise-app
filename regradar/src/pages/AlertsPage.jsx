import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import supabase from '../integrations/supabase/client';
import { SeverityChip } from '../components/StatusChip';
import { Bell, Filter } from 'lucide-react';

const severityFilters = ["All", "Critical", "High", "Medium", "Low"];
const statusFilters = ["All", "Unread", "Read"];

export default function AlertsPage() {
  const [dbAlerts, setDbAlerts] = useState([]);
  const [severityFilter, setSeverityFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    fetchAlerts();
  }, []);

  async function fetchAlerts() {
    const { data } = await supabase.from('alerts').select('*');
    if (data) {
      // Sort desc by date
      const sorted = [...data].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      setDbAlerts(sorted);
    }
  }

  // Filter alerts in frontend based on selections
  const filteredAlerts = dbAlerts.filter(alert => {
    const matchesSeverity = severityFilter === "All" || alert.severity === severityFilter;
    const matchesStatus = statusFilter === "All" || alert.status === statusFilter;
    return matchesSeverity && matchesStatus;
  });

  const unreadCount = dbAlerts.filter(a => a.status === "Unread").length;

  return (
    <div className="p-4 md:p-6 max-w-[1400px] mx-auto space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight flex items-center gap-2">
          <Bell className="h-5 w-5" />
          Alerts
        </h1>
        <p className="text-sm text-muted-foreground">
          {unreadCount} unread
        </p>
      </div>

      {/* Filter toolbar */}
      <div className="panel panel-pad flex flex-wrap gap-2 items-center text-sm">
        <Filter className="h-4 w-4 text-muted-foreground" />
        
        {/* Severity Filters */}
        <div className="flex gap-1">
          {severityFilters.map(sev => (
            <button
              key={sev}
              onClick={() => setSeverityFilter(sev)}
              className={`px-2.5 py-1 rounded text-xs border font-semibold cursor-pointer transition-colors ${
                severityFilter === sev
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border hover:bg-secondary text-foreground"
              }`}
            >
              {sev}
            </button>
          ))}
        </div>

        <div className="h-4 w-px bg-border mx-2" />

        {/* Read Status Filters */}
        <div className="flex gap-1">
          {statusFilters.map(status => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-2.5 py-1 rounded text-xs border font-semibold cursor-pointer transition-colors ${
                statusFilter === status
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border hover:bg-secondary text-foreground"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Alerts list */}
      <div className="panel divide-y divide-border">
        {filteredAlerts.map((alert) => (
          <div 
            key={alert.id} 
            className="px-4 py-3 flex items-center gap-3 hover:bg-secondary/30 transition-colors"
          >
            {alert.status === "Unread" && (
              <span className="h-2 w-2 rounded-full bg-accent shrink-0" />
            )}
            
            <SeverityChip value={alert.severity} />
            
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-foreground truncate">{alert.title}</div>
              <div className="text-xs text-muted-foreground font-medium mt-0.5">
                {alert.source} · {alert.createdAt || new Date(alert.created_at).toLocaleDateString()}
              </div>
            </div>
            
            <Link 
              to={`/app/update/${alert.update_id}`} 
              className="text-xs px-2.5 py-1 rounded border border-border hover:bg-secondary font-medium cursor-pointer transition-colors bg-card"
            >
              View
            </Link>
          </div>
        ))}
        
        {filteredAlerts.length === 0 && (
          <div className="px-4 py-8 text-center text-sm text-muted-foreground font-semibold">
            No alerts match these filters.
          </div>
        )}
      </div>
    </div>
  );
}
