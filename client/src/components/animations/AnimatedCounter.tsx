import { motion, useMotionValue, useTransform, animate } from 'framer-motion';
import { useEffect } from 'react';

interface AnimatedCounterProps {
    value: number;
    duration?: number;
    className?: string;
    suffix?: string;
    prefix?: string;
}

export function AnimatedCounter({
    value,
    duration = 1,
    className = '',
    suffix = '',
    prefix = ''
}: AnimatedCounterProps) {
    const count = useMotionValue(0);
    const rounded = useTransform(count, (latest) => {
        if (value >= 1000) {
            return Math.round(latest).toLocaleString();
        }
        return Math.round(latest);
    });

    useEffect(() => {
        const controls = animate(count, value, {
            duration,
            ease: [0.25, 0.1, 0.25, 1],
        });

        return controls.stop;
    }, [value, duration, count]);

    return (
        <motion.span className={className}>
            {prefix}<motion.span>{rounded}</motion.span>{suffix}
        </motion.span>
    );
}

// Simple fade-in number for static display
export function FadeNumber({
    value,
    className = '',
    suffix = '',
    prefix = ''
}: Omit<AnimatedCounterProps, 'duration'>) {
    return (
        <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className={className}
        >
            {prefix}{typeof value === 'number' ? value.toLocaleString() : value}{suffix}
        </motion.span>
    );
}
