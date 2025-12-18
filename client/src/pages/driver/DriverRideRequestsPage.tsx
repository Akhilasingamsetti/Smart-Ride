import { useEffect, useMemo, useState } from "react";
import { DriverLayout } from "@/modules/driver/components/DriverLayout";
import { RideRequestCard } from "@/modules/driver/components/RideRequestCard";
import { driverApi } from "@/modules/driver/api";
import { useDriverQuery } from "@/modules/driver/hooks/useDriverQuery";
import type { RideRequest } from "@/modules/driver/types";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Card } from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { LocateFixed, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import GoogleMap from "@/components/GoogleMap";

type ViewMode = "list" | "map";

export default function DriverRideRequestsPage() {
  const { toast } = useToast();
  const rideRequestsQuery = useDriverQuery("rideRequests", driverApi.getRideRequests);
  const rideHeatmapQuery = useDriverQuery("rideHeatmap", driverApi.getRideHeatmap);
  const [requests, setRequests] = useState<RideRequest[]>([]);
  const [rideTypeFilter, setRideTypeFilter] = useState<"all" | RideRequest["rideType"]>("all");
  const [viewMode, setViewMode] = useState<ViewMode>("list");

  useEffect(() => {
    if (rideRequestsQuery.data) {
      setRequests(rideRequestsQuery.data);
    }
  }, [rideRequestsQuery.data]);

  const filteredRequests = useMemo(() => {
    if (rideTypeFilter === "all") {
      return requests;
    }
    return requests.filter((request) => request.rideType === rideTypeFilter);
  }, [requests, rideTypeFilter]);

  const center = useMemo(() => {
    if (!filteredRequests.length) {
      return { lat: 12.9716, lng: 77.5946 };
    }
    const avgLat =
      filteredRequests.reduce((sum, req) => sum + req.pickup.lat, 0) / filteredRequests.length;
    const avgLng =
      filteredRequests.reduce((sum, req) => sum + req.pickup.lng, 0) / filteredRequests.length;
    return { lat: avgLat, lng: avgLng };
  }, [filteredRequests]);

  const requestMarkers = useMemo(
    () =>
      filteredRequests.map((request) => ({
        id: request.id,
        position: { lat: request.pickup.lat, lng: request.pickup.lng },
        title: request.riderName,
        description: `${request.pickup.address}<br/>Fare ₹${request.estimatedFare}`,
      })),
    [filteredRequests],
  );

  const heatmapCircles = useMemo(
    () =>
      (rideHeatmapQuery.data ?? []).map((point, index) => ({
        id: `circle-${index}`,
        center: { lat: point.lat, lng: point.lng },
        radius: 600 * point.intensity,
        strokeColor: "rgba(59,130,246,0.4)",
        fillColor: "rgba(59,130,246,0.25)",
        fillOpacity: 0.35,
      })),
    [rideHeatmapQuery.data],
  );

  const handleAccept = (request: RideRequest) => {
    setRequests((prev) => prev.filter((item) => item.id !== request.id));
    toast({
      title: "Ride accepted",
      description: `${request.riderName} has been notified.`,
    });
  };

  const handleReject = (request: RideRequest) => {
    setRequests((prev) => prev.filter((item) => item.id !== request.id));
    toast({
      title: "Ride declined",
      description: `${request.riderName}'s request was passed to the next available driver.`,
      variant: "destructive",
    });
  };

  const handleRefresh = async () => {
    rideRequestsQuery.refetch();
    toast({
      title: "Fetching new requests",
      description: "Scanning nearby zones for surge rides.",
    });
  };

  return (
    <DriverLayout
      title="Live ride requests"
      subtitle="Review requests, preview surge areas, and accept rides that match your preferences."
      actions={
        <div className="hidden items-center gap-2 md:flex">
          <Button variant="outline" size="sm" onClick={handleRefresh}>
            <RefreshCw className="mr-2 h-3.5 w-3.5" />
            Refresh
          </Button>
          <Button size="sm">
            <LocateFixed className="mr-2 h-3.5 w-3.5" />
            Go online
          </Button>
        </div>
      }
    >
      {rideRequestsQuery.isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card/80 p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="rounded-full border-primary/40 bg-primary/10 text-xs text-primary">
                {requests.length} active requests
              </Badge>
              <p className="text-sm text-muted-foreground">
                Surge multiplier up to 1.4x · Estimated wait 2 mins
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Select
                value={rideTypeFilter}
                onValueChange={(value: ViewMode | RideRequest["rideType"] | "all") =>
                  setRideTypeFilter(value as typeof rideTypeFilter)
                }
              >
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Ride type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All rides</SelectItem>
                  <SelectItem value="standard">Standard</SelectItem>
                  <SelectItem value="premium">Premium</SelectItem>
                  <SelectItem value="pool">Pool</SelectItem>
                  <SelectItem value="rental">Rental</SelectItem>
                </SelectContent>
              </Select>
              <ToggleGroup
                type="single"
                value={viewMode}
                onValueChange={(value) => setViewMode((value as ViewMode) ?? "list")}
                className="hidden rounded-full border bg-muted/60 p-0.5 md:flex"
              >
                <ToggleGroupItem
                  value="list"
                  className="rounded-full px-4 py-1 text-xs font-medium data-[state=on]:bg-background"
                >
                  List
                </ToggleGroupItem>
                <ToggleGroupItem
                  value="map"
                  className="rounded-full px-4 py-1 text-xs font-medium data-[state=on]:bg-background"
                >
                  Map
                </ToggleGroupItem>
              </ToggleGroup>
            </div>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-[2fr,1.2fr]">
            <div className={cn("space-y-4", viewMode === "map" ? "hidden lg:block" : "")}>
              {filteredRequests.length ? (
                filteredRequests.map((request) => (
                  <RideRequestCard
                    key={request.id}
                    request={request}
                    onAccept={handleAccept}
                    onReject={handleReject}
                  />
                ))
              ) : (
                <Card className="flex h-60 flex-col items-center justify-center rounded-2xl border border-dashed bg-muted/40 p-6 text-center">
                  <p className="text-lg font-semibold">No requests match the filters</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Keep the app open; we’ll alert you when a new ride matching your preferences arrives.
                  </p>
                  <Button className="mt-4" onClick={handleRefresh}>
                    Refresh feed
                  </Button>
                </Card>
              )}
            </div>

            <div
              className={cn(
                "rounded-2xl border bg-card/80 shadow-sm",
                viewMode === "list" ? "hidden lg:block" : "",
              )}
            >
              <div className="flex items-center justify-between border-b px-5 py-3">
                <p className="text-sm font-semibold">Demand heatmap</p>
                <Badge variant="outline" className="rounded-full text-xs">
                  Live
                </Badge>
              </div>
              <div className="h-[420px] overflow-hidden rounded-b-2xl">
                <GoogleMap
                  center={center}
                  zoom={12}
                  markers={requestMarkers}
                  circles={heatmapCircles}
                />
              </div>
            </div>
          </div>
        </>
      )}
    </DriverLayout>
  );
}
