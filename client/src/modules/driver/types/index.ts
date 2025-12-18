export type RideStatus = "completed" | "cancelled" | "ongoing" | "no-show";

export interface RideHistoryItem {
  id: string;
  riderName: string;
  pickup: string;
  dropoff: string;
  startedAt: string;
  completedAt: string;
  fare: number;
  rating: number | null;
  status: RideStatus;
  distanceKm: number;
  feedback?: string;
  paymentMethod: "cash" | "wallet" | "card" | "upi";
}

export interface RideRequestLocation {
  address: string;
  lat: number;
  lng: number;
}

export type RideRequestStatus = "pending" | "accepted" | "rejected";

export interface RideRequest {
  id: string;
  riderName: string;
  pickup: RideRequestLocation;
  dropoff: RideRequestLocation;
  pickupTime: string;
  estimatedFare: number;
  distanceKm: number;
  surgeMultiplier: number | null;
  rideType: "standard" | "premium" | "pool" | "rental";
  paymentMethod: RideHistoryItem["paymentMethod"];
  status: RideRequestStatus;
  notes?: string;
}

export interface DriverDocument {
  id: string;
  name: string;
  status: "verified" | "pending" | "expired" | "rejected";
  updatedAt: string;
  expiryDate?: string;
  downloadUrl?: string;
}

export interface DriverBadge {
  id: string;
  label: string;
  description: string;
  color: string;
  icon: string;
  progress?: number;
}

export interface DriverProfile {
  id: string;
  name: string;
  avatar: string;
  level: number;
  currentXp: number;
  nextLevelXp: number;
  rating: number;
  totalTrips: number;
  lifetimeEarnings: number;
  languages: string[];
  phone: string;
  email: string;
  availability: "online" | "offline" | "busy";
  vehicle: {
    make: string;
    model: string;
    year: number;
    licensePlate: string;
    color: string;
    category: "sedan" | "hatchback" | "suv" | "van";
    capacity: number;
  };
  verificationStatus: "verified" | "pending" | "rejected";
  joinedAt: string;
  serviceAreas: string[];
  preferredRiderRating: number;
  badges: DriverBadge[];
  documents: DriverDocument[];
}

export interface EarningsSummary {
  today: number;
  week: number;
  month: number;
  pendingClearance: number;
  lastPayout: string;
  walletBalance: number;
  averageTripFare: number;
  onlineHours: number;
}

export interface EarningsBreakdown {
  label: string;
  amount: number;
  percentage: number;
}

export interface PaymentRecord {
  id: string;
  date: string;
  amount: number;
  method: "upi" | "bank" | "wallet" | "cash";
  status: "processing" | "completed" | "failed";
  reference: string;
  description: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  type: "ride" | "payment" | "system" | "message";
  read: boolean;
  actionLabel?: string;
  actionLink?: string;
}

export interface LeaderboardEntry {
  driverName: string;
  points: number;
  position: number;
  completedTrips: number;
  rating: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  earnedAt: string;
  points: number;
  progress: number;
  target: number;
  icon: string;
}

export interface SupportFaq {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export interface SupportTicket {
  id: string;
  subject: string;
  status: "open" | "in-progress" | "resolved";
  createdAt: string;
  lastUpdated: string;
  priority: "low" | "medium" | "high";
}

export interface DriverAnalyticsPoint {
  date: string;
  completedTrips: number;
  cancelledTrips: number;
  earnings: number;
  rating: number;
  bonus: number;
}

export interface RideHeatmapPoint {
  lat: number;
  lng: number;
  intensity: number;
}

export interface DriverSettings {
  theme: "light" | "dark" | "system";
  autoAcceptRides: boolean;
  notifications: {
    newRides: boolean;
    payments: boolean;
    promotions: boolean;
    productUpdates: boolean;
  };
  language: string;
  privacy: {
    showProfilePicture: boolean;
    shareLocation: boolean;
    shareAnalytics: boolean;
  };
  preferredNavigation: "google" | "apple" | "waze";
}

export interface DriverAvailabilityLog {
  id: string;
  startedAt: string;
  endedAt: string;
  totalMinutes: number;
  ridesAccepted: number;
}

export interface DriverMockData {
  profile: DriverProfile;
  rideHistory: RideHistoryItem[];
  rideRequests: RideRequest[];
  earningsSummary: EarningsSummary;
  earningsBreakdown: EarningsBreakdown[];
  payments: PaymentRecord[];
  notifications: NotificationItem[];
  leaderboard: LeaderboardEntry[];
  achievements: Achievement[];
  analytics: DriverAnalyticsPoint[];
  availabilityLog: DriverAvailabilityLog[];
  supportFaqs: SupportFaq[];
  supportTickets: SupportTicket[];
  rideHeatmap: RideHeatmapPoint[];
  settings: DriverSettings;
}
