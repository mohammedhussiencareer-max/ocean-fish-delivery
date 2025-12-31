import { useState, useEffect, useCallback } from 'react';

// =====================
// TYPES
// =====================

export interface CustomerData {
    name: string;
    phone: string;
    email?: string;
    addresses: SavedAddress[];
    lastUpdated: string;
}

export interface SavedAddress {
    id?: number;
    label?: string;
    address_text: string;
    is_default?: boolean;
}

const STORAGE_KEY = 'ocean_customer';

// =====================
// HOOK
// =====================

export function useCustomerData() {
    const [customerData, setCustomerData] = useState<CustomerData | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Load from localStorage on mount
    useEffect(() => {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored) {
                const parsed = JSON.parse(stored) as CustomerData;
                setCustomerData(parsed);
            }
        } catch (error) {
            console.error('Error loading customer data:', error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Save customer data to localStorage
    const saveCustomerData = useCallback((data: Partial<CustomerData>) => {
        try {
            const existingData = customerData || {
                name: '',
                phone: '',
                addresses: [],
                lastUpdated: new Date().toISOString()
            };

            const updatedData: CustomerData = {
                ...existingData,
                ...data,
                lastUpdated: new Date().toISOString()
            };

            localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedData));
            setCustomerData(updatedData);

            return true;
        } catch (error) {
            console.error('Error saving customer data:', error);
            return false;
        }
    }, [customerData]);

    // Add a new address
    const addAddress = useCallback((address: string, label?: string) => {
        if (!customerData) return false;

        const newAddress: SavedAddress = {
            address_text: address,
            label: label
        };

        // Check if address already exists
        const exists = customerData.addresses.some(
            a => a.address_text.toLowerCase() === address.toLowerCase()
        );

        if (exists) return true;

        const updatedAddresses = [...customerData.addresses, newAddress];
        return saveCustomerData({ addresses: updatedAddresses });
    }, [customerData, saveCustomerData]);

    // Set default address
    const setDefaultAddress = useCallback((addressText: string) => {
        if (!customerData) return false;

        const updatedAddresses = customerData.addresses.map(a => ({
            ...a,
            is_default: a.address_text === addressText
        }));

        return saveCustomerData({ addresses: updatedAddresses });
    }, [customerData, saveCustomerData]);

    // Get default address
    const getDefaultAddress = useCallback(() => {
        if (!customerData || customerData.addresses.length === 0) return null;

        const defaultAddr = customerData.addresses.find(a => a.is_default);
        return defaultAddr || customerData.addresses[0];
    }, [customerData]);

    // Clear all customer data
    const clearCustomerData = useCallback(() => {
        try {
            localStorage.removeItem(STORAGE_KEY);
            setCustomerData(null);
            return true;
        } catch (error) {
            console.error('Error clearing customer data:', error);
            return false;
        }
    }, []);

    // Check if user is returning (has saved data)
    const isReturningUser = !!customerData?.phone;

    return {
        customerData,
        isLoading,
        isReturningUser,
        saveCustomerData,
        addAddress,
        setDefaultAddress,
        getDefaultAddress,
        clearCustomerData
    };
}

// =====================
// UTILITY FUNCTIONS
// =====================

// Quick save after order (called from checkout)
export function saveCustomerAfterOrder(data: {
    name: string;
    phone: string;
    email?: string;
    address: string;
}) {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        const existingData: CustomerData = stored ? JSON.parse(stored) : {
            name: '',
            phone: '',
            addresses: [],
            lastUpdated: ''
        };

        // Add address if not exists
        const addressExists = existingData.addresses.some(
            a => a.address_text.toLowerCase() === data.address.toLowerCase()
        );

        if (!addressExists) {
            existingData.addresses.push({
                address_text: data.address,
                is_default: existingData.addresses.length === 0
            });
        }

        const updatedData: CustomerData = {
            name: data.name,
            phone: data.phone,
            email: data.email || existingData.email,
            addresses: existingData.addresses,
            lastUpdated: new Date().toISOString()
        };

        localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedData));
        return true;
    } catch (error) {
        console.error('Error saving customer after order:', error);
        return false;
    }
}

// Get stored customer phone (for API calls)
export function getStoredCustomerPhone(): string | null {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) return null;
        const data = JSON.parse(stored) as CustomerData;
        return data.phone || null;
    } catch {
        return null;
    }
}
