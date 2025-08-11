// contexts/AuthContext.tsx
'use client';

import React, {
    createContext,
    useContext,
    useEffect,
    useState,
    useCallback,
    ReactNode,
} from 'react';
import Cookies from 'js-cookie';
import { toast } from 'react-hot-toast';
import apiClient from '@/lib/apiClient';

interface User {
    id: string;
    email: string;
    name: string;
    role?: string;
    photo_url?: string;
}

interface LoginResponse {
    user: User;
    token: string;
}

interface AuthContextType {
    user: User | null;
    token: string | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<LoginResponse>;
    logout: () => Promise<void>;
    isAuthenticated: boolean;
}

interface AuthProviderProps {
    children: ReactNode;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

// Cookie configuration
const COOKIE_OPTIONS = {
    expires: 7,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict' as const,
};

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [loading, setLoading] = useState<boolean>(true);

    // Clear auth data and cookies
    const clearAuth = useCallback(() => {
        setUser(null);
        setToken(null);
        Cookies.remove('auth_token');
        Cookies.remove('auth_user');
    }, []);

    // Initialize from cookies on mount
    useEffect(() => {
        const initializeAuth = () => {
            try {
                const storedToken = Cookies.get('auth_token');
                const storedUser = Cookies.get('auth_user');

                if (storedToken && storedUser) {
                    setToken(storedToken);
                    try {
                        const parsedUser: User = JSON.parse(storedUser);
                        setUser(parsedUser);
                    } catch (parseError) {
                        console.error('Failed to parse stored user:', parseError);
                        clearAuth();
                    }
                }
            } catch (error) {
                console.error('Failed to initialize auth:', error);
                clearAuth();
            } finally {
                setLoading(false);
            }
        };

        initializeAuth();
    }, [clearAuth]);

    // ✅ Fixed return type: now properly returns LoginResponse
    const login = async (email: string, password: string): Promise<LoginResponse> => {
        try {
            setLoading(true);
            const response = await apiClient.post<{ data: LoginResponse }>('v1/auth/login', {
                email,
                password,
            });

            const loginData = response.data?.data;
            if (!loginData || !loginData.token || !loginData.user) {
                throw new Error('Invalid response format');
            }

            const { user: userData, token: authToken } = loginData;

            setUser(userData);
            setToken(authToken);

            Cookies.set('auth_token', authToken, COOKIE_OPTIONS);
            Cookies.set('auth_user', JSON.stringify(userData), COOKIE_OPTIONS);

            // toast.success('Login successful!');
            return loginData;
        } catch (error: any) {
            console.error('Login failed:', error);
            const errorMessage = error.response?.data?.message || error.message || 'Login failed';
            toast.error(errorMessage);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const logout = async (): Promise<void> => {
        try {
            if (token) {
                await apiClient.post(
                    '/v1/user/auth/logout',
                    {},
                    {
                        headers: { Authorization: `Bearer ${token}` },
                    }
                );
            }
        } catch (error) {
            console.error('Logout API call failed:', error);
        } finally {
            clearAuth();
            toast.success('Logged out successfully');
        }
    };

    const value: AuthContextType = {
        user,
        token,
        loading,
        login,
        logout,
        isAuthenticated: !!user && !!token,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
