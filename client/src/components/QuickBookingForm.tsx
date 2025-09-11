import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MapPin, Clock, Users } from "lucide-react";
import { useState } from "react";

interface QuickBookingFormProps {
  onSubmit: (booking: {
    destination: string;
    pickupTime: string;
    passengers: number;
    notes?: string;
  }) => void;
}

export default function QuickBookingForm({ onSubmit }: QuickBookingFormProps) {
  const [destination, setDestination] = useState('');
  const [pickupTime, setPickupTime] = useState('now');
  const [passengers, setPassengers] = useState(1);
  const [notes, setNotes] = useState('');
  const [estimatedFare, setEstimatedFare] = useState<number | null>(null);

  const destinations = [
    { id: 'tirupati', name: 'Tirupati Temple', fare: 150 },
    { id: 'railway', name: 'Railway Station', fare: 80 },
    { id: 'bus-stand', name: 'Bus Stand', fare: 60 },
    { id: 'mall', name: 'Shopping Mall', fare: 120 },
    { id: 'airport', name: 'Airport', fare: 300 },
  ];

  const handleDestinationChange = (value: string) => {
    setDestination(value);
    const dest = destinations.find(d => d.id === value);
    setEstimatedFare(dest ? dest.fare : null);
    console.log(`Destination changed to: ${value}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Quick booking form submitted');
    
    if (!destination) {
      console.log('Please select a destination');
      return;
    }

    onSubmit({
      destination,
      pickupTime,
      passengers,
      notes: notes || undefined,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="w-5 h-5 text-primary" />
          Quick Booking
        </CardTitle>
      </CardHeader>
      
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Destination Selection */}
          <div className="space-y-2">
            <Label htmlFor="destination">Where do you want to go?</Label>
            <Select value={destination} onValueChange={handleDestinationChange}>
              <SelectTrigger data-testid="select-destination">
                <SelectValue placeholder="Select destination" />
              </SelectTrigger>
              <SelectContent>
                {destinations.map((dest) => (
                  <SelectItem key={dest.id} value={dest.id}>
                    {dest.name} - ₹{dest.fare}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Pickup Time */}
          <div className="space-y-2">
            <Label htmlFor="pickup-time">When do you need the ride?</Label>
            <Select value={pickupTime} onValueChange={setPickupTime}>
              <SelectTrigger data-testid="select-pickup-time">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="now">Right Now</SelectItem>
                <SelectItem value="15min">In 15 minutes</SelectItem>
                <SelectItem value="30min">In 30 minutes</SelectItem>
                <SelectItem value="1hr">In 1 hour</SelectItem>
                <SelectItem value="schedule">Schedule for later</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Number of Passengers */}
          <div className="space-y-2">
            <Label htmlFor="passengers">Number of passengers</Label>
            <Select value={passengers.toString()} onValueChange={(value) => setPassengers(parseInt(value))}>
              <SelectTrigger data-testid="select-passengers">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1 Passenger</SelectItem>
                <SelectItem value="2">2 Passengers</SelectItem>
                <SelectItem value="3">3 Passengers</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Special Instructions */}
          <div className="space-y-2">
            <Label htmlFor="notes">Special instructions (optional)</Label>
            <Input
              id="notes"
              placeholder="e.g., Pick up from hostel gate"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              data-testid="input-notes"
            />
          </div>

          {/* Estimated Fare Display */}
          {estimatedFare && (
            <div className="bg-primary/10 p-4 rounded-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  <span>Estimated fare</span>
                </div>
                <span className="text-lg font-bold text-primary" data-testid="text-estimated-fare">
                  ₹{estimatedFare}
                </span>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <Button 
            type="submit" 
            className="w-full"
            disabled={!destination}
            data-testid="button-submit-booking"
          >
            <Users className="w-4 h-4 mr-2" />
            Find Available Autos
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}