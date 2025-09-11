import { 
  type User, 
  type InsertUser, 
  type Driver, 
  type InsertDriver, 
  type Booking, 
  type InsertBooking, 
  type Destination, 
  type InsertDestination 
} from "@shared/schema";
import { randomUUID } from "crypto";

// Auto booking storage interface
export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByPhone(phone: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Driver operations
  getDriver(id: string): Promise<Driver | undefined>;
  getDriverByUserId(userId: string): Promise<Driver | undefined>;
  createDriver(driver: InsertDriver): Promise<Driver>;
  updateDriverLocation(id: string, location: string): Promise<void>;
  updateDriverAvailability(id: string, isAvailable: boolean): Promise<void>;
  getAvailableDrivers(): Promise<Driver[]>;
  
  // Booking operations
  getBooking(id: string): Promise<Booking | undefined>;
  createBooking(booking: InsertBooking): Promise<Booking>;
  updateBookingStatus(id: string, status: string): Promise<void>;
  assignDriverToBooking(bookingId: string, driverId: string): Promise<void>;
  getUserBookings(userId: string): Promise<Booking[]>;
  getDriverBookings(driverId: string): Promise<Booking[]>;
  
  // Destination operations
  getDestinations(): Promise<Destination[]>;
  getPopularDestinations(): Promise<Destination[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private drivers: Map<string, Driver> = new Map();
  private bookings: Map<string, Booking> = new Map();
  private destinations: Map<string, Destination> = new Map();

  constructor() {
    // Initialize with some destinations
    this.seedDestinations();
  }

  private async seedDestinations() {
    const destinations = [
      {
        id: randomUUID(),
        name: 'Tirupati Temple',
        address: 'Tirumala, Tirupati, Andhra Pradesh',
        location: JSON.stringify({ lat: 13.6288, lng: 79.4192 }),
        category: 'temple',
        isPopular: true,
      },
      {
        id: randomUUID(),
        name: 'Railway Station',
        address: 'Tirupati Railway Station, Tirupati',
        location: JSON.stringify({ lat: 13.6288, lng: 79.4192 }),
        category: 'transport',
        isPopular: true,
      },
      {
        id: randomUUID(),
        name: 'Shopping Mall',
        address: 'City Center Mall, Tirupati',
        location: JSON.stringify({ lat: 13.6288, lng: 79.4192 }),
        category: 'shopping',
        isPopular: true,
      },
    ];

    destinations.forEach(dest => {
      this.destinations.set(dest.id, dest);
    });
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByPhone(phone: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.phone === phone,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id, isActive: true };
    this.users.set(id, user);
    return user;
  }

  // Driver operations
  async getDriver(id: string): Promise<Driver | undefined> {
    return this.drivers.get(id);
  }

  async getDriverByUserId(userId: string): Promise<Driver | undefined> {
    return Array.from(this.drivers.values()).find(
      (driver) => driver.userId === userId,
    );
  }

  async createDriver(insertDriver: InsertDriver): Promise<Driver> {
    const id = randomUUID();
    const driver: Driver = { 
      ...insertDriver, 
      id, 
      rating: 5.0, 
      totalRides: 0, 
      isAvailable: true,
      currentLocation: insertDriver.currentLocation || null 
    };
    this.drivers.set(id, driver);
    return driver;
  }

  async updateDriverLocation(id: string, location: string): Promise<void> {
    const driver = this.drivers.get(id);
    if (driver) {
      driver.currentLocation = location;
      this.drivers.set(id, driver);
    }
  }

  async updateDriverAvailability(id: string, isAvailable: boolean): Promise<void> {
    const driver = this.drivers.get(id);
    if (driver) {
      driver.isAvailable = isAvailable;
      this.drivers.set(id, driver);
    }
  }

  async getAvailableDrivers(): Promise<Driver[]> {
    return Array.from(this.drivers.values()).filter(driver => driver.isAvailable);
  }

  // Booking operations
  async getBooking(id: string): Promise<Booking | undefined> {
    return this.bookings.get(id);
  }

  async createBooking(insertBooking: InsertBooking): Promise<Booking> {
    const id = randomUUID();
    const booking: Booking = { 
      ...insertBooking, 
      id, 
      status: insertBooking.status || 'pending',
      actualFare: null,
      driverId: insertBooking.driverId || null,
      scheduledTime: insertBooking.scheduledTime || null,
      createdAt: new Date(),
      completedAt: null 
    };
    this.bookings.set(id, booking);
    return booking;
  }

  async updateBookingStatus(id: string, status: string): Promise<void> {
    const booking = this.bookings.get(id);
    if (booking) {
      booking.status = status;
      if (status === 'completed' || status === 'cancelled') {
        booking.completedAt = new Date();
      }
      this.bookings.set(id, booking);
    }
  }

  async assignDriverToBooking(bookingId: string, driverId: string): Promise<void> {
    const booking = this.bookings.get(bookingId);
    if (booking) {
      booking.driverId = driverId;
      booking.status = 'confirmed';
      this.bookings.set(bookingId, booking);
    }
  }

  async getUserBookings(userId: string): Promise<Booking[]> {
    return Array.from(this.bookings.values()).filter(booking => booking.studentId === userId);
  }

  async getDriverBookings(driverId: string): Promise<Booking[]> {
    return Array.from(this.bookings.values()).filter(booking => booking.driverId === driverId);
  }

  // Destination operations
  async getDestinations(): Promise<Destination[]> {
    return Array.from(this.destinations.values());
  }

  async getPopularDestinations(): Promise<Destination[]> {
    return Array.from(this.destinations.values()).filter(dest => dest.isPopular);
  }
}

export const storage = new MemStorage();
