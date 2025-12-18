import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Star, MapPin, Phone, ArrowUpRight, Languages } from "lucide-react";
import { cn } from "@/lib/utils";

interface AutoDriverCardProps {
  id: string;
  name: string;
  rating: number;
  totalRides: number;
  vehicleNumber: string;
  estimatedArrival: number;
  currentLocation: string;
  profileImage?: string;
  distanceKm?: number;
  phone?: string;
  languages?: string[];
  isTopRated?: boolean;
  onBook: (id: string) => void;
  onCall?: (id: string) => void;
  onTrack?: (id: string) => void;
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
  distanceKm,
  phone,
  languages,
  isTopRated,
  onBook,
  onCall,
  onTrack,
}: AutoDriverCardProps) {
  const handleBookClick = () => onBook(id);
  const handleCallClick = () => onCall?.(id);
  const handleTrackClick = () => onTrack?.(id);

  const initials = name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase())
    .join("")
    .slice(0, 2);

  return (
    <Card className="hover-elevate">
      <CardContent className="space-y-4 p-4">
        <div className="flex items-start gap-4">
          <Avatar className="h-12 w-12">
            <AvatarImage src={profileImage} alt={name} />
            <AvatarFallback>{initials || "DR"}</AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-1">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-foreground" data-testid={`text-driver-${id}`}>
                {name}
              </h3>
              {isTopRated ? (
                <Badge variant="outline" className="rounded-full text-xs">
                  Top rated
                </Badge>
              ) : null}
            </div>
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                {rating.toFixed(1)}
              </span>
              <span className="text-xs text-muted-foreground">({totalRides} rides)</span>
              {distanceKm ? <span>{distanceKm.toFixed(1)} km away</span> : null}
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium text-foreground">{estimatedArrival} min</p>
            <p className="text-xs text-muted-foreground">ETA</p>
          </div>
        </div>

        <div className="space-y-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <span className="font-medium">Auto:</span>
            <span className="font-mono text-foreground">{vehicleNumber}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            <span>{currentLocation}</span>
          </div>
          {languages && languages.length ? (
            <div className="flex items-center gap-2">
              <Languages className="h-4 w-4" />
              <span>{languages.join(" · ")}</span>
            </div>
          ) : null}
        </div>

        <div className="flex gap-2">
          <Button
            className="flex-1"
            onClick={handleBookClick}
            data-testid={`button-book-driver-${id}`}
          >
            Book this auto
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={handleCallClick}
            data-testid={`button-call-driver-${id}`}
            disabled={!phone}
            className={cn(!phone && "opacity-60")}
          >
            <Phone className="h-4 w-4" />
          </Button>
          {onTrack ? (
            <Button
              variant="outline"
              size="icon"
              onClick={handleTrackClick}
              data-testid={`button-track-driver-${id}`}
            >
              <ArrowUpRight className="h-4 w-4" />
            </Button>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
