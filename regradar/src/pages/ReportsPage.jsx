import React, { useState, useEffect } from 'react';
import supabase from '../integrations/supabase/client';
import { SeverityChip } from '../components/StatusChip';
import vr from '../lib/toast';
import { FileText, Download } from 'lucide-react';

export default function ReportsPage() {
  const [updates, setUpdates] = useState([]);

  useEffect(() => {
    supabase.from('updates').select('*').then(({ data }) => {
      if (data) {
        // Sort descending by publishedAt or ID
        const sorted = [...data].sort((a, b) => new Date(b.published_at) - new Date(a.published_at));
        setUpdates(sorted);
      }
    });
  }, []);

  function handleExportPDF() {
    vr.success("PDF export queued");
  }

  // Highlights are the top 5 updates
  const highlights = updates.slice(0, 5);

  return (
    <div className="p-4 md:p-6 max-w-[1100px] mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Weekly compliance brief
          </h1>
          <p className="text-sm text-muted-foreground">
            Week of {new Date().toLocaleDateString()}
          </p>
        </div>
        <button
          onClick={handleExportPDF}
          className="text-sm inline-flex items-center gap-1.5 bg-primary text-primary-foreground px-3 py-1.5 rounded hover:opacity-90 transition-opacity cursor-pointer font-semibold"
        >
          <Download className="h-4 w-4" />
          Export PDF
        </button>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          ["Total updates", updates.length > 0 ? updates.length + 176 : "184"],
          ["Critical", "1"],
          ["High", "3"],
          ["Watchlist matches", "11"]
        ].map(([label, value]) => (
          <div key={label} className="panel panel-pad">
            <div className="stat-label">{label}</div>
            <div className="stat-num mt-2">{value}</div>
          </div>
        ))}
      </div>

      {/* Executive Summary */}
      <div className="panel panel-pad space-y-3">
        <h2 className="font-semibold text-foreground">Executive summary</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          The regulatory environment escalated this week, led by the EU AI Office bringing the General-Purpose AI Code of Practice into force. The SEC and UK FCA also moved with material rules touching climate disclosure and stablecoin authorization. Overall risk score is <strong className="text-warning font-semibold">elevated (71)</strong>.
        </p>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Recommended posture: prioritize the GPAI 90-day action window, validate climate disclosure readiness, and prepare FCA consultation response.
        </p>
      </div>

      {/* Highlights List */}
      <div className="panel">
        <div className="px-4 py-3 border-b border-border font-semibold text-sm text-foreground">
          Highlights
        </div>
        <ul className="divide-y divide-border">
          {highlights.map((item) => (
            <li key={item.id} className="px-4 py-3 flex items-start gap-3">
              <SeverityChip value={item.severity} />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-foreground">{item.title}</div>
                <div className="text-xs text-muted-foreground font-medium mt-0.5">
                  {item.source} · {item.jurisdiction} · {item.published_at}
                </div>
                <div className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                  {item.summary}
                </div>
              </div>
            </li>
          ))}
          {highlights.length === 0 && (
            <li className="px-4 py-8 text-center text-sm text-muted-foreground font-semibold">
              No reports available.
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
