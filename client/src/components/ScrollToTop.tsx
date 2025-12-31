import { useEffect } from 'react';
import { useLocation } from 'wouter';

/**
 * ScrollToTop component - Automatically scrolls to top on route change
 * This fixes the issue where navigating to a new page starts at the bottom
 */
export default function ScrollToTop() {
    const [location] = useLocation();

    useEffect(() => {
        // Scroll to top with smooth behavior
        window.scrollTo({
            top: 0,
            left: 0,
            behavior: 'instant' // Use 'instant' for immediate scroll on navigation
        });
    }, [location]);

    return null; // This component doesn't render anything
}
