import { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';

interface User {
    id: number;
    name: string;
    role: string;
    phone: string;
}

interface AdminContextType {
    isAuthenticated: boolean;
    user: User | null;
    accessToken: string | null;
    login: (phone: string, password: string) => Promise<{ success: boolean; error?: string }>;
    logout: () => Promise<void>;
    refreshAuth: () => Promise<boolean>;
    getAuthHeaders: () => Record<string, string>;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

const API_BASE = '/api/admin';

export function AdminProvider({ children }: { children: ReactNode }) {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState<User | null>(null);
    const [accessToken, setAccessToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Get auth headers for API calls
    const getAuthHeaders = useCallback((): Record<string, string> => {
        if (accessToken) {
            return { Authorization: `Bearer ${accessToken}` };
        }
        return {};
    }, [accessToken]);

    // Refresh access token using refresh token cookie
    const refreshAuth = useCallback(async (): Promise<boolean> => {
        try {
            const response = await fetch(`${API_BASE}/refresh`, {
                method: 'POST',
                credentials: 'include', // Include cookies
            });

            if (response.ok) {
                const data = await response.json();
                setAccessToken(data.accessToken);

                // Get user info
                const meResponse = await fetch(`${API_BASE}/me`, {
                    headers: { Authorization: `Bearer ${data.accessToken}` },
                });

                if (meResponse.ok) {
                    const meData = await meResponse.json();
                    setUser(meData.user);
                    setIsAuthenticated(true);
                    return true;
                }
            }
        } catch (error) {
            console.error('Token refresh failed:', error);
        }

        setIsAuthenticated(false);
        setUser(null);
        setAccessToken(null);
        return false;
    }, []);

    // Check auth status on mount
    useEffect(() => {
        const checkAuth = async () => {
            // Check if we have a stored token
            const storedToken = localStorage.getItem('accessToken');
            if (storedToken) {
                setAccessToken(storedToken);

                // Verify the token
                try {
                    const response = await fetch(`${API_BASE}/me`, {
                        headers: { Authorization: `Bearer ${storedToken}` },
                    });

                    if (response.ok) {
                        const data = await response.json();
                        setUser(data.user);
                        setIsAuthenticated(true);
                    } else {
                        // Token invalid, try refresh
                        await refreshAuth();
                    }
                } catch {
                    localStorage.removeItem('accessToken');
                }
            }
            setIsLoading(false);
        };

        checkAuth();
    }, [refreshAuth]);

    // Auto-refresh token every 14 minutes (token expires in 15)
    useEffect(() => {
        if (!isAuthenticated) return;

        const interval = setInterval(() => {
            refreshAuth();
        }, 14 * 60 * 1000); // 14 minutes

        return () => clearInterval(interval);
    }, [isAuthenticated, refreshAuth]);

    const login = async (phone: string, password: string): Promise<{ success: boolean; error?: string }> => {
        try {
            const response = await fetch(`${API_BASE}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include', // Include cookies for refresh token
                body: JSON.stringify({ phone, password }),
            });

            const data = await response.json();

            if (response.ok && data.success) {
                setAccessToken(data.accessToken);
                setUser(data.user);
                setIsAuthenticated(true);
                localStorage.setItem('accessToken', data.accessToken);
                return { success: true };
            }

            return {
                success: false,
                error: data.error_ar || data.error || 'Login failed'
            };
        } catch (error) {
            console.error('Login error:', error);
            return { success: false, error: 'Network error' };
        }
    };

    const logout = async () => {
        try {
            await fetch(`${API_BASE}/logout`, {
                method: 'POST',
                headers: getAuthHeaders(),
                credentials: 'include',
            });
        } catch (error) {
            console.error('Logout error:', error);
        }

        setIsAuthenticated(false);
        setUser(null);
        setAccessToken(null);
        localStorage.removeItem('accessToken');
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <AdminContext.Provider value={{
            isAuthenticated,
            user,
            accessToken,
            login,
            logout,
            refreshAuth,
            getAuthHeaders
        }}>
            {children}
        </AdminContext.Provider>
    );
}

export function useAdmin() {
    const context = useContext(AdminContext);
    if (context === undefined) {
        throw new Error('useAdmin must be used within an AdminProvider');
    }
    return context;
}

