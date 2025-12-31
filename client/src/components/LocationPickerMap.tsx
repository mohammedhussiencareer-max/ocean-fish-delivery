import { useState, useCallback, memo, useEffect, useRef } from 'react';
import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';
import { Navigation, Loader2 } from 'lucide-react';
import { Button } from './ui/button';

// Map container style
const mapContainerStyle = {
    width: '100%',
    height: '100%'
};

// Map options
const mapOptions: google.maps.MapOptions = {
    disableDefaultUI: true,
    zoomControl: true,
    clickableIcons: false,
    styles: [
        {
            featureType: 'poi',
            elementType: 'labels',
            stylers: [{ visibility: 'off' }]
        }
    ]
};

interface LocationPickerMapProps {
    onLocationSelect: (lat: number, lng: number) => void;
    initialLat?: number;
    initialLng?: number;
    isArabic?: boolean;
    autoLocate?: boolean; // Auto-detect location on mount
}

function LocationPickerMapComponent({
    onLocationSelect,
    initialLat = 31.2001,
    initialLng = 29.9187,
    isArabic = false,
    autoLocate = true // Auto-detect location by default
}: LocationPickerMapProps) {
    const { isLoaded, loadError } = useJsApiLoader({
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
        id: 'google-map-script'
    });

    const [position, setPosition] = useState({ lat: initialLat, lng: initialLng });
    const [isLoadingLocation, setIsLoadingLocation] = useState(false);
    const [map, setMap] = useState<google.maps.Map | null>(null);
    const [locationDetected, setLocationDetected] = useState(false);
    const autoLocateAttempted = useRef(false);

    const onLoad = useCallback((map: google.maps.Map) => {
        setMap(map);
    }, []);

    const onUnmount = useCallback(() => {
        setMap(null);
    }, []);

    const handleMapClick = useCallback((e: google.maps.MapMouseEvent) => {
        if (e.latLng) {
            const lat = e.latLng.lat();
            const lng = e.latLng.lng();
            setPosition({ lat, lng });
            onLocationSelect(lat, lng);
            setLocationDetected(true);
        }
    }, [onLocationSelect]);

    const handleMarkerDragEnd = useCallback((e: google.maps.MapMouseEvent) => {
        if (e.latLng) {
            const lat = e.latLng.lat();
            const lng = e.latLng.lng();
            setPosition({ lat, lng });
            onLocationSelect(lat, lng);
            setLocationDetected(true);
        }
    }, [onLocationSelect]);

    const getCurrentLocation = useCallback(() => {
        setIsLoadingLocation(true);
        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    const newPos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
                    setPosition(newPos);
                    onLocationSelect(newPos.lat, newPos.lng);
                    map?.panTo(newPos);
                    map?.setZoom(15);
                    setIsLoadingLocation(false);
                    setLocationDetected(true);
                },
                (error) => {
                    console.error("Error getting location", error);
                    setIsLoadingLocation(false);
                },
                { enableHighAccuracy: true, timeout: 10000 }
            );
        } else {
            setIsLoadingLocation(false);
        }
    }, [map, onLocationSelect]);

    // Auto-detect location when map loads
    useEffect(() => {
        if (autoLocate && isLoaded && map && !autoLocateAttempted.current) {
            autoLocateAttempted.current = true;
            // Call onLocationSelect with initial position immediately 
            // (so we have fallback coords even if GPS fails)
            onLocationSelect(position.lat, position.lng);

            // Small delay to ensure map is fully ready
            const timer = setTimeout(() => {
                getCurrentLocation();
            }, 500);
            return () => clearTimeout(timer);
        }
    }, [autoLocate, isLoaded, map, getCurrentLocation, position.lat, position.lng, onLocationSelect]);

    // Sync position when parent passes new coordinates (e.g., from "Get My Location" button)
    useEffect(() => {
        if (initialLat && initialLng && (initialLat !== position.lat || initialLng !== position.lng)) {
            const newPos = { lat: initialLat, lng: initialLng };
            setPosition(newPos);
            map?.panTo(newPos);
            map?.setZoom(15);
            setLocationDetected(true);
        }
    }, [initialLat, initialLng]);

    if (loadError) {
        return (
            <div className="relative w-full h-[300px] rounded-xl overflow-hidden border-2 border-red-500/20 flex items-center justify-center bg-muted">
                <p className="text-muted-foreground">Failed to load map</p>
            </div>
        );
    }

    if (!isLoaded) {
        return (
            <div className="relative w-full h-[300px] rounded-xl overflow-hidden border-2 border-primary/20 flex items-center justify-center bg-muted animate-pulse">
                <div className="flex items-center gap-2 text-muted-foreground">
                    <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                    <span>{isArabic ? 'جاري تحميل الخريطة...' : 'Loading map...'}</span>
                </div>
            </div>
        );
    }

    return (
        <div className="relative w-full h-[300px] rounded-xl overflow-hidden border-2 border-primary/20 shadow-inner group">
            <GoogleMap
                mapContainerStyle={mapContainerStyle}
                center={position}
                zoom={13}
                onLoad={onLoad}
                onUnmount={onUnmount}
                onClick={handleMapClick}
                options={mapOptions}
            >
                <Marker
                    position={position}
                    draggable={true}
                    onDragEnd={handleMarkerDragEnd}
                    animation={google.maps.Animation.DROP}
                    icon={{
                        path: 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z',
                        fillColor: '#0891B2',
                        fillOpacity: 1,
                        strokeWeight: 2,
                        strokeColor: '#FFFFFF',
                        scale: 1.8,
                        anchor: new google.maps.Point(12, 24)
                    }}
                />
            </GoogleMap>

            {/* Locate Me Button */}
            <Button
                variant="secondary"
                size="icon"
                onClick={getCurrentLocation}
                disabled={isLoadingLocation}
                className="absolute bottom-4 right-4 z-[1000] shadow-lg rounded-full w-12 h-12 bg-white/90 hover:bg-white text-primary backdrop-blur-sm border border-border/50"
                title={isArabic ? 'تحديد موقعي' : 'Locate Me'}
            >
                <Navigation className={`w-6 h-6 ${isLoadingLocation ? 'animate-spin' : ''}`} />
            </Button>

            {/* Instruction Overlay */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] bg-black/70 text-white px-4 py-1.5 rounded-full text-xs font-medium pointer-events-none backdrop-blur-sm">
                {isArabic ? 'اضغط أو اسحب الدبوس لتحديد موقعك' : 'Tap or drag pin to adjust location'}
            </div>

            {/* Google Maps Attribution */}
            <div className="absolute bottom-1 left-1 z-[1000] text-[10px] text-gray-500">
                Powered by Google Maps
            </div>
        </div>
    );
}

export default memo(LocationPickerMapComponent);
