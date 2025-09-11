import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  MapPin, 
  Search, 
  Star, 
  Navigation, 
  BookOpen, 
  Share2, 
  Clock, 
  MapPinned, 
  Building, 
  Car,
  Bookmark,
  History,
  Plus,
  CrosshairIcon,
  CheckCircle2
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

// Import destination images
import tirupatiImage from "@assets/generated_images/Tirupati_destination_thumbnail_164105d8.png";
import railwayImage from "@assets/generated_images/Railway_station_destination_cf3b19ed.png";
import mallImage from "@assets/generated_images/Shopping_mall_destination_c2ea73ee.png";

interface Location {
  id: string;
  name: string;
  address: string;
  coordinates: { lat: number; lng: number };
  category: string;
  isPopular?: boolean;
  isSaved?: boolean;
}

interface SavedLocation extends Location {
  nickname?: string;
  lastUsed: Date;
  useCount: number;
}

export default function LocationPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTab, setSelectedTab] = useState("map");
  const [currentLocation, setCurrentLocation] = useState<Location | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [savedLocations, setSavedLocations] = useState<SavedLocation[]>([]);
  const [locationHistory, setLocationHistory] = useState<SavedLocation[]>([]);
  const { toast } = useToast();

  // Mock current location and permissions
  useEffect(() => {
    // Simulate GPS location detection
    const detectLocation = () => {
      const mockCurrentLocation: Location = {
        id: 'current-location',
        name: 'MBU Hostel Block A',
        address: 'Mahatma Gandhi University, Tirupati',
        coordinates: { lat: 13.6288, lng: 79.4192 },
        category: 'hostel'
      };
      setCurrentLocation(mockCurrentLocation);
    };

    // Simulate saved locations and history
    const mockSavedLocations: SavedLocation[] = [
      {
        id: 'hostel-a',
        name: 'Hostel Block A',
        address: 'MBU Campus, Tirupati',
        coordinates: { lat: 13.6288, lng: 79.4192 },
        category: 'hostel',
        nickname: 'My Room',
        lastUsed: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        useCount: 45,
        isSaved: true
      },
      {
        id: 'main-gate',
        name: 'MBU Main Gate',
        address: 'University Main Entrance',
        coordinates: { lat: 13.6298, lng: 79.4202 },
        category: 'campus',
        nickname: 'Main Gate',
        lastUsed: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5 hours ago
        useCount: 23,
        isSaved: true
      },
      {
        id: 'library',
        name: 'Central Library',
        address: 'MBU Central Library',
        coordinates: { lat: 13.6285, lng: 79.4195 },
        category: 'academic',
        nickname: 'Library',
        lastUsed: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
        useCount: 18,
        isSaved: true
      }
    ];

    const mockHistory: SavedLocation[] = [
      {
        id: 'canteen',
        name: 'Student Canteen',
        address: 'MBU Student Center',
        coordinates: { lat: 13.6290, lng: 79.4190 },
        category: 'dining',
        lastUsed: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
        useCount: 8
      },
      {
        id: 'admin-block',
        name: 'Administrative Block',
        address: 'MBU Admin Building',
        coordinates: { lat: 13.6295, lng: 79.4198 },
        category: 'administrative',
        lastUsed: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
        useCount: 12
      }
    ];

    setSavedLocations(mockSavedLocations);
    setLocationHistory(mockHistory);
    detectLocation();
  }, []);

  // Fetch popular destinations from API
  const { data: destinations, isLoading: destinationsLoading } = useQuery({
    queryKey: ['/api/destinations/popular'],
  });

  // Fetch all destinations
  const { data: allDestinations } = useQuery({
    queryKey: ['/api/destinations'],
  });

  const campusLocations = [
    { id: 'main-gate', name: 'Main Gate', icon: <Building className="w-4 h-4" />, category: 'entrance' },
    { id: 'hostel-a', name: 'Hostel Block A', icon: <Building className="w-4 h-4" />, category: 'hostel' },
    { id: 'hostel-b', name: 'Hostel Block B', icon: <Building className="w-4 h-4" />, category: 'hostel' },
    { id: 'library', name: 'Central Library', icon: <BookOpen className="w-4 h-4" />, category: 'academic' },
    { id: 'canteen', name: 'Student Canteen', icon: <Building className="w-4 h-4" />, category: 'dining' },
    { id: 'admin-block', name: 'Admin Block', icon: <Building className="w-4 h-4" />, category: 'administrative' },
    { id: 'sports-complex', name: 'Sports Complex', icon: <Building className="w-4 h-4" />, category: 'sports' },
    { id: 'medical-center', name: 'Medical Center', icon: <Building className="w-4 h-4" />, category: 'health' }
  ];

  // Use destinations from API or fallback to mock data
  const offCampusDestinations = Array.isArray(destinations) ? destinations.map(dest => ({
    id: dest.id,
    name: dest.name,
    distance: '8 km', // Mock distance since it's not in the API
    address: dest.address,
    image: dest.category === 'temple' ? tirupatiImage : 
           dest.category === 'transport' ? railwayImage : mallImage,
    estimatedFare: dest.category === 'temple' ? 150 : 
                  dest.category === 'transport' ? 80 : 120,
    category: dest.category
  })) : [
    {
      id: 'tirupati-temple',
      name: 'Tirupati Temple',
      distance: '12 km',
      image: tirupatiImage,
      estimatedFare: 150,
      category: 'temple'
    },
    {
      id: 'railway-station',
      name: 'Railway Station',
      distance: '8 km',
      image: railwayImage,
      estimatedFare: 80,
      category: 'transport'
    },
    {
      id: 'shopping-mall',
      name: 'City Mall',
      distance: '5 km',
      image: mallImage,
      estimatedFare: 120,
      category: 'shopping'
    }
  ];

  const handleLocationDetect = () => {
    toast({
      title: "Detecting location...",
      description: "Getting your current GPS coordinates"
    });
    
    // Simulate GPS detection
    setTimeout(() => {
      toast({
        title: "Location detected",
        description: "Found your location at MBU Hostel Block A"
      });
    }, 2000);
  };

  const handleLocationSelect = (location: Location) => {
    setSelectedLocation(location);
    toast({
      title: "Location selected",
      description: `Selected: ${location.name}`
    });
  };

  const handleLocationSave = (location: Location, nickname?: string) => {
    const savedLocation: SavedLocation = {
      ...location,
      nickname,
      lastUsed: new Date(),
      useCount: 1,
      isSaved: true
    };
    
    setSavedLocations(prev => [...prev, savedLocation]);
    toast({
      title: "Location saved",
      description: `${location.name} has been added to your saved locations`
    });
  };

  const handleLocationShare = (location: Location) => {
    // Mock sharing functionality
    const shareText = `📍 ${location.name}\n${location.address}\nCoordinates: ${location.coordinates.lat}, ${location.coordinates.lng}`;
    
    if (navigator.share) {
      navigator.share({
        title: `Location: ${location.name}`,
        text: shareText,
        url: `https://maps.google.com/?q=${location.coordinates.lat},${location.coordinates.lng}`
      });
    } else {
      // Fallback to clipboard
      navigator.clipboard.writeText(shareText);
      toast({
        title: "Location copied",
        description: "Location details copied to clipboard"
      });
    }
  };

  const filteredSavedLocations = savedLocations.filter(location =>
    location.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    location.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (location.nickname && location.nickname.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const filteredCampusLocations = campusLocations.filter(location =>
    location.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Select Location</h1>
            <p className="text-sm text-muted-foreground">Choose pickup or destination point</p>
          </div>
          <Button 
            variant="outline" 
            size="icon"
            onClick={handleLocationDetect}
            data-testid="button-detect-location"
          >
            <CrosshairIcon className="w-4 h-4" />
          </Button>
        </div>

        {/* Search Bar */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder="Search for locations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search-location"
          />
        </div>

        {/* Current Location Display */}
        {currentLocation && (
          <Card className="mb-6 bg-primary/10 border-primary/20">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
                  <Navigation className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-foreground">Current Location</p>
                  <p className="text-sm text-muted-foreground">{currentLocation.name}</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleLocationSelect(currentLocation)}
                  data-testid={`button-select-current-location`}
                >
                  Use This
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Selected Location */}
        {selectedLocation && (
          <Card className="mb-6 bg-chart-2/10 border-chart-2/20">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-chart-2" />
                <div className="flex-1">
                  <p className="font-medium text-foreground">Selected: {selectedLocation.name}</p>
                  <p className="text-sm text-muted-foreground">{selectedLocation.address}</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleLocationShare(selectedLocation)}
                    data-testid={`button-share-${selectedLocation.id}`}
                  >
                    <Share2 className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleLocationSave(selectedLocation)}
                    data-testid={`button-save-${selectedLocation.id}`}
                  >
                    <Bookmark className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Location Tabs */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="map" data-testid="tab-map">Map</TabsTrigger>
            <TabsTrigger value="saved" data-testid="tab-saved">Saved</TabsTrigger>
            <TabsTrigger value="campus" data-testid="tab-campus">Campus</TabsTrigger>
            <TabsTrigger value="popular" data-testid="tab-popular">Popular</TabsTrigger>
          </TabsList>

          {/* Map View */}
          <TabsContent value="map" className="space-y-4">
            <Card>
              <CardContent className="p-0">
                <div className="h-80 bg-gradient-to-br from-primary/20 to-chart-2/20 rounded-t-md flex items-center justify-center relative overflow-hidden">
                  {/* Mock Interactive Map */}
                  <div className="absolute inset-0 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900">
                    <div className="absolute top-4 left-4 bg-card/90 backdrop-blur-sm p-2 rounded-md">
                      <p className="text-xs text-muted-foreground">MBU Campus</p>
                    </div>
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                      <div className="w-6 h-6 bg-primary rounded-full animate-pulse flex items-center justify-center">
                        <MapPin className="w-4 h-4 text-white" />
                      </div>
                    </div>
                    <div className="absolute bottom-4 right-4 space-y-2">
                      <Button size="icon" variant="outline" className="bg-card/90 backdrop-blur-sm">
                        <Plus className="w-4 h-4" />
                      </Button>
                      <Button size="icon" variant="outline" className="bg-card/90 backdrop-blur-sm">
                        <Navigation className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="text-center z-10">
                    <MapPin className="w-12 h-12 text-primary mx-auto mb-2" />
                    <p className="text-lg font-semibold text-foreground">Interactive Map</p>
                    <p className="text-sm text-muted-foreground">Tap to select locations</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-2 gap-4">
              <Button 
                variant="outline" 
                className="h-auto p-4 flex-col gap-2 hover-elevate"
                data-testid="button-set-pickup"
              >
                <Car className="w-5 h-5 text-primary" />
                <span className="text-sm">Set as Pickup</span>
              </Button>
              <Button 
                variant="outline" 
                className="h-auto p-4 flex-col gap-2 hover-elevate"
                data-testid="button-set-destination"
              >
                <MapPinned className="w-5 h-5 text-chart-2" />
                <span className="text-sm">Set as Destination</span>
              </Button>
            </div>
          </TabsContent>

          {/* Saved Locations */}
          <TabsContent value="saved" className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                <Star className="w-5 h-5 text-chart-3" />
                Saved Locations
              </h3>
              <Badge variant="secondary">{filteredSavedLocations.length}</Badge>
            </div>

            <ScrollArea className="h-96">
              <div className="space-y-3">
                {filteredSavedLocations.map((location) => (
                  <Card key={location.id} className="hover-elevate cursor-pointer">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
                          <MapPin className="w-5 h-5 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-foreground truncate">{location.nickname || location.name}</p>
                            <Badge variant="outline" className="text-xs">{location.category}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground truncate">{location.address}</p>
                          <div className="flex items-center gap-3 mt-1">
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Clock className="w-3 h-3" />
                              <span>{Math.floor((Date.now() - location.lastUsed.getTime()) / (1000 * 60 * 60))}h ago</span>
                            </div>
                            <div className="text-xs text-muted-foreground">
                              Used {location.useCount} times
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleLocationShare(location)}
                            data-testid={`button-share-saved-${location.id}`}
                          >
                            <Share2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleLocationSelect(location)}
                            data-testid={`button-select-saved-${location.id}`}
                          >
                            Select
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {filteredSavedLocations.length === 0 && (
                  <div className="text-center py-8">
                    <Bookmark className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                    <p className="text-muted-foreground">No saved locations found</p>
                    <p className="text-sm text-muted-foreground">Save locations for quick access</p>
                  </div>
                )}
              </div>
            </ScrollArea>

            {/* Recent History */}
            <div className="space-y-3">
              <h4 className="font-medium text-foreground flex items-center gap-2">
                <History className="w-4 h-4" />
                Recent History
              </h4>
              <div className="space-y-2">
                {locationHistory.slice(0, 3).map((location) => (
                  <div key={location.id} className="flex items-center gap-3 p-2 hover-elevate rounded-md cursor-pointer">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{location.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{location.address}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleLocationSelect(location)}
                      data-testid={`button-select-history-${location.id}`}
                    >
                      Use
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* Campus Locations */}
          <TabsContent value="campus" className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-foreground">Campus Locations</h3>
              <Badge variant="secondary">{filteredCampusLocations.length}</Badge>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {filteredCampusLocations.map((location) => (
                <Card key={location.id} className="hover-elevate cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex flex-col items-center text-center gap-2">
                      <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                        {location.icon}
                      </div>
                      <div>
                        <p className="font-medium text-foreground text-sm">{location.name}</p>
                        <Badge variant="outline" className="text-xs mt-1">{location.category}</Badge>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full"
                        onClick={() => handleLocationSelect({
                          id: location.id,
                          name: location.name,
                          address: `MBU Campus, ${location.name}`,
                          coordinates: { lat: 13.6288, lng: 79.4192 },
                          category: location.category
                        })}
                        data-testid={`button-select-campus-${location.id}`}
                      >
                        Select
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredCampusLocations.length === 0 && (
              <div className="text-center py-8">
                <Building className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                <p className="text-muted-foreground">No campus locations found</p>
                <p className="text-sm text-muted-foreground">Try adjusting your search</p>
              </div>
            )}
          </TabsContent>

          {/* Popular Destinations */}
          <TabsContent value="popular" className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-foreground">Popular Destinations</h3>
              <Badge variant="secondary">{offCampusDestinations?.length || 0}</Badge>
            </div>

            {destinationsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Card key={i}>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-muted rounded-md animate-pulse" />
                        <div className="flex-1 space-y-2">
                          <div className="h-4 bg-muted rounded animate-pulse" />
                          <div className="h-3 bg-muted rounded animate-pulse w-2/3" />
                          <div className="flex gap-2">
                            <div className="h-5 bg-muted rounded animate-pulse w-16" />
                            <div className="h-5 bg-muted rounded animate-pulse w-20" />
                          </div>
                        </div>
                        <div className="w-16 h-8 bg-muted rounded animate-pulse" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {offCampusDestinations.map((destination: any) => (
                  <Card key={destination.id} className="hover-elevate cursor-pointer">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-4">
                        <img
                          src={destination.image || tirupatiImage}
                          alt={destination.name}
                          className="w-16 h-16 object-cover rounded-md"
                        />
                        <div className="flex-1">
                          <h4 className="font-medium text-foreground">{destination.name}</h4>
                          <p className="text-sm text-muted-foreground">
                            {destination.distance || destination.address || 'Tirupati area'}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline">
                              ₹{destination.estimatedFare || '80-150'}
                            </Badge>
                            <Badge variant="secondary" className="capitalize">
                              {destination.category || 'Popular'}
                            </Badge>
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          onClick={() => handleLocationSelect({
                            id: destination.id,
                            name: destination.name,
                            address: destination.address || `${destination.name}, Tirupati`,
                            coordinates: destination.location ? 
                              JSON.parse(destination.location) : 
                              { lat: 13.6288, lng: 79.4192 },
                            category: destination.category || 'destination',
                            isPopular: true
                          })}
                          data-testid={`button-select-popular-${destination.id}`}
                        >
                          Select
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Custom Location Entry */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Plus className="w-5 h-5" />
                  Add Custom Location
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  placeholder="Enter address or location name..."
                  data-testid="input-custom-location"
                />
                <Button 
                  className="w-full" 
                  variant="outline"
                  data-testid="button-add-custom-location"
                >
                  <Navigation className="w-4 h-4 mr-2" />
                  Use GPS to Verify Location
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}