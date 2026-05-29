import React from 'react';
import { Briefcase } from 'lucide-react';
import { 
  ResponsiveContainer, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar 
} from 'recharts';

// Seed Risk Surface data matching Zge
const riskSurfaceData = [
  { k: "AI Regulation", v: 85 },
  { k: "Privacy", v: 76 },
  { k: "Financial Reporting", v: 78 },
  { k: "Fintech", v: 54 },
  { k: "Healthcare", v: 58 }
];

// Local helper component for Metric Cards matching Qg
function MetricCard({ label, value, tone, sub }) {
  let toneClass = "text-accent";
  if (tone === "warning") {
    toneClass = "text-warning";
  } else if (tone === "critical") {
    toneClass = "text-critical";
  }

  return (
    <div className="panel panel-pad">
      <div className="stat-label">{label}</div>
      <div className={`text-2xl font-semibold mt-1 ${toneClass}`}>{value}</div>
      <div className="text-xs text-muted-foreground mt-1 font-medium">{sub}</div>
    </div>
  );
}

export default function ExecutivePage() {
  return (
    <div className="p-4 md:p-6 max-w-[1100px] mx-auto space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight flex items-center gap-2">
          <Briefcase className="h-5 w-5" />
          Executive briefing
        </h1>
        <p className="text-sm text-muted-foreground">
          Board-ready posture, exposure, and recommended spend
        </p>
      </div>

      {/* Metrics Row */}
      <div className="grid md:grid-cols-3 gap-3">
        <MetricCard 
          label="Posture" 
          value="Elevated" 
          tone="warning" 
          sub="Driven by EU AI Act" 
        />
        <MetricCard 
          label="Exposure" 
          value="$2.4M" 
          tone="critical" 
          sub="Annualized — 95% CI" 
        />
        <MetricCard 
          label="Recommended spend" 
          value="$320k" 
          tone="accent" 
          sub="Next 2 quarters" 
        />
      </div>

      {/* Details Row (Chart & Recommendations) */}
      <div className="grid lg:grid-cols-2 gap-3">
        {/* Risk Surface Chart */}
        <div className="panel panel-pad">
          <div className="font-semibold text-sm text-foreground">Risk surface</div>
          <div className="h-72 mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={riskSurfaceData}>
                <PolarGrid stroke="hsl(var(--border))" />
                <PolarAngleAxis dataKey="k" className="text-[10px] font-semibold" />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} />
                <Radar 
                  name="Score" 
                  dataKey="v" 
                  stroke="hsl(var(--accent))" 
                  fill="hsl(var(--accent))" 
                  fillOpacity={0.3} 
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Board Recommendations Panel */}
        <div className="panel panel-pad space-y-3">
          <div className="font-semibold text-sm text-foreground">Recommended board decisions</div>
          <ul className="text-sm space-y-2.5">
            <li className="flex gap-2 font-medium">
              <span className="text-accent font-semibold">1.</span>
              <span>Approve $180k GPAI documentation program (90-day window).</span>
            </li>
            <li className="flex gap-2 font-medium">
              <span className="text-accent font-semibold">2.</span>
              <span>Stand up Scope 1/2 controls ahead of SEC FY26 disclosure.</span>
            </li>
            <li className="flex gap-2 font-medium">
              <span className="text-accent font-semibold">3.</span>
              <span>Allocate counsel time for FCA stablecoin consultation response.</span>
            </li>
            <li className="flex gap-2 font-medium">
              <span className="text-accent font-semibold">4.</span>
              <span>Expand ADMT program for CPPA finalized rules.</span>
            </li>
            <li className="flex gap-2 font-medium">
              <span className="text-accent font-semibold">5.</span>
              <span>Defer FinCEN BOI program changes pending threshold confirmation.</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
