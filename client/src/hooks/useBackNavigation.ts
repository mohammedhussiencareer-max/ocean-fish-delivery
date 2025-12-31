import { useEffect } from 'react';
import { useLocation } from 'wouter';

/**
 * useBackNavigation - Ensures browser back button navigates properly within the app
 * 
 * This hook prevents the back button from closing the entire app when the user
 * enters directly on a non-home page (e.g., from a shared link).
 * 
 * @param fallbackPath - The path to navigate to when back button is pressed and there's no history
 */
export function useBackNavigation(fallbackPath: string = '/') {
    const [location, setLocation] = useLocation();

    useEffect(() => {
        // Only apply on non-home pages
        if (location === '/' || location === '/menu') return;

        // Check if there's a previous entry in history
        const hasHistory = window.history.state?.idx > 0;

        if (!hasHistory) {
            // Replace current entry with one that has a fallback
            window.history.replaceState(
                { ...window.history.state, fallbackPath },
                '',
                window.location.href
            );
        }

        const handlePopState = (event: PopStateEvent) => {
            // If user is trying to go back and there's no real history,
            // navigate to the fallback path instead
            if (!event.state || event.state?.idx === 0) {
                event.preventDefault();
                // Push the fallback path to prevent closing the app
                setLocation(fallbackPath);
            }
        };

        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, [location, fallbackPath, setLocation]);
}

/**
 * SafeBackButton - Use this instead of window.history.back()
 * Navigates back in history or to fallback path
 */
export function useSafeBack(fallbackPath: string = '/menu') {
    const [, setLocation] = useLocation();

    return () => {
        // Check if we can go back in history
        if (window.history.state?.idx > 0) {
            window.history.back();
        } else {
            // Navigate to fallback instead of closing the app
            setLocation(fallbackPath);
        }
    };
}
