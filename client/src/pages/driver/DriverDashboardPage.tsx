import { DriverLayout } from "@/modules/driver/components/DriverLayout";
import { MetricCard } from "@/modules/driver/components/MetricCard";
import { EarningsAreaChart, TripQualityChart } from "@/modules/driver/components/EarningsCharts";
import { driverApi } from "@/modules/driver/api";
import { useDriverQuery } from "@/modules/driver/hooks/useDriverQuery";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Crown,
  Leaf,
  Star,
  Clock,
  TrendingUp,
  LucideIcon,
  PlaneTakeoff,
  Award,
} from "lucide-react";
import { format } from "date-fns";
import type { DriverBadge } from "@/modules/driver/types";
import { cn } from "@/lib/utils";

const badgeIcons: Record<string, LucideIcon> = {
  award: Award,
  leaf: Leaf,
  star: Star,
  rocket: PlaneTakeoff,
};

const currency = (value: number) => `₹${value.toLocaleString("en-IN")}`;

export default function DriverDashboardPage() {
  const profileQuery = useDriverQuery("profile", driverApi.getProfile);
  const earningsSummaryQuery = useDriverQuery("earningsSummary", driverApi.getEarningsSummary);
  const analyticsQuery = useDriverQuery("analytics", driverApi.getAnalytics);
  const achievementsQuery = useDriverQuery("achievements", driverApi.getAchievements);
  const leaderboardQuery = useDriverQuery("leaderboard", driverApi.getLeaderboard);

  const loading =
    profileQuery.isLoading ||
    earningsSummaryQuery.isLoading ||
    analyticsQuery.isLoading ||
    achievementsQuery.isLoading;

  return (
    <DriverLayout
      title="Driver dashboard"
      subtitle="Monitor your live performance, earnings, and milestones in a single view."
    >
      {loading ? <DashboardSkeleton /> : null}

      {profileQuery.data && earningsSummaryQuery.data ? (
        <>
          <section className="grid gap-4 md:grid-cols-[1.5fr,1fr]">
            <Card className="border bg-card/80 shadow-sm">
              <CardHeader className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16 border-2 border-primary/40 shadow-lg">
                    <AvatarImage src={profileQuery.data.avatar} alt={profileQuery.data.name} />
                    <AvatarFallback>{profileQuery.data.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-xl font-semibold">
                      {profileQuery.data.name}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">
                      {profileQuery.data.vehicle.make} {profileQuery.data.vehicle.model} ·{" "}
                      {profileQuery.data.vehicle.licensePlate}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-primary">
                        <Star className="h-3.5 w-3.5" />
                        {profileQuery.data.rating.toFixed(2)} rating
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-muted/60 px-3 py-1">
                        <Clock className="h-3.5 w-3.5" />
                        Joined {format(new Date(profileQuery.data.joinedAt), "MMM yyyy")}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-muted/60 px-3 py-1">
                        <TrendingUp className="h-3.5 w-3.5" />
                        {profileQuery.data.totalTrips.toLocaleString()} trips completed
                      </span>
                    </div>
                  </div>
                </div>
                <div className="w-full md:w-52">
                  <p className="text-xs font-medium uppercase text-muted-foreground">
                    XP to next level
                  </p>
                  <Progress
                    value={
                      (profileQuery.data.currentXp / profileQuery.data.nextLevelXp) *
                      100
                    }
                    className="mt-2 h-2 rounded-full"
                  />
                  <p className="mt-2 text-xs text-muted-foreground">
                    {profileQuery.data.nextLevelXp - profileQuery.data.currentXp} XP to reach level{" "}
                    {profileQuery.data.level + 1}
                  </p>
                </div>
              </CardHeader>
            </Card>

            <Card className="border bg-card/80 shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Live availability snapshot</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Optimize your availability and earn more with smart suggestions.
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-emerald-600">
                  <p className="text-sm font-semibold">High demand in Whitefield</p>
                  <p className="text-xs">
                    Drivers near ITPL Road are earning 20% higher surge between 10:00 - 12:00.
                  </p>
                </div>
                <div className="flex items-center justify-between rounded-xl border bg-muted/40 p-3 text-sm">
                  <div>
                    <p className="text-xs uppercase text-muted-foreground">Next best slot</p>
                    <p className="font-semibold">4 PM - 7 PM</p>
                    <p className="text-xs text-muted-foreground">Airports · Outer Ring Road corridor</p>
                  </div>
                  <Badge variant="outline" className="rounded-full border-primary/40 bg-primary/10 text-primary">
                    +18% surge
                  </Badge>
                </div>
              </CardContent>
              <CardFooter className="flex items-center justify-between border-t bg-muted/20 px-6 py-3 text-xs text-muted-foreground">
                <span>Accepted 92% of rides this week</span>
                <span>Online for 42 hrs</span>
              </CardFooter>
            </Card>
          </section>

          <section className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <MetricCard
              label="Today’s earnings"
              value={currency(earningsSummaryQuery.data.today)}
              helper="Includes 3 completed trips and 1 tip"
              icon={<Crown className="h-5 w-5" />}
              trend={{ direction: "up", value: "14% vs yesterday" }}
            />
            <MetricCard
              label="Weekly payout"
              value={currency(earningsSummaryQuery.data.week)}
              helper="Pending clearance ₹2,140"
              icon={<TrendingUp className="h-5 w-5" />}
            />
            <MetricCard
              label="Monthly earnings"
              value={currency(earningsSummaryQuery.data.month)}
              helper="On track to beat November by 12%"
              icon={<Clock className="h-5 w-5" />}
            />
            <MetricCard
              label="Average trip fare"
              value={currency(earningsSummaryQuery.data.averageTripFare)}
              helper="Trip distance avg 14.2 km"
              icon={<Leaf className="h-5 w-5" />}
            />
          </section>

          {analyticsQuery.data ? (
            <section className="mt-6 grid gap-4 xl:grid-cols-2">
              <EarningsAreaChart data={analyticsQuery.data} />
              <TripQualityChart data={analyticsQuery.data} />
            </section>
          ) : null}

          <section className="mt-6 grid gap-4 lg:grid-cols-[1.3fr,1fr]">
            <Card className="border bg-card/80 shadow-sm">
              <CardHeader className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <CardTitle className="text-lg">Badges & streaks</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Earn more rewards by maintaining acceptance and rating benchmarks.
                  </p>
                </div>
                <Badge variant="outline" className="rounded-full px-3 text-xs">
                  Streak: 19 days online
                </Badge>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {profileQuery.data.badges.map((badge) => (
                  <BadgeCard key={badge.id} badge={badge} />
                ))}
              </CardContent>
            </Card>

            <Card className="border bg-card/80 shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Leaderboard position</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Stay in the top 3 to unlock weekly milestone bonuses.
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                {leaderboardQuery.data?.map((entry) => (
                  <div
                    key={entry.driverName}
                    className={cn(
                      "flex items-center justify-between rounded-xl border px-3 py-2 text-sm",
                      entry.driverName === profileQuery.data?.name
                        ? "border-primary/40 bg-primary/10 text-primary"
                        : "bg-muted/40",
                    )}
                  >
                    <div>
                      <p className="font-semibold">
                        #{entry.position} {entry.driverName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {entry.completedTrips} trips · {entry.rating.toFixed(2)} rating
                      </p>
                    </div>
                    <Badge variant="outline" className="rounded-full px-3 text-xs">
                      {entry.points} pts
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </section>

          {achievementsQuery.data ? (
            <section className="mt-6">
              <Card className="border bg-card/80 shadow-sm">
                <CardHeader className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <CardTitle className="text-lg">Achievements timeline</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      Keep the momentum going – unlock higher tiers and exclusive perks.
                    </p>
                  </div>
                  <Badge variant="outline" className="rounded-full px-3 text-xs">
                    {achievementsQuery.data.length} achievements
                  </Badge>
                </CardHeader>
                <CardContent className="space-y-4">
                  {achievementsQuery.data.map((achievement) => (
                    <div
                      key={achievement.id}
                      className="flex flex-col gap-4 rounded-2xl border bg-muted/30 p-4 md:flex-row md:items-center md:gap-6"
                    >
                      <div className="flex items-center gap-3">
                        <Badge variant="outline" className="rounded-full bg-primary/10 px-3 py-1 text-xs uppercase tracking-wide text-primary">
                          {achievement.points} pts
                        </Badge>
                        <div>
                          <p className="text-sm font-semibold">{achievement.title}</p>
                          <p className="text-xs text-muted-foreground">{achievement.description}</p>
                        </div>
                      </div>
                      <div className="flex-1">
                        <Progress
                          value={(achievement.progress / achievement.target) * 100}
                          className="h-2 rounded-full"
                        />
                      </div>
                      <span className="text-xs text-muted-foreground">
                        Earned {format(new Date(achievement.earnedAt), "MMM d, yyyy")}
                      </span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </section>
          ) : null}
        </>
      ) : null}
    </DriverLayout>
  );
}

function BadgeCard({ badge }: { badge: DriverBadge }) {
  const Icon = badgeIcons[badge.icon] ?? Award;
  return (
    <div className={cn("rounded-2xl border bg-background/90 p-4 shadow-sm", badge.color)}>
      <div className="flex items-center gap-3">
        <span className="rounded-full bg-background/70 p-2 text-inherit shadow-inner">
          <Icon className="h-4 w-4" />
        </span>
        <div>
          <p className="text-sm font-semibold">{badge.label}</p>
          <p className="text-xs text-muted-foreground">{badge.description}</p>
        </div>
      </div>
      {badge.progress ? (
        <div className="mt-3">
          <Progress value={badge.progress} className="h-1.5 rounded-full bg-background/40" />
          <p className="mt-1 text-xs text-muted-foreground">{badge.progress}% progress</p>
        </div>
      ) : null}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-[1.5fr,1fr]">
        <Skeleton className="h-48 rounded-2xl" />
        <Skeleton className="h-48 rounded-2xl" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Skeleton className="h-36 rounded-2xl" />
        <Skeleton className="h-36 rounded-2xl" />
        <Skeleton className="h-36 rounded-2xl" />
        <Skeleton className="h-36 rounded-2xl" />
      </div>
      <Skeleton className="h-80 rounded-2xl" />
    </div>
  );
}
