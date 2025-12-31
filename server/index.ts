import 'dotenv/config';
import express from "express";
import { createServer } from "http";
import { Server as SocketIOServer } from "socket.io";
import path from "path";
import { fileURLToPath } from "url";
import cors from "cors";
import cookieParser from "cookie-parser";
import { initDatabase, seedDatabase } from "./database.js";
import apiRoutes from "./routes/api.js";
import adminRoutes, { orderEvents } from "./routes/admin.js";
import fishApiRoutes from "./routes/fishApi.js";
import driverApiRoutes from "./routes/driverApi.js";
import crmApiRoutes from "./routes/crmApi.js";
import evolutionApiRoutes from "./routes/evolutionApi.js";
import emailApiRoutes from "./routes/emailApi.js";
import customerApiRoutes from "./routes/customerApi.js";
import { setSocketInstance } from "./socketInstance.js";

// Security middleware
import {
  securityHeaders,
  generalLimiter,
  adminLimiter,
  hppProtection,
  corsOptions,
  securityLogger,
  sanitizeMiddleware
} from "./middleware/security.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// =====================
// GLOBAL ERROR HANDLERS
// =====================
// Prevent Node.js process from crashing on unhandled errors

process.on('uncaughtException', (error) => {
  console.error('🚨 Uncaught Exception:', error.message);
  console.error(error.stack);
  // Keep the process running - don't exit
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('🚨 Unhandled Rejection at:', promise, 'reason:', reason);
  // Keep the process running - don't exit
});

async function startServer() {
  const app = express();
  app.set('trust proxy', 1); // Required for Traefik/Proxy
  const server = createServer(app);

  // =====================
  // SOCKET.IO SETUP
  // =====================
  const io = new SocketIOServer(server, {
    cors: {
      origin: process.env.NODE_ENV === 'production'
        ? ['https://fresh-oceanfish.com', 'https://www.fresh-oceanfish.com', 'http://195.35.3.229:5001']
        : ['http://localhost:3000', 'http://localhost:5001'],
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  // Set socket instance for use in route handlers
  setSocketInstance(io);

  // Handle Socket.io connections
  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // Driver joins their order room
    socket.on('driver_join', (orderId: string) => {
      socket.join(`order_${orderId}`);
      console.log(`🚗 Driver joined order room: order_${orderId}`);
    });

    // Customer joins to track their order
    socket.on('customer_join', (orderId: string) => {
      socket.join(`order_${orderId}`);
      console.log(`👤 Customer joined order room: order_${orderId}`);
    });

    // Driver sends location update
    socket.on('driver_location_update', (data: { orderId: string; lat: number; lng: number }) => {
      console.log(`📍 Driver location update for order ${data.orderId}: ${data.lat}, ${data.lng}`);
      // Broadcast to all clients in the order room (including customers)
      io.to(`order_${data.orderId}`).emit('order_location_update', {
        orderId: data.orderId,
        lat: data.lat,
        lng: data.lng,
        timestamp: new Date().toISOString()
      });
    });

    // Driver goes offline
    socket.on('driver_offline', (orderId: string) => {
      console.log(`🔴 Driver offline for order: ${orderId}`);
      io.to(`order_${orderId}`).emit('driver_status', { orderId, status: 'offline' });
    });

    socket.on('disconnect', () => {
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });

  // =====================
  // SECURITY MIDDLEWARE
  // =====================

  // Security headers (Helmet)
  app.use(securityHeaders);

  // CORS with whitelist
  app.use(cors(corsOptions));

  // Cookie parser for refresh tokens
  app.use(cookieParser());

  // JSON body parser with size limit
  app.use(express.json({ limit: '10kb' }));
  app.use(express.urlencoded({ extended: true, limit: '10kb' }));

  // HTTP Parameter Pollution protection
  app.use(hppProtection);

  // Input sanitization
  app.use(sanitizeMiddleware);

  // Security logging (detect suspicious requests)
  app.use(securityLogger);

  // General rate limiting
  app.use('/api', generalLimiter);

  // Stricter rate limiting for admin routes
  app.use('/api/admin', adminLimiter);

  // =====================
  // DATABASE
  // =====================
  initDatabase();
  seedDatabase();

  // =====================
  // API ROUTES
  // =====================
  app.use('/api', apiRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/admin', fishApiRoutes);
  app.use('/api/admin', driverApiRoutes);
  app.use('/api', driverApiRoutes);
  app.use('/api/admin', crmApiRoutes);
  app.use('/api/admin', evolutionApiRoutes);
  app.use('/api/admin', emailApiRoutes);  // Email API
  app.use('/api', emailApiRoutes);  // Public email endpoints
  app.use('/api', customerApiRoutes);  // Customer auth & orders

  // Note: Order events are now emitted directly in the route handler if needed

  // =====================
  // STATIC FILES
  // =====================
  const staticPath =
    process.env.NODE_ENV === "production"
      ? path.resolve(__dirname, "..", "dist", "public")
      : path.resolve(__dirname, "..", "dist", "public");

  app.use(express.static(staticPath));
  app.use('/images', express.static(path.resolve(__dirname, "..", "public", "images")));

  // Handle client-side routing
  app.get("*", (_req, res) => {
    res.sendFile(path.join(staticPath, "index.html"));
  });

  // =====================
  // ERROR HANDLER
  // =====================
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('🚨 Error:', err.message);

    const message = process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err.message;

    res.status(err.status || 500).json({
      error: message,
      error_ar: 'حدث خطأ في الخادم'
    });
  });

  // =====================
  // START SERVER
  // =====================
  const port = process.env.PORT || 5001;

  server.listen(port, () => {
    console.log(`🐟 Ocean Fish Delivery API server running on http://localhost:${port}/`);
    console.log(`🔒 Security: Helmet, Rate Limiting, CORS enabled`);
    console.log(`📊 Admin API: http://localhost:${port}/api/admin`);
    console.log(`🔌 Public API: http://localhost:${port}/api`);
  });
}

startServer().catch(console.error);

