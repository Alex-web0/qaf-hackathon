// Authentication types and interfaces
export interface User {
    id: string;
    name: string;
    email: string;
    avatar?: string;
    subscription?: UserSubscription;
    createdAt: Date;
    lastActiveAt: Date;
}

export interface UserSubscription {
    status: 'free_trial' | 'active' | 'expired' | 'canceled';
    plan: 'free' | 'pro';
    trialEndsAt?: Date;
    renewsAt?: Date;
    canceledAt?: Date;
    amount: number; // in IQD
    currency: 'IQD';
}

export interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface RegisterRequest {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
    agreeToTerms: boolean;
}

export interface AuthResponse {
    user: User;
    token: string;
    refreshToken?: string;
}

export interface AuthContextType {
    authState: AuthState;
    login: (credentials: LoginRequest) => Promise<void>;
    register: (data: RegisterRequest) => Promise<void>;
    logout: () => void;
    refreshAuth: () => Promise<void>;
}

// Storage keys
export const AUTH_STORAGE_KEYS = {
    TOKEN: 'auth_token',
    REFRESH_TOKEN: 'auth_refresh_token',
    USER: 'auth_user'
};

// Default subscription for new users (14-day free trial)
export const getDefaultSubscription = (): UserSubscription => {
    const trialEndsAt = new Date();
    trialEndsAt.setDate(trialEndsAt.getDate() + 14); // 14 days from now

    return {
        status: 'free_trial',
        plan: 'free',
        trialEndsAt,
        amount: 8000,
        currency: 'IQD'
    };
};

// Utility functions
export const getStoredAuth = (): { token: string | null; user: User | null } => {
    try {
        const token = localStorage.getItem(AUTH_STORAGE_KEYS.TOKEN);
        const userStr = localStorage.getItem(AUTH_STORAGE_KEYS.USER);
        const user = userStr ? JSON.parse(userStr) : null;

        // Convert date strings back to Date objects
        if (user) {
            user.createdAt = new Date(user.createdAt);
            user.lastActiveAt = new Date(user.lastActiveAt);
            if (user.subscription?.trialEndsAt) {
                user.subscription.trialEndsAt = new Date(user.subscription.trialEndsAt);
            }
            if (user.subscription?.renewsAt) {
                user.subscription.renewsAt = new Date(user.subscription.renewsAt);
            }
            if (user.subscription?.canceledAt) {
                user.subscription.canceledAt = new Date(user.subscription.canceledAt);
            }
        }

        return { token, user };
    } catch (error) {
        console.error('Error loading stored auth:', error);
        return { token: null, user: null };
    }
};

export const storeAuth = (token: string, user: User): void => {
    try {
        localStorage.setItem(AUTH_STORAGE_KEYS.TOKEN, token);
        localStorage.setItem(AUTH_STORAGE_KEYS.USER, JSON.stringify(user));
    } catch (error) {
        console.error('Error storing auth:', error);
    }
};

export const clearStoredAuth = (): void => {
    try {
        localStorage.removeItem(AUTH_STORAGE_KEYS.TOKEN);
        localStorage.removeItem(AUTH_STORAGE_KEYS.REFRESH_TOKEN);
        localStorage.removeItem(AUTH_STORAGE_KEYS.USER);
    } catch (error) {
        console.error('Error clearing stored auth:', error);
    }
};

export const formatCurrency = (amount: number, currency: string = 'IQD'): string => {
    return `${amount.toLocaleString()} ${currency}`;
};

export const getSubscriptionStatusText = (subscription?: UserSubscription): string => {
    if (!subscription) return 'غير مشترك';

    switch (subscription.status) {
        case 'free_trial':
            return 'تجربة مجانية';
        case 'active':
            return 'مشترك';
        case 'expired':
            return 'منتهي الصلاحية';
        case 'canceled':
            return 'ملغي';
        default:
            return 'غير مشترك';
    }
};

export const getDaysUntilExpiry = (date?: Date): number => {
    if (!date) return 0;
    const now = new Date();
    const diffTime = date.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
};