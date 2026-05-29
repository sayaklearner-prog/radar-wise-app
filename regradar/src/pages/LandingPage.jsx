import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Radar, 
  Activity, 
  Globe, 
  Sparkles, 
  ShieldCheck, 
  Briefcase, 
  BellRing, 
  CircleCheck, 
  FileText, 
  Plug, 
  ArrowRight, 
  TrendingUp, 
  TriangleAlert, 
  Bell 
} from 'lucide-react';

// Landing Page Nav Links
const navLinks = [
  { label: "Features", href: "#features" },
  { label: "Product", href: "#product" },
  { label: "Connectors", href: "#connectors" },
  { label: "Free Access", href: "#free" },
  { label: "Customers", href: "#customers" }
];

// Features Grid Data
const features = [
  { icon: Activity, title: "Real-time monitoring", desc: "Continuously poll regulator pages, RSS, sitemaps and policy hubs." },
  { icon: Globe, title: "Website URL connector", desc: "Add any URL. RegRadar tracks structural and content changes." },
  { icon: Sparkles, title: "AI summaries", desc: "Each update gets a plain-English brief with what changed and why." },
  { icon: ShieldCheck, title: "Impact scoring", desc: "Risk scores by jurisdiction and category, mapped to your watchlist." },
  { icon: Briefcase, title: "Executive briefs", desc: "Board-ready weekly briefings with posture, exposure and spend." },
  { icon: BellRing, title: "Smart alerts", desc: "Severity-aware alerts that suppress noise and surface real signal." },
  { icon: CircleCheck, title: "Action checklists", desc: "Every update ships with a concrete remediation checklist." },
  { icon: FileText, title: "Reports", desc: "Weekly compliance brief, exportable for stakeholders." },
  { icon: Plug, title: "MCP connectors", desc: "URL-first connector model, ready to extend to MCP tooling." }
];

// Interactive mock dashboard widget
function DashboardMockIllustration() {
  return (
    <div className="panel p-4 shadow-sm">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>regradar.app/app</span>
        <span className="inline-flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
          <span>Live</span>
        </span>
      </div>
      
      <div className="mt-3 grid grid-cols-3 gap-2">
        <div className="border border-border rounded p-2.5 bg-card">
          <div className="text-[10px] uppercase tracking-wide text-muted-foreground">Critical</div>
          <div className="text-lg font-semibold text-critical">1</div>
        </div>
        <div className="border border-border rounded p-2.5 bg-card">
          <div className="text-[10px] uppercase tracking-wide text-muted-foreground">Risk</div>
          <div className="text-lg font-semibold text-warning">71</div>
        </div>
        <div className="border border-border rounded p-2.5 bg-card">
          <div className="text-[10px] uppercase tracking-wide text-muted-foreground">Sources</div>
          <div className="text-lg font-semibold text-accent">10</div>
        </div>
      </div>
      
      <div className="mt-3 space-y-1.5">
        {[
          { label: "Critical", text: "EU AI Act GPAI Code of Practice" },
          { label: "High", text: "SEC climate disclosure" },
          { label: "High", text: "UK FCA stablecoin authorization" }
        ].map((item, idx) => (
          <div key={idx} className="flex items-center gap-2 text-xs border border-border rounded px-2 py-1.5">
            <span className={item.label === "Critical" ? "text-critical font-medium" : "text-warning font-medium"}>
              {item.label}
            </span>
            <span className="truncate">{item.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-background/85 backdrop-blur border-b border-border">
        <div className="max-w-6xl mx-auto px-5 h-14 flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight">
            <span className="h-7 w-7 rounded bg-primary text-primary-foreground grid place-items-center">
              <Radar className="h-4 w-4" />
            </span>
            RegRadar
          </Link>
          
          <nav className="hidden md:flex items-center gap-5 text-sm text-muted-foreground">
            {navLinks.map((link) => (
              <a key={link.href} href={link.href} className="hover:text-foreground">
                {link.label}
              </a>
            ))}
          </nav>
          
          <div className="ml-auto flex items-center gap-2">
            <Link to="/auth" className="text-sm text-muted-foreground hover:text-foreground px-3 py-1.5">
              Sign in
            </Link>
            <Link to="/app" className="text-sm bg-primary text-primary-foreground px-3 py-1.5 rounded hover:opacity-90 transition-opacity">
              Open app
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="border-b border-border">
        <div className="max-w-6xl mx-auto px-5 py-16 md:py-24 grid md:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-accent border border-accent/30 bg-accent/10 px-2 py-1 rounded">
              <Activity className="h-3 w-3" />
              Live regulatory intelligence
            </div>
            
            <h1 className="text-4xl md:text-5xl font-semibold tracking-tight leading-[1.1]">
              The open web is your regulatory radar.
            </h1>
            
            <p className="text-muted-foreground max-w-lg">
              Monitor regulator websites, policy pages, standards bodies, and any URL you care about. RegRadar extracts changes, scores risk, and ships executive briefs.
            </p>
            
            <div className="flex flex-wrap gap-2">
              <Link to="/app" className="inline-flex items-center gap-1.5 bg-primary text-primary-foreground px-4 py-2 rounded text-sm hover:opacity-90 transition-opacity">
                Open app <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/app/connectors" className="inline-flex items-center gap-1.5 border border-border px-4 py-2 rounded text-sm hover:bg-secondary transition-colors">
                Add your first source
              </Link>
            </div>
            
            <div className="grid grid-cols-3 gap-4 max-w-md pt-4 border-t border-border/40">
              <div>
                <div className="text-2xl font-semibold">200+</div>
                <div className="text-xs text-muted-foreground">Regulator templates</div>
              </div>
              <div>
                <div className="text-2xl font-semibold">URL</div>
                <div className="text-xs text-muted-foreground">Real website connectors</div>
              </div>
              <div>
                <div className="text-2xl font-semibold">Free</div>
                <div className="text-xs text-muted-foreground">Workspace, no paid tiers</div>
              </div>
            </div>
          </div>
          
          <div className="w-full">
            <DashboardMockIllustration />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="max-w-6xl mx-auto px-5 py-16">
        <h2 className="text-2xl font-semibold tracking-tight">Operational compliance intelligence</h2>
        <p className="text-muted-foreground mt-1 text-sm max-w-2xl">From URL to action checklist — without paid tiers.</p>
        
        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <div key={feat.title} className="panel panel-pad">
                <Icon className="h-4 w-4 text-accent" />
                <div className="mt-2 font-medium text-sm">{feat.title}</div>
                <div className="text-xs text-muted-foreground mt-1">{feat.desc}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Product Section */}
      <section id="product" className="border-t border-border bg-secondary/50">
        <div className="max-w-6xl mx-auto px-5 py-16">
          <h2 className="text-2xl font-semibold tracking-tight">Dashboard + connector workflow</h2>
          <p className="text-muted-foreground text-sm mt-1">One workspace. URL in, brief out.</p>
          
          <div className="mt-8 grid lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 panel panel-pad">
              <div className="text-xs text-muted-foreground uppercase font-medium tracking-wide">Compliance dashboard</div>
              
              <div className="grid grid-cols-4 gap-3 mt-3">
                {[
                  ["Critical", "1"],
                  ["Ingested", "184"],
                  ["Sources", "10"],
                  ["Alerts", "3"]
                ].map(([label, val]) => (
                  <div key={label} className="border border-border rounded p-3 bg-card">
                    <div className="stat-label">{label}</div>
                    <div className="stat-num mt-1">{val}</div>
                  </div>
                ))}
              </div>
              
              <div className="mt-4 border-t border-border pt-3 space-y-2">
                {[
                  "EU AI Act GPAI Code of Practice",
                  "SEC climate disclosure final rule",
                  "UK FCA stablecoin authorization"
                ].map((txt) => (
                  <div key={txt} className="flex items-center justify-between text-sm">
                    <span className="truncate font-medium">{txt}</span>
                    <span className="text-xs text-muted-foreground">Today</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div id="connectors" className="panel panel-pad flex flex-col justify-between">
              <div>
                <div className="text-xs text-muted-foreground uppercase font-medium tracking-wide">Add website connector</div>
                <div className="mt-3 space-y-2">
                  <input 
                    disabled 
                    value="https://www.sec.gov/rules" 
                    className="w-full h-9 px-2.5 rounded border border-input bg-background/50 text-sm cursor-not-allowed" 
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input 
                      disabled 
                      value="US" 
                      className="h-9 px-2.5 rounded border border-input bg-background/50 text-sm cursor-not-allowed" 
                    />
                    <input 
                      disabled 
                      value="Financial Reporting" 
                      className="h-9 px-2.5 rounded border border-input bg-background/50 text-sm cursor-not-allowed" 
                    />
                  </div>
                  <button disabled className="w-full h-9 rounded bg-primary/60 text-primary-foreground text-sm cursor-not-allowed">
                    Add website connector
                  </button>
                </div>
              </div>
              <div className="text-[11px] text-muted-foreground pt-4 border-t border-border/40 mt-4">
                URL-first. MCP-ready.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Customers/Testimonials Section */}
      <section id="customers" className="max-w-6xl mx-auto px-5 py-16">
        <h2 className="text-2xl font-semibold tracking-tight">Trusted by compliance teams</h2>
        
        <div className="mt-8 grid md:grid-cols-3 gap-3">
          {[
            { q: "RegRadar replaced three monitoring tools. The exec brief alone pays for the team's time back.", n: "Priya N.", r: "VP Compliance, fintech" },
            { q: "We added 14 URLs in a week and finally have one source of truth across jurisdictions.", n: "Marcus L.", r: "Head of Risk" },
            { q: "Alerts are actually useful. The risk scoring matches how we think about exposure.", n: "Elena R.", r: "DPO" }
          ].map((test) => (
            <div key={test.n} className="panel panel-pad flex flex-col justify-between">
              <p className="text-sm italic leading-relaxed">"{test.q}"</p>
              <div className="mt-3 text-xs text-muted-foreground pt-2 border-t border-border/20">
                <span className="font-semibold text-foreground">{test.n}</span> · {test.r}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Free Access Callout */}
      <section id="free" className="border-t border-border bg-primary text-primary-foreground">
        <div className="max-w-6xl mx-auto px-5 py-16 grid md:grid-cols-2 gap-10 items-center">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 text-xs border border-primary-foreground/30 px-2 py-1 rounded">
              Free Access
            </div>
            <h2 className="text-3xl font-semibold tracking-tight">Everything in RegRadar is free.</h2>
            <p className="text-primary-foreground/80 text-sm max-w-md leading-relaxed">
              No paid tiers. No seat limits. No trial countdown. The full product is open to compliance teams of any size.
            </p>
          </div>
          
          <div className="space-y-4">
            <ul className="space-y-2 text-sm">
              {[
                "Free workspace with unlimited seeded demo exploration",
                "Real URL connectors (live once BRIGHT_DATA_API_KEY is configured)",
                "All alerts, reports, and executive briefs",
                "Unlimited sources and jurisdictions",
                "No upgrade prompts, ever"
              ].map((bullet) => (
                <li key={bullet} className="flex items-start gap-2">
                  <CircleCheck className="h-4 w-4 mt-0.5 text-accent shrink-0" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2">
              <Link to="/auth" className="inline-flex items-center gap-1.5 bg-accent text-accent-foreground px-4 py-2 rounded text-sm hover:opacity-90 transition-opacity">
                Create free workspace <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border">
        <div className="max-w-6xl mx-auto px-5 py-8 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <span className="h-5 w-5 rounded bg-primary text-primary-foreground grid place-items-center">
              <Radar className="h-3 w-3" />
            </span>
            <span>RegRadar — regulatory intelligence, free for everyone.</span>
          </div>
          <div>© {new Date().getFullYear()} RegRadar</div>
        </div>
      </footer>
    </div>
  );
}
