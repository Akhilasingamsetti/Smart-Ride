import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Users, 
  Car, 
  MapPin, 
  Calculator, 
  Navigation,
  Activity,
  Clock,
  Phone,
  AlertTriangle,
  Bell,
  TrendingUp,
  Shield,
  Zap,
  MessageCircle,
  Heart
} from "lucide-react";

export default function CentralHubPage() {
  const [, setLocation] = useLocation();
  const [liveStats, setLiveStats] = useState({
    availableAutos: 25,
    activeBookings: 8,
    avgWaitTime: 5,
    demandLevel: 'moderate' as 'low' | 'moderate' | 'high' | 'peak'
  });

  // Simulate real-time stats updates
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveStats(prev => ({
        ...prev,
        availableAutos: Math.max(15, prev.availableAutos + Math.floor(Math.random() * 6) - 3),
        activeBookings: Math.max(0, prev.activeBookings + Math.floor(Math.random() * 4) - 2),
        avgWaitTime: Math.max(2, prev.avgWaitTime + Math.floor(Math.random() * 3) - 1)
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const handleNavigate = (path: string) => {
    console.log(`Navigating to: ${path}`);
    setLocation(path);
  };

  const handleQuickBooking = (destination: string) => {
    console.log(`Quick booking to: ${destination}`);
    // Navigate to booking page with pre-selected destination
    setLocation(`/?destination=${destination}`);
  };

  const handleEmergencyCall = () => {
    console.log('Emergency call initiated');
    // In real app, would initiate emergency call
  };

  const getDemandColor = (level: string) => {
    switch (level) {
      case 'low': return 'text-chart-2 bg-chart-2/10';
      case 'moderate': return 'text-chart-3 bg-chart-3/10';
      case 'high': return 'text-destructive bg-destructive/10';
      case 'peak': return 'text-destructive bg-destructive/20';
      default: return 'text-muted-foreground bg-muted/20';
    }
  };

  const quickAccessItems = [
    {
      id: 'student-login',
      title: 'Student Login',
      description: 'Book rides, track journeys',
      icon: Users,
      path: '/student/login',
      color: 'bg-primary/10 text-primary border-primary/20',
      iconColor: 'text-primary'
    },
    {
      id: 'driver-login',
      title: 'Driver/Captain Login',
      description: 'Manage rides, earnings',
      icon: Car,
      path: '/driver/login',
      color: 'bg-chart-2/10 text-chart-2 border-chart-2/20',
      iconColor: 'text-chart-2'
    },
    {
      id: 'live-tracking',
      title: 'Live Tracking',
      description: 'Track active rides',
      icon: MapPin,
      path: '/track',
      color: 'bg-chart-3/10 text-chart-3 border-chart-3/20',
      iconColor: 'text-chart-3'
    },
    {
      id: 'fare-calculator',
      title: 'Fare Calculator',
      description: 'Estimate ride costs',
      icon: Calculator,
      path: '/fares',
      color: 'bg-chart-4/10 text-chart-4 border-chart-4/20',
      iconColor: 'text-chart-4'
    },
    {
      id: 'location-manager',
      title: 'Location Manager',
      description: 'Popular destinations',
      icon: Navigation,
      path: '/locations',
      color: 'bg-chart-5/10 text-chart-5 border-chart-5/20',
      iconColor: 'text-chart-5'
    },
    {
      id: 'my-bookings',
      title: 'My Bookings',
      description: 'View ride history',
      icon: Clock,
      path: '/bookings',
      color: 'bg-foreground/10 text-foreground border-foreground/20',
      iconColor: 'text-foreground'
    }
  ];

  const popularDestinations = [
    { id: 'tirupati', name: 'Tirupati Temple', fare: 150 },
    { id: 'railway', name: 'Railway Station', fare: 80 },
    { id: 'mall', name: 'Shopping Mall', fare: 120 },
    { id: 'airport', name: 'Airport', fare: 300 }
  ];

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-primary/10 via-background to-chart-2/5 pt-8 pb-6">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
              MBU AutoConnect Hub
            </h1>
            <p className="text-muted-foreground text-lg">
              Your central command center for campus transportation
            </p>
          </div>

          {/* Live Platform Status */}
          <div data-testid="section-live-status">
            <Card className="mb-6">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Activity className="w-5 h-5 text-chart-2 animate-pulse" />
                  Live Platform Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-chart-2" data-testid="text-available-autos">
                      {liveStats.availableAutos}
                    </div>
                    <div className="text-sm text-muted-foreground">Available Autos</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary" data-testid="text-active-bookings">
                      {liveStats.activeBookings}
                    </div>
                    <div className="text-sm text-muted-foreground">Active Bookings</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-chart-3" data-testid="text-avg-wait">
                      {liveStats.avgWaitTime}m
                    </div>
                    <div className="text-sm text-muted-foreground">Avg Wait Time</div>
                  </div>
                  <div className="text-center">
                    <Badge className={getDemandColor(liveStats.demandLevel)} data-testid="badge-demand-level">
                      {liveStats.demandLevel.toUpperCase()}
                    </Badge>
                    <div className="text-sm text-muted-foreground mt-1">Demand Level</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        {/* Quick Access Cards */}
        <div data-testid="section-quick-access" className="mb-8">
          <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary" />
            Quick Access
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {quickAccessItems.map((item) => {
              const Icon = item.icon;
              return (
                <Card 
                  key={item.id}
                  className={`hover-elevate active-elevate-2 cursor-pointer transition-all ${item.color}`}
                  onClick={() => handleNavigate(item.path)}
                  data-testid={`card-quick-access-${item.id}`}
                >
                  <CardContent className="p-4 text-center">
                    <Icon className={`w-8 h-8 mx-auto mb-3 ${item.iconColor}`} />
                    <h3 className="font-semibold mb-1 text-sm">{item.title}</h3>
                    <p className="text-xs opacity-80">{item.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick Booking Widget */}
            <div data-testid="section-quick-booking">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-primary" />
                    Quick Booking
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-foreground mb-2 block">
                        Quick ride to popular destinations
                      </label>
                      <Select onValueChange={handleQuickBooking}>
                        <SelectTrigger data-testid="select-quick-destination">
                          <SelectValue placeholder="Select destination" />
                        </SelectTrigger>
                        <SelectContent>
                          {popularDestinations.map((dest) => (
                            <SelectItem key={dest.id} value={dest.id}>
                              {dest.name} - ₹{dest.fare}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <Button 
                      className="w-full" 
                      onClick={() => handleNavigate('/')}
                      data-testid="button-advanced-booking"
                    >
                      Advanced Booking Options
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Platform Announcements */}
            <div data-testid="section-announcements">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="w-5 h-5 text-chart-3" />
                    Platform Announcements
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="bg-chart-3/10 border border-chart-3/20 p-4 rounded-md">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingUp className="w-4 h-4 text-chart-3" />
                      <h4 className="font-semibold text-foreground">Festival Season Alert</h4>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">
                      High demand expected during Diwali week. Pre-book your rides for guaranteed availability.
                    </p>
                    <Button size="sm" data-testid="button-pre-book">
                      Pre-Book Now
                    </Button>
                  </div>
                  
                  <div className="bg-primary/10 border border-primary/20 p-4 rounded-md">
                    <div className="flex items-center gap-2 mb-2">
                      <Shield className="w-4 h-4 text-primary" />
                      <h4 className="font-semibold text-foreground">New Safety Features</h4>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Enhanced real-time tracking and emergency alerts now available for all rides.
                    </p>
                  </div>

                  <div className="bg-chart-2/10 border border-chart-2/20 p-4 rounded-md">
                    <div className="flex items-center gap-2 mb-2">
                      <Heart className="w-4 h-4 text-chart-2" />
                      <h4 className="font-semibold text-foreground">Special Offer</h4>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Get 20% off on rides to Tirupati Temple this month. Limited time offer!
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Emergency Services */}
            <div data-testid="section-emergency">
              <Card className="border-destructive/20 bg-destructive/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-destructive">
                    <AlertTriangle className="w-5 h-5" />
                    Emergency Services
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button 
                    variant="destructive" 
                    className="w-full"
                    onClick={handleEmergencyCall}
                    data-testid="button-emergency-call"
                  >
                    <Phone className="w-4 h-4 mr-2" />
                    Emergency Call
                  </Button>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Campus Security:</span>
                      <span className="font-medium">+91 9876543210</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Auto Helpdesk:</span>
                      <span className="font-medium">+91 9876543211</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Medical Emergency:</span>
                      <span className="font-medium">108</span>
                    </div>
                  </div>
                  
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full"
                    onClick={() => handleNavigate('/help')}
                    data-testid="button-help-support"
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Help & Support
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Today's Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Total Rides Today</span>
                  <span className="font-semibold" data-testid="text-total-rides">234</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Average Rating</span>
                  <span className="font-semibold text-chart-3" data-testid="text-avg-rating">4.8</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Peak Hours</span>
                  <span className="font-semibold" data-testid="text-peak-hours">8-10 AM, 5-7 PM</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Active Drivers</span>
                  <span className="font-semibold text-primary" data-testid="text-active-drivers">18</span>
                </div>
              </CardContent>
            </Card>

            {/* Weather & Traffic Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Current Conditions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Weather</span>
                  <span className="font-semibold">Sunny, 28°C</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Traffic</span>
                  <Badge className="bg-chart-2/10 text-chart-2">Light</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Road Conditions</span>
                  <Badge className="bg-chart-2/10 text-chart-2">Good</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}