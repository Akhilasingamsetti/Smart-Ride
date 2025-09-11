import { useState } from "react";
import BookingStatusCard from "@/components/BookingStatusCard";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Clock, CheckCircle, XCircle } from "lucide-react";
import driverImage from "@assets/generated_images/Auto_driver_profile_picture_2c863d89.png";

export default function BookingsPage() {
  const [activeTab, setActiveTab] = useState('active');

  // Mock data - TODO: Replace with real data
  const mockBookings = {
    active: [
      {
        id: 'booking-1',
        status: 'confirmed' as const,
        destination: 'Tirupati Temple',
        estimatedFare: 150,
        scheduledTime: 'Today, 3:30 PM',
        driver: {
          name: 'Rajesh Kumar',
          phone: '+91 9876543210',
          vehicleNumber: 'AP 20 AB 1234',
          rating: 4.8,
          profileImage: driverImage,
        },
        currentLocation: 'Near Main Gate',
        estimatedArrival: 5,
      },
      {
        id: 'booking-2',
        status: 'in_progress' as const,
        destination: 'Railway Station',
        estimatedFare: 80,
        actualFare: 85,
        driver: {
          name: 'Suresh Reddy',
          phone: '+91 9876543211',
          vehicleNumber: 'AP 20 CD 5678',
          rating: 4.6,
        },
        currentLocation: 'Highway Junction',
        estimatedArrival: 2,
      },
    ],
    completed: [
      {
        id: 'booking-3',
        status: 'completed' as const,
        destination: 'Shopping Mall',
        estimatedFare: 120,
        actualFare: 120,
        scheduledTime: 'Yesterday, 2:15 PM',
        driver: {
          name: 'Ramesh Babu',
          phone: '+91 9876543212',
          vehicleNumber: 'AP 20 EF 9012',
          rating: 4.9,
          profileImage: driverImage,
        },
      },
      {
        id: 'booking-4',
        status: 'completed' as const,
        destination: 'Bus Stand',
        estimatedFare: 60,
        actualFare: 65,
        scheduledTime: 'Oct 8, 10:30 AM',
        driver: {
          name: 'Krishna Murthy',
          phone: '+91 9876543213',
          vehicleNumber: 'AP 20 GH 3456',
          rating: 4.7,
        },
      },
    ],
    cancelled: [
      {
        id: 'booking-5',
        status: 'cancelled' as const,
        destination: 'Airport',
        estimatedFare: 300,
        scheduledTime: 'Oct 5, 6:00 AM',
      },
    ],
  };

  const handleCancel = (bookingId: string) => {
    console.log(`Cancel booking: ${bookingId}`);
    // TODO: Implement actual cancellation logic
  };

  const handleCall = (phone: string) => {
    console.log(`Call driver: ${phone}`);
    // TODO: Implement actual calling logic
  };

  const handleTrack = (bookingId: string) => {
    console.log(`Track booking: ${bookingId}`);
    // TODO: Navigate to tracking page
  };

  const getTabIcon = (tab: string) => {
    switch (tab) {
      case 'active': return <Clock className="w-4 h-4" />;
      case 'completed': return <CheckCircle className="w-4 h-4" />;
      case 'cancelled': return <XCircle className="w-4 h-4" />;
      default: return null;
    }
  };

  const getEmptyMessage = (tab: string) => {
    switch (tab) {
      case 'active': return 'No active bookings. Book your next ride!';
      case 'completed': return 'No completed rides yet.';
      case 'cancelled': return 'No cancelled bookings.';
      default: return 'No bookings found.';
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground mb-2">My Bookings</h1>
          <p className="text-muted-foreground">Track your rides and booking history</p>
        </div>

        {/* Booking Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="active" className="flex items-center gap-2" data-testid="tab-active">
              {getTabIcon('active')}
              Active ({mockBookings.active.length})
            </TabsTrigger>
            <TabsTrigger value="completed" className="flex items-center gap-2" data-testid="tab-completed">
              {getTabIcon('completed')}
              Completed ({mockBookings.completed.length})
            </TabsTrigger>
            <TabsTrigger value="cancelled" className="flex items-center gap-2" data-testid="tab-cancelled">
              {getTabIcon('cancelled')}
              Cancelled ({mockBookings.cancelled.length})
            </TabsTrigger>
          </TabsList>

          {/* Active Bookings */}
          <TabsContent value="active" className="space-y-4">
            {mockBookings.active.length > 0 ? (
              mockBookings.active.map((booking) => (
                <BookingStatusCard
                  key={booking.id}
                  booking={booking}
                  onCancel={handleCancel}
                  onCall={handleCall}
                  onTrack={handleTrack}
                />
              ))
            ) : (
              <div className="text-center py-12">
                <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">{getEmptyMessage('active')}</p>
                <Button data-testid="button-book-new">Book New Ride</Button>
              </div>
            )}
          </TabsContent>

          {/* Completed Bookings */}
          <TabsContent value="completed" className="space-y-4">
            {mockBookings.completed.length > 0 ? (
              mockBookings.completed.map((booking) => (
                <BookingStatusCard
                  key={booking.id}
                  booking={booking}
                  onCancel={handleCancel}
                  onCall={handleCall}
                  onTrack={handleTrack}
                />
              ))
            ) : (
              <div className="text-center py-12">
                <CheckCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">{getEmptyMessage('completed')}</p>
              </div>
            )}
          </TabsContent>

          {/* Cancelled Bookings */}
          <TabsContent value="cancelled" className="space-y-4">
            {mockBookings.cancelled.length > 0 ? (
              mockBookings.cancelled.map((booking) => (
                <BookingStatusCard
                  key={booking.id}
                  booking={booking}
                  onCancel={handleCancel}
                  onCall={handleCall}
                  onTrack={handleTrack}
                />
              ))
            ) : (
              <div className="text-center py-12">
                <XCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">{getEmptyMessage('cancelled')}</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}