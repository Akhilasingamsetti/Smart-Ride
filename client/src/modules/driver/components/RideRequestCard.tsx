import type { RideRequest } from "../types";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Navigation, Clock3, IndianRupee, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDistanceToNow, format } from "date-fns";

interface RideRequestCardProps {
  request: RideRequest;
  onAccept?: (request: RideRequest) => void;
  onReject?: (request: RideRequest) => void;
  disabled?: boolean;
}

const rideTypeLabel: Record<RideRequest["rideType"], string> = {
  standard: "Standard",
  premium: "Premium",
  pool: "Pool",
  rental: "Rental",
};

const paymentLabel: Record<RideRequest["paymentMethod"], string> = {
  cash: "Cash",
  card: "Card",
  upi: "UPI",
  wallet: "Wallet",
};

export function RideRequestCard({ request, onAccept, onReject, disabled }: RideRequestCardProps) {
  const timeFromNow = formatDistanceToNow(new Date(request.pickupTime), { addSuffix: true });

  return (
    <Card className="relative overflow-hidden border bg-card/70 shadow-sm transition hover:shadow-lg">
      <CardHeader className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase text-muted-foreground">Ride request</p>
            <h3 className="text-lg font-semibold">{request.riderName}</h3>
            <p className="text-xs text-muted-foreground">
              Requested {formatDistanceToNow(new Date(request.pickupTime), { addSuffix: true })}
            </p>
          </div>
          <Badge variant="outline" className="rounded-full border-primary/40 bg-primary/10 text-primary">
            {rideTypeLabel[request.rideType]}
          </Badge>
        </div>

        <div className="space-y-3 rounded-xl border bg-muted/40 p-3 text-sm">
          <div className="flex items-start gap-3">
            <span className="mt-1 rounded-full bg-primary/10 p-1 text-primary">
              <MapPin className="h-3.5 w-3.5" />
            </span>
            <div>
              <p className="text-xs uppercase text-muted-foreground">Pickup</p>
              <p className="font-medium leading-tight">{request.pickup.address}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="mt-1 rounded-full bg-emerald-100 p-1 text-emerald-600">
              <Navigation className="h-3.5 w-3.5" />
            </span>
            <div>
              <p className="text-xs uppercase text-muted-foreground">Dropoff</p>
              <p className="font-medium leading-tight">{request.dropoff.address}</p>
            </div>
          </div>
        </div>

        {request.notes ? (
          <div className="rounded-xl bg-amber-500/10 p-3 text-sm text-amber-600">
            {request.notes}
          </div>
        ) : null}
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-3 text-sm md:grid-cols-4">
        <div className="rounded-lg bg-muted/40 p-3">
          <p className="text-xs uppercase text-muted-foreground">Pickup time</p>
          <p className="mt-1 font-medium">{format(new Date(request.pickupTime), "MMM d, h:mm a")}</p>
        </div>
        <div className="rounded-lg bg-muted/40 p-3">
          <p className="text-xs uppercase text-muted-foreground">Distance</p>
          <p className="mt-1 font-medium">{request.distanceKm.toFixed(1)} km</p>
        </div>
        <div className="rounded-lg bg-muted/40 p-3">
          <p className="text-xs uppercase text-muted-foreground">Est. fare</p>
          <p className="mt-1 font-medium flex items-center gap-1">
            <IndianRupee className="h-4 w-4" />
            {request.estimatedFare}
          </p>
        </div>
        <div className="rounded-lg bg-muted/40 p-3">
          <p className="text-xs uppercase text-muted-foreground">Payment</p>
          <p className="mt-1 font-medium">{paymentLabel[request.paymentMethod]}</p>
        </div>
      </CardContent>
      <CardFooter className="flex flex-col items-stretch gap-2 border-t bg-muted/20 p-4 text-sm md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3 text-muted-foreground">
          <span className="inline-flex items-center gap-1 rounded-full border border-border/80 px-3 py-1 text-xs uppercase">
            <Clock3 className="h-3.5 w-3.5" />
            {timeFromNow}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-border/80 px-3 py-1 text-xs uppercase">
            <Users className="h-3.5 w-3.5" />
            Surge {request.surgeMultiplier ? `${request.surgeMultiplier}x` : "None"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            className="w-full md:w-auto"
            disabled={disabled}
            onClick={() => onReject?.(request)}
          >
            Reject
          </Button>
          <Button
            className={cn(
              "w-full md:w-auto",
              request.surgeMultiplier ? "bg-primary text-primary-foreground" : "",
            )}
            disabled={disabled}
            onClick={() => onAccept?.(request)}
          >
            Accept ride
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
