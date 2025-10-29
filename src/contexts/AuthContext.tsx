import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

interface User {
  id: string;
  name: string;
  email: string;
  username?: string;
  phone?: string;
  role: string;
  lastLogin?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => Promise<{success: boolean, message?: string}>;
  updatePassword: (data: {currentPassword: string, newPassword: string}) => Promise<{success: boolean, message?: string}>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing session
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem('token');
        if (token) {
          try {
            // Try to get user data from API
            const response = await authAPI.getUser();
            if (response.success) {
              setUser(response.data);
            } else {
              // If API call fails, use mock data for development
              setUser({
                id: '1',
                name: 'مدير النظام',
                email: 'admin@example.com',
                username: 'admin',
                role: 'admin',
                lastLogin: new Date().toISOString()
              });
            }
          } catch (error) {
            console.error('Failed to get user data:', error);
            // Fallback to mock user data
            setUser({
              id: '1',
              name: 'مدير النظام',
              email: 'admin@example.com',
              username: 'admin',
              role: 'admin',
              lastLogin: new Date().toISOString()
            });
          }
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        localStorage.removeItem('token');
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      // Try to login with API
      try {
        const response = await authAPI.login(username, password);
        if (response.success) {
          localStorage.setItem('token', response.data.token);
          setUser(response.data.user);
          return true;
        }
      } catch (error) {
        console.error('API login failed, using mock login:', error);
      }

      // Fallback to mock login for development
      if (username === 'admin' && password === 'admin123') {
        const mockToken = 'mock-jwt-token-' + Date.now();
        localStorage.setItem('token', mockToken);
        setUser({
          id: '1',
          name: 'مدير النظام',
          email: 'admin@example.com',
          username: 'admin',
          role: 'admin',
          lastLogin: new Date().toISOString()
        });
        return true;
      } else if (username === 'waly' && password === 'admin123') {
        const mockToken = 'mock-jwt-token-' + Date.now();
        localStorage.setItem('token', mockToken);
        setUser({
          id: '2',
          name: 'الوالي',
          email: 'waly@example.com',
          username: 'waly',
          role: 'waly',
          lastLogin: new Date().toISOString()
        });
        return true;
      } else if (username === 'sg' && password === 'admin123') {
        const mockToken = 'mock-jwt-token-' + Date.now();
        localStorage.setItem('token', mockToken);
        setUser({
          id: '3',
          name: 'الأمين العام',
          email: 'sg@example.com',
          username: 'sg',
          role: 'sg',
          lastLogin: new Date().toISOString()
        });
        return true;
      } else if (username === 'daira' && password === 'admin123') {
        const mockToken = 'mock-jwt-token-' + Date.now();
        localStorage.setItem('token', mockToken);
        setUser({
          id: '4',
          name: 'مدير الدائرة',
          email: 'daira@example.com',
          username: 'daira',
          role: 'daira',
          lastLogin: new Date().toISOString()
        });
        return true;
      } else if (username === 'secretariat' && password === 'admin123') {
        const mockToken = 'mock-jwt-token-' + Date.now();
        localStorage.setItem('token', mockToken);
        setUser({
          id: '5',
          name: 'مدير الأمانة العامة',
          email: 'secretariat@example.com',
          username: 'secretariat',
          role: 'secretariat',
          lastLogin: new Date().toISOString()
        });
        return true;
      } else if (username === 'agriculture' && password === 'admin123') {
        const mockToken = 'mock-jwt-token-' + Date.now();
        localStorage.setItem('token', mockToken);
        setUser({
          id: '6',
          name: 'مدير الفلاحة',
          email: 'agriculture@example.com',
          username: 'agriculture',
          role: 'agriculture',
          lastLogin: new Date().toISOString()
        });
        return true;
      } else if (username === 'survey' && password === 'admin123') {
        const mockToken = 'mock-jwt-token-' + Date.now();
        localStorage.setItem('token', mockToken);
        setUser({
          id: '7',
          name: 'مدير مسح الأراضي',
          email: 'survey@example.com',
          username: 'survey',
          role: 'survey',
          lastLogin: new Date().toISOString()
        });
        return true;
      } else if (username === 'properties' && password === 'admin123') {
        const mockToken = 'mock-jwt-token-' + Date.now();
        localStorage.setItem('token', mockToken);
        setUser({
          id: '8',
          name: 'مدير أملاك الدولة',
          email: 'properties@example.com',
          username: 'properties',
          role: 'properties',
          lastLogin: new Date().toISOString()
        });
        return true;
      } else {
        throw new Error('بيانات الاعتماد غير صحيحة');
      }
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const updateProfile = async (data: Partial<User>): Promise<{success: boolean, message?: string}> => {
    try {
      // In a real app, you would call an API endpoint here
      // For now, we'll just update the local state
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      if (user) {
        setUser({
          ...user,
          ...data
        });
      }
      
      return { success: true };
    } catch (error) {
      console.error('Update profile failed:', error);
      return { 
        success: false, 
        message: error instanceof Error ? error.message : 'فشل تحديث الملف الشخصي' 
      };
    }
  };

  const updatePassword = async (data: {currentPassword: string, newPassword: string}): Promise<{success: boolean, message?: string}> => {
    try {
      // In a real app, you would call an API endpoint here
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // For development, check if current password is 'admin123'
      if (data.currentPassword !== 'admin123') {
        return { 
          success: false, 
          message: 'كلمة المرور الحالية غير صحيحة' 
        };
      }
      
      return { success: true };
    } catch (error) {
      console.error('Update password failed:', error);
      return { 
        success: false, 
        message: error instanceof Error ? error.message : 'فشل تحديث كلمة المرور' 
      };
    }
  };

  const value = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
    updateProfile,
    updatePassword
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};