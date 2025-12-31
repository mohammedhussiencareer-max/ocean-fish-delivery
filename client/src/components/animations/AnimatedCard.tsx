import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface AnimatedCardProps {
    children: ReactNode;
    className?: string;
    delay?: number;
    hover?: boolean;
}

export function AnimatedCard({
    children,
    className = '',
    delay = 0,
    hover = true
}: AnimatedCardProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
                duration: 0.4,
                delay,
                ease: [0.25, 0.1, 0.25, 1],
            }}
            whileHover={hover ? {
                y: -4,
                transition: { duration: 0.2 }
            } : undefined}
            whileTap={hover ? { scale: 0.98 } : undefined}
            className={className}
        >
            {children}
        </motion.div>
    );
}

// Simple scale card for grid items
export function ScaleCard({
    children,
    className = '',
    delay = 0
}: AnimatedCardProps) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
                duration: 0.3,
                delay,
                ease: [0.25, 0.1, 0.25, 1],
            }}
            whileHover={{
                scale: 1.02,
                transition: { duration: 0.2 }
            }}
            whileTap={{ scale: 0.98 }}
            className={className}
        >
            {children}
        </motion.div>
    );
}
