import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { MapPin, Clock, Phone, MessageCircle, Navigation } from "lucide-react";

interface BookingStatusCardProps {
  booking: {
    id: string;
    status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
    destination: string;
    estimatedFare: number;
    actualFare?: number;
    scheduledTime?: string;
    driver?: {
      name: string;
      phone: string;
      vehicleNumber: string;
      rating: number;
      profileImage?: string;
    };
    currentLocation?: string;
    estimatedArrival?: number;
  };
  onCancel?: (id: string) => void;
  onCall?: (phone: string) => void;
  onTrack?: (id: string) => void;
}

export default function BookingStatusCard({ booking, onCancel, onCall, onTrack }: BookingStatusCardProps) {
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

  const handleCancelClick = () => {
    console.log(`Cancelling booking: ${booking.id}`);
    onCancel?.(booking.id);
  };

  const handleCallClick = () => {
    console.log(`Calling driver: ${booking.driver?.phone}`);
    onCall?.(booking.driver?.phone || '');
  };

  const handleTrackClick = () => {
    console.log(`Tracking booking: ${booking.id}`);
    onTrack?.(booking.id);
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg" data-testid={`text-booking-${booking.id}`}>
            To {booking.destination}
          </CardTitle>
          <Badge className={getStatusColor(booking.status)}>
            {getStatusText(booking.status)}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Driver Info - Only show if driver is assigned */}
        {booking.driver && (
          <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-md">
            <Avatar className="w-10 h-10">
              <AvatarImage src={booking.driver.profileImage} alt={booking.driver.name} />
              <AvatarFallback>{getInitials(booking.driver.name)}</AvatarFallback>
            </Avatar>
            
            <div className="flex-1">
              <p className="font-medium text-foreground">{booking.driver.name}</p>
              <p className="text-sm text-muted-foreground font-mono">{booking.driver.vehicleNumber}</p>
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
          {booking.currentLocation && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="w-4 h-4" />
              <span>Currently at: {booking.currentLocation}</span>
            </div>
          )}
          
          {booking.scheduledTime && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="w-4 h-4" />
              <span>Scheduled: {booking.scheduledTime}</span>
            </div>
          )}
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
        <div className="flex gap-2">
          {booking.status === 'pending' && (
            <Button 
              variant="destructive" 
              className="flex-1"
              onClick={handleCancelClick}
              data-testid={`button-cancel-${booking.id}`}
            >
              Cancel Booking
            </Button>
          )}
          
          {booking.driver && booking.status !== 'completed' && booking.status !== 'cancelled' && (
            <>
              <Button 
                variant="outline" 
                size="icon"
                onClick={handleCallClick}
                data-testid={`button-call-${booking.id}`}
              >
                <Phone className="w-4 h-4" />
              </Button>
              
              <Button 
                variant="outline" 
                size="icon"
                data-testid={`button-message-${booking.id}`}
              >
                <MessageCircle className="w-4 h-4" />
              </Button>
              
              <Button 
                className="flex-1"
                onClick={handleTrackClick}
                data-testid={`button-track-${booking.id}`}
              >
                <Navigation className="w-4 h-4 mr-2" />
                Track Live
              </Button>
            </>
          )}
          
          {(booking.status === 'completed' || booking.status === 'cancelled') && (
            <Button 
              variant="outline" 
              className="flex-1"
              data-testid={`button-book-again-${booking.id}`}
            >
              Book Again
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}