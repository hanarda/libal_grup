import { createContext, useState, useContext, useEffect } from 'react';
import { validateStaticCredentials, getStaticUserData } from '../config/staticAuth';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user data exists in localStorage
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    try {
      // First, check if the credentials match the static user
      if (validateStaticCredentials(username, password)) {
        // Authenticate with static user
        const userData = getStaticUserData();
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
        return userData;
      }

      // If static user credentials don't match, try API authentication
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      // Log the response details for debugging
      console.log('Login response status:', response.status);
      
      // If response isn't ok, handle the error
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Invalid username or password');
        }
        
        try {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Login failed');
        } catch (parseError) {
          // If JSON parsing fails, provide a more helpful error
          throw new Error('Invalid username or password');
        }
      }

      // Parse the successful response
      try {
        const data = await response.json();
        setUser(data.user);
        // Store user data in localStorage
        localStorage.setItem('user', JSON.stringify(data.user));
        return data.user;
      } catch (parseError) {
        console.error('Error parsing login response:', parseError);
        throw new Error('Invalid response from server');
      }
    } catch (error) {
      console.error('Login error:', error);
      // If it's a network error and we haven't authenticated with static user, 
      // show a generic error message
      if (error.message.includes('fetch') || error.message.includes('NetworkError')) {
        throw new Error('Invalid username or password');
      }
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('allMails');
    localStorage.removeItem('hiddenMails');
    localStorage.removeItem('orderMails');
  };

  const value = {
    user,
    loading,
    login,
    logout,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext; 