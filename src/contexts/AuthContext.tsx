import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import type {
    AuthState,
    AuthContextType,
    LoginRequest,
    RegisterRequest,
    User
} from '../types/auth';
import {
    getStoredAuth,
    storeAuth,
    clearStoredAuth,
    getDefaultSubscription
} from '../types/auth';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [authState, setAuthState] = useState<AuthState>({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: true
    });

    // Load stored auth on mount
    useEffect(() => {
        const { token, user } = getStoredAuth();
        setAuthState({
            user,
            token,
            isAuthenticated: !!token && !!user,
            isLoading: false
        });
    }, []);

    const login = async (credentials: LoginRequest): Promise<void> => {
        setAuthState(prev => ({ ...prev, isLoading: true }));

        try {
            // Mock API call - replace with real API
            await new Promise(resolve => setTimeout(resolve, 1000));

            if (credentials.email === 'demo@example.com' && credentials.password === 'password') {
                const mockUser: User = {
                    id: 'user-1',
                    name: 'مستخدم تجريبي',
                    email: credentials.email,
                    subscription: getDefaultSubscription(),
                    createdAt: new Date(),
                    lastActiveAt: new Date()
                };

                const token = 'mock-jwt-token';

                storeAuth(token, mockUser);
                setAuthState({
                    user: mockUser,
                    token,
                    isAuthenticated: true,
                    isLoading: false
                });
            } else {
                throw new Error('بيانات الدخول غير صحيحة');
            }
        } catch (error) {
            setAuthState(prev => ({ ...prev, isLoading: false }));
            throw error;
        }
    };

    const register = async (data: RegisterRequest): Promise<void> => {
        setAuthState(prev => ({ ...prev, isLoading: true }));

        try {
            // Validation
            if (data.password !== data.confirmPassword) {
                throw new Error('كلمات المرور غير متطابقة');
            }

            if (!data.agreeToTerms) {
                throw new Error('يجب الموافقة على الشروط والأحكام');
            }

            // Mock API call - replace with real API
            await new Promise(resolve => setTimeout(resolve, 1000));

            const mockUser: User = {
                id: `user-${Date.now()}`,
                name: data.name,
                email: data.email,
                subscription: getDefaultSubscription(),
                createdAt: new Date(),
                lastActiveAt: new Date()
            };

            const token = 'mock-jwt-token-new';

            storeAuth(token, mockUser);
            setAuthState({
                user: mockUser,
                token,
                isAuthenticated: true,
                isLoading: false
            });
        } catch (error) {
            setAuthState(prev => ({ ...prev, isLoading: false }));
            throw error;
        }
    };

    const logout = (): void => {
        clearStoredAuth();
        setAuthState({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false
        });
    };

    const refreshAuth = async (): Promise<void> => {
        // Mock refresh - in real app, use refresh token
        const { token, user } = getStoredAuth();
        if (token && user) {
            setAuthState({
                user,
                token,
                isAuthenticated: true,
                isLoading: false
            });
        }
    };

    const contextValue: AuthContextType = {
        authState,
        login,
        register,
        logout,
        refreshAuth
    };

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};