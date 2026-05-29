import React, { useState, useEffect } from 'react';
import supabase from '../integrations/supabase/client';
import vr from '../lib/toast';
import { Settings, Check } from 'lucide-react';

const watchlistCategories = [
  "AI Regulation",
  "Privacy",
  "Financial Reporting",
  "Fintech",
  "Healthcare",
  "AML/BSA"
];

export default function SettingsPage() {
  const [bdStatus, setBdStatus] = useState(null);
  const [watchlist, setWatchlist] = useState(["AI Regulation", "Privacy", "Financial Reporting"]);
  const [notifications, setNotifications] = useState({
    critical: true,
    high: true,
    weekly: true,
    executive: false
  });
  const [demoMode, setDemoMode] = useState(true);
  const [brightDataKey, setBrightDataKey] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // Load Bright Data status
    supabase.functions.invoke("bright-data", { body: { action: "status" } }).then(({ data }) => {
      setBdStatus(data);
    });

    // Fetch user settings from local database
    fetchSettings();
  }, []);

  async function fetchSettings() {
    try {
      const res = await fetch('http://localhost:3001/api/settings', {
        headers: {
          'Authorization': `Bearer ${supabase.currentSession?.user?.email || 'jane@acme.com'}`
        }
      });
      const data = await res.json();
      if (data && data.user_id) {
        if (data.industry_watchlist) setWatchlist(data.industry_watchlist);
        if (data.notifications) setNotifications(data.notifications);
        setDemoMode(data.demo_mode);
        setBrightDataKey(data.bright_data_key || "");
      }
    } catch (e) {
      console.error('Failed to load settings from server:', e);
    }
  }

  async function handleSaveSettings() {
    setSaving(true);
    try {
      const res = await fetch('http://localhost:3001/api/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${supabase.currentSession?.user?.email || 'jane@acme.com'}`
        },
        body: JSON.stringify({
          industry_watchlist: watchlist,
          notifications: notifications,
          demo_mode: demoMode,
          bright_data_key: brightDataKey
        })
      });
      
      if (res.ok) {
        vr.success("Settings saved");
        // Reload Bright Data status
        const { data } = await supabase.functions.invoke("bright-data", { body: { action: "status" } });
        setBdStatus(data);
      } else {
        vr.error("Failed to save settings");
      }
    } catch (err) {
      vr.error("Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  function toggleCategory(cat) {
    if (watchlist.includes(cat)) {
      setWatchlist(watchlist.filter(c => c !== cat));
    } else {
      setWatchlist([...watchlist, cat]);
    }
  }

  function handleNotificationChange(key, checked) {
    setNotifications({
      ...notifications,
      [key]: checked
    });
  }

  const isBdReady = bdStatus?.configured;

  return (
    <div className="p-4 md:p-6 max-w-[1100px] mx-auto space-y-5">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight flex items-center gap-2">
          <Settings className="h-5 w-5" />
          Settings
        </h1>
        <p className="text-sm text-muted-foreground">
          Organization preferences
        </p>
      </div>

      {/* Organization Block */}
      <div className="panel panel-pad space-y-3">
        <div className="font-semibold text-sm text-foreground">Organization</div>
        <div className="grid md:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-muted-foreground">Name</label>
            <input 
              readOnly 
              value="Acme Compliance" 
              className="mt-1 w-full h-9 px-3 rounded border border-input bg-secondary/50 text-sm focus:outline-none cursor-not-allowed font-medium text-foreground" 
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-foreground">Workspace</label>
            <input 
              readOnly 
              value="Free workspace" 
              className="mt-1 w-full h-9 px-3 rounded border border-input bg-secondary/50 text-sm focus:outline-none cursor-not-allowed font-medium text-foreground" 
            />
          </div>
        </div>
      </div>

      {/* Watchlist Block */}
      <div className="panel panel-pad">
        <div className="font-semibold text-sm text-foreground">Industry watchlist</div>
        <p className="text-xs text-muted-foreground mt-1">
          Categories used for risk scoring and alert prioritization.
        </p>
        
        <div className="flex flex-wrap gap-2 mt-3">
          {watchlistCategories.map((cat) => {
            const isSelected = watchlist.includes(cat);
            return (
              <button
                key={cat}
                onClick={() => toggleCategory(cat)}
                className={`px-2.5 py-1 text-xs rounded border font-semibold cursor-pointer transition-colors flex items-center gap-1 ${
                  isSelected 
                    ? "bg-accent text-accent-foreground border-accent" 
                    : "border-border hover:bg-secondary text-foreground"
                }`}
              >
                {isSelected && <Check className="h-3 w-3" />}
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Notifications Block */}
      <div className="panel panel-pad">
        <div className="font-semibold text-sm text-foreground">Notifications</div>
        <div className="mt-3 space-y-2 text-sm">
          {Object.entries(notifications).map(([key, val]) => (
            <label key={key} className="flex items-center justify-between border border-border rounded px-3 py-2 bg-card hover:bg-secondary/10 transition-colors font-medium">
              <span className="capitalize">{key} alerts</span>
              <input 
                type="checkbox" 
                checked={val} 
                onChange={(e) => handleNotificationChange(key, e.target.checked)}
                className="h-4 w-4 rounded border-input bg-background"
              />
            </label>
          ))}
        </div>
      </div>

      {/* Demo Mode Block */}
      <div className="panel panel-pad">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-semibold text-sm text-foreground">Demo mode</div>
            <div className="text-xs text-muted-foreground mt-0.5">
              Use seeded data when live extraction is unavailable.
            </div>
          </div>
          <input 
            type="checkbox" 
            checked={demoMode} 
            onChange={(e) => setDemoMode(e.target.checked)}
            className="h-4 w-4 rounded border-input bg-background"
          />
        </div>
      </div>

      {/* Bright Data Credentials Block */}
      <div className="panel panel-pad space-y-3">
        <div className="font-semibold text-sm text-foreground">Bright Data connection</div>
        
        <div>
          <label className="text-xs font-semibold text-muted-foreground">Bright Data URL Proxy or API Key</label>
          <input 
            type="password"
            placeholder="brd-customer-xxxx-zone-xxxx:password  OR  https://api.brightdata.com/..." 
            value={brightDataKey}
            onChange={(e) => setBrightDataKey(e.target.value)}
            className="mt-1 w-full h-9 px-3 rounded border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/40" 
          />
        </div>

        <div className="mt-2 text-sm font-medium">
          {isBdReady ? (
            <div className="flex items-center gap-2 text-success">
              <span className="h-2 w-2 rounded-full bg-success" />
              Bright Data ready
            </div>
          ) : (
            <div className="text-warning">
              Bright Data secret not configured. URL connectors run in demo mode.
            </div>
          )}
        </div>
        
        <div className="text-xs text-muted-foreground mt-2 leading-relaxed">
          The API key is stored server-side in your local <code>regradar.db</code> settings secrets. It is never visible to external networks.
        </div>
      </div>

      {/* Save Button */}
      <div>
        <button 
          onClick={handleSaveSettings}
          disabled={saving}
          className="h-9 px-4 rounded bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 disabled:opacity-60 cursor-pointer transition-colors"
        >
          {saving ? "Saving..." : "Save changes"}
        </button>
      </div>
    </div>
  );
}
