import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertUserSchema, insertDriverSchema, insertBookingSchema } from "@shared/schema";
import { z } from "zod";

// WebSocket connection tracking
interface WebSocketConnection {
  ws: WebSocket;
  userId?: string;
  userType?: 'student' | 'driver';
}

const connections = new Map<string, WebSocketConnection>();

// Broadcast to specific user types or all users
function broadcast(message: any, filter?: (conn: WebSocketConnection) => boolean) {
  const messageStr = JSON.stringify(message);
  for (const [id, conn] of connections) {
    if (conn.ws.readyState === WebSocket.OPEN) {
      if (!filter || filter(conn)) {
        conn.ws.send(messageStr);
      }
    } else {
      connections.delete(id);
    }
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  
  // WebSocket server setup
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  wss.on('connection', (ws, req) => {
    console.log('New WebSocket connection');
    
    const connectionId = Math.random().toString(36).substring(7);
    connections.set(connectionId, { ws });
    
    ws.on('message', (data) => {
      try {
        const message = JSON.parse(data.toString());
        
        switch (message.type) {
          case 'auth':
            const conn = connections.get(connectionId);
            if (conn) {
              conn.userId = message.userId;
              conn.userType = message.userType;
              connections.set(connectionId, conn);
            }
            break;
            
          case 'driver_location_update':
            if (message.driverId && message.location) {
              storage.updateDriverLocation(message.driverId, JSON.stringify(message.location));
              broadcast({
                type: 'driver_location_updated',
                driverId: message.driverId,
                location: message.location
              }, (conn) => conn.userType === 'student');
            }
            break;
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });
    
    ws.on('close', () => {
      connections.delete(connectionId);
      console.log('WebSocket connection closed');
    });
  });

  // API Routes
  
  // Authentication routes
  app.post('/api/auth/register', async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const existingUser = await storage.getUserByPhone(userData.phone);
      
      if (existingUser) {
        return res.status(400).json({ error: 'User already exists with this phone number' });
      }
      
      const user = await storage.createUser(userData);
      res.json({ user: { id: user.id, name: user.name, phone: user.phone, userType: user.userType } });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(400).json({ error: 'Invalid user data' });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const { phone } = req.body;
      const user = await storage.getUserByPhone(phone);
      
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      res.json({ user: { id: user.id, name: user.name, phone: user.phone, userType: user.userType } });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Login failed' });
    }
  });

  // Driver routes
  app.post('/api/drivers', async (req, res) => {
    try {
      const driverData = insertDriverSchema.parse(req.body);
      const driver = await storage.createDriver(driverData);
      res.json(driver);
    } catch (error) {
      console.error('Create driver error:', error);
      res.status(400).json({ error: 'Invalid driver data' });
    }
  });

  app.get('/api/drivers/available', async (req, res) => {
    try {
      const drivers = await storage.getAvailableDrivers();
      const driversWithUserInfo = await Promise.all(
        drivers.map(async (driver) => {
          const user = await storage.getUser(driver.userId);
          return {
            ...driver,
            name: user?.name,
            phone: user?.phone
          };
        })
      );
      res.json(driversWithUserInfo);
    } catch (error) {
      console.error('Get available drivers error:', error);
      res.status(500).json({ error: 'Failed to fetch drivers' });
    }
  });

  app.patch('/api/drivers/:id/availability', async (req, res) => {
    try {
      const { id } = req.params;
      const { isAvailable } = req.body;
      await storage.updateDriverAvailability(id, isAvailable);
      
      broadcast({
        type: 'driver_availability_updated',
        driverId: id,
        isAvailable
      });
      
      res.json({ success: true });
    } catch (error) {
      console.error('Update driver availability error:', error);
      res.status(500).json({ error: 'Failed to update availability' });
    }
  });

  // Booking routes
  app.post('/api/bookings', async (req, res) => {
    try {
      const bookingData = insertBookingSchema.parse(req.body);
      const booking = await storage.createBooking(bookingData);
      
      // Notify available drivers about new booking
      broadcast({
        type: 'new_booking',
        booking
      }, (conn) => conn.userType === 'driver');
      
      res.json(booking);
    } catch (error) {
      console.error('Create booking error:', error);
      res.status(400).json({ error: 'Invalid booking data' });
    }
  });

  app.get('/api/bookings/user/:userId', async (req, res) => {
    try {
      const { userId } = req.params;
      const bookings = await storage.getUserBookings(userId);
      
      // Fetch driver and destination details for each booking
      const bookingsWithDetails = await Promise.all(
        bookings.map(async (booking) => {
          let driverDetails = null;
          if (booking.driverId) {
            const driver = await storage.getDriver(booking.driverId);
            if (driver) {
              const driverUser = await storage.getUser(driver.userId);
              driverDetails = {
                id: driver.id,
                name: driverUser?.name,
                phone: driverUser?.phone,
                vehicleNumber: driver.vehicleNumber,
                rating: driver.rating
              };
            }
          }
          
          return {
            ...booking,
            driver: driverDetails
          };
        })
      );
      
      res.json(bookingsWithDetails);
    } catch (error) {
      console.error('Get user bookings error:', error);
      res.status(500).json({ error: 'Failed to fetch bookings' });
    }
  });

  app.patch('/api/bookings/:id/status', async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      await storage.updateBookingStatus(id, status);
      
      const booking = await storage.getBooking(id);
      if (booking) {
        broadcast({
          type: 'booking_status_updated',
          bookingId: id,
          status,
          studentId: booking.studentId,
          driverId: booking.driverId
        });
      }
      
      res.json({ success: true });
    } catch (error) {
      console.error('Update booking status error:', error);
      res.status(500).json({ error: 'Failed to update booking status' });
    }
  });

  app.patch('/api/bookings/:id/assign', async (req, res) => {
    try {
      const { id } = req.params;
      const { driverId } = req.body;
      await storage.assignDriverToBooking(id, driverId);
      
      const booking = await storage.getBooking(id);
      if (booking) {
        broadcast({
          type: 'booking_driver_assigned',
          bookingId: id,
          driverId,
          studentId: booking.studentId
        });
      }
      
      res.json({ success: true });
    } catch (error) {
      console.error('Assign driver error:', error);
      res.status(500).json({ error: 'Failed to assign driver' });
    }
  });

  // Destination routes
  app.get('/api/destinations', async (req, res) => {
    try {
      const destinations = await storage.getDestinations();
      res.json(destinations);
    } catch (error) {
      console.error('Get destinations error:', error);
      res.status(500).json({ error: 'Failed to fetch destinations' });
    }
  });

  app.get('/api/destinations/popular', async (req, res) => {
    try {
      const destinations = await storage.getPopularDestinations();
      res.json(destinations);
    } catch (error) {
      console.error('Get popular destinations error:', error);
      res.status(500).json({ error: 'Failed to fetch popular destinations' });
    }
  });

  // Fare calculation endpoint
  app.post('/api/fare/estimate', async (req, res) => {
    try {
      const { pickup, destination, passengers = 1 } = req.body;
      
      // Simple fare calculation based on distance estimation
      // In a real app, you'd use maps API for actual distance
      const baseFare = 40;
      const perKmRate = 12;
      const estimatedDistance = Math.random() * 10 + 2; // Mock distance 2-12 km
      const distanceFare = estimatedDistance * perKmRate;
      const passengerMultiplier = passengers > 1 ? 1 + (passengers - 1) * 0.1 : 1;
      
      // Peak time multiplier (mock - in real app, check actual time)
      const isPeakTime = Math.random() > 0.7;
      const peakMultiplier = isPeakTime ? 1.3 : 1;
      
      const estimatedFare = Math.round((baseFare + distanceFare) * passengerMultiplier * peakMultiplier);
      
      res.json({
        estimatedFare,
        distance: estimatedDistance,
        isPeakTime,
        breakdown: {
          baseFare,
          distanceFare: Math.round(distanceFare),
          passengers,
          peakMultiplier
        }
      });
    } catch (error) {
      console.error('Fare estimation error:', error);
      res.status(500).json({ error: 'Failed to estimate fare' });
    }
  });

  return httpServer;
}
