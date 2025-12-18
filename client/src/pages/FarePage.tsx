import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Calculator, 
  MapPin, 
  Clock, 
  TrendingUp, 
  Calendar,
  DollarSign,
  Zap,
  History,
  Star,
  AlertCircle,
  Gift,
  ArrowRight
} from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

// Types for fare estimation
interface FareEstimate {
  estimatedFare: number;
  distance: number;
  breakdown: {
    baseFare: number;
    distanceFare: number;
    peakSurcharge?: number;
  };
  isPeakTime: boolean;
}

// Mock data for fare history (since not in current API)
const mockFareHistory = [
  { id: 1, date: "2024-01-08", route: "Main Gate → Tirupati Temple", estimated: 150, actual: 145, time: "09:30 AM" },
  { id: 2, date: "2024-01-07", route: "Library → Railway Station", estimated: 80, actual: 85, time: "05:15 PM" },
  { id: 3, date: "2024-01-06", route: "Hostel Block A → Shopping Mall", estimated: 120, actual: 130, time: "02:45 PM" },
  { id: 4, date: "2024-01-05", route: "Main Gate → Railway Station", estimated: 85, actual: 80, time: "08:20 AM" },
];

// Mock peak hours data
const peakHoursData = [
  { time: "6:00-9:00 AM", multiplier: 1.3, label: "Morning Peak", color: "bg-chart-3" },
  { time: "12:00-2:00 PM", multiplier: 1.2, label: "Lunch Rush", color: "bg-chart-2" },
  { time: "5:00-8:00 PM", multiplier: 1.4, label: "Evening Peak", color: "bg-destructive" },
  { time: "Other Times", multiplier: 1.0, label: "Normal Rate", color: "bg-muted" },
];

export default function FarePage() {
  const [pickupLocation, setPickupLocation] = useState("");
  const [destination, setDestination] = useState("");
  const [passengers, setPassengers] = useState(1);
  const [selectedTime, setSelectedTime] = useState("now");
  const [fareEstimate, setFareEstimate] = useState<FareEstimate | null>(null);
  const [, setLocation] = useLocation();

  // Fetch destinations for route selection
  const { data: destinations } = useQuery({
    queryKey: ['/api/destinations'],
  });

  // Mock fare estimation (since API doesn't exist yet)
  const fareEstimationMutation = useMutation({
    mutationFn: async (data: any): Promise<FareEstimate> => {
      // Mock calculation based on route
      const baseDistances: Record<string, number> = {
        'main-gate-tirupati-temple': 12,
        'library-railway-station': 8,
        'hostel-a-shopping-mall': 5,
        'main-gate-railway-station': 8
      };
      
      const routeKey = `${data.pickup}-${data.destination}`;
      const distance = baseDistances[routeKey] || 10;
      const baseFare = 30;
      const distanceFare = distance * 12;
      const isPeakTime = new Date().getHours() >= 17 && new Date().getHours() <= 20;
      const peakSurcharge = isPeakTime ? (baseFare + distanceFare) * 0.3 : 0;
      
      return {
        estimatedFare: Math.round(baseFare + distanceFare + peakSurcharge),
        distance,
        breakdown: {
          baseFare,
          distanceFare,
          peakSurcharge
        },
        isPeakTime
      };
    },
    onSuccess: (data) => {
      setFareEstimate(data);
    }
  });

  const handleFareCalculation = () => {
    if (pickupLocation && destination) {
      fareEstimationMutation.mutate({
        pickup: pickupLocation,
        destination: destination,
        passengers: passengers
      });
    }
  };

  // Auto-calculate when inputs change
  useEffect(() => {
    if (pickupLocation && destination) {
      const timer = setTimeout(() => {
        handleFareCalculation();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [pickupLocation, destination, passengers]);

  const popularRoutes = [
    { from: "Main Gate", to: "Tirupati Temple", fare: 150, time: 25, savings: 10 },
    { from: "Library Junction", to: "Railway Station", fare: 80, time: 15, savings: 5 },
    { from: "Hostel Block A", to: "Shopping Mall", fare: 120, time: 20, savings: 8 },
    { from: "Main Gate", to: "Railway Station", fare: 85, time: 18, savings: 5 },
    { from: "Administrative Block", to: "Tirupati Temple", fare: 140, time: 22, savings: 12 },
    { from: "Sports Complex", to: "Shopping Mall", fare: 110, time: 16, savings: 7 },
  ];

  const comparisonTimes = [
    { time: "6:00 AM", multiplier: 1.3, fare: fareEstimate ? Math.round(fareEstimate.estimatedFare * 1.3) : null },
    { time: "9:00 AM", multiplier: 1.0, fare: fareEstimate ? fareEstimate.estimatedFare : null },
    { time: "12:00 PM", multiplier: 1.2, fare: fareEstimate ? Math.round(fareEstimate.estimatedFare * 1.2) : null },
    { time: "5:00 PM", multiplier: 1.4, fare: fareEstimate ? Math.round(fareEstimate.estimatedFare * 1.4) : null },
    { time: "8:00 PM", multiplier: 1.1, fare: fareEstimate ? Math.round(fareEstimate.estimatedFare * 1.1) : null },
  ];

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="container mx-auto px-4 py-6">
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <Calculator className="w-6 h-6 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">Fare Calculator</h1>
          </div>
          <p className="text-muted-foreground">Calculate fares, compare prices, and plan your rides</p>
        </div>

        <Tabs defaultValue="calculator" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 gap-1">
            <TabsTrigger value="calculator" data-testid="tab-calculator">Calculator</TabsTrigger>
            <TabsTrigger value="routes" data-testid="tab-routes">Routes</TabsTrigger>
            <TabsTrigger value="pricing" data-testid="tab-pricing">Pricing</TabsTrigger>
            <TabsTrigger value="history" data-testid="tab-history">History</TabsTrigger>
          </TabsList>

          {/* Fare Calculator Tab */}
          <TabsContent value="calculator" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="w-5 h-5" />
                  Calculate Your Fare
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">
                      Pickup Location
                    </label>
                    <Select onValueChange={setPickupLocation} data-testid="select-pickup">
                      <SelectTrigger>
                        <SelectValue placeholder="Select pickup location" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="main-gate">Main Gate</SelectItem>
                        <SelectItem value="library">Library Junction</SelectItem>
                        <SelectItem value="hostel-a">Hostel Block A</SelectItem>
                        <SelectItem value="admin">Administrative Block</SelectItem>
                        <SelectItem value="sports">Sports Complex</SelectItem>
                        <SelectItem value="cafeteria">Student Cafeteria</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">
                      Destination
                    </label>
                    <Select onValueChange={setDestination} data-testid="select-destination">
                      <SelectTrigger>
                        <SelectValue placeholder="Select destination" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="tirupati-temple">Tirupati Temple</SelectItem>
                        <SelectItem value="railway-station">Railway Station</SelectItem>
                        <SelectItem value="shopping-mall">Shopping Mall</SelectItem>
                        <SelectItem value="bus-stand">Bus Stand</SelectItem>
                        <SelectItem value="airport">Airport</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">
                      Number of Passengers
                    </label>
                    <Select value={passengers.toString()} onValueChange={(value) => setPassengers(parseInt(value))} data-testid="select-passengers">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1 Passenger</SelectItem>
                        <SelectItem value="2">2 Passengers</SelectItem>
                        <SelectItem value="3">3 Passengers</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">
                      Departure Time
                    </label>
                    <Select value={selectedTime} onValueChange={setSelectedTime} data-testid="select-time">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="now">Right Now</SelectItem>
                        <SelectItem value="morning">Morning (6-9 AM)</SelectItem>
                        <SelectItem value="afternoon">Afternoon (12-2 PM)</SelectItem>
                        <SelectItem value="evening">Evening (5-8 PM)</SelectItem>
                        <SelectItem value="night">Night (8-11 PM)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Fare Estimate Results */}
            {fareEstimate && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <DollarSign className="w-5 h-5" />
                      Fare Estimate
                    </span>
                    <div className="text-2xl font-bold text-primary">
                      ₹{fareEstimate.estimatedFare}
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                      <div>
                        <p className="text-sm text-muted-foreground">Distance</p>
                        <p className="font-semibold">{fareEstimate.distance.toFixed(1)} km</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Base Fare</p>
                        <p className="font-semibold">₹{fareEstimate.breakdown.baseFare}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Distance Fare</p>
                        <p className="font-semibold">₹{fareEstimate.breakdown.distanceFare}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Peak Time</p>
                        <p className="font-semibold">
                          {fareEstimate.isPeakTime ? (
                            <Badge variant="destructive" className="text-xs">+30%</Badge>
                          ) : (
                            <Badge variant="secondary" className="text-xs">Normal</Badge>
                          )}
                        </p>
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Base Fare</span>
                        <span>₹{fareEstimate.breakdown.baseFare}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Distance ({fareEstimate.distance.toFixed(1)} km @ ₹12/km)</span>
                        <span>₹{fareEstimate.breakdown.distanceFare}</span>
                      </div>
                      {passengers > 1 && (
                        <div className="flex justify-between text-sm">
                          <span>Additional Passengers ({passengers - 1})</span>
                          <span>+10% each</span>
                        </div>
                      )}
                      {fareEstimate.isPeakTime && (
                        <div className="flex justify-between text-sm text-destructive">
                          <span>Peak Time Surcharge</span>
                          <span>+₹{Math.round(fareEstimate.estimatedFare * 0.3)}</span>
                        </div>
                      )}
                      <Separator />
                      <div className="flex justify-between font-semibold">
                        <span>Total Fare</span>
                        <span>₹{fareEstimate.estimatedFare}</span>
                      </div>
                    </div>

                    <Button
                      className="w-full"
                      data-testid="button-book-ride"
                      onClick={() => setLocation("/bookings")}
                    >
                      Book This Ride
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Time Comparison */}
            {fareEstimate && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    Price Comparison by Time
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {comparisonTimes.map((timeSlot, index) => (
                      <div key={index} className="flex items-center justify-between p-3 rounded-md hover-elevate">
                        <div className="flex items-center gap-3">
                          <div className="text-sm font-medium">{timeSlot.time}</div>
                          {timeSlot.multiplier > 1.0 && (
                            <Badge variant="outline" className="text-xs">
                              +{Math.round((timeSlot.multiplier - 1) * 100)}%
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">₹{timeSlot.fare}</span>
                          {timeSlot.multiplier === Math.min(...comparisonTimes.map(t => t.multiplier)) && (
                            <Badge variant="secondary" className="text-xs">Best Price</Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Popular Routes Tab */}
          <TabsContent value="routes" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  Popular Routes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {popularRoutes.map((route, index) => (
                    <div key={index} className="p-4 border rounded-md hover-elevate cursor-pointer" data-testid={`card-route-${index}`}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span>{route.from}</span>
                          <ArrowRight className="w-3 h-3" />
                          <span>{route.to}</span>
                        </div>
                        <Badge variant="secondary" className="text-xs">
                          Save ₹{route.savings}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="text-lg font-bold text-foreground">₹{route.fare}</div>
                        <div className="text-sm text-muted-foreground flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {route.time} min
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Festival Season Pricing */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Gift className="w-5 h-5" />
                  Festival Season Offers
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="bg-gradient-to-r from-primary/10 to-chart-2/10 p-4 rounded-md">
                    <div className="flex items-center gap-2 mb-2">
                      <Star className="w-4 h-4 text-primary" />
                      <h4 className="font-semibold">Diwali Special - 20% Off</h4>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">
                      Book rides during Diwali week (Oct 29 - Nov 5) and save 20% on all routes over ₹100.
                    </p>
                    <Button size="sm" data-testid="button-diwali-offer">
                      Apply Offer Code: DIWALI20
                    </Button>
                  </div>

                  <div className="bg-gradient-to-r from-chart-2/10 to-chart-3/10 p-4 rounded-md">
                    <div className="flex items-center gap-2 mb-2">
                      <Zap className="w-4 h-4 text-chart-2" />
                      <h4 className="font-semibold">Pre-Book Discount</h4>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">
                      Book your ride 30 minutes in advance and get 15% off during peak hours.
                    </p>
                    <Button size="sm" variant="outline" data-testid="button-prebook-discount">
                      Learn More
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Pricing Structure Tab */}
          <TabsContent value="pricing" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Pricing Structure
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <h4 className="font-semibold mb-3">Base Fare Components</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span>Minimum Fare (up to 2km)</span>
                        <span className="font-semibold">₹40</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Per Kilometer (after 2km)</span>
                        <span className="font-semibold">₹12</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Additional Passenger</span>
                        <span className="font-semibold">+10% each</span>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h4 className="font-semibold mb-3">Peak Hours Surcharge</h4>
                    <div className="space-y-3">
                      {peakHoursData.map((period, index) => (
                        <div key={index} className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`w-3 h-3 rounded-full ${period.color}`}></div>
                            <div>
                              <div className="font-medium">{period.time}</div>
                              <div className="text-xs text-muted-foreground">{period.label}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            {period.multiplier === 1.0 ? (
                              <span className="text-green-600">No Surcharge</span>
                            ) : (
                              <span className="font-semibold">+{Math.round((period.multiplier - 1) * 100)}%</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h4 className="font-semibold mb-3">Weekly Peak Hours Heatmap</h4>
                    <div className="grid grid-cols-7 gap-1 text-xs">
                      {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                        <div key={day} className="text-center font-medium py-2">{day}</div>
                      ))}
                      
                      {/* Time slots visualization */}
                      {[6, 9, 12, 15, 18, 21].map(hour => (
                        <div key={hour} className="col-span-7 grid grid-cols-7 gap-1 mb-1">
                          {Array.from({ length: 7 }, (_, dayIndex) => {
                            const isWeekend = dayIndex >= 5;
                            const isPeakTime = (hour >= 6 && hour <= 9) || (hour >= 17 && hour <= 20);
                            const isLunchRush = hour >= 12 && hour <= 14;
                            
                            let intensity = 'bg-muted';
                            if (!isWeekend && isPeakTime) intensity = 'bg-destructive';
                            else if (!isWeekend && isLunchRush) intensity = 'bg-chart-3';
                            else if (isWeekend) intensity = 'bg-chart-2/50';
                            
                            return (
                              <div key={dayIndex} className={`h-8 rounded-sm ${intensity} flex items-center justify-center text-xs`}>
                                {hour === 6 && dayIndex === 0 && <span className="text-white font-bold">{hour}:00</span>}
                              </div>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center justify-center gap-4 mt-4 text-xs">
                      <div className="flex items-center gap-1">
                        <div className="w-3 h-3 bg-muted rounded-sm"></div>
                        <span>Normal</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="w-3 h-3 bg-chart-3 rounded-sm"></div>
                        <span>Busy</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="w-3 h-3 bg-destructive rounded-sm"></div>
                        <span>Peak</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Fare History Tab */}
          <TabsContent value="history" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <History className="w-5 h-5" />
                  Recent Fare History
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockFareHistory.map((ride) => (
                    <div key={ride.id} className="p-4 border rounded-md" data-testid={`card-history-${ride.id}`}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="font-medium text-sm">{ride.route}</div>
                        <div className="text-xs text-muted-foreground">{ride.date} at {ride.time}</div>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div>
                            <div className="text-xs text-muted-foreground">Estimated</div>
                            <div className="font-semibold">₹{ride.estimated}</div>
                          </div>
                          <div>
                            <div className="text-xs text-muted-foreground">Actual</div>
                            <div className="font-semibold">₹{ride.actual}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          {ride.actual < ride.estimated ? (
                            <Badge variant="secondary" className="text-xs">Saved ₹{ride.estimated - ride.actual}</Badge>
                          ) : ride.actual > ride.estimated ? (
                            <Badge variant="outline" className="text-xs">+₹{ride.actual - ride.estimated}</Badge>
                          ) : (
                            <Badge variant="secondary" className="text-xs">Exact Match</Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 p-4 bg-muted/50 rounded-md">
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" />
                    Your Fare Accuracy
                  </h4>
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold text-chart-2">92%</div>
                      <div className="text-xs text-muted-foreground">Accuracy Rate</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-primary">₹12</div>
                      <div className="text-xs text-muted-foreground">Avg. Savings</div>
                    </div>
                  </div>
                  <Progress value={92} className="mt-3" />
                </div>
              </CardContent>
            </Card>

            {/* Money Saving Tips */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5" />
                  Money Saving Tips
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex gap-3">
                    <div className="w-6 h-6 rounded-full bg-chart-2/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-bold text-chart-2">1</span>
                    </div>
                    <div>
                      <div className="font-medium">Travel during off-peak hours</div>
                      <div className="text-sm text-muted-foreground">Save up to 30% by avoiding morning and evening rush hours</div>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-6 h-6 rounded-full bg-chart-2/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-bold text-chart-2">2</span>
                    </div>
                    <div>
                      <div className="font-medium">Pre-book festival rides</div>
                      <div className="text-sm text-muted-foreground">Lock in normal rates before surge pricing kicks in</div>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-6 h-6 rounded-full bg-chart-2/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-bold text-chart-2">3</span>
                    </div>
                    <div>
                      <div className="font-medium">Share rides with friends</div>
                      <div className="text-sm text-muted-foreground">Split costs with up to 2 additional passengers</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
