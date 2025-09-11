import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Star, MapPin, Phone } from "lucide-react";

interface AutoDriverCardProps {
  id: string;
  name: string;
  rating: number;
  totalRides: number;
  vehicleNumber: string;
  estimatedArrival: number;
  currentLocation: string;
  profileImage?: string;
  onBook: (id: string) => void;
  onCall?: (id: string) => void;
}

export default function AutoDriverCard({
  id,
  name,
  rating,
  totalRides,
  vehicleNumber,
  estimatedArrival,
  currentLocation,
  profileImage,
  onBook,
  onCall
}: AutoDriverCardProps) {
  const handleBookClick = () => {
    console.log(`Booking auto driver: ${name}`);
    onBook(id);
  };

  const handleCallClick = () => {
    console.log(`Calling driver: ${name}`);
    onCall?.(id);
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <Card className="hover-elevate">
      <CardContent className="p-4">
        <div className="flex items-center gap-4 mb-4">
          <Avatar className="w-12 h-12">
            <AvatarImage src={profileImage} alt={name} />
            <AvatarFallback>{getInitials(name)}</AvatarFallback>
          </Avatar>
          
          <div className="flex-1">
            <h3 className="font-semibold text-foreground" data-testid={`text-driver-${id}`}>
              {name}
            </h3>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span>{rating.toFixed(1)}</span>
              <span className="text-muted-foreground">({totalRides} rides)</span>
            </div>
          </div>
          
          <div className="text-right">
            <p className="text-sm font-medium text-foreground">
              {estimatedArrival} min
            </p>
            <p className="text-xs text-muted-foreground">ETA</p>
          </div>
        </div>
        
        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="font-medium">Auto:</span>
            <span className="font-mono text-foreground">{vehicleNumber}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="w-4 h-4" />
            <span>{currentLocation}</span>
          </div>
        </div>
        
        <div className="flex gap-2">
          <Button 
            className="flex-1" 
            onClick={handleBookClick}
            data-testid={`button-book-driver-${id}`}
          >
            Book This Auto
          </Button>
          <Button 
            variant="outline" 
            size="icon"
            onClick={handleCallClick}
            data-testid={`button-call-driver-${id}`}
          >
            <Phone className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}