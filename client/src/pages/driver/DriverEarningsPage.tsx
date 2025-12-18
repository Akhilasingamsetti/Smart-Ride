import { useState } from "react";
import { DriverLayout } from "@/modules/driver/components/DriverLayout";
import { MetricCard } from "@/modules/driver/components/MetricCard";
import { EarningsAreaChart } from "@/modules/driver/components/EarningsCharts";
import { driverApi } from "@/modules/driver/api";
import { useDriverQuery } from "@/modules/driver/hooks/useDriverQuery";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";
import { Wallet, IndianRupee, TrendingUp, Gift, Download, Send } from "lucide-react";

export default function DriverEarningsPage() {
  const { toast } = useToast();
  const earningsSummaryQuery = useDriverQuery("earningsSummary", driverApi.getEarningsSummary);
  const earningsBreakdownQuery = useDriverQuery("earningsBreakdown", driverApi.getEarningsBreakdown);
  const paymentsQuery = useDriverQuery("payments", driverApi.getPayments);
  const analyticsQuery = useDriverQuery("analytics", driverApi.getAnalytics);
  const [withdrawAmount, setWithdrawAmount] = useState("2000");
  const [payoutMode, setPayoutMode] = useState("bank");

  const loading =
    earningsSummaryQuery.isLoading ||
    earningsBreakdownQuery.isLoading ||
    paymentsQuery.isLoading ||
    analyticsQuery.isLoading;

  const handleWithdrawal = () => {
    toast({
      title: "Withdrawal request submitted",
      description: `We'll process the ₹${withdrawAmount} ${payoutMode} transfer in under 2 hours.`,
    });
    setWithdrawAmount("2000");
  };

  return (
    <DriverLayout
      title="Earnings & payouts"
      subtitle="Stay on top of weekly payouts, wallet balance, and bonus eligibility."
      actions={
        <Button size="sm" variant="outline">
          <Download className="mr-2 h-3.5 w-3.5" />
          Download report
        </Button>
      }
    >
      {loading ? (
        <EarningsSkeleton />
      ) : (
        <>
          {earningsSummaryQuery.data ? (
            <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <MetricCard
                label="Wallet balance"
                value={`₹${earningsSummaryQuery.data.walletBalance.toLocaleString("en-IN")}`}
                helper="Instant withdrawals up to ₹5,000"
                icon={<Wallet className="h-5 w-5" />}
                trend={{ direction: "up", value: "+₹860 week" }}
              />
              <MetricCard
                label="Today’s earnings"
                value={`₹${earningsSummaryQuery.data.today.toLocaleString("en-IN")}`}
                helper="3 rides · 1 tip"
                icon={<IndianRupee className="h-5 w-5" />}
              />
              <MetricCard
                label="Weekly total"
                value={`₹${earningsSummaryQuery.data.week.toLocaleString("en-IN")}`}
                helper={
                  <span className="flex items-center gap-1">
                    <TrendingUp className="h-4 w-4 text-emerald-500" />
                    +12% vs last week
                  </span>
                }
              />
              <MetricCard
                label="Pending clearance"
                value={`₹${earningsSummaryQuery.data.pendingClearance.toLocaleString("en-IN")}`}
                helper={`Last payout ${format(new Date(earningsSummaryQuery.data.lastPayout), "MMM d")}`}
                icon={<Gift className="h-5 w-5" />}
              />
            </section>
          ) : null}

          <section className="mt-6 grid gap-4 xl:grid-cols-[1.8fr,1fr]">
            <Tabs defaultValue="overview" className="rounded-2xl border bg-card/80 shadow-sm">
              <TabsList className="ml-6 mt-4 w-fit rounded-full bg-muted/60 p-1">
                <TabsTrigger value="overview" className="rounded-full px-4 text-xs font-medium">
                  Overview
                </TabsTrigger>
                <TabsTrigger value="wallet" className="rounded-full px-4 text-xs font-medium">
                  Wallet
                </TabsTrigger>
                <TabsTrigger value="bonuses" className="rounded-full px-4 text-xs font-medium">
                  Bonuses
                </TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="px-6 pb-6 pt-2">
                {analyticsQuery.data ? <EarningsAreaChart data={analyticsQuery.data} /> : null}
              </TabsContent>

              <TabsContent value="wallet" className="space-y-4 px-6 pb-6 pt-2">
                <Card className="border bg-muted/40">
                  <CardHeader>
                    <CardTitle className="text-base">Wallet health</CardTitle>
                    <CardDescription>Keep at least ₹1,000 to unlock instant payouts.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Progress value={68} className="h-2 rounded-full" />
                    <p className="text-xs text-muted-foreground">
                      SmartRide Shield: ₹860 towards subscription due on Dec 28.
                    </p>
                  </CardContent>
                </Card>
                {earningsBreakdownQuery.data ? (
                  <div className="grid gap-3 md:grid-cols-2">
                    {earningsBreakdownQuery.data.map((item) => (
                      <div key={item.label} className="rounded-xl border bg-muted/40 p-4">
                        <p className="text-xs uppercase text-muted-foreground">{item.label}</p>
                        <div className="mt-2 flex items-center justify-between">
                          <p className="text-xl font-semibold">₹{item.amount.toLocaleString("en-IN")}</p>
                          <Badge variant="outline" className="rounded-full px-3 text-xs">
                            {item.percentage}% share
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}
              </TabsContent>

              <TabsContent value="bonuses" className="px-6 pb-6 pt-2">
                <Card className="border bg-muted/40">
                  <CardHeader>
                    <CardTitle className="text-base">Weekly bonus progress</CardTitle>
                    <CardDescription>
                      Complete 50 rides with 4.9+ rating to unlock the ₹2,250 booster.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Progress value={78} className="h-2 rounded-full" />
                    <p className="text-xs text-muted-foreground">39 of 50 rides completed this week.</p>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

            <Card className="border bg-card/80 shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Instant withdrawal</CardTitle>
                <CardDescription>Transfer earnings to your preferred payout method.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Input
                  value={withdrawAmount}
                  onChange={(event) => setWithdrawAmount(event.target.value)}
                  placeholder="Enter amount"
                  type="number"
                  min={500}
                />
                <Select value={payoutMode} onValueChange={setPayoutMode}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select payout mode" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bank">Bank transfer (NEFT)</SelectItem>
                    <SelectItem value="upi">UPI ID</SelectItem>
                    <SelectItem value="wallet">SmartRide wallet</SelectItem>
                  </SelectContent>
                </Select>
                <Button className="w-full" onClick={handleWithdrawal}>
                  <Send className="mr-2 h-4 w-4" />
                  Request payout
                </Button>
                <p className="text-xs text-muted-foreground">
                  Minimum ₹500 · 0% fee for wallet withdrawals · Bank transfers credited within 2 hours.
                </p>
              </CardContent>
              <CardFooter className="border-t bg-muted/20 px-6 py-3 text-xs text-muted-foreground">
                Last withdrawal request · ₹2,000 via wallet on Nov 16.
              </CardFooter>
            </Card>
          </section>

          <section className="mt-6">
            <Card className="overflow-hidden rounded-2xl border bg-card/80 shadow-sm">
              <CardHeader className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <div>
                  <CardTitle className="text-lg">Payment history</CardTitle>
                  <CardDescription>All recent payouts, wallet cashouts, and processing status.</CardDescription>
                </div>
                <Badge variant="outline" className="rounded-full px-3 text-xs">
                  {paymentsQuery.data?.filter((item) => item.status === "processing").length ?? 0} in queue
                </Badge>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-muted/40">
                    <TableRow>
                      <TableHead>Reference</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Method</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paymentsQuery.data?.map((payment) => (
                      <TableRow key={payment.id}>
                        <TableCell className="font-medium">{payment.reference}</TableCell>
                        <TableCell>{format(new Date(payment.date), "MMM d, yyyy h:mm a")}</TableCell>
                        <TableCell>₹{payment.amount.toLocaleString("en-IN")}</TableCell>
                        <TableCell className="capitalize">{payment.method}</TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={
                              payment.status === "completed"
                                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-600"
                                : payment.status === "processing"
                                ? "border-amber-500/40 bg-amber-500/10 text-amber-600"
                                : "border-rose-500/40 bg-rose-500/10 text-rose-600"
                            }
                          >
                            {payment.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </section>
        </>
      )}
    </DriverLayout>
  );
}

function EarningsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Skeleton className="h-36 rounded-2xl" />
        <Skeleton className="h-36 rounded-2xl" />
        <Skeleton className="h-36 rounded-2xl" />
        <Skeleton className="h-36 rounded-2xl" />
      </div>
      <Skeleton className="h-80 rounded-2xl" />
      <Skeleton className="h-64 rounded-2xl" />
    </div>
  );
}
