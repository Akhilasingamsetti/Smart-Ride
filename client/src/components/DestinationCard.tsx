import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock, Users, Heart } from "lucide-react";
import { cn } from "@/lib/utils";

interface DestinationCardProps {
  id: string;
  name: string;
  category: string;
  estimatedFare: number;
  estimatedTime: number;
  availableAutos: number;
  image: string;
  distanceKm?: number;
  tags?: string[];
  isFavourite?: boolean;
  isSelected?: boolean;
  onBook: (id: string) => void;
  onToggleFavourite?: (id: string) => void;
  onPreview?: (id: string) => void;
}

export default function DestinationCard({
  id,
  name,
  category,
  estimatedFare,
  estimatedTime,
  availableAutos,
  image,
  distanceKm,
  tags,
  isFavourite,
  isSelected,
  onBook,
  onToggleFavourite,
  onPreview,
}: DestinationCardProps) {
  const handleBookClick = () => {
    onBook(id);
  };

  const handleFavouriteClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    onToggleFavourite?.(id);
  };

  return (
    <Card
      className={cn(
        "hover-elevate group cursor-pointer border border-transparent transition",
        isSelected ? "border-primary/40 shadow-lg" : "hover:border-primary/20",
      )}
      onClick={() => onPreview?.(id)}
    >
      <CardContent className="p-0">
        <div className="relative">
          <img
            src={image}
            alt={name}
            className="h-32 w-full rounded-t-md object-cover"
          />
          <div className="absolute inset-x-0 top-0 flex items-start justify-between p-2">
            <Badge
              className={cn(
                "rounded-full px-2 text-[11px] font-semibold uppercase tracking-wide",
                availableAutos > 0 ? "bg-chart-2 text-white" : "bg-destructive text-destructive-foreground",
              )}
            >
              {availableAutos > 0 ? `${availableAutos} autos` : "No autos"}
            </Badge>
            <button
              type="button"
              onClick={handleFavouriteClick}
              className={cn(
                "rounded-full border bg-background/70 p-1.5 transition",
                isFavourite ? "text-destructive" : "text-muted-foreground",
                "hover:scale-105 hover:text-destructive",
              )}
              aria-label={isFavourite ? "Remove favourite" : "Save destination"}
            >
              <Heart className={cn("h-4 w-4", isFavourite ? "fill-destructive" : "fill-none")}
              />
            </button>
          </div>
        </div>

        <div className="space-y-3 p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-semibold text-foreground" data-testid={`text-destination-${id}`}>
                {name}
              </h3>
              <p className="text-xs uppercase text-muted-foreground">{category}</p>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold text-foreground" data-testid={`text-fare-${id}`}>
                ₹{estimatedFare}
              </p>
              <p className="text-xs text-muted-foreground">avg fare</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-4 w-4" />
              {estimatedTime} min
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-4 w-4" />
              {distanceKm ? `${distanceKm.toFixed(1)} km` : "Nearby"}
            </span>
            <span className="inline-flex items-center gap-1">
              <Users className="h-4 w-4" />
              {availableAutos} spots
            </span>
          </div>

          {tags && tags.length ? (
            <div className="flex flex-wrap gap-2 text-xs">
              {tags.slice(0, 3).map((tag) => (
                <Badge key={tag} variant="outline" className="rounded-full">
                  {tag}
                </Badge>
              ))}
            </div>
          ) : null}

          <Button
            className="w-full"
            disabled={availableAutos === 0}
            onClick={(event) => {
              event.stopPropagation();
              handleBookClick();
            }}
            data-testid={`button-book-${id}`}
          >
            {availableAutos > 0 ? "Book now" : "Notify me"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
