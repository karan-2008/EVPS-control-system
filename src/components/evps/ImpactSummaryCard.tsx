import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ImpactSummaryCardProps {
  totalEmergencies: number;
  averageDelayAvoidedSeconds: number;
  responseImprovementPercent: number;
}

/**
 * ImpactSummaryCard
 *
 * Compact KPI card summarizing today's impact. All values are derived
 * from the current in-memory system activity and are intentionally
 * simple, simulated metrics suitable for a demo.
 */
export function ImpactSummaryCard({
  totalEmergencies,
  averageDelayAvoidedSeconds,
  responseImprovementPercent,
}: ImpactSummaryCardProps) {
  const formatSeconds = (seconds: number) => {
    if (!seconds) return "0 s";
    if (seconds < 60) return `${seconds.toFixed(0)} s`;
    const mins = seconds / 60;
    return `${mins.toFixed(1)} min`;
  };

  return (
    <Card className="glass-card card-3d border-0">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-display font-semibold tracking-wide text-foreground">
          Today&apos;s Impact
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-3 gap-3 text-center">
        <div className="space-y-1">
          <div className="text-[11px] text-muted-foreground font-body uppercase tracking-wide">
            Emergencies
          </div>
          <div className="text-2xl font-display font-semibold tracking-tight">
            {totalEmergencies}
          </div>
        </div>
        <div className="space-y-1">
          <div className="text-[11px] text-muted-foreground font-body uppercase tracking-wide">
            Avg. delay avoided
          </div>
          <div className="text-sm font-mono">
            {formatSeconds(averageDelayAvoidedSeconds)}
          </div>
        </div>
        <div className="space-y-1">
          <div className="text-[11px] text-muted-foreground font-body uppercase tracking-wide">
            Response gain
          </div>
          <div className="text-sm font-mono">
            {responseImprovementPercent.toFixed(0)}%
          </div>
        </div>
      </CardContent>
    </Card>
  );
}


