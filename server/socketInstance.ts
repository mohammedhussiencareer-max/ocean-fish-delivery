import { Server as SocketIOServer } from "socket.io";

// Shared Socket.io instance that can be accessed from route handlers
let io: SocketIOServer | null = null;

export function setSocketInstance(socketInstance: SocketIOServer) {
    io = socketInstance;
}

export function getSocketInstance(): SocketIOServer | null {
    return io;
}

// Helper to emit order status updates to all clients tracking an order
export function emitOrderStatusUpdate(trackingNumber: string, status: string, order: any) {
    if (io) {
        // Emit to the specific order room
        io.to(`order_${trackingNumber}`).emit('order_status_update', {
            orderId: trackingNumber,
            status,
            order,
            timestamp: new Date().toISOString()
        });

        // Also emit to global channel for admin dashboards
        io.emit('order_status_changed', {
            orderId: trackingNumber,
            status,
            order,
            timestamp: new Date().toISOString()
        });

        console.log(`📢 Emitted order_status_update for ${trackingNumber}: ${status}`);
    }
}
