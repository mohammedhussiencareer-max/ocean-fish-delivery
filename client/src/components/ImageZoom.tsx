import { useState, useRef, MouseEvent } from 'react';
import { motion } from 'framer-motion';
import { ZoomIn } from 'lucide-react';

interface ImageZoomProps {
    src: string;
    alt: string;
    className?: string;
    objectFit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
}

export default function ImageZoom({ src, alt, className = '', objectFit = 'cover' }: ImageZoomProps) {
    const [isZooming, setIsZooming] = useState(false);
    const [position, setPosition] = useState({ x: 50, y: 50 });
    const containerRef = useRef<HTMLDivElement>(null);

    const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
        if (!containerRef.current) return;

        const rect = containerRef.current.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;

        setPosition({ x, y });
    };

    const handleMouseEnter = () => {
        setIsZooming(true);
    };

    const handleMouseLeave = () => {
        setIsZooming(false);
        setPosition({ x: 50, y: 50 });
    };

    return (
        <div className={`relative overflow-hidden group ${className}`}>
            {/* Main Image Container */}
            <div
                ref={containerRef}
                className="relative cursor-zoom-in overflow-hidden rounded-2xl w-full h-full"
                onMouseMove={handleMouseMove}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
            >
                {/* Base Image */}
                <motion.img
                    src={src}
                    alt={alt}
                    className="w-full h-full transition-transform duration-300"
                    style={{
                        objectFit,
                        transform: isZooming ? 'scale(1.5)' : 'scale(1)',
                        transformOrigin: `${position.x}% ${position.y}%`,
                    }}
                />

                {/* Zoom indicator - shows on hover */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: isZooming ? 0 : 1 }}
                    className="absolute bottom-4 right-4 bg-black/50 backdrop-blur-sm text-white px-3 py-2 rounded-full text-sm flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                    <ZoomIn className="w-4 h-4" />
                    <span className="hidden sm:inline">Hover to zoom</span>
                </motion.div>
            </div>

            {/* Lens effect overlay when zooming */}
            {isZooming && (
                <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                        background: `radial-gradient(circle 100px at ${position.x}% ${position.y}%, transparent 0%, rgba(0,0,0,0.1) 100%)`,
                    }}
                />
            )}
        </div>
    );
}
