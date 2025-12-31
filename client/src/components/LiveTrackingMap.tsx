import { useEffect, useState, useRef, useCallback, memo, useMemo } from 'react';
import { GoogleMap, useJsApiLoader, Marker, InfoWindow } from '@react-google-maps/api';
import { Truck, Store, MapPin } from 'lucide-react';

// Map container style
const mapContainerStyle = {
    width: '100%',
    height: '100%'
};

// Map options for a clean look
const mapOptions: google.maps.MapOptions = {
    disableDefaultUI: true,
    zoomControl: true,
    styles: [
        {
            featureType: 'poi',
            elementType: 'labels',
            stylers: [{ visibility: 'off' }]
        },
        {
            featureType: 'transit',
            elementType: 'labels',
            stylers: [{ visibility: 'off' }]
        }
    ]
};

// Custom marker SVG paths
const createMarkerIcon = (color: string, scale: number = 1) => ({
    path: 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z',
    fillColor: color,
    fillOpacity: 1,
    strokeWeight: 2,
    strokeColor: '#FFFFFF',
    scale: scale,
    anchor: new google.maps.Point(12, 24)
});

// Truck marker icon
const createTruckIcon = () => ({
    path: 'M18 18.5c.83 0 1.5-.67 1.5-1.5s-.67-1.5-1.5-1.5-1.5.67-1.5 1.5.67 1.5 1.5 1.5zm1.5-9H17V12h4.46L19.5 9.5zM6 18.5c.83 0 1.5-.67 1.5-1.5s-.67-1.5-1.5-1.5-1.5.67-1.5 1.5.67 1.5 1.5 1.5zM20 8l3 4v5h-2c0 1.66-1.34 3-3 3s-3-1.34-3-3H9c0 1.66-1.34 3-3 3s-3-1.34-3-3H1V6c0-1.11.89-2 2-2h14v4h3z',
    fillColor: '#F59E0B',
    fillOpacity: 1,
    strokeWeight: 2,
    strokeColor: '#FFFFFF',
    scale: 1.5,
    anchor: new google.maps.Point(12, 12)
});

interface LiveTrackingMapProps {
    status: string;
    liveLocation?: { lat: number; lng: number } | null;
    customerCoords?: { lat: number; lng: number } | null;
}

function LiveTrackingMapComponent({ status, liveLocation, customerCoords }: LiveTrackingMapProps) {
    const { isLoaded, loadError } = useJsApiLoader({
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
        id: 'google-map-script'
    });

    // Locations - memoized to prevent infinite re-renders
    const storeLocation = useMemo(() => ({ lat: 31.2001, lng: 29.9187 }), []); // Alexandria
    const customerLocation = useMemo(() =>
        customerCoords || { lat: 31.2156, lng: 29.9553 }, // Default Sidi Gaber
        [customerCoords?.lat, customerCoords?.lng]
    );

    // Driver position state
    const [driverPos, setDriverPos] = useState(storeLocation);
    const [selectedMarker, setSelectedMarker] = useState<string | null>(null);
    const mapRef = useRef<google.maps.Map | null>(null);
    const requestRef = useRef<number | undefined>(undefined);
    const startTimeRef = useRef<number | undefined>(undefined);

    // Callback when map loads
    const onLoad = useCallback((map: google.maps.Map) => {
        mapRef.current = map;
        // Fit bounds to show all markers
        const bounds = new google.maps.LatLngBounds();
        bounds.extend(storeLocation);
        bounds.extend(customerLocation);
        map.fitBounds(bounds, { top: 50, right: 50, bottom: 50, left: 50 });
    }, [customerLocation]);

    const onUnmount = useCallback(() => {
        mapRef.current = null;
    }, []);

    // Use live location if available
    useEffect(() => {
        if (liveLocation) {
            setDriverPos({ lat: liveLocation.lat, lng: liveLocation.lng });
            // Pan map to follow driver
            if (mapRef.current) {
                mapRef.current.panTo({ lat: liveLocation.lat, lng: liveLocation.lng });
            }
        }
    }, [liveLocation]);

    // Animation effect (only runs if no live location)
    useEffect(() => {
        if (liveLocation) return;

        if (status === 'received' || status === 'preparing' || status === 'pending' || status === 'confirmed') {
            setDriverPos(storeLocation);
            return;
        }

        if (status === 'delivered') {
            setDriverPos(customerLocation);
            return;
        }

        // Simulate "On the Way" movement
        const animate = (time: number) => {
            if (!startTimeRef.current) startTimeRef.current = time;
            const progress = (time - startTimeRef.current) / 20000; // 20 seconds

            if (progress < 1) {
                const lat = storeLocation.lat + (customerLocation.lat - storeLocation.lat) * progress;
                const lng = storeLocation.lng + (customerLocation.lng - storeLocation.lng) * progress;
                setDriverPos({ lat, lng });
                requestRef.current = requestAnimationFrame(animate);
            } else {
                setDriverPos(customerLocation);
            }
        };

        if (status === 'shipping') {
            requestRef.current = requestAnimationFrame(animate);
        }

        return () => {
            if (requestRef.current) cancelAnimationFrame(requestRef.current);
        };
    }, [status, liveLocation, customerLocation]);

    if (loadError) {
        return (
            <div className="w-full h-80 rounded-2xl overflow-hidden shadow-inner border border-border flex items-center justify-center bg-muted">
                <p className="text-muted-foreground">Failed to load map</p>
            </div>
        );
    }

    if (!isLoaded) {
        return (
            <div className="w-full h-80 rounded-2xl overflow-hidden shadow-inner border border-border flex items-center justify-center bg-muted animate-pulse">
                <div className="flex items-center gap-2 text-muted-foreground">
                    <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                    <span>Loading map...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full h-80 rounded-2xl overflow-hidden shadow-inner border border-border relative z-0">
            <GoogleMap
                mapContainerStyle={mapContainerStyle}
                center={storeLocation}
                zoom={13}
                onLoad={onLoad}
                onUnmount={onUnmount}
                options={mapOptions}
            >
                {/* Store Marker */}
                <Marker
                    position={storeLocation}
                    icon={createMarkerIcon('#0891B2', 1.5)}
                    onClick={() => setSelectedMarker('store')}
                />
                {selectedMarker === 'store' && (
                    <InfoWindow
                        position={storeLocation}
                        onCloseClick={() => setSelectedMarker(null)}
                    >
                        <div className="font-bold text-cyan-600">🐟 Ocean Fish Store</div>
                    </InfoWindow>
                )}

                {/* Customer Marker */}
                <Marker
                    position={customerLocation}
                    icon={createMarkerIcon('#10B981', 1.5)}
                    onClick={() => setSelectedMarker('customer')}
                />
                {selectedMarker === 'customer' && (
                    <InfoWindow
                        position={customerLocation}
                        onCloseClick={() => setSelectedMarker(null)}
                    >
                        <div className="font-bold text-green-600">🏠 Delivery Location</div>
                    </InfoWindow>
                )}

                {/* Driver Marker */}
                {(status === 'shipping' || status === 'delivered') && (
                    <>
                        <Marker
                            position={driverPos}
                            icon={createTruckIcon()}
                            onClick={() => setSelectedMarker('driver')}
                            zIndex={1000}
                        />
                        {selectedMarker === 'driver' && (
                            <InfoWindow
                                position={driverPos}
                                onCloseClick={() => setSelectedMarker(null)}
                            >
                                <div className="font-bold text-orange-500">🛵 Your Driver</div>
                            </InfoWindow>
                        )}
                    </>
                )}
            </GoogleMap>

            {/* Status Overlay */}
            <div className="absolute top-4 right-4 z-[1000] bg-white/90 dark:bg-black/80 backdrop-blur-md px-4 py-2 rounded-full shadow-lg border border-border flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full animate-pulse ${status === 'shipping' ? 'bg-green-500' : 'bg-yellow-500'}`} />
                <span className="text-sm font-bold">
                    {status === 'shipping' ? (liveLocation ? 'Live GPS' : 'Simulating...') : 'Waiting...'}
                </span>
            </div>

            {/* Google Maps Attribution */}
            <div className="absolute bottom-1 left-1 z-[1000] text-[10px] text-gray-500 dark:text-gray-400">
                Powered by Google Maps
            </div>
        </div>
    );
}

export default memo(LiveTrackingMapComponent);
