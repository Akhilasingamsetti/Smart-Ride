import DestinationCard from '../DestinationCard';
import tirupatiImage from "@assets/generated_images/Tirupati_destination_thumbnail_164105d8.png";

export default function DestinationCardExample() {
  const handleBook = (id: string) => {
    console.log(`Booking destination: ${id}`);
  };

  return (
    <div className="max-w-sm">
      <DestinationCard
        id="tirupati"
        name="Tirupati Temple"
        category="temple"
        estimatedFare={150}
        estimatedTime={25}
        availableAutos={8}
        image={tirupatiImage}
        onBook={handleBook}
      />
    </div>
  );
}