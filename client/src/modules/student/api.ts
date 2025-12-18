import { nanoid } from "nanoid";
import { queryClient } from "@/lib/queryClient";
import { studentMockState } from "./mockData";
import type {
  CreateStudentBookingInput,
  StudentBooking,
  StudentDestination,
  StudentDriver,
  StudentStateSnapshot,
} from "./types";

interface DriverFilters {
  destinationId?: string;
  topRatedOnly?: boolean;
}

interface RateBookingInput {
  bookingId: string;
  rating: number;
  feedback?: string;
}

interface ToggleFavouriteInput {
  destinationId: string;
}

const DEFAULT_DELAY = 420;

const STORAGE_KEY = "autoconnect:student-state";
const isBrowser = typeof window !== "undefined" && typeof window.localStorage !== "undefined";

const clone = <T>(value: T): T => structuredClone(value);

const hydrateState = (): StudentStateSnapshot => {
  if (!isBrowser) {
    return clone(studentMockState);
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return clone(studentMockState);
    }

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") {
      return clone(studentMockState);
    }

    return {
      overview: parsed.overview ?? clone(studentMockState.overview),
      destinations: Array.isArray(parsed.destinations)
        ? parsed.destinations
        : clone(studentMockState.destinations),
      drivers: Array.isArray(parsed.drivers) ? parsed.drivers : clone(studentMockState.drivers),
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
      savedPlaces: Array.isArray(parsed.savedPlaces) ? parsed.savedPlaces : [],
      suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : clone(studentMockState.suggestions),
      favourites: Array.isArray(parsed.favourites) ? parsed.favourites : [],
    };
  } catch {
    return clone(studentMockState);
  }
};

let state: StudentStateSnapshot = hydrateState();

const persistState = () => {
  if (!isBrowser) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Silently ignore storage write failures (e.g., private mode/quota exceeded)
  }
};

const withLatency = async <T>(value: T, delay = DEFAULT_DELAY): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(clone(value)), delay));

const pickDriverForDestination = (destinationId?: string): StudentDriver | undefined => {
  const drivers = clone(state.drivers);
  if (!drivers.length) return undefined;
  if (!destinationId) {
    return drivers[Math.floor(Math.random() * drivers.length)];
  }

  const prioritized = drivers
    .filter((driver) => driver.distanceKm < 3.2)
    .sort((a, b) => a.estimatedArrival - b.estimatedArrival);

  if (prioritized.length) {
    return prioritized[Math.floor(Math.random() * Math.min(3, prioritized.length))];
  }

  return drivers[Math.floor(Math.random() * drivers.length)];
};

const getDestination = (destinationId: string): StudentDestination | undefined =>
  state.destinations.find((destination) => destination.id === destinationId);

const getBooking = (bookingId: string): StudentBooking | undefined =>
  state.bookings.find((booking) => booking.id === bookingId);

const syncBookingsCache = () => {
  const snapshot = clone(state.bookings);
  queryClient.setQueryData(studentQueryKeys.bookings(), snapshot);
  const studentIds = new Set(snapshot.map((booking) => booking.studentId));
  studentIds.forEach((id) => {
    queryClient.setQueryData(studentQueryKeys.bookings(id), snapshot.filter((booking) => booking.studentId === id));
  });
};

const syncFavouritesCache = () => {
  queryClient.setQueryData(studentQueryKeys.favourites, clone(state.favourites));
};

const syncDestinationsCache = () => {
  queryClient.setQueryData(studentQueryKeys.destinations, clone(state.destinations));
};

const normalizeDestinationName = (name: string) => name.trim().toLowerCase();

const campusCoordinates = { lat: 13.6288, lng: 79.4192 };

const haversineKm = (coordsA: { lat: number; lng: number }, coordsB: { lat: number; lng: number }) => {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(coordsB.lat - coordsA.lat);
  const dLng = toRad(coordsB.lng - coordsA.lng);
  const lat1 = toRad(coordsA.lat);
  const lat2 = toRad(coordsB.lat);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLng / 2) * Math.sin(dLng / 2) * Math.cos(lat1) * Math.cos(lat2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const ensureDestinationForLabel = (
  label: string,
  coords?: { lat: number; lng: number },
  options?: { address?: string; category?: StudentDestination["category"]; source?: StudentDestination["source"] },
): StudentDestination => {
  const trimmed = label.trim();
  const normalized = normalizeDestinationName(trimmed);
  const existing = state.destinations.find(
    (destination) => normalizeDestinationName(destination.name) === normalized,
  );

  if (existing) {
    let updated = false;
    if (!existing.coordinates && coords) {
      existing.coordinates = coords;
      updated = true;
    }
    if (options?.address && !existing.address) {
      existing.address = options.address;
      updated = true;
    }
    if (options?.source && existing.source !== options.source) {
      existing.source = options.source;
      updated = true;
    }
    if (updated) {
      syncDestinationsCache();
      persistState();
    }
    return existing;
  }

  const referenceImage =
    state.destinations[0]?.image ?? "https://placehold.co/600x400?text=Destination";
  const distanceKm = coords
    ? Math.max(1.2, Math.round(haversineKm(campusCoordinates, coords) * 10) / 10)
    : Math.round((3 + Math.random() * 4) * 10) / 10;

  const newDestination: StudentDestination = {
    id: `custom-${nanoid(6).toLowerCase()}`,
    name: trimmed,
    category: options?.category ?? "other",
    address: options?.address,
    image: referenceImage,
    description: options?.address
      ? `Added from search: ${options.address}`
      : `Custom destination added by student: ${trimmed}`,
    averageFare: Math.round(90 + Math.random() * 35),
    averageTimeMinutes: Math.round(distanceKm * 3 + 12),
    distanceKm,
    demandLevel: distanceKm > 8 ? "high" : distanceKm > 5 ? "moderate" : "low",
    availableAutos: Math.max(3, Math.round(8 - distanceKm / 2)),
    tags:
      options?.source === "search"
        ? ["search-result", "student-entered"]
        : ["custom", "student-entered"],
    source: options?.source ?? "custom",
    coordinates: coords,
  };

  state.destinations = [newDestination, ...state.destinations];
  syncDestinationsCache();
  persistState();
  return newDestination;
};

export const studentQueryKeys = {
  overview: ["student", "overview"] as const,
  destinations: ["student", "destinations"] as const,
  drivers: (filters?: DriverFilters) =>
    ["student", "drivers", filters?.destinationId ?? "all", filters?.topRatedOnly ? "top" : "any"] as const,
  bookings: (studentId?: string) => ["student", "bookings", studentId ?? "all"] as const,
  suggestions: ["student", "suggestions"] as const,
  savedPlaces: ["student", "savedPlaces"] as const,
  favourites: ["student", "favourites"] as const,
};

export type StudentQueryKey = keyof typeof studentQueryKeys;

export const studentApi = {
  getOverview: () => withLatency(state.overview),
  getDestinations: () => withLatency(state.destinations),
  getDrivers: (filters?: DriverFilters) => {
    let drivers = state.drivers.slice();
    if (filters?.topRatedOnly) {
      drivers = drivers.filter((driver) => driver.rating >= 4.8);
    }
    if (filters?.destinationId) {
      drivers = drivers
        .map((driver) => ({
          ...driver,
          estimatedArrival: Math.max(2, driver.estimatedArrival - 1),
        }))
        .sort((a, b) => a.distanceKm - b.distanceKm);
    }
    return withLatency(drivers);
  },
  getBookings: (studentId?: string) => {
    const bookings = studentId ? state.bookings.filter((booking) => booking.studentId === studentId) : state.bookings;
    return withLatency(bookings);
  },
  getSuggestions: () => withLatency(state.suggestions, 320),
  getSavedPlaces: () => withLatency(state.savedPlaces, 320),
  getFavourites: () => withLatency(state.favourites, 200),

  estimateFare: (input: {
    destinationId?: string;
    destinationName?: string;
    destinationCoords?: { lat: number; lng: number };
    passengers: number;
  }) => {
    let destination = input.destinationId ? getDestination(input.destinationId) : undefined;
    if (!destination && input.destinationName) {
      destination = ensureDestinationForLabel(input.destinationName, input.destinationCoords);
    }
    if (!destination) {
      destination = ensureDestinationForLabel("Custom Destination", input.destinationCoords);
    }

    const base = destination.averageFare ?? 85;
    const passengerAdj = Math.max(0, input.passengers - 1) * 15;
    const surge = destination.demandLevel === "peak" ? 40 : destination.demandLevel === "high" ? 25 : 10;
    const estimatedFare = Math.round(base + passengerAdj + surge);

    return withLatency({ estimatedFare, distanceKm: destination.distanceKm }, 260);
  },

  createBooking: async (input: CreateStudentBookingInput) => {
    let destination = getDestination(input.destinationId);
    if (!destination && input.destinationName) {
      destination = ensureDestinationForLabel(input.destinationName, input.destinationCoords);
    }
    if (!destination) {
      destination = ensureDestinationForLabel("Custom Destination", input.destinationCoords);
    }

    const driver = pickDriverForDestination(destination.id);

    const booking: StudentBooking = {
      id: `BK-${nanoid(6).toUpperCase()}`,
      studentId: input.studentId,
      pickupAddress: input.pickupAddress,
      pickupMode: input.pickupMode,
      destination,
      status: driver ? "confirmed" : "pending",
      createdAt: new Date().toISOString(),
      estimatedFare: input.estimatedFare ?? destination.averageFare,
      passengers: input.passengers,
      notes: input.notes,
      rideMode: input.rideMode,
      scheduledTime: input.rideMode === "schedule" ? input.scheduledAt : undefined,
      driver: driver ? { ...driver, estimatedArrival: driver.estimatedArrival } : undefined,
      estimatedArrival: driver ? driver.estimatedArrival : undefined,
      currentLocation: driver?.currentLocation,
    };

    state.bookings = [booking, ...state.bookings];
    syncBookingsCache();
    persistState();

    return withLatency(booking, 360);
  },

  cancelBooking: async (bookingId: string) => {
    const booking = getBooking(bookingId);
    if (!booking) {
      throw new Error("Booking not found");
    }

    if (booking.status === "completed" || booking.status === "cancelled") {
      return withLatency(booking, 240);
    }

    booking.status = "cancelled";
    booking.estimatedArrival = undefined;
    booking.driver = booking.driver ? { ...booking.driver } : undefined;

    syncBookingsCache();
    persistState();
    return withLatency(booking, 260);
  },

  rateBooking: async ({ bookingId, rating, feedback }: RateBookingInput) => {
    const booking = getBooking(bookingId);
    if (!booking) {
      throw new Error("Booking not found");
    }
    if (booking.status !== "completed") {
      throw new Error("Only completed rides can be rated");
    }

    booking.rating = rating;
    booking.feedback = feedback;
    syncBookingsCache();
    persistState();

    return withLatency(booking, 280);
  },

  toggleFavourite: async ({ destinationId }: ToggleFavouriteInput) => {
    const exists = state.favourites.includes(destinationId);
    state.favourites = exists
      ? state.favourites.filter((id) => id !== destinationId)
      : [destinationId, ...state.favourites];
    syncFavouritesCache();
    persistState();
    return withLatency(state.favourites, 200);
  },

  ensureDestination: (
    label: string,
    coords?: { lat: number; lng: number },
    options?: { address?: string; category?: StudentDestination["category"]; source?: StudentDestination["source"] },
  ) => clone(ensureDestinationForLabel(label, coords, options)),

  getSnapshot: () => withLatency(state, 200),
};

if (isBrowser) {
  syncDestinationsCache();
  syncBookingsCache();
  syncFavouritesCache();
}
