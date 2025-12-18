import { useMemo, useState } from "react";
import { DriverLayout } from "@/modules/driver/components/DriverLayout";
import { RideHistoryTable } from "@/modules/driver/components/RideHistoryTable";
import { driverApi } from "@/modules/driver/api";
import { useDriverQuery } from "@/modules/driver/hooks/useDriverQuery";
import type { RideHistoryItem } from "@/modules/driver/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { DateRange } from "react-day-picker";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { CalendarIcon, ArrowUpDown } from "lucide-react";

type SortOption = "recent" | "fare_high" | "fare_low" | "rating";

export default function DriverRideHistoryPage() {
  const { data, isLoading } = useDriverQuery("rideHistory", driverApi.getRideHistory);
  const [statusFilter, setStatusFilter] = useState<"all" | RideHistoryItem["status"]>("all");
  const [paymentFilter, setPaymentFilter] = useState<"all" | RideHistoryItem["paymentMethod"]>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [sortOption, setSortOption] = useState<SortOption>("recent");

  const filteredRides = useMemo(() => {
    if (!data) return [];

    return data
      .filter((ride) => {
        if (statusFilter !== "all" && ride.status !== statusFilter) return false;
        if (paymentFilter !== "all" && ride.paymentMethod !== paymentFilter) return false;

        const matchesSearch =
          ride.riderName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          ride.pickup.toLowerCase().includes(searchTerm.toLowerCase()) ||
          ride.id.toLowerCase().includes(searchTerm.toLowerCase());
        if (!matchesSearch) return false;

        if (dateRange?.from && new Date(ride.completedAt) < dateRange.from) return false;
        if (dateRange?.to && new Date(ride.completedAt) > dateRange.to) return false;

        return true;
      })
      .sort((a, b) => {
        switch (sortOption) {
          case "fare_high":
            return b.fare - a.fare;
          case "fare_low":
            return a.fare - b.fare;
          case "rating":
            return (b.rating ?? 0) - (a.rating ?? 0);
          default:
            return new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime();
        }
      });
  }, [data, statusFilter, paymentFilter, searchTerm, dateRange, sortOption]);

  const totalEarnings = filteredRides
    .filter((ride) => ride.status === "completed")
    .reduce((sum, ride) => sum + ride.fare, 0);

  return (
    <DriverLayout
      title="Ride history & insights"
      subtitle="Search and filter past trips, analyze earnings, and check rider feedback."
      actions={
        <Button variant="outline" size="sm">
          <ArrowUpDown className="mr-2 h-3.5 w-3.5" />
          Export CSV
        </Button>
      }
    >
      {isLoading ? (
        <RideHistorySkeleton />
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-[1.2fr,1fr]">
            <Card className="border bg-card/80 shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Filters</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3 md:grid-cols-2">
                <Input
                  placeholder="Search rider, pickup, or trip ID"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  className="md:col-span-2"
                />
                <Select
                  value={statusFilter}
                  onValueChange={(value) => setStatusFilter(value as typeof statusFilter)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All statuses</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                    <SelectItem value="ongoing">Ongoing</SelectItem>
                    <SelectItem value="no-show">No show</SelectItem>
                  </SelectContent>
                </Select>
                <Select
                  value={paymentFilter}
                  onValueChange={(value) => setPaymentFilter(value as typeof paymentFilter)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Payment method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All payments</SelectItem>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="card">Card</SelectItem>
                    <SelectItem value="upi">UPI</SelectItem>
                    <SelectItem value="wallet">Wallet</SelectItem>
                  </SelectContent>
                </Select>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="justify-start text-left font-normal"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {dateRange?.from ? (
                        dateRange.to ? (
                          <>
                            {format(dateRange.from, "MMM d, yyyy")} -{" "}
                            {format(dateRange.to, "MMM d, yyyy")}
                          </>
                        ) : (
                          format(dateRange.from, "MMM d, yyyy")
                        )
                      ) : (
                        <span>Select date range</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      initialFocus
                      mode="range"
                      defaultMonth={dateRange?.from}
                      selected={dateRange}
                      onSelect={setDateRange}
                      numberOfMonths={2}
                    />
                  </PopoverContent>
                </Popover>
                <Select value={sortOption} onValueChange={(value) => setSortOption(value as SortOption)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sort" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="recent">Most recent</SelectItem>
                    <SelectItem value="fare_high">Fare (high to low)</SelectItem>
                    <SelectItem value="fare_low">Fare (low to high)</SelectItem>
                    <SelectItem value="rating">Rating</SelectItem>
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>

            <Card className="border bg-card/80 shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Snapshot</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-xl border bg-muted/30 p-4">
                  <p className="text-xs uppercase text-muted-foreground">Filtered earnings</p>
                  <p className="mt-2 text-2xl font-semibold">₹{totalEarnings.toLocaleString("en-IN")}</p>
                  <p className="text-xs text-muted-foreground">
                    {filteredRides.filter((ride) => ride.status === "completed").length} completed rides ·{" "}
                    {filteredRides.filter((ride) => ride.status === "cancelled").length} cancellations
                  </p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border bg-muted/30 p-3">
                    <p className="text-xs uppercase text-muted-foreground">Top rider</p>
                    <p className="mt-1 font-semibold">
                      {filteredRides[0]?.riderName ?? "—"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Last ride {filteredRides[0]?.pickup ?? "N/A"}
                    </p>
                  </div>
                  <div className="rounded-xl border bg-muted/30 p-3">
                    <p className="text-xs uppercase text-muted-foreground">Avg rating</p>
                    <p className="mt-1 font-semibold">
                      {(
                        filteredRides.reduce((sum, ride) => sum + (ride.rating ?? 0), 0) /
                        Math.max(1, filteredRides.filter((ride) => ride.rating).length)
                      ).toFixed(2)}
                    </p>
                    <p className="text-xs text-muted-foreground">Only includes rated trips</p>
                  </div>
                </div>
                <Badge variant="outline" className="rounded-full px-3 text-xs">
                  Download detailed PDF report
                </Badge>
              </CardContent>
            </Card>
          </div>

          <div className="mt-6">
            <RideHistoryTable rides={filteredRides} />
          </div>
        </>
      )}
    </DriverLayout>
  );
}

function RideHistorySkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-52 rounded-2xl" />
      <Skeleton className="h-80 rounded-2xl" />
    </div>
  );
}
