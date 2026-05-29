import React from 'react';
import { Link } from 'react-router-dom';
import { SyncStatusChip } from '../components/StatusChip';
import { Radio, Plus } from 'lucide-react';

// Seed Sources Array matching original xf
const seedSources = [
  { id: "src-1", name: "European AI Office", url: "https://digital-strategy.ec.europa.eu/en/policies/ai-office", jurisdiction: "EU", category: "AI Regulation", frequency: "Hourly", status: "Active", origin: "Built-in", lastSync: "12m ago" },
  { id: "src-2", name: "U.S. SEC — Rules", url: "https://www.sec.gov/rules", jurisdiction: "US", category: "Financial Reporting", frequency: "Hourly", status: "Active", origin: "Built-in", lastSync: "8m ago" },
  { id: "src-3", name: "UK FCA Publications", url: "https://www.fca.org.uk/publications", jurisdiction: "UK", category: "Fintech", frequency: "Daily", status: "Active", origin: "Built-in", lastSync: "1h ago" },
  { id: "src-4", name: "HHS OCR Newsroom", url: "https://www.hhs.gov/ocr/newsroom", jurisdiction: "US", category: "Healthcare", frequency: "Daily", status: "Active", origin: "Built-in", lastSync: "2h ago" },
  { id: "src-5", name: "California CPPA", url: "https://cppa.ca.gov", jurisdiction: "US", category: "Privacy", frequency: "Daily", status: "Active", origin: "Built-in", lastSync: "3h ago" },
  { id: "src-6", name: "MAS Singapore", url: "https://www.mas.gov.sg/news", jurisdiction: "SG", category: "AI Regulation", frequency: "Daily", status: "Active", origin: "Built-in", lastSync: "4h ago" },
  { id: "src-7", name: "FinCEN Newsroom", url: "https://www.fincen.gov/news-room", jurisdiction: "US", category: "Fintech", frequency: "Daily", status: "Active", origin: "Built-in", lastSync: "5h ago" },
  { id: "src-8", name: "MeitY India", url: "https://www.meity.gov.in", jurisdiction: "IN", category: "Privacy", frequency: "Daily", status: "Active", origin: "Built-in", lastSync: "6h ago" },
  { id: "src-9", name: "FINRA Notices", url: "https://www.finra.org/rules-guidance/notices", jurisdiction: "US", category: "Financial Reporting", frequency: "Daily", status: "Pending sync", origin: "Built-in", lastSync: "—" },
  { id: "src-10", name: "ICO UK", url: "https://ico.org.uk", jurisdiction: "UK", category: "Privacy", frequency: "Daily", status: "Active", origin: "Built-in", lastSync: "2h ago" }
];

// Helper stats block matching original Uf
function StatBox({ label, v }) {
  return (
    <div className="panel panel-pad">
      <div className="stat-label">{label}</div>
      <div className="stat-num mt-2">{v}</div>
    </div>
  );
}

export default function SourcesPage() {
  const activeCount = seedSources.filter(t => t.status === "Active").length;
  const uniqueJurisdictions = new Set(seedSources.map(t => t.jurisdiction)).size;

  return (
    <div className="p-4 md:p-6 max-w-[1400px] mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight flex items-center gap-2">
            <Radio className="h-5 w-5" />
            Monitoring sources
          </h1>
          <p className="text-sm text-muted-foreground">
            Built-in regulator templates plus your URL connectors.
          </p>
        </div>
        <Link 
          to="/app/connectors" 
          className="text-sm inline-flex items-center gap-1.5 bg-primary text-primary-foreground px-3 py-1.5 rounded hover:opacity-90 transition-opacity"
        >
          <Plus className="h-4 w-4" />
          Add source
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatBox label="Total sources" v={seedSources.length} />
        <StatBox label="Active" v={activeCount} />
        <StatBox label="Jurisdictions" v={uniqueJurisdictions} />
        <StatBox label="URL connectors" v="0" />
      </div>

      {/* Table Panel */}
      <div className="panel">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-muted-foreground bg-secondary/40">
              <tr>
                <th className="px-4 py-2 font-semibold">Source</th>
                <th className="px-4 py-2 font-semibold">Origin</th>
                <th className="px-4 py-2 font-semibold">Jurisdiction</th>
                <th className="px-4 py-2 font-semibold">Category</th>
                <th className="px-4 py-2 font-semibold">Frequency</th>
                <th className="px-4 py-2 font-semibold">Status</th>
                <th className="px-4 py-2 font-semibold">Last sync</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {seedSources.map((source) => (
                <tr key={source.id} className="hover:bg-secondary/30 transition-colors">
                  <td className="px-4 py-2.5">
                    <div className="font-semibold text-foreground">{source.name}</div>
                    <div className="text-xs text-muted-foreground truncate max-w-xs">{source.url}</div>
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="chip border-border bg-muted text-muted-foreground font-semibold">
                      {source.origin}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 font-medium">{source.jurisdiction}</td>
                  <td className="px-4 py-2.5 font-medium">{source.category}</td>
                  <td className="px-4 py-2.5 font-medium">{source.frequency}</td>
                  <td className="px-4 py-2.5">
                    <SyncStatusChip value={source.status} />
                  </td>
                  <td className="px-4 py-2.5 text-xs text-muted-foreground font-medium">
                    {source.lastSync}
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
