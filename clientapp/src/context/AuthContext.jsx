
import {
  createContext,
  useContext,
  useState,
  useEffect,
} from 'react';

import {
  login as loginService,
  logout as logoutService,
  getStoredUser,
} from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = getStoredUser();

    if (storedUser?.expiration) {
      const isExpired =
        new Date(storedUser.expiration).getTime() <= Date.now();

      if (!isExpired) {
        setUser({
          ...storedUser,
          phoneNumber: storedUser.phoneNumber || '',
        });
      } else {
        logoutService();
      }
    } else {
      logoutService();
    }

    setLoading(false);
  }, []);

  const login = async (credentials) => {
    const response = await loginService(credentials);

    const loggedInUser = {
      userId: response.userId,
      firstName: response.firstName,
      lastName: response.lastName,
      email: response.email,
      phoneNumber: response.phoneNumber || '',
      role: response.role,
      expiration: response.expiration,
    };

    setUser(loggedInUser);

    return loggedInUser;
  };

  const updateUser = (updatedData) => {
    setUser((currentUser) => {
      if (!currentUser) return currentUser;

      const updatedUser = {
        ...currentUser,
        ...updatedData,
      };

      localStorage.setItem('user', JSON.stringify(updatedUser));

      return updatedUser;
    });
  };

  const logout = () => {
    logoutService();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }

  return context;
}
