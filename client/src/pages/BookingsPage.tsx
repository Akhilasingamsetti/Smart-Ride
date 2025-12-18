import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import BookingStatusCard from "@/components/BookingStatusCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { studentApi, studentQueryKeys } from "@/modules/student/api";
import { Clock, CheckCircle, XCircle, Filter, RefreshCcw } from "lucide-react";

const STATUS_TABS = {
  active: ["pending", "confirmed", "in_progress"],
  completed: ["completed"],
  cancelled: ["cancelled"],
} as const;

type BookingTab = keyof typeof STATUS_TABS;

type TimeFilter = "all" | "7d" | "30d";

export default function BookingsPage() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<BookingTab>("active");
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("all");
  const [searchTerm, setSearchTerm] = useState("");

  const [currentUser, setCurrentUser] = useState<{ id: string; name: string } | null | undefined>(undefined);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const stored = window.sessionStorage.getItem("autoconnect:user");
    if (!stored) {
      setCurrentUser(null);
      return;
    }
    try {
      const parsed = JSON.parse(stored);
      setCurrentUser(parsed);
    } catch {
      setCurrentUser(null);
    }
  }, []);

  const bookingsQuery = useQuery({
    queryKey: studentQueryKeys.bookings(currentUser?.id ?? undefined),
    queryFn: () => studentApi.getBookings(currentUser?.id ?? undefined),
    enabled: !!currentUser,
  });

  const cancelBookingMutation = useMutation({
    mutationFn: studentApi.cancelBooking,
    onSuccess: () => {
      toast({ title: "Booking cancelled", description: "We hope to see you ride again soon." });
    },
    onError: () => {
      toast({ title: "Could not cancel ride", description: "Try again in a few seconds.", variant: "destructive" });
    },
  });

  const rateBookingMutation = useMutation({
    mutationFn: studentApi.rateBooking,
    onSuccess: (_, variables) => {
      toast({ title: "Thanks for the feedback!", description: `You rated this ride ${variables.rating}/5.` });
    },
    onError: () => {
      toast({ title: "Rating failed", description: "Please try again later.", variant: "destructive" });
    },
  });

  const rebookMutation = useMutation({
    mutationFn: studentApi.createBooking,
    onSuccess: (booking) => {
      toast({
        title: "Ride booked again",
        description: `Assigned to ${booking.driver?.name ?? "driver"}. ETA ${booking.estimatedArrival ?? 4} min`,
      });
    },
    onError: (error: Error) => {
      toast({ title: "Unable to rebook", description: error.message, variant: "destructive" });
    },
  });

  const bookings = bookingsQuery.data ?? [];

  const filteredBookings = useMemo(() => {
    const statusFilter = STATUS_TABS[activeTab];
    const now = new Date();

    return bookings.filter((booking) => {
      const matchesStatus = statusFilter.includes(booking.status);

      let matchesTime = true;
      if (timeFilter !== "all") {
        const created = new Date(booking.createdAt);
        const diffDays = (now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24);
        matchesTime = timeFilter === "7d" ? diffDays <= 7 : diffDays <= 30;
      }

      const matchesSearch = booking.destination.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

      return matchesStatus && matchesTime && matchesSearch;
    });
  }, [bookings, activeTab, timeFilter, searchTerm]);

  const tabCounts = useMemo(() => {
    return {
      active: bookings.filter((booking) => STATUS_TABS.active.includes(booking.status)).length,
      completed: bookings.filter((booking) => booking.status === "completed").length,
      cancelled: bookings.filter((booking) => booking.status === "cancelled").length,
    } satisfies Record<BookingTab, number>;
  }, [bookings]);

  const handleCancel = (bookingId: string) => cancelBookingMutation.mutate(bookingId);

  const handleRate = (bookingId: string, rating: number) =>
    rateBookingMutation.mutate({ bookingId, rating });

  const handleRebook = (bookingId: string) => {
    const booking = bookings.find((item) => item.id === bookingId);
    if (!booking) return;
    const studentId = currentUser?.id ?? booking.studentId;
    rebookMutation.mutate({
      studentId,
      pickupAddress: booking.pickupAddress,
      pickupMode: booking.pickupMode,
      destinationId: booking.destination.id,
      rideMode: booking.rideMode ?? "now",
      scheduledAt: booking.scheduledTime,
      passengers: booking.passengers,
      notes: booking.notes,
      estimatedFare: booking.estimatedFare,
    });
  };

  if (currentUser === undefined) {
    return (
      <div className="min-h-screen bg-background pb-24 flex items-center justify-center text-muted-foreground">
        Loading your bookings…
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-background pb-24 flex items-center justify-center px-6">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <CardTitle>Sign in to view bookings</CardTitle>
            <CardDescription>Use your student account to manage rides and view history.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button className="w-full" onClick={() => (window.location.href = "/student/login")}>Student Login</Button>
            <Button variant="outline" className="w-full" onClick={() => (window.location.href = "/")}>Back to home</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="container mx-auto px-4 py-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-foreground">My bookings</h1>
            <p className="text-sm text-muted-foreground">Track your rides, schedules, and history</p>
          </div>

          <div className="flex items-center gap-2">
            <Select value={timeFilter} onValueChange={(value: TimeFilter) => setTimeFilter(value)}>
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All time</SelectItem>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon" onClick={() => bookingsQuery.refetch()}>
              <RefreshCcw className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="mb-4 flex items-center gap-2 rounded-full border bg-muted/30 px-3 py-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search destinations"
            className="border-0 bg-transparent shadow-none focus-visible:ring-0"
          />
        </div>

        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as BookingTab)} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="active" className="flex items-center gap-2" data-testid="tab-active">
              <Clock className="h-4 w-4" />
              Active ({tabCounts.active})
            </TabsTrigger>
            <TabsTrigger value="completed" className="flex items-center gap-2" data-testid="tab-completed">
              <CheckCircle className="h-4 w-4" />
              Completed ({tabCounts.completed})
            </TabsTrigger>
            <TabsTrigger value="cancelled" className="flex items-center gap-2" data-testid="tab-cancelled">
              <XCircle className="h-4 w-4" />
              Cancelled ({tabCounts.cancelled})
            </TabsTrigger>
          </TabsList>

          {(["active", "completed", "cancelled"] as BookingTab[]).map((tab) => (
            <TabsContent key={tab} value={tab} className="space-y-4">
              {bookingsQuery.isLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-44 rounded-2xl" />
                  <Skeleton className="h-44 rounded-2xl" />
                </div>
              ) : filteredBookings.length ? (
                filteredBookings.map((booking) => (
                  <BookingStatusCard
                    key={booking.id}
                    booking={{
                      id: booking.id,
                      status: booking.status,
                      destination: booking.destination.name,
                      estimatedFare: booking.estimatedFare,
                      actualFare: booking.actualFare,
                      scheduledTime: booking.scheduledTime,
                      driver: booking.driver && {
                        name: booking.driver.name,
                        phone: booking.driver.phone,
                        vehicleNumber: booking.driver.vehicleNumber,
                        rating: booking.driver.rating,
                        profileImage: booking.driver.profileImage,
                      },
                      currentLocation: booking.currentLocation,
                      estimatedArrival: booking.estimatedArrival,
                      rideMode: booking.rideMode,
                      rating: booking.rating,
                      feedback: booking.feedback,
                    }}
                    onCancel={handleCancel}
                    onCall={(phone) => toast({ title: "Calling driver", description: phone })}
                    onTrack={(id) => toast({ title: "Tracking ride", description: `Opening live tracking for ${id}` })}
                    onRate={(id, rating) => handleRate(id, rating)}
                    onRebook={handleRebook}
                  />
                ))
              ) : (
                <EmptyState tab={tab} />
              )}
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  );
}

function EmptyState({ tab }: { tab: BookingTab }) {
  const messages: Record<BookingTab, { title: string; helper: string; icon: JSX.Element }> = {
    active: {
      title: "No active bookings",
      helper: "Plan a quick ride from the home tab to see it here.",
      icon: <Clock className="h-10 w-10 text-muted-foreground" />,
    },
    completed: {
      title: "No completed rides yet",
      helper: "Once you finish a ride, the history will show up here for quick rebooking.",
      icon: <CheckCircle className="h-10 w-10 text-muted-foreground" />,
    },
    cancelled: {
      title: "No cancelled rides",
      helper: "Great job keeping your schedule steady!",
      icon: <XCircle className="h-10 w-10 text-muted-foreground" />,
    },
  };

  const message = messages[tab];

  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-dashed bg-muted/30 p-10 text-center">
      {message.icon}
      <div>
        <p className="text-lg font-semibold text-foreground">{message.title}</p>
        <p className="text-sm text-muted-foreground">{message.helper}</p>
      </div>
      <Button size="sm" className="mt-2" data-testid="button-book-new">
        Book new ride
      </Button>
    </div>
  );
}
