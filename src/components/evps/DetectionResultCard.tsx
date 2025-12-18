import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Scan, AlertTriangle, CheckCircle } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface DetectionResult {
  detectedVehicle: string | null;
  confidenceScore: number | null;
  directionOfMovement: string | null;
  priorityRequired: boolean | null;
}

interface DetectionResultCardProps {
  result: DetectionResult;
  analysisStatus: string;
  hasAnalyzed: boolean;
}

function ResultRow({ label, value, highlight }: { label: string; value: React.ReactNode; highlight?: boolean }) {
  return (
    <div className="flex items-center justify-between py-3 px-4 rounded-lg bg-secondary/30 border border-border/50">
      <span className="text-sm text-muted-foreground font-body">{label}</span>
      <span className={`text-sm font-semibold font-body ${highlight ? "text-primary" : "text-foreground"}`}>
        {value}
      </span>
    </div>
  );
}

export function DetectionResultCard({ result, analysisStatus, hasAnalyzed }: DetectionResultCardProps) {
  const formatVehicle = (value: string | null) => {
    if (!value || value === "none") return "—";
    return value.split("_").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
  };

  const formatConfidence = (score: number | null) => {
    if (score === null) return "—";
    const percent = Math.max(0, Math.min(100, score * 100));

    let barClass = "bg-status-warning";
    if (percent >= 85) {
      barClass = "bg-status-normal";
    } else if (percent < 70) {
      barClass = "bg-status-emergency";
    }

    return (
      <div className="flex flex-col items-end gap-1 w-40">
        <div className="w-full relative">
          <Progress
            value={percent}
            className="h-2.5 bg-secondary"
          />
          <div className="absolute inset-y-0 left-0 rounded-full overflow-hidden pointer-events-none">
            <div
              className={`h-full rounded-full transition-all duration-300 ${barClass}`}
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
        <span className="text-[11px] font-mono text-muted-foreground">
          Confidence: {percent.toFixed(1)}%
        </span>
      </div>
    );
  };

  const hasDetection = result.detectedVehicle && result.detectedVehicle !== "none";

  return (
    <Card className="glass-card card-3d border-0">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-display font-semibold tracking-wide flex items-center gap-3 text-foreground">
          <div className={`p-2 rounded-lg ${hasDetection ? "bg-status-emergency/20" : "bg-primary/20"}`}>
            <Scan className={`w-5 h-5 ${hasDetection ? "text-status-emergency" : "text-primary"}`} />
          </div>
          AI Detection Results
          {hasDetection && (
            <AlertTriangle className="w-5 h-5 text-status-emergency animate-pulse ml-auto" />
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-secondary/30 border border-border/50">
          <span className="text-xs font-body text-muted-foreground">Status</span>
          <span className="text-xs font-mono text-foreground">{analysisStatus}</span>
        </div>

        {hasAnalyzed ? (
          <>
            <ResultRow 
              label="Vehicle Detected" 
              value={formatVehicle(result.detectedVehicle)}
              highlight={hasDetection}
            />
            <ResultRow 
              label="Confidence" 
              value={formatConfidence(result.confidenceScore)} 
            />
            <div className="flex items-center justify-between py-3 px-4 rounded-lg bg-secondary/30 border border-border/50">
              <span className="text-sm text-muted-foreground font-body">Priority Decision</span>
              {result.priorityRequired === null ? (
                <span className="text-sm font-semibold text-foreground">—</span>
              ) : (
                <Badge
                  className={`text-xs font-display font-bold tracking-wider ${
                    result.priorityRequired 
                      ? "bg-status-emergency/20 text-status-emergency border-status-emergency/40 hover:bg-status-emergency/30" 
                      : "bg-status-normal/20 text-status-normal border-status-normal/40 hover:bg-status-normal/30"
                  }`}
                >
                  {result.priorityRequired ? (
                    <span className="flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> YES
                    </span>
                  ) : (
                    <span className="flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> NO
                    </span>
                  )}
                </Badge>
              )}
            </div>
          </>
        ) : (
          <p className="text-xs text-muted-foreground text-center py-4">
            Awaiting analysis. Upload a traffic snapshot to view detection results.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
