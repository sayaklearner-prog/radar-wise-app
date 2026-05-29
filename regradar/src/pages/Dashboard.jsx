import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import supabase from '../integrations/supabase/client';
import { SeverityChip } from '../components/StatusChip';
import { 
  TriangleAlert, 
  TrendingUp, 
  Radio, 
  Bell, 
  Plug, 
  Activity, 
  ArrowRight 
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  BarChart, 
  Bar, 
  CartesianGrid 
} from 'recharts';

// Seed data for risk score chart matching zge
const riskTrendData = [
  { d: "Mon", v: 58 },
  { d: "Tue", v: 62 },
  { d: "Wed", v: 65 },
  { d: "Thu", v: 68 },
  { d: "Fri", v: 71 },
  { d: "Sat", v: 71 },
  { d: "Sun", v: 71 }
];

// Seed data for risk by industry bar chart matching Wge
const riskIndustryData = [
  { k: "AI Reg.", v: 84 },
  { k: "Privacy", v: 72 },
  { k: "Fintech", v: 66 },
  { k: "Healthcare", v: 49 },
  { k: "Fin. Rep.", v: 70 },
  { k: "AML/BSA", v: 41 }
];

// Local helper StatsCard component matching Ou
function StatsCard({ label, value, icon: Icon, accentClass }) {
  return (
    <div className="panel panel-pad">
      <div className="flex items-center justify-between">
        <span className="stat-label">{label}</span>
        <Icon className={`h-4 w-4 text-muted-foreground ${accentClass}`} />
      </div>
      <div className="text-2xl font-semibold mt-2">{value}</div>
    </div>
  );
}

export default function Dashboard() {
  const [bdStatus, setBdStatus] = useState(null);
  const [updates, setUpdates] = useState([]);

  useEffect(() => {
    // Check Bright Data Config Status
    supabase.functions.invoke("bright-data", { body: { action: "status" } }).then(({ data }) => {
      setBdStatus(data);
    });

    // Fetch dynamic updates list from local Express DB
    supabase.from('updates').select('*').then(({ data }) => {
      if (data) {
        // Sort descending by publishedAt or ID
        const sorted = [...data].sort((a, b) => new Date(b.published_at) - new Date(a.published_at));
        setUpdates(sorted);
      }
    });
  }, []);

  const isBdReady = bdStatus?.configured;

  return (
    <div className="p-4 md:p-6 max-w-[1400px] mx-auto space-y-5">
      {/* Header section */}
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Compliance dashboard</h1>
          <p className="text-sm text-muted-foreground">Last 7 days · Acme Compliance workspace</p>
        </div>
        <Link 
          to="/app/connectors" 
          className="text-sm inline-flex items-center gap-1.5 bg-primary text-primary-foreground px-3 py-1.5 rounded hover:opacity-90 transition-opacity"
        >
          <Plug className="h-4 w-4" />
          Add connector
        </Link>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <StatsCard 
          label="Critical this week" 
          value="1" 
          icon={TriangleAlert} 
          accentClass="text-critical" 
        />
        <StatsCard 
          label="Updates ingested" 
          value={updates.length > 0 ? updates.length + 176 : "184"} 
          icon={TrendingUp} 
          accentClass="text-accent" 
        />
        <StatsCard 
          label="Active sources" 
          value="10" 
          icon={Radio} 
          accentClass="text-success" 
        />
        <StatsCard 
          label="Unread alerts" 
          value="3" 
          icon={Bell} 
          accentClass="text-warning" 
        />
        <StatsCard 
          label="Website connectors" 
          value="4" 
          icon={Plug} 
          accentClass="text-accent" 
        />
      </div>

      {/* Charts & Health Row */}
      <div className="grid lg:grid-cols-3 gap-3">
        {/* Risk Trend Chart Panel */}
        <div className="panel panel-pad lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <div className="stat-label">Risk score · elevated</div>
              <div className="text-3xl font-semibold mt-1">71</div>
            </div>
            <span className="chip border-warning/30 bg-warning/10 text-warning font-medium">
              Elevated
            </span>
          </div>
          
          <div className="h-40 mt-3">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={riskTrendData}>
                <defs>
                  <linearGradient id="rg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--accent))" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="hsl(var(--accent))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="d" tickLine={false} axisLine={false} className="text-xs" />
                <YAxis hide={true} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", fontSize: 12 }} />
                <Area type="monotone" dataKey="v" stroke="hsl(var(--accent))" fill="url(#rg)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Connector Health Panel */}
        <div className="panel panel-pad flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="font-medium text-sm">Connector health</div>
              <span className={`chip ${isBdReady ? "border-success/30 bg-success/10 text-success" : "border-warning/30 bg-warning/10 text-warning"}`}>
                <Activity className="h-3 w-3" />
                {isBdReady ? "Bright Data ready" : "Demo mode"}
              </span>
            </div>
            
            <ul className="mt-3 space-y-2 text-sm">
              <li className="flex justify-between font-medium">
                <span>European AI Office</span>
                <span className="text-muted-foreground text-xs font-normal">12m</span>
              </li>
              <li className="flex justify-between font-medium">
                <span>U.S. SEC</span>
                <span className="text-muted-foreground text-xs font-normal">8m</span>
              </li>
              <li className="flex justify-between font-medium">
                <span>UK FCA</span>
                <span className="text-muted-foreground text-xs font-normal">1h</span>
              </li>
              <li className="flex justify-between font-medium">
                <span>CPPA</span>
                <span className="text-warning text-xs font-normal">Pending</span>
              </li>
            </ul>
          </div>
          
          {!isBdReady && (
            <div className="mt-3 text-xs text-muted-foreground border-t border-border pt-3">
              Configure <code>BRIGHT_DATA_API_KEY</code> in settings to enable live extraction.
            </div>
          )}
        </div>
      </div>

      {/* Feed & Industry Chart Row */}
      <div className="grid lg:grid-cols-3 gap-3">
        {/* Live Regulatory Feed */}
        <div className="panel panel-pad lg:col-span-2">
          <div className="flex items-center justify-between mb-2">
            <div className="font-medium text-sm">Live regulatory feed</div>
            <Link to="/app/alerts" className="text-xs text-accent hover:underline inline-flex items-center gap-0.5 font-medium">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          
          <div className="divide-y divide-border">
            {updates.map((item) => (
              <Link 
                key={item.id} 
                to={`/app/update/${item.id}`} 
                className="block py-2.5 hover:bg-secondary/40 -mx-2 px-2 rounded transition-colors"
              >
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <SeverityChip value={item.severity} />
                  <span className="font-medium text-foreground/80">{item.jurisdiction}</span>
                  <span>·</span>
                  <span>{item.category}</span>
                  <span>·</span>
                  <span>{item.source}</span>
                  <span className="ml-auto text-[11px]">{item.published_at}</span>
                </div>
                <div className="text-sm font-medium mt-1 text-foreground">{item.title}</div>
                <div className="text-xs text-muted-foreground line-clamp-1 mt-0.5">{item.summary}</div>
              </Link>
            ))}
          </div>
        </div>

        {/* Risk by Industry Bar Chart */}
        <div className="panel panel-pad">
          <div className="font-medium text-sm">Risk by industry</div>
          <div className="h-64 mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={riskIndustryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="k" tickLine={false} axisLine={false} className="text-[10px]" />
                <YAxis hide={true} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", fontSize: 12 }} />
                <Bar dataKey="v" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
