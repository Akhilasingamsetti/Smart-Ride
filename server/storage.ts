import { 
  users,
  drivers,
  bookings,
  destinations,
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
import fs from "fs";
import fsp from "fs/promises";
import path from "path";
import { and, eq } from "drizzle-orm";
import { createDb, type DB } from "./db";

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

class DbStorage implements IStorage {
  private db: DB;

  constructor(db: DB) {
    this.db = db;
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    const rows = await this.db.select().from(users).where(eq(users.id, id)).limit(1);
    return rows[0];
  }

  async getUserByPhone(phone: string): Promise<User | undefined> {
    const rows = await this.db.select().from(users).where(eq(users.phone, phone)).limit(1);
    return rows[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const rows = await this.db.insert(users).values({ ...insertUser, id }).returning();
    return rows[0];
  }

  // Drivers
  async getDriver(id: string): Promise<Driver | undefined> {
    const rows = await this.db.select().from(drivers).where(eq(drivers.id, id)).limit(1);
    return rows[0];
  }

  async getDriverByUserId(userId: string): Promise<Driver | undefined> {
    const rows = await this.db.select().from(drivers).where(eq(drivers.userId, userId)).limit(1);
    return rows[0];
  }

  async createDriver(insertDriver: InsertDriver): Promise<Driver> {
    const id = randomUUID();
    const rows = await this.db.insert(drivers).values({ ...insertDriver, id }).returning();
    return rows[0];
  }

  async updateDriverLocation(id: string, location: string): Promise<void> {
    await this.db.update(drivers).set({ currentLocation: location }).where(eq(drivers.id, id));
  }

  async updateDriverAvailability(id: string, isAvailable: boolean): Promise<void> {
    await this.db.update(drivers).set({ isAvailable }).where(eq(drivers.id, id));
  }

  async getAvailableDrivers(): Promise<Driver[]> {
    const rows = await this.db.select().from(drivers).where(eq(drivers.isAvailable, true));
    return rows;
  }

  // Bookings
  async getBooking(id: string): Promise<Booking | undefined> {
    const rows = await this.db.select().from(bookings).where(eq(bookings.id, id)).limit(1);
    return rows[0];
  }

  async createBooking(insertBooking: InsertBooking): Promise<Booking> {
    const id = randomUUID();
    const now = new Date();
    const rows = await this.db.insert(bookings).values({ ...insertBooking, id, createdAt: now }).returning();
    return rows[0];
  }

  async updateBookingStatus(id: string, status: string): Promise<void> {
    const completedAt = status === 'completed' || status === 'cancelled' ? new Date() : null;
    await this.db.update(bookings).set({ status, completedAt }).where(eq(bookings.id, id));
  }

  async assignDriverToBooking(bookingId: string, driverId: string): Promise<void> {
    await this.db.update(bookings).set({ driverId, status: 'confirmed' }).where(eq(bookings.id, bookingId));
  }

  async getUserBookings(userId: string): Promise<Booking[]> {
    const rows = await this.db.select().from(bookings).where(eq(bookings.studentId, userId));
    return rows;
  }

  async getDriverBookings(driverId: string): Promise<Booking[]> {
    const rows = await this.db.select().from(bookings).where(eq(bookings.driverId, driverId));
    return rows;
  }

  // Destinations
  async getDestinations(): Promise<Destination[]> {
    const rows = await this.db.select().from(destinations);
    return rows;
  }

  async getPopularDestinations(): Promise<Destination[]> {
    const rows = await this.db.select().from(destinations).where(eq(destinations.isPopular, true));
    return rows;
  }
}

// JSON file-backed storage for simple local persistence
class FileStorage implements IStorage {
  private filePath: string;
  private data: {
    users: User[];
    drivers: Driver[];
    bookings: Booking[];
    destinations: Destination[];
  };

  constructor(filePath?: string) {
    const fromEnv = process.env.DATA_FILE && process.env.DATA_FILE.trim().length > 0 ? process.env.DATA_FILE : undefined;
    this.filePath = filePath || fromEnv || path.resolve(process.cwd(), "data.json");
    this.data = { users: [], drivers: [], bookings: [], destinations: [] };
  }

  private async ensureFile() {
    try {
      await fsp.mkdir(path.dirname(this.filePath), { recursive: true });
      await fsp.access(this.filePath, fs.constants.F_OK);
    } catch {
      await this.seed();
      await this.flush();
    }
  }

  private async load() {
    await this.ensureFile();
    try {
      const raw = await fsp.readFile(this.filePath, "utf8");
      const parsed = JSON.parse(raw);
      this.data = {
        users: parsed.users ?? [],
        drivers: parsed.drivers ?? [],
        bookings: parsed.bookings ?? [],
        destinations: parsed.destinations ?? [],
      };
    } catch {
      // if JSON invalid, reset
      await this.seed();
      await this.flush();
    }
  }

  private async flush() {
    const tmp = `${this.filePath}.tmp`;
    await fsp.writeFile(tmp, JSON.stringify(this.data, null, 2), "utf8");
    await fsp.rename(tmp, this.filePath);
  }

  private async seed() {
    // destinations seed similar to MemStorage
    const defaults: Destination[] = [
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
    this.data = { users: [], drivers: [], bookings: [], destinations: defaults };
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    await this.load();
    return this.data.users.find(u => u.id === id);
  }
  async getUserByPhone(phone: string): Promise<User | undefined> {
    await this.load();
    return this.data.users.find(u => u.phone === phone);
  }
  async createUser(insertUser: InsertUser): Promise<User> {
    await this.load();
    const id = randomUUID();
    const user: User = { ...insertUser, id, isActive: true };
    this.data.users.push(user);
    await this.flush();
    return user;
  }

  // Driver operations
  async getDriver(id: string): Promise<Driver | undefined> {
    await this.load();
    return this.data.drivers.find(d => d.id === id);
  }
  async getDriverByUserId(userId: string): Promise<Driver | undefined> {
    await this.load();
    return this.data.drivers.find(d => d.userId === userId);
  }
  async createDriver(insertDriver: InsertDriver): Promise<Driver> {
    await this.load();
    const id = randomUUID();
    const driver: Driver = {
      ...insertDriver,
      id,
      rating: 5.0,
      totalRides: 0,
      isAvailable: true,
      currentLocation: insertDriver.currentLocation || null,
    };
    // Uniqueness checks similar to DB constraints (best-effort)
    if (this.data.drivers.some(d => d.vehicleNumber === driver.vehicleNumber)) {
      throw new Error("Vehicle number already exists");
    }
    this.data.drivers.push(driver);
    await this.flush();
    return driver;
  }
  async updateDriverLocation(id: string, location: string): Promise<void> {
    await this.load();
    const d = this.data.drivers.find(x => x.id === id);
    if (d) d.currentLocation = location;
    await this.flush();
  }
  async updateDriverAvailability(id: string, isAvailable: boolean): Promise<void> {
    await this.load();
    const d = this.data.drivers.find(x => x.id === id);
    if (d) d.isAvailable = isAvailable;
    await this.flush();
  }
  async getAvailableDrivers(): Promise<Driver[]> {
    await this.load();
    return this.data.drivers.filter(d => d.isAvailable);
  }

  // Booking operations
  async getBooking(id: string): Promise<Booking | undefined> {
    await this.load();
    return this.data.bookings.find(b => b.id === id);
  }
  async createBooking(insertBooking: InsertBooking): Promise<Booking> {
    await this.load();
    const id = randomUUID();
    const booking: Booking = {
      ...insertBooking,
      id,
      status: insertBooking.status || 'pending',
      actualFare: null,
      driverId: insertBooking.driverId || null,
      scheduledTime: insertBooking.scheduledTime || null,
      createdAt: new Date(),
      completedAt: null,
    };
    this.data.bookings.push(booking);
    await this.flush();
    return booking;
  }
  async updateBookingStatus(id: string, status: string): Promise<void> {
    await this.load();
    const b = this.data.bookings.find(x => x.id === id);
    if (b) {
      b.status = status;
      if (status === 'completed' || status === 'cancelled') {
        b.completedAt = new Date();
      }
    }
    await this.flush();
  }
  async assignDriverToBooking(bookingId: string, driverId: string): Promise<void> {
    await this.load();
    const b = this.data.bookings.find(x => x.id === bookingId);
    if (b) {
      b.driverId = driverId;
      b.status = 'confirmed';
    }
    await this.flush();
  }
  async getUserBookings(userId: string): Promise<Booking[]> {
    await this.load();
    return this.data.bookings.filter(b => b.studentId === userId);
  }
  async getDriverBookings(driverId: string): Promise<Booking[]> {
    await this.load();
    return this.data.bookings.filter(b => b.driverId === driverId);
  }

  // Destinations
  async getDestinations(): Promise<Destination[]> {
    await this.load();
    return this.data.destinations;
  }
  async getPopularDestinations(): Promise<Destination[]> {
    await this.load();
    return this.data.destinations.filter(d => d.isPopular);
  }
}

let storageImpl: IStorage;
if (process.env.DATABASE_URL) {
  try {
    const { db } = createDb();
    storageImpl = new DbStorage(db);
  } catch (e) {
    storageImpl = new FileStorage();
  }
} else {
  // Default to file storage for local persistence
  storageImpl = new FileStorage();
}

export const storage: IStorage = storageImpl;
