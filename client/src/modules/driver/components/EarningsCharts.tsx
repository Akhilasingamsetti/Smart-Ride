import type { DriverAnalyticsPoint } from "../types";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface EarningsAreaChartProps {
  data: DriverAnalyticsPoint[];
}

export function EarningsAreaChart({ data }: EarningsAreaChartProps) {
  return (
    <Card className="overflow-hidden border bg-card/60 shadow-sm">
      <CardHeader className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <CardTitle className="text-lg">Weekly Earnings Trend</CardTitle>
          <p className="text-sm text-muted-foreground">
            Track earnings, bonuses, and cancellations across the last 5 weeks.
          </p>
        </div>
        <Badge variant="outline" className="rounded-full px-3 text-xs">
          Avg ₹
          {Math.round(data.reduce((total, item) => total + item.earnings, 0) / data.length)}
          /week
        </Badge>
      </CardHeader>
      <CardContent className="h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorEarnings" x1="0" y1="0" x2="0" y2="1">
                <stop offset="15%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorBonus" x1="0" y1="0" x2="0" y2="1">
                <stop offset="15%" stopColor="hsl(var(--chart-3))" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(var(--chart-3))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="4 4" stroke="hsl(var(--border))" />
            <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" />
            <YAxis stroke="hsl(var(--muted-foreground))" />
            <Tooltip
              contentStyle={{
                borderRadius: 12,
                borderColor: "hsl(var(--border))",
                backgroundColor: "hsl(var(--card))",
              }}
            />
            <Area
              type="monotone"
              dataKey="earnings"
              stroke="hsl(var(--chart-1))"
              fill="url(#colorEarnings)"
              strokeWidth={2}
            />
            <Area
              type="monotone"
              dataKey="bonus"
              stroke="hsl(var(--chart-3))"
              fill="url(#colorBonus)"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

interface TripQualityChartProps {
  data: DriverAnalyticsPoint[];
}

export function TripQualityChart({ data }: TripQualityChartProps) {
  return (
    <Card className="overflow-hidden border bg-card/60 shadow-sm">
      <CardHeader>
        <CardTitle className="text-lg">Trip Performance & Ratings</CardTitle>
        <p className="text-sm text-muted-foreground">
          Compare completed vs cancelled trips and weekly average rating.
        </p>
      </CardHeader>
      <CardContent className="h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="4 4" stroke="hsl(var(--border))" />
            <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" />
            <YAxis yAxisId="left" stroke="hsl(var(--muted-foreground))" />
            <YAxis
              yAxisId="right"
              orientation="right"
              stroke="hsl(var(--muted-foreground))"
              domain={[4, 5]}
            />
            <Tooltip
              contentStyle={{
                borderRadius: 12,
                borderColor: "hsl(var(--border))",
                backgroundColor: "hsl(var(--card))",
              }}
            />
            <Legend />
            <Bar
              dataKey="completedTrips"
              name="Completed"
              fill="hsl(var(--chart-2))"
              radius={[8, 8, 4, 4]}
              yAxisId="left"
            />
            <Bar
              dataKey="cancelledTrips"
              name="Cancelled"
              fill="hsl(var(--chart-5))"
              radius={[8, 8, 4, 4]}
              yAxisId="left"
            />
            <Bar
              dataKey="rating"
              name="Rating"
              fill="hsl(var(--chart-4))"
              radius={[8, 8, 4, 4]}
              yAxisId="right"
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
