import { useState, useEffect, useCallback } from 'react';

export type NotificationPermission = 'default' | 'granted' | 'denied';

interface NotificationOptions {
    title: string;
    body: string;
    icon?: string;
    badge?: string;
    tag?: string;
    requireInteraction?: boolean;
    onClick?: () => void;
}

interface UseNotificationsReturn {
    permission: NotificationPermission;
    isSupported: boolean;
    requestPermission: () => Promise<NotificationPermission>;
    sendNotification: (options: NotificationOptions) => void;
    sendOrderNotification: (orderId: string, status: string) => void;
}

export function useNotifications(): UseNotificationsReturn {
    const [permission, setPermission] = useState<NotificationPermission>('default');
    const isSupported = typeof window !== 'undefined' && 'Notification' in window;

    // Check permission on mount
    useEffect(() => {
        if (isSupported) {
            setPermission(Notification.permission);
        }
    }, [isSupported]);

    // Request notification permission
    const requestPermission = useCallback(async (): Promise<NotificationPermission> => {
        if (!isSupported) {
            console.warn('Notifications not supported in this browser');
            return 'denied';
        }

        try {
            const result = await Notification.requestPermission();
            setPermission(result);
            return result;
        } catch (error) {
            console.error('Error requesting notification permission:', error);
            return 'denied';
        }
    }, [isSupported]);

    // Send a notification
    const sendNotification = useCallback((options: NotificationOptions) => {
        if (!isSupported || permission !== 'granted') {
            console.warn('Cannot send notification: permission not granted');
            return;
        }

        const notification = new Notification(options.title, {
            body: options.body,
            icon: options.icon || '/images/logo.png',
            badge: options.badge || '/images/logo.png',
            tag: options.tag,
            requireInteraction: options.requireInteraction || false,
        });

        if (options.onClick) {
            notification.onclick = () => {
                window.focus();
                options.onClick?.();
                notification.close();
            };
        }

        // Auto-close after 5 seconds
        setTimeout(() => notification.close(), 5000);
    }, [isSupported, permission]);

    // Send order status notification
    const sendOrderNotification = useCallback((orderId: string, status: string) => {
        const statusMessages: Record<string, { title: string; body: string }> = {
            confirmed: {
                title: '✅ تم تأكيد طلبك!',
                body: `طلبك رقم ${orderId} تم تأكيده وجاري تحضيره الآن.`,
            },
            preparing: {
                title: '👨‍🍳 جاري تحضير طلبك',
                body: `طلبك رقم ${orderId} في المطبخ الآن. الوقت المتوقع: 45-60 دقيقة.`,
            },
            shipping: {
                title: '🚚 طلبك في الطريق!',
                body: `طلبك رقم ${orderId} خرج للتوصيل. الوقت المتوقع: 30-45 دقيقة.`,
            },
            delivered: {
                title: '🎉 تم التوصيل!',
                body: `طلبك رقم ${orderId} وصل. بالعافية!`,
            },
        };

        const message = statusMessages[status];
        if (message) {
            sendNotification({
                ...message,
                tag: `order-${orderId}`,
                onClick: () => {
                    window.location.href = '/track';
                },
            });
        }
    }, [sendNotification]);

    return {
        permission,
        isSupported,
        requestPermission,
        sendNotification,
        sendOrderNotification,
    };
}

// Simple hook to check if user has opted in
export function useNotificationOptIn() {
    const [hasOptedIn, setHasOptedIn] = useState(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('notifications-opted-in') === 'true';
        }
        return false;
    });

    const optIn = useCallback(() => {
        localStorage.setItem('notifications-opted-in', 'true');
        setHasOptedIn(true);
    }, []);

    const optOut = useCallback(() => {
        localStorage.setItem('notifications-opted-in', 'false');
        setHasOptedIn(false);
    }, []);

    return { hasOptedIn, optIn, optOut };
}
