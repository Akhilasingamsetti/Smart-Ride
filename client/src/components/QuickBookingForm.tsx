import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock, Users, CalendarClock } from "lucide-react";

type PickupOption = "now" | "15min" | "30min" | "1hr" | "schedule";

export interface QuickBookingDestination {
  id: string;
  name: string;
  fare: number;
  averageTimeMinutes?: number;
  tags?: string[];
}

interface QuickBookingFormProps {
  destinations?: QuickBookingDestination[];
  isSubmitting?: boolean;
  initialDestinationId?: string | null;
  onDestinationChange?: (value: string | null) => void;
  onSubmit: (booking: {
    destinationId: string;
    pickupOption: PickupOption;
    passengers: number;
    rideMode: "now" | "schedule";
    scheduledAt?: string;
    notes?: string;
  }) => void;
}

const defaultDestinations: QuickBookingDestination[] = [
  { id: "tirupati", name: "Tirupati Temple", fare: 150, averageTimeMinutes: 25 },
  { id: "railway", name: "Railway Station", fare: 80, averageTimeMinutes: 15 },
  { id: "bus-stand", name: "Bus Stand", fare: 60, averageTimeMinutes: 12 },
  { id: "mall", name: "Shopping Mall", fare: 120, averageTimeMinutes: 18 },
  { id: "airport", name: "Airport", fare: 300, averageTimeMinutes: 45 },
];

export default function QuickBookingForm({
  destinations: destinationsProp,
  isSubmitting,
  initialDestinationId,
  onDestinationChange,
  onSubmit,
}: QuickBookingFormProps) {
  const destinations = destinationsProp && destinationsProp.length ? destinationsProp : defaultDestinations;
  const [destinationId, setDestinationId] = useState(initialDestinationId ?? "");
  const [pickupTime, setPickupTime] = useState<PickupOption>("now");
  const [scheduleValue, setScheduleValue] = useState<string>("");
  const [passengers, setPassengers] = useState(1);
  const [notes, setNotes] = useState("");

  const selectedDestination = useMemo(
    () => destinations.find((item) => item.id === destinationId),
    [destinationId, destinations],
  );

  useEffect(() => {
    if (initialDestinationId) {
      setDestinationId(initialDestinationId);
    }
  }, [initialDestinationId]);

  const handleDestinationChange = (value: string) => {
    setDestinationId(value);
    onDestinationChange?.(value);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!destinationId) return;

    const rideMode = pickupTime === "schedule" ? "schedule" : "now";

    let scheduledAt: string | undefined;
    if (rideMode === "schedule") {
      scheduledAt = scheduleValue ? new Date(scheduleValue).toISOString() : undefined;
    } else if (pickupTime !== "now") {
      const now = new Date();
      const increments: Record<PickupOption, number> = {
        now: 0,
        "15min": 15,
        "30min": 30,
        "1hr": 60,
        schedule: 0,
      };
      const minutes = increments[pickupTime] ?? 0;
      scheduledAt = new Date(now.getTime() + minutes * 60 * 1000).toISOString();
    }

    onSubmit({
      destinationId,
      pickupOption: pickupTime,
      passengers,
      rideMode,
      scheduledAt,
      notes: notes || undefined,
    });
  };

  const canSubmit = Boolean(destinationId) && !(pickupTime === "schedule" && !scheduleValue);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="w-5 h-5 text-primary" />
          Quick Booking
        </CardTitle>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="destination">Where do you want to go?</Label>
            <Select value={destinationId} onValueChange={handleDestinationChange}>
              <SelectTrigger data-testid="select-destination">
                <SelectValue placeholder="Select destination" />
              </SelectTrigger>
              <SelectContent>
                {destinations.map((dest) => (
                  <SelectItem key={dest.id} value={dest.id}>
                    {dest.name} – ₹{dest.fare}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="pickup-time">When do you need the ride?</Label>
              <Select value={pickupTime} onValueChange={(value: PickupOption) => setPickupTime(value)}>
                <SelectTrigger data-testid="select-pickup-time">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="now">Right now</SelectItem>
                  <SelectItem value="15min">In 15 minutes</SelectItem>
                  <SelectItem value="30min">In 30 minutes</SelectItem>
                  <SelectItem value="1hr">In 1 hour</SelectItem>
                  <SelectItem value="schedule">Schedule for later</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="passengers">Number of passengers</Label>
              <Select value={passengers.toString()} onValueChange={(value) => setPassengers(parseInt(value, 10))}>
                <SelectTrigger data-testid="select-passengers">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 Passenger</SelectItem>
                  <SelectItem value="2">2 Passengers</SelectItem>
                  <SelectItem value="3">3 Passengers</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {pickupTime === "schedule" && (
            <div className="space-y-2">
              <Label htmlFor="scheduledAt">Choose pickup time</Label>
              <Input
                id="scheduledAt"
                type="datetime-local"
                min={new Date().toISOString().slice(0, 16)}
                value={scheduleValue}
                onChange={(event) => setScheduleValue(event.target.value)}
                data-testid="input-schedule"
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="notes">Special instructions (optional)</Label>
            <Input
              id="notes"
              placeholder="e.g., Pick up from hostel gate"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              data-testid="input-notes"
            />
          </div>

          {selectedDestination ? (
            <div className="rounded-md border border-primary/20 bg-primary/5 p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Estimated fare</p>
                  <p className="text-2xl font-semibold text-primary" data-testid="text-estimated-fare">
                    ₹{selectedDestination.fare}
                  </p>
                </div>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>{selectedDestination.averageTimeMinutes ?? 15} min travel</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <CalendarClock className="h-4 w-4" />
                    <span>
                      {pickupTime === "now"
                        ? "Instant pickup"
                        : pickupTime === "schedule"
                          ? scheduleValue
                            ? new Date(scheduleValue).toLocaleString()
                            : "Pick a time"
                          : `Scheduled around ${pickupTime.replace("min", " min")}`}
                    </span>
                  </div>
                </div>
              </div>
              {selectedDestination.tags && selectedDestination.tags.length ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {selectedDestination.tags.map((tag) => (
                    <Badge key={tag} variant="outline" className="rounded-full">
                      {tag}
                    </Badge>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}

          <Button
            type="submit"
            className="w-full"
            disabled={!canSubmit || isSubmitting}
            data-testid="button-submit-booking"
          >
            <Users className="mr-2 h-4 w-4" />
            {isSubmitting ? "Finding autos…" : "Find Available Autos"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
