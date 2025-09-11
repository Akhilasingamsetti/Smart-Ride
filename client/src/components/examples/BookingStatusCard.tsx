import BookingStatusCard from '../BookingStatusCard';
import driverImage from "@assets/generated_images/Auto_driver_profile_picture_2c863d89.png";

export default function BookingStatusCardExample() {
  const handleCancel = (id: string) => {
    console.log(`Cancel booking: ${id}`);
  };

  const handleCall = (phone: string) => {
    console.log(`Call driver: ${phone}`);
  };

  const handleTrack = (id: string) => {
    console.log(`Track booking: ${id}`);
  };

  const mockBooking = {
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
  };

  return (
    <div className="max-w-md">
      <BookingStatusCard
        booking={mockBooking}
        onCancel={handleCancel}
        onCall={handleCall}
        onTrack={handleTrack}
      />
    </div>
  );
}