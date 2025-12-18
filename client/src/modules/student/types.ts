export type RideMode = "now" | "schedule";

export interface StudentDestination {
  id: string;
  name: string;
  category: "temple" | "transport" | "shopping" | "food" | "hostel" | "other";
  address?: string;
  image: string;
  description: string;
  averageFare: number;
  averageTimeMinutes: number;
  distanceKm: number;
  demandLevel: "low" | "moderate" | "high" | "peak";
  availableAutos: number;
  tags: string[];
  source?: "preset" | "favourite" | "custom" | "search";
  coordinates?: {
    lat: number;
    lng: number;
  };
}

export interface StudentDriver {
  id: string;
  name: string;
  rating: number;
  totalRides: number;
  vehicleNumber: string;
  estimatedArrival: number;
  currentLocation: string;
  phone: string;
  distanceKm: number;
  lastCompletedRideAt: string;
  profileImage?: string;
  languages: string[];
  isTopRated?: boolean;
}

export type StudentBookingStatus =
  | "pending"
  | "confirmed"
  | "in_progress"
  | "completed"
  | "cancelled";

export interface StudentBooking {
  id: string;
  studentId: string;
  pickupAddress: string;
  pickupMode: "current" | "manual";
  destination: StudentDestination;
  status: StudentBookingStatus;
  createdAt: string;
  scheduledTime?: string;
  estimatedFare: number;
  actualFare?: number;
  notes?: string;
  passengers: number;
  rideMode: RideMode;
  driver?: StudentDriver;
  currentLocation?: string;
  estimatedArrival?: number;
  rating?: number;
  feedback?: string;
}

export interface StudentRideStat {
  label: string;
  value: number | string;
  helper?: string;
  icon: string;
  accent: string;
}

export interface StudentOverview {
  stats: StudentRideStat[];
  streakDays: number;
  lastRideAt: string;
  preferredPickup: string;
  activeOffers: Array<{
    id: string;
    title: string;
    description: string;
    badge: string;
  }>;
}

export interface StudentSavedPlace {
  id: string;
  label: string;
  address: string;
  destinationId: string;
}

export interface StudentSuggestion {
  id: string;
  title: string;
  description: string;
  actionLabel: string;
  destinationId?: string;
  icon: string;
  accent: string;
}

export interface CreateStudentBookingInput {
  studentId: string;
  pickupAddress: string;
  pickupMode: "current" | "manual";
  destinationId: string;
  destinationName?: string;
  destinationCoords?: {
    lat: number;
    lng: number;
  };
  rideMode: RideMode;
  scheduledAt?: string;
  passengers: number;
  notes?: string;
  estimatedFare?: number;
}

export interface StudentStateSnapshot {
  overview: StudentOverview;
  destinations: StudentDestination[];
  drivers: StudentDriver[];
  bookings: StudentBooking[];
  savedPlaces: StudentSavedPlace[];
  suggestions: StudentSuggestion[];
  favourites: string[];
}
