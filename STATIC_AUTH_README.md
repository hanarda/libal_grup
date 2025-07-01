# Static User Authentication

This application now supports static user authentication that works without any database or backend dependencies.

## Quick Start

You can now log in using these credentials:

- **Username**: `admin`
- **Password**: `admin123`

## How It Works

1. **Static Authentication First**: The system first checks if your login credentials match the static user before attempting any API calls.

2. **Fallback to API**: If the static credentials don't match, it falls back to the original API authentication (if your backend is running).

3. **No Dependencies**: The static user authentication works completely offline without requiring any server or database.

4. **Persistent Sessions**: Login state is saved in localStorage, so you'll stay logged in across browser sessions.

## Configuration

### Changing Static User Credentials

Edit the file `src/config/staticAuth.js` to modify:

```javascript
credentials: {
  username: 'your-username',
  password: 'your-password'
}
```

### Disabling Static Authentication

Set `enabled: false` in `src/config/staticAuth.js`:

```javascript
export const STATIC_AUTH_CONFIG = {
  enabled: false,  // Disable static auth
  // ... rest of config
};
```

### Customizing User Data

Modify the `userData` object in the config file to change user information:

```javascript
userData: {
  id: 1,
  username: 'admin',
  name: 'Your Name',
  role: 'admin',
  permissions: ['all']
}
```

## Security Considerations

⚠️ **Important for Production Use:**

1. **Change Default Credentials**: Always change the default username/password before deploying.

2. **Environment Variables**: For production, consider moving credentials to environment variables:
   ```javascript
   username: process.env.REACT_APP_STATIC_USERNAME || 'admin',
   password: process.env.REACT_APP_STATIC_PASSWORD || 'admin123'
   ```

3. **HTTPS Only**: Ensure your application is served over HTTPS in production.

4. **Access Control**: Consider implementing additional access controls based on user roles.

## Development vs Production

- **Development**: Static authentication is perfect for development and testing without backend setup.
- **Production**: Consider using proper authentication with encrypted passwords and secure storage.

## Troubleshooting

### Can't Log In
- Verify you're using the correct username and password from the config file
- Check browser console for any error messages
- Ensure static authentication is enabled in the config

### Want to Use Only API Authentication
- Set `enabled: false` in the static auth config
- Ensure your backend API is running and accessible

## File Structure

```
src/
├── config/
│   └── staticAuth.js          # Static authentication configuration
├── context/
│   └── AuthContext.jsx        # Authentication context with static user support
└── pages/Login/
    └── Login.jsx              # Login component
``` 