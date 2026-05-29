import React, { useState, useEffect } from 'react';
import { _x } from '../context/AuthContext';
import supabase from '../integrations/supabase/client';
import { SyncStatusChip } from '../components/StatusChip';
import vr from '../lib/toast';
import { z } from 'zod';
import { 
  Plug, 
  CircleAlert, 
  FlaskConical, 
  RefreshCw 
} from 'lucide-react';

const categoryOptions = [
  "AI Regulation", 
  "Privacy", 
  "Fintech", 
  "Healthcare", 
  "Financial Reporting", 
  "AML/BSA", 
  "Other"
];

// Seed Connectors Array matching original sO
const seedConnectors = [
  { id: "c-seed-1", name: "European AI Office", url: "https://digital-strategy.ec.europa.eu/en/policies/ai-office", jurisdiction: "EU", category: "AI Regulation", frequency: "Hourly", sensitivity: "High", status: "Active", lastSync: "12m ago" },
  { id: "c-seed-2", name: "U.S. SEC", url: "https://www.sec.gov/rules", jurisdiction: "US", category: "Financial Reporting", frequency: "Hourly", sensitivity: "Standard", status: "Active", lastSync: "8m ago" },
  { id: "c-seed-3", name: "UK FCA", url: "https://www.fca.org.uk/publications", jurisdiction: "UK", category: "Fintech", frequency: "Daily", sensitivity: "Standard", status: "Active", lastSync: "1h ago" },
  { id: "c-seed-4", name: "California CPPA", url: "https://cppa.ca.gov", jurisdiction: "US", category: "Privacy", frequency: "Daily", sensitivity: "High", status: "Pending sync", lastSync: "—" }
];

// Zod Schema matching original Vge
const connectorSchema = z.object({
  url: z.string().trim().url("Must be a valid URL").max(2048),
  name: z.string().trim().max(120).optional(),
  jurisdiction: z.string().trim().max(80).optional(),
  category: z.string().max(80).optional(),
  frequency: z.enum(["Hourly", "Daily", "Weekly"]),
  sensitivity: z.enum(["Low", "Standard", "High"])
});

export default function ConnectorsPage() {
  const { user } = _x();
  const [bdStatus, setBdStatus] = useState(null);
  const [dbConnectors, setDbConnectors] = useState([]);
  
  const [formData, setFormData] = useState({
    url: "",
    name: "",
    jurisdiction: "",
    category: "AI Regulation",
    frequency: "Daily",
    sensitivity: "Standard"
  });

  const [saving, setSaving] = useState(false);
  const [syncingId, setSyncingId] = useState(null);

  useEffect(() => {
    // Check Bright Data Status
    supabase.functions.invoke("bright-data", { body: { action: "status" } }).then(({ data }) => {
      setBdStatus(data);
    });
    fetchConnectors();
  }, []);

  async function fetchConnectors() {
    const { data } = await supabase
      .from("connectors")
      .select("*")
      .order("created_at", { ascending: false });
    setDbConnectors(data || []);
  }

  async function handleAddConnector(e) {
    e.preventDefault();
    if (!user) return;

    // Validate using Zod schema
    const validation = connectorSchema.safeParse(formData);
    if (!validation.success) {
      vr.error(validation.error.issues[0].message);
      return;
    }

    setSaving(true);
    
    // Parse friendly source name from URL if blank
    const parsedName = (() => {
      try {
        return new URL(formData.url).hostname.replace(/^www\./, "");
      } catch (err) {
        return formData.url;
      }
    })();

    const isLive = bdStatus?.configured;
    
    const newConnector = {
      user_id: user.id,
      url: formData.url,
      name: formData.name || parsedName,
      jurisdiction: formData.jurisdiction || null,
      category: formData.category,
      frequency: formData.frequency,
      sensitivity: formData.sensitivity,
      status: isLive ? "Active" : "Pending sync",
      last_sync_mode: isLive ? "live" : "demo"
    };

    const { error } = await supabase.from("connectors").insert(newConnector);
    setSaving(false);

    if (error) {
      vr.error(error.message);
      return;
    }

    vr.success(isLive ? "Connector added (live)" : "Connector saved in demo mode");
    setFormData({
      url: "",
      name: "",
      jurisdiction: "",
      category: "AI Regulation",
      frequency: "Daily",
      sensitivity: "Standard"
    });
    fetchConnectors();
  }

  async function handleSync(connectorId) {
    // Trigger sync in database / mock update sync time
    await supabase.from("connectors").update({
      last_sync_at: new Date().toISOString(),
      status: "Active"
    }).eq("id", connectorId);

    vr.success("Sync queued");
    fetchConnectors();
  }

  async function handleTest(url, connectorId) {
    setSyncingId(connectorId);
    try {
      const { data, error } = await supabase.functions.invoke("bright-data", {
        body: { action: "extract", url }
      });
      if (error) throw error;

      if (data.mode === "demo") {
        vr.message("Demo extraction", { description: data.summary });
      } else if (data.mode === "live") {
        vr.success("Live extraction succeeded");
      } else {
        vr.error(data.error || "Extraction failed");
      }
    } catch (err) {
      vr.error(err.message || "Extraction failed");
    } finally {
      setSyncingId(null);
      fetchConnectors();
    }
  }

  const allConnectors = [
    ...dbConnectors.map(c => ({ ...c, _seed: false })),
    ...seedConnectors.map(c => ({ ...c, _seed: true }))
  ];

  const isBdReady = bdStatus?.configured;

  return (
    <div className="p-4 md:p-6 max-w-[1400px] mx-auto space-y-5">
      {/* Header section */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight flex items-center gap-2">
          <Plug className="h-5 w-5" />
          MCP website connectors
        </h1>
        <p className="text-sm text-muted-foreground">
          Add any regulator, standards body, legal update page, or policy URL for RegRadar to monitor.
        </p>
      </div>

      {/* Demo Warning Banner */}
      {!isBdReady && (
        <div className="panel panel-pad flex items-start gap-3 border-warning/30 bg-warning/5">
          <CircleAlert className="h-4 w-4 text-warning mt-0.5" />
          <div className="text-sm">
            <div className="font-medium">Demo mode</div>
            <div className="text-muted-foreground">
              Configure <code>BRIGHT_DATA_API_KEY</code> in settings to enable live extraction. The app remains fully free either way.
            </div>
          </div>
        </div>
      )}

      {/* Add Connector Form */}
      <form onSubmit={handleAddConnector} className="panel panel-pad grid md:grid-cols-6 gap-3">
        <div className="md:col-span-3">
          <label className="text-xs font-medium">Website URL *</label>
          <input 
            required 
            type="url" 
            placeholder="https://www.regulator.gov/news" 
            value={formData.url} 
            onChange={e => setFormData({ ...formData, url: e.target.value })} 
            className="mt-1 w-full h-9 px-3 rounded border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/40" 
          />
        </div>
        
        <div className="md:col-span-3">
          <label className="text-xs font-medium">Source name</label>
          <input 
            placeholder="Auto-suggested from hostname" 
            value={formData.name} 
            onChange={e => setFormData({ ...formData, name: e.target.value })} 
            className="mt-1 w-full h-9 px-3 rounded border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/40" 
          />
        </div>
        
        <div className="md:col-span-2">
          <label className="text-xs font-medium">Jurisdiction</label>
          <input 
            placeholder="EU, US, UK…" 
            value={formData.jurisdiction} 
            onChange={e => setFormData({ ...formData, jurisdiction: e.target.value })} 
            className="mt-1 w-full h-9 px-3 rounded border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/40" 
          />
        </div>
        
        <div className="md:col-span-2">
          <label className="text-xs font-medium">Category</label>
          <select 
            value={formData.category} 
            onChange={e => setFormData({ ...formData, category: e.target.value })} 
            className="mt-1 w-full h-9 px-2 rounded border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/40"
          >
            {categoryOptions.map(opt => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        </div>
        
        <div>
          <label className="text-xs font-medium">Frequency</label>
          <select 
            value={formData.frequency} 
            onChange={e => setFormData({ ...formData, frequency: e.target.value })} 
            className="mt-1 w-full h-9 px-2 rounded border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/40"
          >
            {["Hourly", "Daily", "Weekly"].map(f => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
        </div>
        
        <div>
          <label className="text-xs font-medium">Sensitivity</label>
          <select 
            value={formData.sensitivity} 
            onChange={e => setFormData({ ...formData, sensitivity: e.target.value })} 
            className="mt-1 w-full h-9 px-2 rounded border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/40"
          >
            {["Low", "Standard", "High"].map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        
        <div className="md:col-span-6">
          <button 
            disabled={saving} 
            type="submit" 
            className="h-9 px-4 rounded bg-primary text-primary-foreground text-sm font-medium disabled:opacity-60 hover:opacity-90 transition-opacity"
          >
            {saving ? "Adding…" : "Add website connector"}
          </button>
        </div>
      </form>

      {/* Connectors List Table */}
      <div className="panel">
        <div className="px-4 py-3 border-b border-border flex items-center justify-between">
          <div className="text-sm font-medium text-foreground">Connectors</div>
          <div className="text-xs text-muted-foreground font-medium">
            {allConnectors.length} total
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-muted-foreground bg-secondary/40">
              <tr>
                <th className="px-4 py-2 font-semibold">Source</th>
                <th className="px-4 py-2 font-semibold">Jurisdiction</th>
                <th className="px-4 py-2 font-semibold">Category</th>
                <th className="px-4 py-2 font-semibold">Frequency</th>
                <th className="px-4 py-2 font-semibold">Status</th>
                <th className="px-4 py-2 font-semibold">Last sync</th>
                <th className="px-4 py-2 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {allConnectors.map((conn) => (
                <tr key={conn.id} className="hover:bg-secondary/30 transition-colors">
                  <td className="px-4 py-2.5">
                    <div className="font-semibold text-foreground">{conn.name}</div>
                    <div className="text-xs text-muted-foreground truncate max-w-xs">{conn.url}</div>
                  </td>
                  <td className="px-4 py-2.5 font-medium">{conn.jurisdiction || "—"}</td>
                  <td className="px-4 py-2.5 font-medium">{conn.category || "—"}</td>
                  <td className="px-4 py-2.5 font-medium">{conn.frequency}</td>
                  <td className="px-4 py-2.5">
                    <SyncStatusChip value={conn.status} />
                  </td>
                  <td className="px-4 py-2.5 text-muted-foreground text-xs font-medium">
                    {conn.last_sync_at 
                      ? new Date(conn.last_sync_at).toLocaleString() 
                      : conn.lastSync || "—"
                    }
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <div className="inline-flex gap-1">
                      <button 
                        onClick={() => handleTest(conn.url, conn.id)} 
                        disabled={syncingId === conn.id} 
                        className="px-2 py-1 text-xs border border-border rounded hover:bg-secondary inline-flex items-center gap-1 font-medium cursor-pointer transition-colors"
                      >
                        <FlaskConical className="h-3 w-3" />
                        {syncingId === conn.id ? "Testing…" : "Test"}
                      </button>
                      {!conn._seed && (
                        <button 
                          onClick={() => handleSync(conn.id)} 
                          className="px-2 py-1 text-xs border border-border rounded hover:bg-secondary inline-flex items-center gap-1 font-medium cursor-pointer transition-colors"
                        >
                          <RefreshCw className="h-3 w-3" />
                          Sync
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
