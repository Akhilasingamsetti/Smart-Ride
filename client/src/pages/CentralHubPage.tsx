import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import GoogleMap from "@/components/GoogleMap";
import { studentApi, studentQueryKeys } from "@/modules/student/api";
import type { StudentDestination } from "@/modules/student/types";
import {
  MapPin,
  Calculator,
  Navigation,
  Activity,
  Clock,
  Phone,
  AlertTriangle,
  Bell,
  TrendingUp,
  Shield,
  Zap,
  MessageCircle,
  Heart,
  ArrowRight,
  LocateFixed,
  CalendarClock,
  Users,
  Loader2,
  Route,
  ArrowLeft
} from "lucide-react";

const defaultFormState = {
  pickup: "",
  destination: "",
  rideMode: "now" as "now" | "schedule",
  scheduledAt: "",
  passengers: "1",
  notes: "",
};

type LatLng = {
  lat: number;
  lng: number;
};

type DestinationSuggestion = {
  id: string;
  label: string;
  address: string;
  coords: LatLng;
};

export default function CentralHubPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [liveStats, setLiveStats] = useState({
    availableAutos: 25,
    activeBookings: 8,
    avgWaitTime: 5,
    demandLevel: 'moderate' as 'low' | 'moderate' | 'high' | 'peak'
  });
  const [selectedDestinationId, setSelectedDestinationId] = useState<string | null>(null);
  const [usingCurrentLocation, setUsingCurrentLocation] = useState(false);
  const [farePreview, setFarePreview] = useState<number | null>(null);
  const [formData, setFormData] = useState(defaultFormState);
  const bookingSectionRef = useRef<HTMLDivElement | null>(null);
  const [currentUser, setCurrentUser] = useState<{ id: string; name: string; userType: string } | null>(null);
  const [pickupCoords, setPickupCoords] = useState<LatLng | null>(null);
  const [destinationCoords, setDestinationCoords] = useState<LatLng | null>(null);
  const [destinationSuggestions, setDestinationSuggestions] = useState<DestinationSuggestion[]>([]);
  const [activeSuggestion, setActiveSuggestion] = useState<DestinationSuggestion | null>(null);
  const [isSearchingSuggestions, setIsSearchingSuggestions] = useState(false);
  const pickupGeocodeTimeout = useRef<number | null>(null);
  const destinationGeocodeTimeout = useRef<number | null>(null);
  const geocodeControllers = useRef<{ pickup?: AbortController; destination?: AbortController }>({});
  const suggestionControllers = useRef<{ timeout?: number; abort?: AbortController }>({});

  useEffect(() => {
    setFarePreview(null);
  }, [formData.pickup, formData.destination, formData.passengers]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const stored = window.sessionStorage.getItem('autoconnect:user');
    if (!stored) {
      setCurrentUser(null);
      return;
    }

    try {
      setCurrentUser(JSON.parse(stored));
    } catch {
      setCurrentUser(null);
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = window.sessionStorage.getItem('autoconnect:user');
      if (stored) {
        try {
          setCurrentUser(JSON.parse(stored));
        } catch {
          setCurrentUser(null);
        }
      }
    }
  }, []);

  const { data: popularDestinationsData, isLoading: isPopularLoading } = useQuery({
    queryKey: ['/api/destinations/popular'],
    staleTime: 5 * 60 * 1000,
  });

  const fallbackDestinations = useMemo(
    () => [
      {
        id: 'tirupati',
        name: 'Tirupati Temple',
        category: 'temple',
        fare: 150,
        address: 'Tirupati Temple, Tirumala',
        coords: { lat: 13.6820, lng: 79.3499 },
      },
      {
        id: 'railway',
        name: 'Railway Station',
        category: 'transport',
        fare: 85,
        address: 'Tirupati Railway Station',
        coords: { lat: 13.6286, lng: 79.4257 },
      },
      {
        id: 'mall',
        name: 'City Center Mall',
        category: 'shopping',
        fare: 120,
        address: 'City Center Mall, Tirupati',
        coords: { lat: 13.6354, lng: 79.4199 },
      },
      {
        id: 'airport',
        name: 'Airport',
        category: 'transport',
        fare: 300,
        address: 'Tirupati Airport',
        coords: { lat: 13.6325, lng: 79.5438 },
      },
    ],
    []
  );

  const quickDestinations = useMemo(() => {
    if (Array.isArray(popularDestinationsData) && popularDestinationsData.length > 0) {
      return popularDestinationsData.map((dest: any) => ({
        id: dest.id,
        name: dest.name,
        category: dest.category,
        fare: dest.estimatedFare ?? (dest.category === 'transport' ? 85 : dest.category === 'shopping' ? 120 : 150),
        address: dest.address,
        coords: (() => {
          try {
            const raw = dest.location ?? dest.coords;
            if (!raw) return undefined;
            const parsed =
              typeof raw === 'string'
                ? JSON.parse(raw)
                : raw;
            if (parsed && typeof parsed.lat === 'number' && typeof parsed.lng === 'number') {
              return { lat: parsed.lat, lng: parsed.lng } as LatLng;
            }
          } catch (error) {
            console.warn('Failed to parse destination coordinates', error);
          }
          return undefined;
        })(),
      }));
    }
    return fallbackDestinations;
  }, [popularDestinationsData, fallbackDestinations]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const query = formData.destination.trim();

    if (suggestionControllers.current.timeout) {
      window.clearTimeout(suggestionControllers.current.timeout);
      suggestionControllers.current.timeout = undefined;
    }
    suggestionControllers.current.abort?.abort();
    suggestionControllers.current.abort = undefined;

    if (!query || query.length < 3) {
      setDestinationSuggestions([]);
      setActiveSuggestion(null);
      setIsSearchingSuggestions(false);
      return;
    }

    const quickMatch = quickDestinations.find(
      (destination) => destination.name.toLowerCase() === query.toLowerCase(),
    );
    if (quickMatch) {
      setDestinationSuggestions([]);
      setActiveSuggestion(null);
      setIsSearchingSuggestions(false);
      return;
    }

    setIsSearchingSuggestions(true);
    suggestionControllers.current.timeout = window.setTimeout(async () => {
      const controller = new AbortController();
      suggestionControllers.current.abort = controller;
      try {
        const params = new URLSearchParams({
          q: query,
          format: "jsonv2",
          addressdetails: "1",
          limit: "5",
          email: "support@mbu.edu",
        });
        const res = await fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`, {
          signal: controller.signal,
          headers: { "Accept-Language": "en" },
        });
        if (!res.ok) {
          throw new Error(`Search failed: ${res.status}`);
        }
        const json = await res.json();
        if (!Array.isArray(json)) {
          setDestinationSuggestions([]);
          setIsSearchingSuggestions(false);
          return;
        }
        const mapped = json
          .map((entry: any) => {
            const lat = parseFloat(entry.lat);
            const lng = parseFloat(entry.lon ?? entry.lng);
            if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
              return null;
            }
            const displayName: string = entry.display_name;
            const primaryLine =
              entry.address?.road ||
              entry.address?.neighbourhood ||
              entry.address?.suburb ||
              entry.address?.village ||
              entry.address?.quarter;
            const secondaryLine =
              entry.address?.city ||
              entry.address?.town ||
              entry.address?.municipality ||
              entry.address?.county ||
              entry.address?.state_district;
            const address = [primaryLine, secondaryLine].filter(Boolean).join(", ") || displayName;
            return {
              id: String(entry.place_id ?? entry.osm_id ?? `${lat},${lng}`),
              label: displayName,
              address,
              coords: { lat, lng } as LatLng,
            } as DestinationSuggestion;
          })
          .filter(Boolean) as DestinationSuggestion[];

        setDestinationSuggestions(mapped);
        setActiveSuggestion((current) => {
          if (!current) return null;
          const next = mapped.find((item) => item.label === current.label);
          return next ?? null;
        });
      } catch (error) {
        if ((error as DOMException).name !== "AbortError") {
          console.warn("Destination lookup failed", error);
          setDestinationSuggestions([]);
        }
      } finally {
        setIsSearchingSuggestions(false);
      }
    }, 400);

    return () => {
      if (suggestionControllers.current.timeout) {
        window.clearTimeout(suggestionControllers.current.timeout);
        suggestionControllers.current.timeout = undefined;
      }
      suggestionControllers.current.abort?.abort();
      suggestionControllers.current.abort = undefined;
    };
  }, [formData.destination, quickDestinations]);

  const { data: bookingsData, isLoading: isBookingsLoading } = useQuery({
    queryKey: studentQueryKeys.bookings(currentUser?.id ?? undefined),
    queryFn: () => studentApi.getBookings(currentUser?.id ?? undefined),
    enabled: !!currentUser,
  });

  const bookings = useMemo(() => (Array.isArray(bookingsData) ? bookingsData : []), [bookingsData]);
  const todaysBookings = useMemo(() => {
    const todayStr = new Date().toDateString();
    return bookings.filter((booking: any) => {
      if (!booking.createdAt) return false;
      const created = new Date(booking.createdAt);
      return created.toDateString() === todayStr;
    });
  }, [bookings]);

  const activeRide = useMemo(
    () => bookings.find((booking: any) => ['confirmed', 'in_progress'].includes(booking.status)),
    [bookings]
  );

  const upcomingScheduled = useMemo(() => {
    const upcoming = bookings
      .filter((booking: any) => booking.scheduledTime)
      .map((booking: any) => ({ booking, scheduled: new Date(booking.scheduledTime) }))
      .filter(({ scheduled }) => scheduled >= new Date())
      .sort((a, b) => a.scheduled.getTime() - b.scheduled.getTime());
    return upcoming[0];
  }, [bookings]);

  const mapMarkers = useMemo(() => {
    const markers: Array<{ id: string; position: LatLng; title: string; description: string }> = [];
    if (pickupCoords) {
      markers.push({
        id: "pickup",
        position: pickupCoords,
        title: "Pickup",
        description: formData.pickup || "Pickup location",
      });
    }
    if (destinationCoords) {
      markers.push({
        id: "destination",
        position: destinationCoords,
        title: "Destination",
        description: formData.destination || "Destination",
      });
    }
    return markers;
  }, [pickupCoords, destinationCoords, formData.pickup, formData.destination]);

  const mapRoute = useMemo(() => {
    if (!pickupCoords || !destinationCoords) return null;
    return {
      origin: pickupCoords,
      destination: destinationCoords,
    };
  }, [pickupCoords, destinationCoords]);

  const ensureDestinationForCurrentInput = useCallback(() => {
    const trimmed = (formData.destination ?? "").trim();
    if (!trimmed) {
      return null;
    }

    const quickMatch = selectedDestinationId
      ? quickDestinations.find((dest) => dest.id === selectedDestinationId)
      : quickDestinations.find((dest) => dest.name.toLowerCase() === trimmed.toLowerCase());

    const suggestionMatch =
      activeSuggestion && activeSuggestion.label === trimmed
        ? activeSuggestion
        : destinationSuggestions.find((suggestion) => suggestion.label.toLowerCase() === trimmed.toLowerCase());

    const label = quickMatch?.name ?? suggestionMatch?.label ?? trimmed;
    if (!label) {
      return null;
    }

    const coords = quickMatch?.coords ?? suggestionMatch?.coords ?? destinationCoords ?? undefined;
    const destination = studentApi.ensureDestination(label, coords, {
      address: suggestionMatch?.address ?? quickMatch?.address,
      source: quickMatch ? "preset" : suggestionMatch ? "search" : "custom",
      category: quickMatch?.category ?? "other",
    });

    if (quickMatch && selectedDestinationId !== quickMatch.id) {
      setSelectedDestinationId(quickMatch.id);
    }

    if (!quickMatch && suggestionMatch && (!activeSuggestion || activeSuggestion.id !== suggestionMatch.id)) {
      setActiveSuggestion(suggestionMatch);
    }

    if (!quickMatch && destination.id !== selectedDestinationId) {
      setSelectedDestinationId(destination.id);
    }

    if ((!destinationCoords || selectedDestinationId !== destination.id) && destination.coordinates) {
      setDestinationCoords(destination.coordinates);
    }

    return destination;
  }, [
    activeSuggestion,
    destinationCoords,
    destinationSuggestions,
    formData.destination,
    quickDestinations,
    selectedDestinationId,
  ]);

  const nextPickupTime = useMemo(() => {
    if (upcomingScheduled) {
      return new Intl.DateTimeFormat('en-IN', {
        weekday: 'short',
        hour: 'numeric',
        minute: '2-digit',
      }).format(upcomingScheduled.scheduled);
    }
    if (activeRide) {
      return 'Driver en route';
    }
    return 'No rides scheduled';
  }, [upcomingScheduled, activeRide]);

  const assignedDriverName = useMemo(() => {
    const ride = upcomingScheduled?.booking ?? activeRide;
    if (ride?.driver?.name) {
      return ride.driver.name;
    }
    return 'Awaiting assignment';
  }, [upcomingScheduled, activeRide]);

  const preBookedCount = useMemo(
    () => bookings.filter((booking: any) => booking.scheduledTime && ['pending', 'confirmed'].includes(booking.status)).length,
    [bookings]
  );

  const activeRideStatus = useMemo(() => {
    if (!activeRide) return 'No active rides';
    return activeRide.status
      .split('_')
      .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }, [activeRide]);

  // Simulate real-time stats updates
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveStats(prev => ({
        ...prev,
        availableAutos: Math.max(15, prev.availableAutos + Math.floor(Math.random() * 6) - 3),
        activeBookings: Math.max(0, prev.activeBookings + Math.floor(Math.random() * 4) - 2),
        avgWaitTime: Math.max(2, prev.avgWaitTime + Math.floor(Math.random() * 3) - 1)
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const handleNavigate = (path: string) => {
    console.log(`Navigating to: ${path}`);
    setLocation(path);
  };

  const handleAdvancedBooking = () => {
    setLocation('/bookings');
  };

  const dialNumber = (phone: string) => {
    if (typeof window !== 'undefined') {
      window.open(`tel:${phone.replace(/\s+/g, '')}`);
    } else {
      console.log(`Dial ${phone}`);
    }
  };

  const handleEmergencyCall = () => {
    dialNumber('+91 9876543210');
  };

  const handleHelpSupport = () => {
    if (typeof window !== 'undefined') {
      window.open('mailto:support@mbu.edu?subject=MBU AutoConnect Support');
    }
  };

  const geocodeAddress = async (address: string, signal?: AbortSignal): Promise<LatLng | null> => {
    try {
      const params = new URLSearchParams({
        q: address,
        format: 'json',
        limit: '1',
        email: 'support@mbu.edu',
      });
      const res = await fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`, {
        signal,
        headers: { 'Accept-Language': 'en' },
      });
      if (!res.ok) {
        return null;
      }
      const json = await res.json();
      if (Array.isArray(json) && json.length > 0) {
        const best = json[0];
        const lat = parseFloat(best.lat);
        const lng = parseFloat(best.lon ?? best.lng);
        if (Number.isFinite(lat) && Number.isFinite(lng)) {
          return { lat, lng };
        }
      }
    } catch (error) {
      if ((error as DOMException).name === 'AbortError') {
        return null;
      }
      console.warn('Geocoding failed for address', address, error);
    }
    return null;
  };

  const handleFestivalPreBook = () => {
    const suggestedTime = new Date(Date.now() + 60 * 60 * 1000);
    const isoLocal = suggestedTime.toISOString().slice(0, 16);

    setFormData((prev) => ({
      ...prev,
      rideMode: "schedule",
      scheduledAt: prev.rideMode === "schedule" && prev.scheduledAt ? prev.scheduledAt : isoLocal,
    }));

    toast({
      title: "Festival pre-booking",
      description: "Ride mode switched to schedule. Pick a convenient date & time before booking.",
    });

    requestAnimationFrame(() => {
      bookingSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const handleDestinationSelect = (destination: {
    id: string;
    name: string;
    coords?: LatLng;
    address?: string;
    category?: StudentDestination["category"];
  }) => {
    setSelectedDestinationId(destination.id);
    setActiveSuggestion(null);
    setDestinationSuggestions([]);
    setIsSearchingSuggestions(false);
    setDestinationCoords(destination.coords ?? null);
    setFormData((prev) => ({ ...prev, destination: destination.name }));
    studentApi.ensureDestination(destination.name, destination.coords ?? undefined, {
      address: destination.address,
      category: destination.category ?? "other",
      source: "preset",
    });
  };

  const handleUseCurrentLocation = () => {
    if (!('geolocation' in navigator)) {
      toast({
        title: "Location unavailable",
        description: "This device does not support geolocation.",
        variant: "destructive",
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const formatted = `Current Location (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`;
        setUsingCurrentLocation(true);
        setFormData((prev) => ({ ...prev, pickup: formatted }));
        setPickupCoords({ lat: latitude, lng: longitude });
        toast({
          title: "Location detected",
          description: "We will share your live position with the driver.",
        });
      },
      () => {
        toast({
          title: "Unable to detect location",
          description: "Allow location access and try again.",
          variant: "destructive",
        });
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (usingCurrentLocation) return;
    const query = formData.pickup.trim();

    if (pickupGeocodeTimeout.current) {
      window.clearTimeout(pickupGeocodeTimeout.current);
      pickupGeocodeTimeout.current = null;
    }
    geocodeControllers.current.pickup?.abort();

    if (!query || query.length < 4) {
      setPickupCoords(null);
      return;
    }

    pickupGeocodeTimeout.current = window.setTimeout(async () => {
      const controller = new AbortController();
      geocodeControllers.current.pickup = controller;
      const coords = await geocodeAddress(query, controller.signal);
      if (coords) {
        setPickupCoords(coords);
      }
    }, 600);

    return () => {
      if (pickupGeocodeTimeout.current) {
        window.clearTimeout(pickupGeocodeTimeout.current);
        pickupGeocodeTimeout.current = null;
      }
      geocodeControllers.current.pickup?.abort();
    };
  }, [formData.pickup, usingCurrentLocation]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (selectedDestinationId || activeSuggestion) return;

    const query = formData.destination.trim();

    if (destinationGeocodeTimeout.current) {
      window.clearTimeout(destinationGeocodeTimeout.current);
      destinationGeocodeTimeout.current = null;
    }
    geocodeControllers.current.destination?.abort();

    if (!query || query.length < 4) {
      setDestinationCoords(null);
      return;
    }

    destinationGeocodeTimeout.current = window.setTimeout(async () => {
      const controller = new AbortController();
      geocodeControllers.current.destination = controller;
      const coords = await geocodeAddress(query, controller.signal);
      if (coords) {
        setDestinationCoords(coords);
      }
    }, 600);

    return () => {
      if (destinationGeocodeTimeout.current) {
        window.clearTimeout(destinationGeocodeTimeout.current);
        destinationGeocodeTimeout.current = null;
      }
      geocodeControllers.current.destination?.abort();
    };
  }, [activeSuggestion, formData.destination, selectedDestinationId]);

  const resetForm = () => {
    setFormData({ ...defaultFormState });
    setSelectedDestinationId(null);
    setDestinationSuggestions([]);
    setActiveSuggestion(null);
    setIsSearchingSuggestions(false);
    setUsingCurrentLocation(false);
    setFarePreview(null);
    setPickupCoords(null);
    setDestinationCoords(null);
    if (typeof window !== "undefined" && suggestionControllers.current.timeout) {
      window.clearTimeout(suggestionControllers.current.timeout);
      suggestionControllers.current.timeout = undefined;
    }
    suggestionControllers.current.abort?.abort();
    suggestionControllers.current.abort = undefined;
  };

  const validateForm = (options?: { requireSchedule?: boolean }) => {
    const requireSchedule = options?.requireSchedule ?? formData.rideMode === "schedule";

    if (!formData.pickup.trim()) {
      toast({ title: "Add pickup point", description: "Enter where the driver should pick you up.", variant: "destructive" });
      return false;
    }
    if (!formData.destination.trim()) {
      toast({ title: "Choose destination", description: "Select a quick destination or type one manually.", variant: "destructive" });
      return false;
    }
    if (requireSchedule && formData.rideMode === "schedule" && !formData.scheduledAt) {
      toast({ title: "Select schedule time", description: "Pick date and time for your ride.", variant: "destructive" });
      return false;
    }
    return true;
  };

  const fareMutation = useMutation({
    mutationFn: async (form: typeof formData) => {
      const destination = ensureDestinationForCurrentInput();
      if (!destination) {
        throw new Error("DESTINATION_REQUIRED");
      }

      const passengersCount = Number(form.passengers) || 1;
      const estimate = await studentApi.estimateFare({
        destinationId: destination.id,
        destinationName: destination.name,
        destinationCoords: destination.coordinates,
        passengers: passengersCount,
      });

      const distanceKm = destination.distanceKm ?? estimate.distanceKm ?? 4;
      const baseFare = Math.round(Math.max(25, destination.averageFare * 0.6));
      const distanceFare = Math.round(Math.max(20, distanceKm * 9));
      const peakSurcharge = destination.demandLevel === "peak" ? 35 : destination.demandLevel === "high" ? 20 : 10;
      const estimatedFare = Math.max(estimate.estimatedFare ?? 0, baseFare + distanceFare + peakSurcharge);

      return { estimatedFare, destination };
    },
    onSuccess: ({ estimatedFare, destination }) => {
      setFarePreview(estimatedFare);
      const quickMatch = quickDestinations.find(
        (item) => item.name.toLowerCase() === destination.name.toLowerCase(),
      );

      const targetSelectionId = quickMatch ? quickMatch.id : destination.id;

      if (
        destination.coordinates &&
        (!destinationCoords || selectedDestinationId !== targetSelectionId)
      ) {
        setDestinationCoords(destination.coordinates);
      }

      if (quickMatch) {
        setActiveSuggestion(null);
        if (selectedDestinationId !== quickMatch.id) {
          setSelectedDestinationId(quickMatch.id);
        }
      } else if (selectedDestinationId !== destination.id) {
        setSelectedDestinationId(destination.id);
      }
      toast({ title: "Updated fare estimate", description: `Approx ₹${estimatedFare}` });
    },
    onError: (error: Error) => {
      if (error.message === "DESTINATION_REQUIRED") {
        toast({
          title: "Add destination",
          description: "Enter a destination to estimate your fare.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Could not fetch fare",
          description: "Please try again after filling the form.",
          variant: "destructive",
        });
      }
    },
  });

  const bookingMutation = useMutation({
    mutationFn: async (form: typeof formData) => {
      const userRaw = typeof window !== 'undefined' ? window.sessionStorage.getItem('autoconnect:user') : null;
      if (!userRaw) {
        throw new Error('NOT_LOGGED_IN');
      }
      const user = JSON.parse(userRaw);

      const destination = ensureDestinationForCurrentInput();
      if (!destination) {
        throw new Error('DESTINATION_REQUIRED');
      }

      let fareData = farePreview;
      if (fareData === null) {
        const estimate = await studentApi.estimateFare({
          destinationId: destination.id,
          destinationName: destination.name,
          destinationCoords: destination.coordinates,
          passengers: Number(form.passengers) || 1,
        });
        fareData = estimate.estimatedFare;
        setFarePreview(fareData ?? null);
      }

      const booking = await studentApi.createBooking({
        studentId: user.id,
        pickupAddress: form.pickup,
        pickupMode: usingCurrentLocation ? "current" : "manual",
        destinationId: destination.id,
        destinationName: destination.name,
        destinationCoords: destination.coordinates,
        rideMode: form.rideMode,
        scheduledAt:
          form.rideMode === "schedule" && form.scheduledAt
            ? new Date(form.scheduledAt).toISOString()
            : undefined,
        passengers: Number(form.passengers) || 1,
        notes: form.notes || undefined,
        estimatedFare: fareData ?? undefined,
      });

      return booking;
    },
    onSuccess: (booking) => {
      toast({ title: "Ride requested", description: "We notified available drivers." });
      resetForm();
      setLocation(`/bookings?highlight=${booking.id ?? ''}`);
    },
    onError: (error: Error) => {
      if (error.message === 'NOT_LOGGED_IN') {
        toast({
          title: "Please sign in",
          description: "Log in with your student account before booking.",
          variant: "destructive",
        });
        setLocation('/student/login');
        return;
      }
      if (error.message === 'DESTINATION_REQUIRED') {
        toast({
          title: "Add destination",
          description: "Choose or enter a destination before booking a ride.",
          variant: "destructive",
        });
        return;
      }
      toast({
        title: "Booking failed",
        description: "We couldn't place your ride right now. Try again shortly.",
        variant: "destructive",
      });
    },
  });

  const handleCalculateFare = () => {
    if (!validateForm({ requireSchedule: false })) {
      return;
    }
    fareMutation.mutate({ ...formData });
  };

  const handleSubmitBooking = () => {
    if (!validateForm()) {
      return;
    }
    bookingMutation.mutate({ ...formData });
  };

  const getDemandColor = (level: string) => {
    switch (level) {
      case 'low': return 'text-chart-2 bg-chart-2/10';
      case 'moderate': return 'text-chart-3 bg-chart-3/10';
      case 'high': return 'text-destructive bg-destructive/10';
      case 'peak': return 'text-destructive bg-destructive/20';
      default: return 'text-muted-foreground bg-muted/20';
    }
  };

  const quickAccessItems = [
    {
      id: 'live-tracking',
      title: 'Live Tracking',
      description: 'Follow rides in real time',
      icon: MapPin,
      path: '/track',
      accent: 'bg-chart-3/15 text-chart-3'
    },
    {
      id: 'fare-calculator',
      title: 'Fare Estimates',
      description: 'Check pricing instantly',
      icon: Calculator,
      path: '/fares',
      accent: 'bg-chart-4/15 text-chart-4'
    },
    {
      id: 'location-manager',
      title: 'Location Manager',
      description: 'Popular destinations',
      icon: Navigation,
      path: '/locations',
      accent: 'bg-chart-5/15 text-chart-5'
    },
    {
      id: 'my-bookings',
      title: 'My Bookings',
      description: 'View ride history',
      icon: Clock,
      path: '/bookings',
      accent: 'bg-foreground/10 text-foreground'
    }
  ];

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-primary/10 via-background to-chart-2/5 pt-8 pb-6">
        <div className="container mx-auto px-4">
          <div className="mb-4 flex items-center justify-between">
            <Button
              variant="outline"
              className="flex items-center gap-2 rounded-full border-primary/30 text-primary hover:bg-primary hover:text-white"
              onClick={() => setLocation("/home")}
              data-testid="button-home"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to home
            </Button>
          </div>
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
              MBU Smart Ride
            </h1>
            <p className="text-muted-foreground text-lg">
              {/* Your central command center for campus transportation */}
              Book autos,share rides, and travel safely with transparent pricing and real time tracking
            </p>
          </div>

          {/* Live Platform Status */}
          <div data-testid="section-live-status">
            <Card className="mb-6">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Activity className="w-5 h-5 text-chart-2 animate-pulse" />
                  Live Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-chart-2" data-testid="text-available-autos">
                      {liveStats.availableAutos}
                    </div>
                    <div className="text-sm text-muted-foreground">Available Autos</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary" data-testid="text-active-bookings">
                      {liveStats.activeBookings}
                    </div>
                    <div className="text-sm text-muted-foreground">Active Bookings</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-chart-3" data-testid="text-avg-wait">
                      {liveStats.avgWaitTime}m
                    </div>
                    <div className="text-sm text-muted-foreground">Avg Wait Time</div>
                  </div>
                  <div className="text-center">
                    <Badge className={getDemandColor(liveStats.demandLevel)} data-testid="badge-demand-level">
                      {liveStats.demandLevel.toUpperCase()}
                    </Badge>
                    <div className="text-sm text-muted-foreground mt-1">Demand Level</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        {/* Quick Access Cards */}
        <div data-testid="section-quick-access" className="mb-8">
          <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary" />
            Quick Access
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {quickAccessItems.map((item) => {
              const Icon = item.icon;
              return (
                <Card 
                  key={item.id}
                  className="group h-full cursor-pointer border border-border/50 bg-card/80 backdrop-blur-sm transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
                  onClick={() => handleNavigate(item.path)}
                  data-testid={`card-quick-access-${item.id}`}
                >
                  <CardContent className="flex items-center gap-4 p-5">
                    <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.accent}`}>
                      <Icon className="h-6 w-6" />
                    </span>
                    <div className="flex-1 text-left">
                      <h3 className="text-base font-semibold text-foreground">{item.title}</h3>
                      <p className="text-sm text-muted-foreground">{item.description}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        <div className="space-y-6">
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]" data-testid="section-classic-booking" ref={bookingSectionRef}>
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Route className="w-5 h-5 text-primary" />
                  Plan Your Ride
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-6">
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-sm font-medium text-muted-foreground uppercase">Quick destinations</h3>
                    {isPopularLoading && (
                      <span className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Loader2 className="h-3 w-3 animate-spin" /> loading
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {quickDestinations.map((dest) => {
                      const isSelected = dest.id === selectedDestinationId;
                      return (
                        <Button
                          key={dest.id}
                          variant={isSelected ? "default" : "outline"}
                          size="sm"
                          className="rounded-full"
                          onClick={() => handleDestinationSelect(dest)}
                          data-testid={`chip-destination-${dest.id}`}
                        >
                          {dest.name}
                          <span className="ml-1 text-xs opacity-80">₹{dest.fare}</span>
                        </Button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Pick-up point</label>
                    <div className="flex items-center gap-2">
                      <Input
                        value={formData.pickup}
                        placeholder="Hostel, department, landmark"
                        onChange={(event) => {
                          setUsingCurrentLocation(false);
                          setFormData((prev) => ({ ...prev, pickup: event.target.value }));
                        }}
                        data-testid="input-pickup"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={handleUseCurrentLocation}
                        title="Use current location"
                        data-testid="button-current-location"
                      >
                        <LocateFixed className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="flex items-center justify-between text-sm font-medium text-muted-foreground">
                      <span>Destination</span>
                      {isSearchingSuggestions && (
                        <span className="flex items-center gap-1 text-xs font-normal text-muted-foreground">
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Searching…
                        </span>
                      )}
                    </label>
                    <Input
                      value={formData.destination}
                      placeholder="Where are you going?"
                      autoComplete="off"
                      onChange={(event) => {
                        const value = event.target.value;
                        setFormData((prev) => ({ ...prev, destination: value }));
                        setSelectedDestinationId(null);

                        if (!value.trim()) {
                          setDestinationCoords(null);
                          setActiveSuggestion(null);
                          return;
                        }

                        const suggestion = destinationSuggestions.find(
                          (item) => item.label === value || item.address === value,
                        );

                        if (suggestion) {
                          setActiveSuggestion(suggestion);
                          setDestinationCoords(suggestion.coords);
                        } else {
                          setActiveSuggestion(null);
                          setDestinationCoords(null);
                        }
                      }}
                      list="destination-suggestions"
                      data-testid="input-destination"
                    />
                    <datalist id="destination-suggestions">
                      {quickDestinations.map((dest) => (
                        <option key={dest.id} value={dest.name} label={dest.address ?? dest.name} />
                      ))}
                      {destinationSuggestions.map((suggestion) => (
                        <option
                          key={`suggestion-${suggestion.id}`}
                          value={suggestion.label}
                          label={suggestion.address}
                        />
                      ))}
                    </datalist>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Ride timing</label>
                    <Select
                      value={formData.rideMode}
                      onValueChange={(value: "now" | "schedule") => setFormData((prev) => ({ ...prev, rideMode: value }))}
                    >
                      <SelectTrigger data-testid="select-ride-mode">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="now">
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            Ride now
                          </div>
                        </SelectItem>
                        <SelectItem value="schedule">
                          <div className="flex items-center gap-2">
                            <CalendarClock className="h-4 w-4" />
                            Schedule ride
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {formData.rideMode === "schedule" && (
                    <div className="space-y-2 md:col-span-2">
                      <label className="text-sm font-medium text-muted-foreground">Date & time</label>
                      <Input
                        type="datetime-local"
                        min={new Date().toISOString().slice(0, 16)}
                        value={formData.scheduledAt}
                        onChange={(event) => setFormData((prev) => ({ ...prev, scheduledAt: event.target.value }))}
                        data-testid="input-scheduled-at"
                      />
                    </div>
                  )}

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Passengers</label>
                    <Select
                      value={formData.passengers}
                      onValueChange={(value) => setFormData((prev) => ({ ...prev, passengers: value }))}
                    >
                      <SelectTrigger data-testid="select-passengers">
                        <SelectValue placeholder="1" />
                      </SelectTrigger>
                      <SelectContent>
                        {["1", "2", "3", "4"].map((count) => (
                          <SelectItem key={count} value={count}>
                            <div className="flex items-center gap-2">
                              <Users className="h-4 w-4" />
                              {count} passenger{count === "1" ? "" : "s"}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Notes for driver (optional)</label>
                  <Textarea
                    value={formData.notes}
                    onChange={(event) => setFormData((prev) => ({ ...prev, notes: event.target.value }))}
                    placeholder="Landmark, luggage, special assistance, etc."
                    rows={3}
                    data-testid="textarea-notes"
                  />
                </div>

                {farePreview !== null && (
                  <div className="rounded-md border border-primary/30 bg-primary/5 px-4 py-3 text-sm text-primary-foreground">
                    Estimated fare: <span className="font-semibold text-primary">₹{farePreview}</span>
                  </div>
                )}

                <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    className="sm:w-auto"
                    onClick={handleCalculateFare}
                    disabled={fareMutation.isPending || bookingMutation.isPending}
                    data-testid="button-calc-fare"
                  >
                    {fareMutation.isPending ? (
                      <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Calculating…</>
                    ) : (
                      <><Calculator className="mr-2 h-4 w-4" /> Update fare</>
                    )}
                  </Button>
                  <Button
                    type="button"
                    className="sm:w-auto"
                    onClick={handleSubmitBooking}
                    disabled={bookingMutation.isPending}
                    data-testid="button-create-booking"
                  >
                    {bookingMutation.isPending ? (
                      <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Booking…</>
                    ) : (
                      <>Book ride</>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-primary" />
                  Live Route Preview
                </CardTitle>
              </CardHeader>
              <CardContent className="flex h-full flex-col gap-4">
                <div className="overflow-hidden rounded-xl border border-border/60">
                  <GoogleMap
                    center={pickupCoords ?? destinationCoords ?? { lat: 13.6288, lng: 79.4192 }}
                    zoom={pickupCoords || destinationCoords ? 15 : 13}
                    markers={mapMarkers}
                    route={mapRoute}
                  />
                </div>
                <div className="grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
                  <div>
                    <span className="font-medium text-foreground">Pickup</span>
                    <p>{formData.pickup || 'Add pickup point to plot on map.'}</p>
                  </div>
                  <div>
                    <span className="font-medium text-foreground">Destination</span>
                    <p>{formData.destination || 'Select a destination to preview route.'}</p>
                  </div>
                </div>
                <div className="rounded-md bg-muted/60 px-4 py-3 text-xs text-muted-foreground">
                  Map routes use Google Maps data for a visual preview. Final navigation and ETA will be shared after driver confirmation.
                </div>
                <div className="grid gap-3 rounded-xl border border-dashed border-primary/30 bg-primary/5 p-4 text-xs text-muted-foreground sm:grid-cols-2">
                  <div className="space-y-1">
                    <p className="font-semibold text-primary">Estimated ETA*</p>
                    <p className="text-sm text-foreground">
                      {mapRoute && pickupCoords && destinationCoords
                        ? `${Math.max(3, Math.round((destinationCoords.lat - pickupCoords.lat) ** 2 * 200 + (destinationCoords.lng - pickupCoords.lng) ** 2 * 400))} mins`
                        : "Add pickup & destination to view ETA."}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="font-semibold text-primary">Turn-by-turn directions</p>
                    <p>
                      Once a driver accepts your ride, you’ll receive live navigation and precise arrival times inside the tracking view.
                    </p>
                  </div>
                  <p className="col-span-full text-[11px] text-muted-foreground">
                    *ETA shown here is an early estimate. Dynamic traffic conditions and driver allocation may adjust the final timing.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 xl:grid-cols-[minmax(0,7fr)_minmax(0,3fr)]">
            <Card data-testid="section-announcements" className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="w-5 h-5 text-chart-3" />
                  Platform Announcements
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-md border border-chart-3/20 bg-chart-3/10 p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-chart-3" />
                    <h4 className="font-semibold text-foreground">Festival Season Alert</h4>
                  </div>
                  <p className="mb-3 text-sm text-muted-foreground">
                    High demand expected during Dasara week. Pre-book your rides for guaranteed availability.
                  </p>
                  <Button size="sm" onClick={handleFestivalPreBook} data-testid="button-pre-book">
                    Pre-Book Now
                  </Button>
                </div>

                <div className="rounded-md border border-primary/20 bg-primary/10 p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-primary" />
                    <h4 className="font-semibold text-foreground">New Safety Features</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Enhanced real-time tracking and emergency alerts now available for all rides.
                  </p>
                </div>

                <div className="rounded-md border border-chart-2/20 bg-chart-2/10 p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <Heart className="w-4 h-4 text-chart-2" />
                    <h4 className="font-semibold text-foreground">Special Offer</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Get 20% off on rides to Tirupati Temple this month. Limited time offer!
                  </p>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Today's Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  {!currentUser ? (
                    <p className="text-muted-foreground">
                      Sign in with your student account to see bookings, upcoming pickups, and driver assignments.
                    </p>
                  ) : isBookingsLoading ? (
                    <p className="text-muted-foreground">Loading your ride activity…</p>
                  ) : (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Bookings today</span>
                        <span className="font-semibold" data-testid="text-total-rides">{todaysBookings.length}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Next pickup</span>
                        <span className="font-semibold" data-testid="text-next-pickup">{nextPickupTime}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Assigned driver</span>
                        <span className="font-semibold" data-testid="text-driver-name">{assignedDriverName}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Pre-booked rides</span>
                        <span className="font-semibold" data-testid="text-prebook-count">{preBookedCount}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Active ride status</span>
                        <span className="font-semibold" data-testid="text-active-status">{activeRideStatus}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Autos online</span>
                        <span className="font-semibold text-primary" data-testid="text-active-drivers">{liveStats.availableAutos}</span>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Current Conditions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Weather</span>
                    <span className="font-semibold">Sunny, 28°C</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Traffic</span>
                    <Badge className="bg-chart-2/10 text-chart-2">Light</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Road Conditions</span>
                    <Badge className="bg-chart-2/10 text-chart-2">Good</Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          <Card className="border border-border bg-muted/80 text-foreground shadow-sm" data-testid="section-emergency">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                <AlertTriangle className="h-5 w-5" />
                Rapid Assistance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                className="w-full bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={handleEmergencyCall}
                data-testid="button-emergency-call"
              >
                <Phone className="mr-2 h-4 w-4" /> Call campus security
              </Button>
              <div className="space-y-2 rounded-md bg-background p-3 text-sm shadow-inner">
                <div
                  className="flex items-center justify-between rounded-md px-2 py-1 transition hover:bg-muted cursor-pointer"
                  onClick={() => dialNumber('+91 9876543210')}
                >
                  <span>Campus Security</span>
                  <span className="font-semibold">+91 9876543210</span>
                </div>
                <div
                  className="flex items-center justify-between rounded-md px-2 py-1 transition hover:bg-muted cursor-pointer"
                  onClick={() => dialNumber('+91 9876543211')}
                >
                  <span>Auto Helpdesk</span>
                  <span className="font-semibold">+91 9876543211</span>
                </div>
                <div
                  className="flex items-center justify-between rounded-md px-2 py-1 transition hover:bg-muted cursor-pointer"
                  onClick={() => dialNumber('108')}
                >
                  <span>Medical Emergency</span>
                  <span className="font-semibold">108</span>
                </div>
              </div>
              <Button
                variant="outline"
                className="w-full"
                onClick={handleHelpSupport}
                data-testid="button-help-support"
              >
                <MessageCircle className="mr-2 h-4 w-4" /> Contact support
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
