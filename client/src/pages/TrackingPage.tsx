import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { 
  MapPin, 
  Phone, 
  MessageCircle, 
  Shield, 
  Share2, 
  Navigation,
  Clock,
  User,
  AlertTriangle,
  CheckCircle,
  Star,
  Car,
  Route
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useParams } from "wouter";

// Import driver profile image
import driverImage from "@assets/generated_images/Auto_driver_profile_picture_2c863d89.png";

interface TrackingPageProps {
  bookingId?: string;
  params?: any;
}

export default function TrackingPage(props: TrackingPageProps) {
  // Handle both direct prop usage and route component usage
  const routeParams = useParams();
  const bookingId = props.bookingId || props.params?.id || routeParams.id || "mock-booking-1";
  const effectiveBookingId = bookingId;
  const [isLocationSharingEnabled, setIsLocationSharingEnabled] = useState(false);
  const [currentProgress, setCurrentProgress] = useState(65);
  const [connectionStatus, setConnectionStatus] = useState<"connecting" | "online" | "offline">("connecting");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const reconnectTimeoutRef = useRef<number | null>(null);

  // Protocol-agnostic WebSocket connection
  useEffect(() => {
    let ws: WebSocket | null = null;

    const cleanup = () => {
      if (reconnectTimeoutRef.current) {
        window.clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
      if (ws && ws.readyState !== WebSocket.CLOSED) {
        ws.close();
      }
    };

    const connect = () => {
      cleanup();
      setConnectionStatus((prev) => (prev === "online" ? prev : "connecting"));

      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        setConnectionStatus("online");
        console.log("WebSocket connected for tracking");

        ws?.send(
          JSON.stringify({
            type: "auth",
            userId: "current-user-id",
            userType: "student",
          }),
        );
      };

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);

          switch (message.type) {
            case "driver_location_updated":
              console.log("Driver location updated:", message.location);
              break;
            case "booking_status_updated":
              queryClient.invalidateQueries({ queryKey: ["/api/bookings", effectiveBookingId] });
              break;
          }
        } catch (error) {
          console.error("WebSocket message error:", error);
        }
      };

      ws.onerror = () => {
        ws?.close();
      };

      ws.onclose = () => {
        setConnectionStatus("offline");
        console.log("WebSocket disconnected");
        reconnectTimeoutRef.current = window.setTimeout(connect, 5000);
      };
    };

    connect();

    // Cleanup on component unmount
    return () => {
      cleanup();
    };
  }, [effectiveBookingId, queryClient]);

  // Mock progress updates
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentProgress(prev => {
        const newProgress = prev + Math.random() * 2;
        return Math.min(newProgress, 95);
      });
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Mock booking data query
  const { data: booking, isLoading } = useQuery({
    queryKey: ['/api/bookings', effectiveBookingId],
    // Mock data for now since the actual API might not have this booking
    queryFn: () => Promise.resolve({
      id: effectiveBookingId,
      status: 'in_progress',
      destination: 'Tirupati Temple',
      pickupLocation: 'Main Gate, MBU Campus',
      estimatedFare: 150,
      actualFare: null,
      scheduledTime: '2:45 PM',
      driver: {
        id: 'driver-1',
        name: 'Rajesh Kumar',
        phone: '+91 98765 43210',
        vehicleNumber: 'AP 20 AB 1234',
        rating: 4.8,
        profileImage: driverImage,
        currentLocation: 'Near Library Junction',
        estimatedArrival: 8
      },
      currentLocation: 'Library Junction',
      estimatedArrival: 8,
      routeProgress: {
        totalDistance: '12.5 km',
        completedDistance: '8.1 km',
        estimatedTimeRemaining: '15 min'
      }
    })
  });

  // Call driver mutation
  const callDriverMutation = useMutation({
    mutationFn: async (phone: string) => {
      // Mock API call
      console.log(`Initiating call to ${phone}`);
      return Promise.resolve({ success: true });
    },
    onSuccess: () => {
      toast({
        title: "Call Initiated",
        description: "Connecting you with your driver...",
      });
    },
    onError: () => {
      toast({
        title: "Call Failed",
        description: "Unable to connect. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Emergency alert mutation
  const emergencyAlertMutation = useMutation({
    mutationFn: async () => {
      // Mock emergency alert
      return apiRequest('POST', '/api/emergency/alert', {
        bookingId: effectiveBookingId,
        type: 'rider_emergency',
        location: 'Current GPS location'
      });
    },
    onSuccess: () => {
      toast({
        title: "Emergency Alert Sent",
        description: "Emergency services and emergency contacts notified.",
      });
    },
    onError: () => {
      toast({
        title: "Emergency Alert Failed",
        description: "Please call emergency services directly.",
        variant: "destructive",
      });
    }
  });

  const handleCallDriver = () => {
    if (booking?.driver?.phone) {
      callDriverMutation.mutate(booking.driver.phone);
    }
  };

  const handleEmergencyAlert = () => {
    emergencyAlertMutation.mutate();
  };

  const handleShareLocation = () => {
    const url = `${window.location.origin}/tracking/share/${effectiveBookingId}`;
    
    if (navigator.share) {
      navigator.share({
        title: 'My Live Location - MBU AutoConnect',
        text: `I'm on my way to ${booking?.destination}. Track my journey here:`,
        url: url
      });
    } else {
      navigator.clipboard.writeText(url);
      toast({
        title: "Location Link Copied",
        description: "Share this link with family or friends to track your journey.",
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-primary text-primary-foreground';
      case 'in_progress': return 'bg-chart-2 text-white';
      case 'completed': return 'bg-chart-2 text-white';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getProgressStage = (progress: number) => {
    if (progress < 20) return 'Pickup';
    if (progress < 80) return 'En Route';
    return 'Arriving';
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Loading tracking information...</p>
        </div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center space-y-4">
            <AlertTriangle className="w-12 h-12 text-muted-foreground mx-auto" />
            <h3 className="text-lg font-semibold">Booking Not Found</h3>
            <p className="text-sm text-muted-foreground">
              The booking you're looking for doesn't exist or has been completed.
            </p>
            <Button onClick={() => window.history.back()} data-testid="button-go-back">
              Go Back
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Connection Status */}
      <div
        className={`sticky top-14 z-40 px-4 py-2 border-b ${
          connectionStatus === "online"
            ? "bg-chart-2/20"
            : connectionStatus === "offline"
              ? "bg-destructive/20"
              : "bg-muted/40"
        }`}
      >
        <div className="flex items-center justify-center gap-2 text-sm">
          <div
            className={`w-2 h-2 rounded-full ${
              connectionStatus === "online"
                ? "bg-chart-2 animate-pulse"
                : connectionStatus === "offline"
                  ? "bg-destructive"
                  : "bg-muted-foreground"
            }`}
          ></div>
          <span
            className={
              connectionStatus === "online"
                ? "text-chart-2"
                : connectionStatus === "offline"
                  ? "text-destructive"
                  : "text-muted-foreground"
            }
          >
            {connectionStatus === "online"
              ? "Live tracking active"
              : connectionStatus === "offline"
                ? "Connection lost. Reconnecting…"
                : "Connecting to live tracking…"}
          </span>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 space-y-6">
        {/* Live Map Placeholder */}
        <Card>
          <CardContent className="p-0">
            <div className="h-64 bg-gradient-to-br from-chart-1/20 to-primary/20 rounded-md flex items-center justify-center relative overflow-hidden">
              {/* Map Grid Background */}
              <div className="absolute inset-0 opacity-10">
                <div className="grid grid-cols-8 grid-rows-6 h-full w-full">
                  {Array.from({ length: 48 }).map((_, i) => (
                    <div key={i} className="border border-current"></div>
                  ))}
                </div>
              </div>
              
              {/* Route Line */}
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                <path
                  d="M 15,75 Q 30,30 50,50 T 85,25"
                  stroke="hsl(var(--primary))"
                  strokeWidth="0.5"
                  fill="none"
                  strokeDasharray="1,1"
                  className="animate-pulse"
                />
              </svg>
              
              {/* Driver Location Marker */}
              <div className="absolute top-12 right-8 bg-chart-2 rounded-full p-2 animate-bounce">
                <Car className="w-4 h-4 text-white" />
              </div>
              
              {/* Destination Marker */}
              <div className="absolute bottom-8 left-8 bg-primary rounded-full p-2">
                <MapPin className="w-4 h-4 text-white" />
              </div>
              
              <div className="text-center space-y-2 z-10">
                <Navigation className="w-8 h-8 text-primary mx-auto" />
                <h3 className="font-semibold text-foreground">Live Location Map</h3>
                <p className="text-sm text-muted-foreground">
                  Driver location updates every 10 seconds
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Active Booking Status */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Route className="w-5 h-5 text-primary" />
                Active Journey
              </CardTitle>
              <Badge className={getStatusColor(booking.status)}>
                {getProgressStage(currentProgress)}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Journey Progress */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Progress</span>
                <span className="font-medium">{Math.round(currentProgress)}%</span>
              </div>
              <Progress value={currentProgress} className="h-2" data-testid="progress-journey" />
              
              {/* Progress Steps */}
              <div className="flex justify-between text-xs text-muted-foreground mt-3">
                <div className="flex items-center gap-1">
                  <CheckCircle className="w-3 h-3 text-chart-2" />
                  <span>Pickup</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className={`w-3 h-3 rounded-full ${currentProgress > 50 ? 'bg-chart-2' : 'bg-muted'}`}></div>
                  <span>En Route</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className={`w-3 h-3 rounded-full ${currentProgress > 90 ? 'bg-chart-2' : 'bg-muted'}`}></div>
                  <span>Destination</span>
                </div>
              </div>
            </div>

            {/* Route Information */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t">
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Distance</p>
                <p className="font-semibold">{booking.routeProgress.totalDistance}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="font-semibold text-chart-2">{booking.routeProgress.completedDistance}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">ETA</p>
                <p className="font-semibold text-primary">{booking.routeProgress.estimatedTimeRemaining}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Driver Information Panel */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5 text-primary" />
              Your Driver
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4 mb-4">
              <Avatar className="w-12 h-12">
                <AvatarImage src={booking.driver.profileImage} alt={booking.driver.name} />
                <AvatarFallback>{getInitials(booking.driver.name)}</AvatarFallback>
              </Avatar>
              
              <div className="flex-1">
                <h3 className="font-semibold text-foreground" data-testid="text-driver-name">
                  {booking.driver.name}
                </h3>
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span>{booking.driver.rating}</span>
                  <span className="ml-2 font-mono">{booking.driver.vehicleNumber}</span>
                </div>
              </div>
              
              <div className="text-right">
                <p className="text-sm font-medium text-primary">
                  {booking.driver.estimatedArrival} min
                </p>
                <p className="text-xs text-muted-foreground">ETA</p>
              </div>
            </div>

            {/* Driver Actions */}
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={handleCallDriver}
                disabled={callDriverMutation.isPending}
                data-testid="button-call-driver"
              >
                <Phone className="w-4 h-4 mr-2" />
                {callDriverMutation.isPending ? 'Calling...' : 'Call Driver'}
              </Button>
              <Button 
                variant="outline"
                size="icon"
                data-testid="button-message-driver"
              >
                <MessageCircle className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Journey Details */}
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">From:</span>
                <span className="font-medium text-right">{booking.pickupLocation}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">To:</span>
                <span className="font-medium text-right" data-testid="text-destination">
                  {booking.destination}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Scheduled:</span>
                <span className="font-medium">{booking.scheduledTime}</span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t">
                <span className="text-muted-foreground">Fare:</span>
                <span className="font-semibold text-lg">₹{booking.estimatedFare}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Location Sharing & Emergency */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Location Sharing */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Share2 className="w-5 h-5 text-primary" />
                Share Location
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Live Tracking</p>
                  <p className="text-sm text-muted-foreground">
                    Share your journey with family
                  </p>
                </div>
                <Switch
                  checked={isLocationSharingEnabled}
                  onCheckedChange={setIsLocationSharingEnabled}
                  data-testid="switch-location-sharing"
                />
              </div>
              
              {isLocationSharingEnabled && (
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={handleShareLocation}
                  data-testid="button-share-location"
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  Share Journey Link
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Emergency Options */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Shield className="w-5 h-5 text-destructive" />
                Emergency
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Button
                variant="destructive"
                className="w-full"
                onClick={handleEmergencyAlert}
                disabled={emergencyAlertMutation.isPending}
                data-testid="button-emergency-alert"
              >
                <AlertTriangle className="w-4 h-4 mr-2" />
                {emergencyAlertMutation.isPending ? 'Sending Alert...' : 'Emergency Alert'}
              </Button>
              <p className="text-xs text-muted-foreground mt-2 text-center">
                Instantly notifies emergency contacts and services
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Live Updates Feed */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              Live Updates
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">2:52 PM</span>
                <span>Driver is 5 minutes away from destination</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">2:48 PM</span>
                <span>Passed Library Junction checkpoint</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">2:45 PM</span>
                <span className="text-chart-2">Journey started from pickup point</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">2:43 PM</span>
                <span>Driver arrived at pickup location</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
