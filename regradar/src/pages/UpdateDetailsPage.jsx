import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import supabase from '../integrations/supabase/client';
import { SeverityChip } from '../components/StatusChip';
import { 
  ArrowLeft, 
  CircleCheck, 
  Sparkles, 
  ExternalLink 
} from 'lucide-react';

export default function UpdateDetailsPage() {
  const { id } = useParams();
  const [update, setUpdate] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from('updates').select('*').then(({ data }) => {
      if (data) {
        const match = data.find(item => item.id === id);
        if (match) {
          // Parse checklist if it comes as a string
          let parsedChecklist = match.checklist;
          if (typeof match.checklist === 'string') {
            try {
              parsedChecklist = JSON.parse(match.checklist);
            } catch (e) {
              parsedChecklist = [];
            }
          }
          setUpdate({
            ...match,
            checklist: parsedChecklist || []
          });
        }
      }
      setLoading(false);
    });
  }, [id]);

  if (loading) {
    return (
      <div className="p-8 text-center text-sm text-muted-foreground">
        Loading update details…
      </div>
    );
  }

  if (!update) {
    return (
      <div className="p-8 text-center text-sm font-semibold">
        Update not found.{" "}
        <Link to="/app" className="text-accent hover:underline">
          Back to feed
        </Link>
      </div>
    );
  }

  // Determine risk level text color
  let riskColorClass = "text-accent";
  if (update.risk >= 80) {
    riskColorClass = "text-critical";
  } else if (update.risk >= 60) {
    riskColorClass = "text-warning";
  }

  return (
    <div className="p-4 md:p-6 max-w-[1200px] mx-auto">
      {/* Back button */}
      <Link 
        to="/app" 
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground font-semibold transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to feed
      </Link>

      {/* Main Grid */}
      <div className="grid lg:grid-cols-3 gap-5 mt-4">
        {/* Left main content columns */}
        <div className="lg:col-span-2 space-y-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground font-medium">
              <SeverityChip value={update.severity} />
              <span className="font-semibold text-foreground/80">{update.jurisdiction}</span>
              <span>·</span>
              <span>{update.category}</span>
              <span>·</span>
              <span>{update.source}</span>
              <span>·</span>
              <span>{update.published_at}</span>
            </div>
            
            <h1 className="text-2xl font-semibold tracking-tight mt-2 text-foreground">
              {update.title}
            </h1>
            
            <p className="text-muted-foreground text-sm mt-2 leading-relaxed">
              {update.summary}
            </p>
          </div>

          {/* Full content text */}
          <div className="panel panel-pad">
            <div className="font-semibold text-sm mb-2 text-foreground">Full update</div>
            <div className="text-sm whitespace-pre-wrap leading-6 text-muted-foreground font-medium">
              {update.content}
            </div>
          </div>

          {/* Checklist Panel */}
          <div className="panel panel-pad">
            <div className="font-semibold text-sm mb-2 text-foreground">Action checklist</div>
            <ul className="space-y-2">
              {update.checklist.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm font-medium text-muted-foreground">
                  <CircleCheck className="h-4 w-4 text-accent mt-0.5 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
              {update.checklist.length === 0 && (
                <li className="text-xs text-muted-foreground italic font-medium">
                  No explicit checklist actions generated for this update.
                </li>
              )}
            </ul>
          </div>

          {/* AI analysis card */}
          <div className="panel panel-pad">
            <div className="flex items-center gap-2 font-semibold text-sm mb-2 text-foreground">
              <Sparkles className="h-4 w-4 text-accent" />
              Ask RegRadar AI
            </div>
            <div className="text-sm text-muted-foreground leading-relaxed font-medium">
              Seeded analysis: this update materially impacts your {update.category} watchlist. Recommended owner: VP Compliance. Estimated effort: 6–10 FTE-weeks. Likely intersection with Privacy obligations for downstream deployers.
            </div>
          </div>
        </div>

        {/* Right sidebar */}
        <aside className="space-y-4">
          {/* Risk Card */}
          <div className="panel panel-pad">
            <div className="stat-label">Risk score</div>
            <div className={`text-3xl font-semibold mt-1 ${riskColorClass}`}>
              {update.risk}
            </div>
            <div className="text-xs text-muted-foreground mt-1 font-medium leading-relaxed">
              Based on jurisdiction, sector, and watchlist match.
            </div>
          </div>

          {/* Source Link */}
          <div className="panel panel-pad">
            <div className="font-semibold text-sm text-foreground">Source evidence</div>
            <a 
              href={update.source_url} 
              target="_blank" 
              rel="noreferrer" 
              className="mt-2 text-sm text-accent hover:underline inline-flex items-center gap-1 font-semibold"
            >
              {update.source}
              <ExternalLink className="h-3 w-3" />
            </a>
            <div className="text-xs text-muted-foreground mt-1 truncate font-medium">
              {update.source_url}
            </div>
          </div>

          {/* Timestamp footer card */}
          <div className="panel panel-pad text-xs text-muted-foreground font-medium leading-relaxed bg-secondary/30">
            Snapshot stored via RegRadar monitoring pipeline.
          </div>
        </aside>
      </div>
    </div>
  );
}
