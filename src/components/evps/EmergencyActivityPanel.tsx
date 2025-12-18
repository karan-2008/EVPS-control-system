import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

// Simple activity point for a given hour of day.
export interface EmergencyActivityPoint {
  hour: string; // "00", "01", ... "23"
  count: number;
}

interface EmergencyActivityPanelProps {
  data: EmergencyActivityPoint[];
}

// Derive peak count to highlight peak hours.
function getPeakCount(data: EmergencyActivityPoint[]): number {
  return data.reduce((max, d) => (d.count > max ? d.count : max), 0);
}

/**
 * EmergencyActivityPanel
 *
 * Visualizes today's emergency detections per hour using a lightweight
 * Recharts area chart. This is driven entirely from in-memory system
 * activity and updates whenever new emergencies are detected.
 */
export function EmergencyActivityPanel({ data }: EmergencyActivityPanelProps) {
  const peak = getPeakCount(data);

  const chartConfig = {
    emergencies: {
      label: "Detections",
      color: "hsl(var(--status-emergency))",
    },
  };

  return (
    <Card className="glass-card card-3d border-0">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-display font-semibold tracking-wide text-foreground flex items-center justify-between">
          <span>Emergency Activity – Today</span>
          {peak > 0 && (
            <span className="text-[11px] font-mono text-muted-foreground">
              Peak: {peak} / hr
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <ChartContainer config={chartConfig} className="h-40">
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border) / 0.4)" />
            <XAxis
              dataKey="hour"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tick={{ fontSize: 10 }}
            />
            <YAxis
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
              width={24}
              tick={{ fontSize: 10 }}
            />
            <Area
              type="monotone"
              dataKey="count"
              stroke="hsl(var(--status-emergency))"
              fill="hsl(var(--status-emergency) / 0.25)"
              strokeWidth={2}
              name="Emergencies"
              isAnimationActive
            />
            <ChartTooltip
              cursor={{ stroke: "hsl(var(--border))", strokeWidth: 1 }}
              content={
                <ChartTooltipContent
                  labelFormatter={(_, payload) => {
                    const item = payload?.[0] as any;
                    const h = item?.payload?.hour ?? "--";
                    return `Hour ${h}:00`;
                  }}
                  formatter={(value: any) => {
                    return [
                      <span className="font-mono" key="v">
                        {value} detections
                      </span>,
                      "Detections",
                    ];
                  }}
                />
              }
            />
          </AreaChart>
        </ChartContainer>

        <p className="text-[11px] text-muted-foreground font-body">
          Trend derived from observed system activity (simulation).
        </p>
      </CardContent>
    </Card>
  );
}


