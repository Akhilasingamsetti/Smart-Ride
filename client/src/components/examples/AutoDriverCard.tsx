import AutoDriverCard from '../AutoDriverCard';
import driverImage from "@assets/generated_images/Auto_driver_profile_picture_2c863d89.png";

export default function AutoDriverCardExample() {
  const handleBook = (id: string) => {
    console.log(`Booking driver: ${id}`);
  };

  const handleCall = (id: string) => {
    console.log(`Calling driver: ${id}`);
  };

  const handleTrack = (id: string) => {
    console.log(`Tracking driver: ${id}`);
  };

  return (
    <div className="max-w-sm">
      <AutoDriverCard
        id="driver-1"
        name="Rajesh Kumar"
        rating={4.8}
        totalRides={342}
        vehicleNumber="AP 20 AB 1234"
        estimatedArrival={5}
        currentLocation="Near Main Gate"
        profileImage={driverImage}
        distanceKm={0.8}
        phone="9988776655"
        languages={["English", "Telugu"]}
        isTopRated
        onBook={handleBook}
        onCall={handleCall}
        onTrack={handleTrack}
      />
    </div>
  );
}
