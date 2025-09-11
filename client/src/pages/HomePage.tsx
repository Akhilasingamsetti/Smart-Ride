import { useState } from "react";
import HeroSection from "@/components/HeroSection";
import QuickBookingForm from "@/components/QuickBookingForm";
import DestinationCard from "@/components/DestinationCard";
import AutoDriverCard from "@/components/AutoDriverCard";
import { Button } from "@/components/ui/button";
import { MapPin, Clock, TrendingUp } from "lucide-react";

// Import destination images
import tirupatiImage from "@assets/generated_images/Tirupati_destination_thumbnail_164105d8.png";
import railwayImage from "@assets/generated_images/Railway_station_destination_cf3b19ed.png";
import mallImage from "@assets/generated_images/Shopping_mall_destination_c2ea73ee.png";
import driverImage from "@assets/generated_images/Auto_driver_profile_picture_2c863d89.png";

export default function HomePage() {
  const [selectedDestination, setSelectedDestination] = useState<string | null>(null);
  const [showDrivers, setShowDrivers] = useState(false);

  // Mock data - TODO: Replace with real data
  const popularDestinations = [
    {
      id: 'tirupati',
      name: 'Tirupati Temple',
      category: 'temple',
      estimatedFare: 150,
      estimatedTime: 25,
      availableAutos: 8,
      image: tirupatiImage,
    },
    {
      id: 'railway',
      name: 'Railway Station',
      category: 'transport',
      estimatedFare: 80,
      estimatedTime: 15,
      availableAutos: 12,
      image: railwayImage,
    },
    {
      id: 'mall',
      name: 'Shopping Mall',
      category: 'shopping',
      estimatedFare: 120,
      estimatedTime: 20,
      availableAutos: 5,
      image: mallImage,
    },
  ];

  const availableDrivers = [
    {
      id: 'driver-1',
      name: 'Rajesh Kumar',
      rating: 4.8,
      totalRides: 342,
      vehicleNumber: 'AP 20 AB 1234',
      estimatedArrival: 5,
      currentLocation: 'Near Main Gate',
      profileImage: driverImage,
    },
    {
      id: 'driver-2',
      name: 'Suresh Reddy',
      rating: 4.6,
      totalRides: 218,
      vehicleNumber: 'AP 20 CD 5678',
      estimatedArrival: 8,
      currentLocation: 'Library Junction',
    },
    {
      id: 'driver-3',
      name: 'Ramesh Babu',
      rating: 4.9,
      totalRides: 456,
      vehicleNumber: 'AP 20 EF 9012',
      estimatedArrival: 3,
      currentLocation: 'Hostel Block A',
    },
  ];

  const handleQuickBooking = (bookingData: any) => {
    console.log('Quick booking submitted:', bookingData);
    setShowDrivers(true);
  };

  const handleDestinationBook = (destinationId: string) => {
    console.log('Destination booked:', destinationId);
    setSelectedDestination(destinationId);
    setShowDrivers(true);
  };

  const handleDriverBook = (driverId: string) => {
    console.log('Driver booked:', driverId);
    // This would navigate to booking confirmation/tracking page
  };

  const handleDriverCall = (driverId: string) => {
    console.log('Calling driver:', driverId);
  };

  const handleViewAll = () => {
    console.log('View all destinations clicked');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <HeroSection />

      <div className="container mx-auto px-4 py-8 pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Quick Booking Form */}
            <div data-testid="section-quick-booking">
              <QuickBookingForm onSubmit={handleQuickBooking} />
            </div>

            {/* Popular Destinations */}
            <div data-testid="section-destinations">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
                  <TrendingUp className="w-6 h-6 text-primary" />
                  Popular Destinations
                </h2>
                <Button variant="outline" onClick={handleViewAll} data-testid="button-view-all">
                  View All
                </Button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {popularDestinations.map((destination) => (
                  <DestinationCard
                    key={destination.id}
                    {...destination}
                    onBook={handleDestinationBook}
                  />
                ))}
              </div>
            </div>

            {/* Live Auto Availability */}
            <div className="bg-gradient-to-r from-primary/10 to-chart-2/10 p-6 rounded-md">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-3 h-3 bg-chart-2 rounded-full animate-pulse"></div>
                <h3 className="text-lg font-semibold text-foreground">Live Status</h3>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-chart-2">25</p>
                  <p className="text-sm text-muted-foreground">Available Autos</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-primary">8</p>
                  <p className="text-sm text-muted-foreground">Active Bookings</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-chart-3">5</p>
                  <p className="text-sm text-muted-foreground">Avg Wait Time</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">₹85</p>
                  <p className="text-sm text-muted-foreground">Avg Fare</p>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar - Available Drivers */}
          <div className="space-y-6">
            {showDrivers && (
              <div data-testid="section-drivers">
                <div className="flex items-center gap-2 mb-4">
                  <MapPin className="w-5 h-5 text-primary" />
                  <h3 className="text-lg font-semibold text-foreground">Available Drivers</h3>
                </div>
                
                <div className="space-y-4">
                  {availableDrivers.map((driver) => (
                    <AutoDriverCard
                      key={driver.id}
                      {...driver}
                      onBook={handleDriverBook}
                      onCall={handleDriverCall}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Peak Hours Notice */}
            <div className="bg-chart-3/10 border border-chart-3/20 p-4 rounded-md">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-5 h-5 text-chart-3" />
                <h4 className="font-semibold text-foreground">Festival Season Alert</h4>
              </div>
              <p className="text-sm text-muted-foreground">
                High demand expected during Diwali week. Consider pre-booking your rides for guaranteed availability.
              </p>
              <Button size="sm" className="mt-3 w-full" data-testid="button-pre-book">
                Pre-Book Now
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}