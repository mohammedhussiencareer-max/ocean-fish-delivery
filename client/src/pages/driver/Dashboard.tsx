import { useState, useEffect, useRef, useCallback } from 'react';
import { useLocation } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Truck, Package, Check, MapPin, Phone, User, LogOut, RefreshCw,
    Clock, Navigation, Fish, Radio, Power, Waves, Star, Zap,
    PhoneCall, MessageCircle, ChevronRight, MapPinned, Timer, TrendingUp,
    Sparkles, BadgeCheck, Route, Map
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { io, Socket } from 'socket.io-client';
import { GoogleMap, useJsApiLoader, Marker, InfoWindow } from '@react-google-maps/api';

interface Order {
    id: number;
    tracking_number: string;
    customer_name: string;
    customer_phone: string;
    address_text: string;
    total: number;
    status: string;
    notes?: string;
    scheduled_time?: string;
    is_immediate: number;
    created_at: string;
    customer_lat?: number;
    customer_lng?: number;
}

interface Driver {
    id: number;
    name: string;
    phone: string;
    is_available: number;
}

const statusConfig: Record<string, { label: string; color: string; gradient: string; icon: any }> = {
    confirmed: { label: 'مؤكد', color: 'text-blue-400', gradient: 'from-blue-500 to-cyan-500', icon: BadgeCheck },
    preparing: { label: 'جاري التحضير', color: 'text-amber-400', gradient: 'from-amber-500 to-orange-500', icon: Clock },
    shipping: { label: 'في الطريق', color: 'text-emerald-400', gradient: 'from-emerald-500 to-teal-500', icon: Truck },
    delivered: { label: 'تم التوصيل', color: 'text-green-400', gradient: 'from-green-500 to-emerald-500', icon: Check },
};

// Animated background waves
function AnimatedWaves() {
    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <motion.div
                className="absolute -bottom-20 left-0 right-0 h-40 opacity-10"
                animate={{ x: [0, -100, 0] }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            >
                <svg viewBox="0 0 1200 120" className="w-[200%] h-full fill-white">
                    <path d="M0,0V46.29c47.79,22.2,103.59,32.17,158,28,70.36-5.37,136.33-33.31,206.8-37.5C438.64,32.43,512.34,53.67,583,72.05c69.27,18,138.3,24.88,209.4,13.08,36.15-6,69.85-17.84,104.45-29.34C989.49,25,1113-14.29,1200,52.47V0Z" opacity=".25"></path>
                    <path d="M0,0V15.81C13,36.92,27.64,56.86,47.69,72.05,99.41,111.27,165,111,224.58,91.58c31.15-10.15,60.09-26.07,89.67-39.8,40.92-19,84.73-46,130.83-49.67,36.26-2.85,70.9,9.42,98.6,31.56,31.77,25.39,62.32,62,103.63,73,40.44,10.79,81.35-6.69,119.13-24.28s75.16-39,116.92-43.05c59.73-5.85,113.28,22.88,168.9,38.84,30.2,8.66,59,6.17,87.09-7.5,22.43-10.89,48-26.93,60.65-49.24V0Z" opacity=".5"></path>
                    <path d="M0,0V5.63C149.93,59,314.09,71.32,475.83,42.57c43-7.64,84.23-20.12,127.61-26.46,59-8.63,112.48,12.24,165.56,35.4C827.93,77.22,886,95.24,951.2,90c86.53-7,172.46-45.71,248.8-84.81V0Z"></path>
                </svg>
            </motion.div>
        </div>
    );
}

// Stats card component
function StatCard({ icon: Icon, label, value, gradient }: { icon: any; label: string; value: string | number; gradient: string }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative overflow-hidden rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 p-4"
        >
            <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-20 pointer-events-none`} />
            <div className="relative flex items-center gap-3">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg`}>
                    <Icon className="w-6 h-6 text-white" />
                </div>
                <div>
                    <p className="text-white/60 text-xs">{label}</p>
                    <p className="text-white text-xl font-bold">{value}</p>
                </div>
            </div>
        </motion.div>
    );
}

// Calculate distance between two points (Haversine formula)
function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

// Group orders by proximity (clusters within 2km)
function clusterOrders(orders: Order[]): { cluster: number; orders: Order[] }[] {
    const CLUSTER_RADIUS = 2; // km
    const ordersWithCoords = orders.filter(o => o.customer_lat && o.customer_lng);
    const clusters: { cluster: number; orders: Order[] }[] = [];
    const assigned = new Set<number>();

    ordersWithCoords.forEach((order, idx) => {
        if (assigned.has(order.id)) return;

        const cluster: Order[] = [order];
        assigned.add(order.id);

        ordersWithCoords.forEach((other) => {
            if (assigned.has(other.id)) return;
            const dist = calculateDistance(
                order.customer_lat!, order.customer_lng!,
                other.customer_lat!, other.customer_lng!
            );
            if (dist <= CLUSTER_RADIUS) {
                cluster.push(other);
                assigned.add(other.id);
            }
        });

        clusters.push({ cluster: clusters.length + 1, orders: cluster });
    });

    // Add orders without coordinates as individual "clusters"
    orders.filter(o => !o.customer_lat || !o.customer_lng).forEach(o => {
        clusters.push({ cluster: clusters.length + 1, orders: [o] });
    });

    return clusters;
}

// Cluster colors for map markers
const clusterColors = ['#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#06B6D4'];

// Driver Map Component
function DriverMap({
    orders,
    driverLocation
}: {
    orders: Order[];
    driverLocation: { lat: number; lng: number } | null
}) {
    const { isLoaded } = useJsApiLoader({
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
        id: 'google-map-script'
    });

    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const mapRef = useRef<google.maps.Map | null>(null);
    const clusters = clusterOrders(orders);

    // Store location (Alexandria)
    const storeLocation = { lat: 31.2001, lng: 29.9187 };

    const onLoad = useCallback((map: google.maps.Map) => {
        mapRef.current = map;

        // Fit bounds to show all markers
        if (orders.length > 0) {
            const bounds = new google.maps.LatLngBounds();
            bounds.extend(storeLocation);
            if (driverLocation) bounds.extend(driverLocation);
            orders.forEach(o => {
                if (o.customer_lat && o.customer_lng) {
                    bounds.extend({ lat: o.customer_lat, lng: o.customer_lng });
                }
            });
            map.fitBounds(bounds, { top: 50, right: 50, bottom: 50, left: 50 });
        }
    }, [orders, driverLocation]);

    if (!isLoaded) {
        return (
            <div className="w-full h-64 rounded-2xl bg-white/10 flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="w-full h-64 rounded-2xl overflow-hidden border border-white/20 relative">
            <GoogleMap
                mapContainerStyle={{ width: '100%', height: '100%' }}
                center={driverLocation || storeLocation}
                zoom={12}
                onLoad={onLoad}
                options={{
                    disableDefaultUI: true,
                    zoomControl: true,
                    styles: [
                        { featureType: 'poi', elementType: 'labels', stylers: [{ visibility: 'off' }] },
                        { featureType: 'transit', elementType: 'labels', stylers: [{ visibility: 'off' }] }
                    ]
                }}
            >
                {/* Store Marker */}
                <Marker
                    position={storeLocation}
                    icon={{
                        path: google.maps.SymbolPath.CIRCLE,
                        scale: 12,
                        fillColor: '#0891B2',
                        fillOpacity: 1,
                        strokeColor: '#FFFFFF',
                        strokeWeight: 3
                    }}
                />

                {/* Driver Location */}
                {driverLocation && (
                    <Marker
                        position={driverLocation}
                        icon={{
                            path: google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
                            scale: 7,
                            fillColor: '#10B981',
                            fillOpacity: 1,
                            strokeColor: '#FFFFFF',
                            strokeWeight: 2,
                            rotation: 0
                        }}
                    />
                )}

                {/* Customer Markers (colored by cluster) */}
                {clusters.map((cluster) =>
                    cluster.orders.map((order) => {
                        if (!order.customer_lat || !order.customer_lng) return null;
                        const color = clusterColors[(cluster.cluster - 1) % clusterColors.length];
                        return (
                            <Marker
                                key={order.id}
                                position={{ lat: order.customer_lat, lng: order.customer_lng }}
                                onClick={() => setSelectedOrder(order)}
                                icon={{
                                    path: 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z',
                                    fillColor: color,
                                    fillOpacity: 1,
                                    strokeColor: '#FFFFFF',
                                    strokeWeight: 2,
                                    scale: 1.5,
                                    anchor: new google.maps.Point(12, 24)
                                }}
                                label={{
                                    text: String(cluster.cluster),
                                    color: '#FFFFFF',
                                    fontSize: '10px',
                                    fontWeight: 'bold'
                                }}
                            />
                        );
                    })
                )}

                {/* Info Window for selected order */}
                {selectedOrder && selectedOrder.customer_lat && selectedOrder.customer_lng && (
                    <InfoWindow
                        position={{ lat: selectedOrder.customer_lat, lng: selectedOrder.customer_lng }}
                        onCloseClick={() => setSelectedOrder(null)}
                    >
                        <div className="p-2 text-gray-800">
                            <p className="font-bold">{selectedOrder.customer_name}</p>
                            <p className="text-sm">{selectedOrder.tracking_number}</p>
                            <p className="text-xs text-gray-500">{selectedOrder.address_text}</p>
                        </div>
                    </InfoWindow>
                )}
            </GoogleMap>

            {/* Cluster Legend */}
            <div className="absolute bottom-2 left-2 bg-black/70 backdrop-blur-sm rounded-lg p-2 text-xs">
                <p className="text-white/80 mb-1">📍 مجموعات قريبة:</p>
                <div className="flex flex-wrap gap-1">
                    {clusters.filter(c => c.orders.some(o => o.customer_lat)).slice(0, 5).map((c) => (
                        <span
                            key={c.cluster}
                            className="px-2 py-0.5 rounded text-white text-[10px]"
                            style={{ backgroundColor: clusterColors[(c.cluster - 1) % clusterColors.length] }}
                        >
                            م{c.cluster}: {c.orders.length}
                        </span>
                    ))}
                </div>
            </div>
        </div>
    );
}


export default function DriverDashboard() {
    const [, setLocation] = useLocation();
    const [driver, setDriver] = useState<Driver | null>(null);
    const [activeTab, setActiveTab] = useState<'available' | 'my-orders'>('available');
    const [availableOrders, setAvailableOrders] = useState<Order[]>([]);
    const [myOrders, setMyOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [expandedOrder, setExpandedOrder] = useState<number | null>(null);

    // GPS Tracking State
    const [isBroadcasting, setIsBroadcasting] = useState(false);
    const [isConnected, setIsConnected] = useState(false);
    const [updateCount, setUpdateCount] = useState(0);
    const [driverLocation, setDriverLocation] = useState<{ lat: number; lng: number } | null>(null);
    const socketRef = useRef<Socket | null>(null);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    // Check authentication
    useEffect(() => {
        const storedDriver = localStorage.getItem('driver');
        if (!storedDriver) {
            setLocation('/driver/login');
            return;
        }
        setDriver(JSON.parse(storedDriver));
    }, []);

    // Start GPS Broadcasting for ALL shipping orders - updates every 10 seconds
    const startBroadcastingAll = useCallback(() => {
        if (!navigator.geolocation) {
            toast.error('GPS غير مدعوم في هذا المتصفح');
            return;
        }

        // Connect to socket
        // Always use the current origin for socket connection
        const socketUrl = window.location.origin;
        socketRef.current = io(socketUrl, { transports: ['websocket', 'polling'], reconnection: true });

        // Function to get and broadcast location
        const broadcastLocation = () => {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    const location = { lat: pos.coords.latitude, lng: pos.coords.longitude };
                    setDriverLocation(location);

                    // Broadcast to ALL shipping orders
                    if (socketRef.current?.connected) {
                        myOrders.filter(o => o.status === 'shipping').forEach(order => {
                            socketRef.current?.emit('driver_location_update', {
                                orderId: order.tracking_number,
                                lat: location.lat,
                                lng: location.lng,
                            });
                        });
                        setUpdateCount(prev => prev + 1);
                        console.log(`📍 Location broadcast to ${myOrders.filter(o => o.status === 'shipping').length} orders`);
                    }
                },
                (err) => {
                    if (err.code === 1) {
                        toast.error('🚫 يرجى السماح بالوصول للموقع');
                    } else if (err.code === 2) {
                        toast.error('📍 تعذر الحصول على الموقع - تأكد من تفعيل GPS');
                    } else if (err.code === 3) {
                        console.warn('⏱️ GPS timeout, retrying...');
                    }
                },
                { enableHighAccuracy: true, timeout: 15000 }
            );
        };

        socketRef.current.on('connect', () => {
            setIsConnected(true);
            // Join ALL shipping order rooms
            myOrders.filter(o => o.status === 'shipping').forEach(order => {
                socketRef.current?.emit('driver_join', order.tracking_number);
            });
            console.log('🔌 Connected to socket for all orders');

            // Send first location update IMMEDIATELY after connection
            broadcastLocation();
        });

        socketRef.current.on('disconnect', () => setIsConnected(false));

        // Set up 10-second interval for subsequent updates
        intervalRef.current = setInterval(broadcastLocation, 10000);

        setIsBroadcasting(true);
        toast.success('🛰️ تم تفعيل البث المباشر لكل الطلبات');
    }, [myOrders]);

    // Stop GPS Broadcasting
    const stopBroadcasting = useCallback(() => {
        // Clear the 20-second interval
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
        // Notify all orders that driver is offline
        if (socketRef.current) {
            myOrders.filter(o => o.status === 'shipping').forEach(order => {
                socketRef.current?.emit('driver_offline', order.tracking_number);
            });
            socketRef.current.disconnect();
            socketRef.current = null;
        }
        setIsBroadcasting(false);
        setIsConnected(false);
        setUpdateCount(0);
        setDriverLocation(null);
        toast.info('تم إيقاف البث');
    }, [myOrders]);

    // Cleanup
    useEffect(() => {
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
            if (socketRef.current) socketRef.current.disconnect();
        };
    }, []);

    // Fetch orders
    const fetchOrders = async () => {
        if (!driver) return;
        try {
            setRefreshing(true);
            const [availRes, myRes] = await Promise.all([
                fetch('/api/orders/available'),
                fetch(`/api/driver/${driver.id}/orders`)
            ]);
            if (availRes.ok) setAvailableOrders(await availRes.json());
            if (myRes.ok) setMyOrders(await myRes.json());
        } catch (error) {
            console.error('Failed to fetch orders:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        if (driver) {
            fetchOrders();
            const interval = setInterval(fetchOrders, 30000);
            return () => clearInterval(interval);
        }
    }, [driver]);

    // Pickup order - auto-starts broadcasting
    const pickupOrder = async (orderId: number) => {
        if (!driver) return;
        try {
            const res = await fetch(`/api/orders/${orderId}/pickup`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ driver_id: driver.id }),
            });
            if (!res.ok) throw new Error((await res.json()).error || 'Failed');
            toast.success('🚀 تم استلام الطلب بنجاح!');
            setActiveTab('my-orders');
            await fetchOrders();
            // Auto-start broadcasting if not already broadcasting
            if (!isBroadcasting) {
                setTimeout(() => startBroadcastingAll(), 1000); // Small delay to ensure orders are updated
            }
        } catch (error: any) {
            toast.error(error.message || 'فشل في استلام الطلب');
        }
    };

    // Mark delivered
    const markDelivered = async (orderId: number, trackingNumber: string) => {
        if (!driver) return;
        try {
            // Broadcasting stops automatically when all orders are delivered
            const res = await fetch(`/api/driver/orders/${orderId}/status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: 'delivered', driver_id: driver.id }),
            });
            if (!res.ok) throw new Error('Failed');
            toast.success('🎉 تم التوصيل بنجاح!');
            fetchOrders();
        } catch (error) {
            toast.error('فشل في تحديث الحالة');
        }
    };

    const handleLogout = () => {
        if (isBroadcasting) stopBroadcasting();
        localStorage.removeItem('driver');
        setLocation('/driver/login');
    };

    const openMaps = (address: string) => {
        window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`, '_blank');
    };

    const callCustomer = (phone: string) => window.location.href = `tel:${phone}`;
    const whatsappCustomer = (phone: string) => window.open(`https://wa.me/2${phone}`, '_blank');

    if (!driver) return null;

    const orders = activeTab === 'available' ? availableOrders : myOrders;
    const todayDeliveries = myOrders.filter(o => o.status === 'delivered').length;

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#003D5C] via-[#00526B] to-[#006B7A] relative overflow-hidden">
            <AnimatedWaves />

            {/* Glowing orbs background */}
            <div className="absolute top-20 left-10 w-64 h-64 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-20 right-10 w-80 h-80 bg-teal-500/20 rounded-full blur-3xl pointer-events-none" />

            {/* Header */}
            <header className="relative z-10 p-4 pb-6">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center justify-between mb-6"
                >
                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <motion.div
                                className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-400 to-teal-500 flex items-center justify-center shadow-xl"
                                whileHover={{ scale: 1.05 }}
                            >
                                <Fish className="w-8 h-8 text-white" />
                            </motion.div>
                            {isBroadcasting && (
                                <motion.div
                                    className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white flex items-center justify-center"
                                    animate={{ scale: [1, 1.2, 1] }}
                                    transition={{ repeat: Infinity, duration: 1.5 }}
                                >
                                    <Radio className="w-3 h-3 text-white" />
                                </motion.div>
                            )}
                        </div>
                        <div>
                            <p className="text-cyan-200 text-sm">مرحباً 👋</p>
                            <h1 className="text-white text-xl font-bold">{driver.name}</h1>
                            <p className="text-cyan-300/60 text-xs flex items-center gap-1">
                                <Sparkles className="w-3 h-3" /> سائق توصيل متميز
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => { setRefreshing(true); fetchOrders(); }}
                            disabled={refreshing}
                            className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center text-white"
                        >
                            <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
                        </motion.button>
                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleLogout}
                            className="w-12 h-12 rounded-xl bg-red-500/20 backdrop-blur-xl border border-red-500/30 flex items-center justify-center text-red-300"
                        >
                            <LogOut className="w-5 h-5" />
                        </motion.button>
                    </div>
                </motion.div>

                {/* Stats Row */}
                <div className="grid grid-cols-3 gap-3 mb-4">
                    <StatCard icon={Package} label="طلبات متاحة" value={availableOrders.length} gradient="from-blue-500 to-indigo-500" />
                    <StatCard icon={Route} label="جاري التوصيل" value={myOrders.filter(o => o.status === 'shipping').length} gradient="from-amber-500 to-orange-500" />
                    <StatCard icon={Star} label="تم اليوم" value={todayDeliveries} gradient="from-emerald-500 to-teal-500" />
                </div>

                {/* Driver Map - Shows all order destinations */}
                {(availableOrders.length > 0 || myOrders.length > 0) && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-4"
                    >
                        <div className="flex items-center gap-2 text-white/80 text-sm mb-2">
                            <Map className="w-4 h-4" />
                            <span>خريطة الطلبات</span>
                            {isBroadcasting && (
                                <span className="flex items-center gap-1 text-green-400 text-xs">
                                    <Radio className="w-3 h-3 animate-pulse" />
                                    بث مباشر ({updateCount})
                                </span>
                            )}
                        </div>
                        <DriverMap
                            orders={[...availableOrders, ...myOrders]}
                            driverLocation={driverLocation}
                        />
                    </motion.div>
                )}

                {/* Tab Switcher */}
                <motion.div
                    className="flex bg-white/10 backdrop-blur-xl rounded-2xl p-1.5 border border-white/20"
                    layout
                >
                    {[
                        { id: 'available', label: 'طلبات متاحة', count: availableOrders.length, icon: Package },
                        { id: 'my-orders', label: 'طلباتي', count: myOrders.length, icon: Truck }
                    ].map((tab) => (
                        <motion.button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as any)}
                            className={`flex-1 relative py-3 px-4 rounded-xl font-medium flex items-center justify-center gap-2 transition-colors ${activeTab === tab.id ? 'text-white' : 'text-white/50'
                                }`}
                            whileTap={{ scale: 0.98 }}
                        >
                            {activeTab === tab.id && (
                                <motion.div
                                    layoutId="activeTab"
                                    className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-teal-500 rounded-xl"
                                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                />
                            )}
                            <span className="relative flex items-center gap-2">
                                <tab.icon className="w-4 h-4" />
                                {tab.label}
                                {tab.count > 0 && (
                                    <span className={`text-xs px-2 py-0.5 rounded-full ${activeTab === tab.id ? 'bg-white/20' : 'bg-white/10'
                                        }`}>
                                        {tab.count}
                                    </span>
                                )}
                            </span>
                        </motion.button>
                    ))}
                </motion.div>
            </header>

            {/* Orders List */}
            <main className="relative z-10 px-4 pb-24">
                <AnimatePresence mode="wait">
                    {loading ? (
                        <motion.div
                            key="loading"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex flex-col items-center justify-center py-20"
                        >
                            <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                className="w-16 h-16 rounded-full border-4 border-white/20 border-t-cyan-400"
                            />
                            <p className="text-white/60 mt-4">جاري التحميل...</p>
                        </motion.div>
                    ) : orders.length === 0 ? (
                        <motion.div
                            key="empty"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="flex flex-col items-center justify-center py-20"
                        >
                            <motion.div
                                animate={{ y: [0, -10, 0] }}
                                transition={{ duration: 2, repeat: Infinity }}
                                className="w-24 h-24 rounded-3xl bg-white/10 backdrop-blur-xl flex items-center justify-center mb-4"
                            >
                                <Waves className="w-12 h-12 text-cyan-300" />
                            </motion.div>
                            <p className="text-white/60 text-lg">
                                {activeTab === 'available' ? 'لا توجد طلبات متاحة حالياً' : 'لا توجد طلبات لديك'}
                            </p>
                            <p className="text-white/40 text-sm mt-1">استرخِ قليلاً 🐟</p>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="orders"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="space-y-4"
                        >
                            {orders.map((order, index) => {
                                const config = statusConfig[order.status] || statusConfig.confirmed;
                                const StatusIcon = config.icon;
                                const isExpanded = expandedOrder === order.id;
                                const isCurrentlyBroadcasting = isBroadcasting && order.status === 'shipping';

                                return (
                                    <motion.div
                                        key={order.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                        className="relative overflow-hidden rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20"
                                    >
                                        {/* Card glow effect */}
                                        <div className={`absolute inset-0 bg-gradient-to-br ${config.gradient} opacity-5 pointer-events-none`} />

                                        {/* Broadcasting indicator */}
                                        {isCurrentlyBroadcasting && (
                                            <motion.div
                                                className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-green-400 via-cyan-400 to-green-400 bg-[length:200%_100%]"
                                                animate={{ backgroundPosition: ['0% 0%', '200% 0%'] }}
                                                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                                            />
                                        )}

                                        {/* Order Header */}
                                        <motion.div
                                            className="p-4 cursor-pointer relative"
                                            onClick={() => setExpandedOrder(isExpanded ? null : order.id)}
                                            whileTap={{ scale: 0.995 }}
                                        >
                                            <div className="flex items-start justify-between mb-3">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${config.gradient} flex items-center justify-center`}>
                                                        <StatusIcon className="w-5 h-5 text-white" />
                                                    </div>
                                                    <div>
                                                        <p className="text-white font-bold text-sm font-mono">{order.tracking_number}</p>
                                                        <p className={`text-xs ${config.color}`}>{config.label}</p>
                                                    </div>
                                                </div>
                                                <div className="text-left">
                                                    <p className="text-white font-bold text-lg">{order.total}</p>
                                                    <p className="text-white/40 text-xs">جنيه</p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2 mb-2">
                                                <User className="w-4 h-4 text-cyan-300" />
                                                <p className="text-white font-medium">{order.customer_name}</p>
                                            </div>

                                            <div className="flex items-start gap-2">
                                                <MapPinned className="w-4 h-4 text-cyan-300 mt-0.5 flex-shrink-0" />
                                                <p className="text-white/60 text-sm line-clamp-1">{order.address_text}</p>
                                            </div>

                                            {/* Scheduled badge */}
                                            {order.scheduled_time && (
                                                <motion.div
                                                    initial={{ opacity: 0, x: -10 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    className="mt-3 inline-flex items-center gap-2 bg-amber-500/20 text-amber-300 px-3 py-1.5 rounded-lg text-xs"
                                                >
                                                    <Timer className="w-3 h-3" />
                                                    موعد: {new Date(order.scheduled_time).toLocaleString('ar-EG')}
                                                </motion.div>
                                            )}

                                            {/* Expand indicator */}
                                            <motion.div
                                                className="absolute left-4 bottom-4"
                                                animate={{ rotate: isExpanded ? 90 : 0 }}
                                            >
                                                <ChevronRight className="w-5 h-5 text-white/40" />
                                            </motion.div>
                                        </motion.div>

                                        {/* Expanded Content */}
                                        <AnimatePresence>
                                            {isExpanded && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: 'auto', opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    transition={{ duration: 0.3 }}
                                                    className="overflow-hidden"
                                                >
                                                    <div className="px-4 pb-4 space-y-3 border-t border-white/10 pt-4">
                                                        {/* Quick Actions */}
                                                        <div className="grid grid-cols-3 gap-2">
                                                            <motion.button
                                                                whileHover={{ scale: 1.02 }}
                                                                whileTap={{ scale: 0.98 }}
                                                                onClick={() => callCustomer(order.customer_phone)}
                                                                className="flex flex-col items-center gap-1 py-3 px-2 bg-green-500/20 text-green-300 rounded-xl"
                                                            >
                                                                <PhoneCall className="w-5 h-5" />
                                                                <span className="text-xs">اتصل</span>
                                                            </motion.button>
                                                            <motion.button
                                                                whileHover={{ scale: 1.02 }}
                                                                whileTap={{ scale: 0.98 }}
                                                                onClick={() => whatsappCustomer(order.customer_phone)}
                                                                className="flex flex-col items-center gap-1 py-3 px-2 bg-emerald-500/20 text-emerald-300 rounded-xl"
                                                            >
                                                                <MessageCircle className="w-5 h-5" />
                                                                <span className="text-xs">واتساب</span>
                                                            </motion.button>
                                                            <motion.button
                                                                whileHover={{ scale: 1.02 }}
                                                                whileTap={{ scale: 0.98 }}
                                                                onClick={() => openMaps(order.address_text)}
                                                                className="flex flex-col items-center gap-1 py-3 px-2 bg-blue-500/20 text-blue-300 rounded-xl"
                                                            >
                                                                <Navigation className="w-5 h-5" />
                                                                <span className="text-xs">خريطة</span>
                                                            </motion.button>
                                                        </div>

                                                        {/* Notes */}
                                                        {order.notes && (
                                                            <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3">
                                                                <p className="text-amber-200 text-sm">
                                                                    <span className="font-bold">ملاحظات:</span> {order.notes}
                                                                </p>
                                                            </div>
                                                        )}

                                                        {/* GPS Broadcasting Section - Only for shipping orders */}
                                                        {activeTab === 'my-orders' && order.status === 'shipping' && (
                                                            <motion.div
                                                                initial={{ opacity: 0, y: 10 }}
                                                                animate={{ opacity: 1, y: 0 }}
                                                                className="bg-gradient-to-r from-cyan-500/10 to-teal-500/10 rounded-xl p-4 border border-cyan-500/20"
                                                            >
                                                                <div className="flex items-center justify-between mb-3">
                                                                    <div className="flex items-center gap-2">
                                                                        <Radio className={`w-5 h-5 ${isCurrentlyBroadcasting ? 'text-green-400' : 'text-cyan-400'}`} />
                                                                        <span className="text-white font-medium">البث المباشر</span>
                                                                    </div>
                                                                    {isCurrentlyBroadcasting && (
                                                                        <motion.div
                                                                            animate={{ opacity: [0.5, 1, 0.5] }}
                                                                            transition={{ duration: 1.5, repeat: Infinity }}
                                                                            className="flex items-center gap-2 text-green-400 text-sm"
                                                                        >
                                                                            <div className="w-2 h-2 bg-green-400 rounded-full" />
                                                                            <span>{updateCount} تحديث</span>
                                                                        </motion.div>
                                                                    )}
                                                                </div>

                                                                {isCurrentlyBroadcasting ? (
                                                                    <Button
                                                                        className="w-full bg-red-500 hover:bg-red-600 text-white"
                                                                        onClick={stopBroadcasting}
                                                                    >
                                                                        <Power className="w-4 h-4 ml-2" />
                                                                        إيقاف البث
                                                                    </Button>
                                                                ) : (
                                                                    <Button
                                                                        className="w-full bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-600 hover:to-teal-600 text-white"
                                                                        onClick={startBroadcastingAll}
                                                                        disabled={isBroadcasting}
                                                                    >
                                                                        <Radio className="w-4 h-4 ml-2" />
                                                                        تفعيل البث المباشر
                                                                    </Button>
                                                                )}
                                                                <p className="text-white/40 text-xs text-center mt-2">
                                                                    سيتمكن العميل من تتبع موقعك مباشرة 🛰️
                                                                </p>
                                                            </motion.div>
                                                        )}

                                                        {/* Main Action Button */}
                                                        {activeTab === 'available' ? (
                                                            <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
                                                                <Button
                                                                    className="w-full py-4 bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-600 hover:to-teal-600 text-white text-lg font-bold rounded-xl shadow-lg shadow-cyan-500/25"
                                                                    onClick={() => pickupOrder(order.id)}
                                                                >
                                                                    <Zap className="w-5 h-5 ml-2" />
                                                                    استلام وتوصيل
                                                                </Button>
                                                            </motion.div>
                                                        ) : order.status === 'shipping' ? (
                                                            <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
                                                                <Button
                                                                    className="w-full py-4 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white text-lg font-bold rounded-xl shadow-lg shadow-green-500/25"
                                                                    onClick={() => markDelivered(order.id, order.tracking_number)}
                                                                >
                                                                    <Check className="w-5 h-5 ml-2" />
                                                                    تم التوصيل 🎉
                                                                </Button>
                                                            </motion.div>
                                                        ) : (
                                                            <div className="text-center py-2">
                                                                <span className={`${config.color} font-medium`}>{config.label}</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </motion.div>
                                );
                            })}
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>

            {/* Bottom Safe Area Gradient */}
            <div className="fixed bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-[#003D5C] to-transparent pointer-events-none z-20" />
        </div>
    );
}
