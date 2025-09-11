import { sql } from "drizzle-orm";
import { pgTable, text, varchar, real, timestamp, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table for both students and drivers
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  phone: text("phone").notNull().unique(),
  userType: text("user_type").notNull(), // 'student' | 'driver'
  isActive: boolean("is_active").default(true),
});

// Driver profiles with additional info
export const drivers = pgTable("drivers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  vehicleNumber: text("vehicle_number").notNull().unique(),
  licenseNumber: text("license_number").notNull(),
  rating: real("rating").default(5.0),
  totalRides: integer("total_rides").default(0),
  currentLocation: text("current_location"), // JSON string with lat/lng
  isAvailable: boolean("is_available").default(true),
});

// Bookings table
export const bookings = pgTable("bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").references(() => users.id).notNull(),
  driverId: varchar("driver_id").references(() => drivers.id),
  pickupLocation: text("pickup_location").notNull(), // JSON string with lat/lng/address
  destination: text("destination").notNull(), // JSON string with lat/lng/address
  estimatedFare: real("estimated_fare").notNull(),
  actualFare: real("actual_fare"),
  status: text("status").notNull().default("pending"), // 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled'
  scheduledTime: timestamp("scheduled_time"),
  createdAt: timestamp("created_at").default(sql`now()`),
  completedAt: timestamp("completed_at"),
});

// Destinations with predefined popular locations
export const destinations = pgTable("destinations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  address: text("address").notNull(),
  location: text("location").notNull(), // JSON string with lat/lng
  category: text("category").notNull(), // 'temple' | 'transport' | 'shopping' | 'entertainment'
  isPopular: boolean("is_popular").default(false),
});

// Schema exports
export const insertUserSchema = createInsertSchema(users).omit({ id: true, isActive: true });
export const insertDriverSchema = createInsertSchema(drivers).omit({ id: true, rating: true, totalRides: true, isAvailable: true });
export const insertBookingSchema = createInsertSchema(bookings).omit({ id: true, createdAt: true, completedAt: true, actualFare: true });
export const insertDestinationSchema = createInsertSchema(destinations).omit({ id: true });

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertDriver = z.infer<typeof insertDriverSchema>;
export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type InsertDestination = z.infer<typeof insertDestinationSchema>;

export type User = typeof users.$inferSelect;
export type Driver = typeof drivers.$inferSelect;
export type Booking = typeof bookings.$inferSelect;
export type Destination = typeof destinations.$inferSelect;
