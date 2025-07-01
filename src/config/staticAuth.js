// Static Authentication Configuration
// For production, consider using environment variables or a more secure method

export const STATIC_AUTH_CONFIG = {
  // Enable/disable static authentication
  enabled: true,
  
  // Static user credentials
  credentials: {
    username: 'admin',
    password: 'admin123'
  },
  
  // User data returned after successful authentication
  userData: {
    id: 1,
    username: 'admin',
    name: 'Administrator',
    role: 'admin',
    permissions: ['all'],
    loginType: 'static' // Identifier for static login
  }
};

// Helper function to validate static credentials
export const validateStaticCredentials = (username, password) => {
  if (!STATIC_AUTH_CONFIG.enabled) {
    return false;
  }
  
  return (
    username === STATIC_AUTH_CONFIG.credentials.username &&
    password === STATIC_AUTH_CONFIG.credentials.password
  );
};

// Helper function to get static user data
export const getStaticUserData = () => {
  return STATIC_AUTH_CONFIG.userData;
}; 