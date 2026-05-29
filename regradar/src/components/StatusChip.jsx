import React from 'react';

const severityClasses = {
  Critical: "border-critical/30 bg-critical/10 text-critical",
  High: "border-warning/30 bg-warning/10 text-warning",
  Medium: "border-accent/30 bg-accent/10 text-accent",
  Low: "border-border bg-muted text-muted-foreground"
};

export function SeverityChip({ value }) {
  const cls = severityClasses[value] || severityClasses.Low;
  return (
    <span className={`chip ${cls}`}>
      {value}
    </span>
  );
}

export function SyncStatusChip({ value }) {
  let cls = "border-warning/30 bg-warning/10 text-warning"; // e.g. Pending sync
  
  if (value === "Active") {
    cls = "border-success/30 bg-success/10 text-success";
  } else if (value === "Error") {
    cls = "border-critical/30 bg-critical/10 text-critical";
  } else if (value === "Disabled") {
    cls = "border-border bg-muted text-muted-foreground";
  }
  
  return (
    <span className={`chip ${cls}`}>
      {value}
    </span>
  );
}
