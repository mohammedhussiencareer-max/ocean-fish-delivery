import { useState, useEffect } from 'react';
import { FishType, allFishTypes as staticFishTypes } from '@/data/fishData';

interface UseFishReturn {
    fishTypes: FishType[];
    loading: boolean;
    error: string | null;
    refreshFish: () => Promise<void>;
    getFishById: (id: string) => FishType | undefined;
}

export function useFish(): UseFishReturn {
    const [fishTypes, setFishTypes] = useState<FishType[]>(staticFishTypes);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchFish = async () => {
        try {
            setLoading(true);
            const res = await fetch('/api/fish');
            if (!res.ok) {
                // If 404/500, fallback to static data
                console.warn('Failed to fetch fish from API, using static data');
                setFishTypes(staticFishTypes);
                return;
            }
            const data = await res.json();

            // Should validate data shape here, but we trust our API for now
            setFishTypes(data);
            setError(null);
        } catch (err) {
            console.error('Error fetching fish:', err);
            // Fallback to static on error
            setFishTypes(staticFishTypes);
            setError('Failed to load live data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFish();
    }, []);

    const getFishById = (id: string) => {
        return fishTypes.find(f => f.id === id);
    };

    return {
        fishTypes,
        loading,
        error,
        refreshFish: fetchFish,
        getFishById
    };
}
