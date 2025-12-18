import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { MapPin, Clock, Phone, MessageCircle, Navigation, Star, Route } from "lucide-react";
import { cn } from "@/lib/utils";

type BookingStatus = "pending" | "confirmed" | "in_progress" | "completed" | "cancelled";

interface BookingStatusCardProps {
  booking: {
    id: string;
    status: BookingStatus;
    destination: string;
    estimatedFare: number;
    actualFare?: number;
    scheduledTime?: string;
    driver?: {
      name: string;
      phone?: string;
      vehicleNumber: string;
      rating: number;
      profileImage?: string;
    };
    currentLocation?: string;
    estimatedArrival?: number;
    rideMode?: "now" | "schedule";
    rating?: number;
    feedback?: string;
  };
  onCancel?: (id: string) => void;
  onCall?: (phone: string) => void;
  onTrack?: (id: string) => void;
  onRate?: (id: string, rating: number) => void;
  onRebook?: (id: string) => void;
}

export default function BookingStatusCard({ booking, onCancel, onCall, onTrack, onRate, onRebook }: BookingStatusCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-chart-3 text-white';
      case 'confirmed': return 'bg-primary text-primary-foreground';
      case 'in_progress': return 'bg-chart-2 text-white';
      case 'completed': return 'bg-chart-2 text-white';
      case 'cancelled': return 'bg-destructive text-destructive-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'Finding Driver';
      case 'confirmed': return 'Driver Assigned';
      case 'in_progress': return 'On the Way';
      case 'completed': return 'Completed';
      case 'cancelled': return 'Cancelled';
      default: return status;
    }
  };

  const getInitials = (name: string) =>
    name
      .split(' ')
      .filter(Boolean)
      .map((part) => part[0]?.toUpperCase())
      .join('')
      .slice(0, 2);

  const showRateAction = booking.status === 'completed' && !booking.rating && Boolean(onRate);
  const rideModeLabel = booking.rideMode === 'schedule' ? 'Scheduled' : 'Instant';

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
          <div>
            <CardTitle className="text-lg" data-testid={`text-booking-${booking.id}`}>
              To {booking.destination}
            </CardTitle>
            <div className="mt-2 flex items-center gap-2 text-xs uppercase text-muted-foreground">
              <Badge variant="outline" className="rounded-full text-[10px]">
                {rideModeLabel}
              </Badge>
              {booking.scheduledTime ? (
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {new Date(booking.scheduledTime).toLocaleString()}
                </span>
              ) : null}
            </div>
          </div>
          <Badge className={getStatusColor(booking.status)}>
            {getStatusText(booking.status)}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Driver Info - Only show if driver is assigned */}
        {booking.driver && (
          <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-md">
            <Avatar className="h-10 w-10">
              <AvatarImage src={booking.driver.profileImage} alt={booking.driver.name} />
              <AvatarFallback>{getInitials(booking.driver.name)}</AvatarFallback>
            </Avatar>
            
            <div className="flex-1">
              <p className="font-medium text-foreground">{booking.driver.name}</p>
              <p className="text-sm text-muted-foreground font-mono">{booking.driver.vehicleNumber}</p>
              <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                <span>{booking.driver.rating.toFixed(1)}</span>
              </div>
            </div>
            
            {booking.estimatedArrival && (
              <div className="text-right">
                <p className="text-sm font-medium text-primary">
                  {booking.estimatedArrival} min
                </p>
                <p className="text-xs text-muted-foreground">ETA</p>
              </div>
            )}
          </div>
        )}

        {/* Location & Time Info */}
        <div className="space-y-2">
          {booking.currentLocation ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span>Currently at: {booking.currentLocation}</span>
            </div>
          ) : null}
        </div>

        {/* Fare Info */}
        <div className="flex justify-between items-center py-2 border-t">
          <span className="text-muted-foreground">Fare:</span>
          <span className="font-semibold text-foreground">
            ₹{booking.actualFare || booking.estimatedFare}
            {!booking.actualFare && (
              <span className="text-xs text-muted-foreground ml-1">(estimated)</span>
            )}
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-2">
          {booking.status === 'pending' ? (
            <Button
              variant="destructive"
              className="flex-1"
              onClick={() => onCancel?.(booking.id)}
              data-testid={`button-cancel-${booking.id}`}
            >
              Cancel booking
            </Button>
          ) : null}

          {booking.driver && booking.status !== 'completed' && booking.status !== 'cancelled' ? (
            <>
              <Button
                variant="outline"
                size="icon"
                onClick={() => booking.driver?.phone && onCall?.(booking.driver.phone)}
                data-testid={`button-call-${booking.id}`}
                className={cn(!booking.driver.phone && "opacity-60")}
              >
                <Phone className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon" data-testid={`button-message-${booking.id}`}>
                <MessageCircle className="h-4 w-4" />
              </Button>
              <Button
                className="flex-1"
                onClick={() => onTrack?.(booking.id)}
                data-testid={`button-track-${booking.id}`}
              >
                <Navigation className="h-4 w-4" />
                <span className="ml-2">Track live</span>
              </Button>
            </>
          ) : null}

          {showRateAction ? (
            <div className="flex flex-1 items-center justify-end gap-1" data-testid={`rating-${booking.id}`}>
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  className="rounded-full p-1 text-muted-foreground transition hover:scale-110 hover:text-primary"
                  onClick={() => onRate?.(booking.id, value)}
                >
                  <Star className="h-4 w-4" />
                </button>
              ))}
            </div>
          ) : null}

          {(booking.status === 'completed' || booking.status === 'cancelled') && onRebook ? (
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => onRebook(booking.id)}
              data-testid={`button-book-again-${booking.id}`}
            >
              <Route className="mr-2 h-4 w-4" />
              Book again
            </Button>
          ) : null}
        </div>

        {booking.rating ? (
          <div className="rounded-md border border-muted bg-muted/20 p-3 text-sm">
            <p className="flex items-center gap-1 font-medium text-foreground">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" /> Rated {booking.rating}/5
            </p>
            {booking.feedback ? <p className="mt-1 text-muted-foreground">“{booking.feedback}”</p> : null}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
