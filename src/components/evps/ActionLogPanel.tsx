import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Terminal, AlertCircle, CheckCircle, Info, AlertTriangle } from "lucide-react";

interface LogEntry {
  timestamp: string;
  message: string;
  type?: "info" | "success" | "warning" | "error";
}

interface ActionLogPanelProps {
  logs: LogEntry[];
}

export function ActionLogPanel({ logs }: ActionLogPanelProps) {
  const [showAll, setShowAll] = useState(false);
  const getTypeIcon = (type?: LogEntry["type"]) => {
    switch (type) {
      case "success":
        return <CheckCircle className="w-3.5 h-3.5 text-system-success" />;
      case "warning":
        return <AlertTriangle className="w-3.5 h-3.5 text-status-warning" />;
      case "error":
        return <AlertCircle className="w-3.5 h-3.5 text-status-emergency" />;
      default:
        return <Info className="w-3.5 h-3.5 text-system-info" />;
    }
  };

  const getTypeColor = (type?: LogEntry["type"]) => {
    switch (type) {
      case "success":
        return "text-system-success";
      case "warning":
        return "text-status-warning";
      case "error":
        return "text-status-emergency";
      default:
        return "text-muted-foreground";
    }
  };

  const visibleLogs =
    logs.length <= 5 || showAll ? logs : logs.slice(Math.max(logs.length - 5, 0));
  const hasOlder = logs.length > 5;

  return (
    <Card className="glass-card card-3d border-0">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-display font-semibold tracking-wide flex items-center gap-3 text-foreground">
          <div className="p-2 rounded-lg bg-primary/20">
            <Terminal className="w-5 h-5 text-primary" />
          </div>
          System Log
          <span className="ml-auto text-xs font-body text-muted-foreground font-normal">
            {visibleLogs.length} of {logs.length} entries
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-48 pr-4">
          <div className="space-y-2">
            {visibleLogs.map((log, index) => (
              <div
                key={`${log.timestamp}-${index}`}
                className="flex items-start gap-3 py-2 px-3 rounded-lg bg-secondary/20 border border-border/30 font-mono text-xs"
              >
                <span className="mt-0.5">{getTypeIcon(log.type)}</span>
                <span className="text-primary/70 shrink-0 font-semibold">
                  {log.timestamp}
                </span>
                <span className={`${getTypeColor(log.type)} break-all`}>
                  {log.message}
                </span>
              </div>
            ))}
          </div>
        </ScrollArea>
        {hasOlder && (
          <button
            type="button"
            onClick={() => setShowAll(prev => !prev)}
            className="mt-3 text-[11px] font-mono text-primary hover:underline"
          >
            {showAll ? "Collapse to last 5 entries" : "Show full log history"}
          </button>
        )}
      </CardContent>
    </Card>
  );
}
