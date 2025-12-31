// Animation Components Export
export { AnimatedPage, FadePage } from './AnimatedPage';
export { AnimatedCard, ScaleCard } from './AnimatedCard';
export { AnimatedList, AnimatedGrid } from './AnimatedList';
export { AnimatedCounter, FadeNumber } from './AnimatedCounter';
export { AnimatedModal, AnimatedSlidePanel } from './AnimatedModal';

// Re-export motion for convenience
export { motion, AnimatePresence } from 'framer-motion';

// Common animation variants
export const fadeIn = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
};

export const slideUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -10 },
};

export const slideRight = {
    initial: { opacity: 0, x: -20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 20 },
};

export const scaleIn = {
    initial: { opacity: 0, scale: 0.9 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.9 },
};

// Stagger container for lists
export const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.08,
            delayChildren: 0.1,
        },
    },
};

export const staggerItem = {
    hidden: { opacity: 0, y: 20 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.4,
            ease: [0.25, 0.1, 0.25, 1],
        },
    },
};

// Hover effects
export const hoverScale = {
    whileHover: { scale: 1.02 },
    whileTap: { scale: 0.98 },
};

export const hoverLift = {
    whileHover: { y: -4 },
    whileTap: { scale: 0.98 },
};

// Transition presets
export const smoothTransition = {
    duration: 0.4,
    ease: [0.25, 0.1, 0.25, 1],
};

export const springTransition = {
    type: 'spring',
    damping: 25,
    stiffness: 300,
};

export const fastTransition = {
    duration: 0.15,
    ease: 'easeOut',
};
