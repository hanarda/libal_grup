import express from 'express';
import { pool } from '../db/stajconfig.js';
import sql from 'mssql';

const router = express.Router();

// Login route
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }
    
    await pool.connect();
    
    const query = `
      SELECT 
        [ID], 
        [userName], 
        [Name], 
        [Surname],
        [Departman], 
        [eMail], 
        [isAdmin], 
        [Active]
      FROM [LIBALSYS_NEW].[db_accessadmin].[Users]
      WHERE [userName] = @username AND [Password] = @password AND [Active] = 1
    `;
    
    const result = await pool.request()
      .input('username', sql.NVarChar, username)
      .input('password', sql.NVarChar, password)
      .query(query);
    
    if (result.recordset.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const user = result.recordset[0];
    
    // Don't send password back
    const userResponse = {
      id: user.ID,
      username: user.userName,
      name: user.Name,
      surname: user.Surname,
      department: user.Departman,
      email: user.eMail,
      isAdmin: user.isAdmin
    };
    
    // In a production app, you should use JWT or sessions
    res.json({ 
      message: 'Login successful',
      user: userResponse
    });
  } catch (err) {
    console.error('Error during login:', err);
    res.status(500).json({ error: 'Login failed', details: err.message });
  }
});

// Check if user is authenticated
router.get('/me', async (req, res) => {
  // This is a placeholder. In a real app, you would verify a token or session
  // For now, we'll just return an error as no auth mechanism is implemented yet
  res.status(401).json({ error: 'Not authenticated' });
});

export default router; 