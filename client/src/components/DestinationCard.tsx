import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, Clock, Users } from "lucide-react";

interface DestinationCardProps {
  id: string;
  name: string;
  category: string;
  estimatedFare: number;
  estimatedTime: number;
  availableAutos: number;
  image: string;
  onBook: (id: string) => void;
}

export default function DestinationCard({
  id,
  name,
  category,
  estimatedFare,
  estimatedTime,
  availableAutos,
  image,
  onBook
}: DestinationCardProps) {
  const handleBookClick = () => {
    console.log(`Booking ${name}`);
    onBook(id);
  };

  return (
    <Card className="hover-elevate cursor-pointer">
      <CardContent className="p-0">
        <div className="relative">
          <img 
            src={image} 
            alt={name}
            className="w-full h-32 object-cover rounded-t-md"
          />
          <div className="absolute top-2 right-2">
            <span className={`px-2 py-1 rounded-sm text-xs font-medium ${
              availableAutos > 0 ? 'bg-chart-2/90 text-white' : 'bg-destructive/90 text-white'
            }`}>
              {availableAutos > 0 ? `${availableAutos} Available` : 'No Autos'}
            </span>
          </div>
        </div>
        
        <div className="p-4">
          <div className="flex items-start justify-between mb-3">
            <div>
              <h3 className="font-semibold text-foreground" data-testid={`text-destination-${id}`}>
                {name}
              </h3>
              <p className="text-sm text-muted-foreground capitalize">{category}</p>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold text-foreground" data-testid={`text-fare-${id}`}>
                ₹{estimatedFare}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>{estimatedTime} min</span>
            </div>
            <div className="flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              <span>2.5 km</span>
            </div>
            <div className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              <span>{availableAutos} autos</span>
            </div>
          </div>
          
          <Button 
            className="w-full" 
            disabled={availableAutos === 0}
            onClick={handleBookClick}
            data-testid={`button-book-${id}`}
          >
            {availableAutos > 0 ? 'Book Now' : 'No Autos Available'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}