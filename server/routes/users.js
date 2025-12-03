import express from 'express';
import { pool } from '../db/stajconfig.js';
import sql from 'mssql'; // Import sql object for types

const router = express.Router();

// ==============================================
// User Routes
// ==============================================

// Get all users
router.get('/', async (req, res) => {
  try {
    await pool.connect();
    
    const query = `
      SELECT 
        [ID], 
        [userName], 
        [Name], 
        [Surname], 
        -- [Password], -- Don't send passwords to client
        [Departman], 
        [eMail], 
        [Phone], 
        [isAdmin], 
        [Active], 
        [Birthday], 
        [updateDate], 
        [updateBy]
      FROM [LIBALSYS_NEW].[db_accessadmin].[Users]
    `;
    
    const result = await pool.request().query(query);
    
    res.json(result.recordset);
  } catch (err) {
    console.error('Error fetching users:', err);
    res.status(500).json({ error: 'Failed to fetch users', details: err.message });
  }
});

// Get a user by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const parsedId = parseInt(id, 10);
    
    if (isNaN(parsedId)) {
      return res.status(400).json({ error: 'Invalid user ID format' });
    }
    
    await pool.connect();
    
    const query = `
      SELECT 
        [ID], 
        [userName], 
        [Name], 
        [Surname], 
        -- [Password], -- Don't send passwords to client
        [Departman], 
        [eMail], 
        [Phone], 
        [isAdmin], 
        [Active], 
        [Birthday], 
        [updateDate], 
        [updateBy]
      FROM [LIBALSYS_NEW].[db_accessadmin].[Users]
      WHERE ID = @id
    `;
    
    const result = await pool.request()
      .input('id', sql.Int, parsedId)
      .query(query);
    
    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(result.recordset[0]);
  } catch (err) {
    console.error('Error fetching user:', err);
    res.status(500).json({ error: 'Failed to fetch user', details: err.message });
  }
});

// Create a new user
router.post('/', async (req, res) => {
  try {
    const { 
      userName, 
      Name, 
      Surname, 
      Password, 
      Departman, 
      eMail, 
      Phone, 
      isAdmin = 0, 
      Active = 1, 
      Birthday = null 
    } = req.body;
    
    // Validation
    if (!userName || !userName.trim()) {
      return res.status(400).json({ error: 'Username is required' });
    }
    if (!Password) {
      return res.status(400).json({ error: 'Password is required' });
    }
    
    await pool.connect();
    
    const query = `
      INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[Users] (
        [userName],
        [Name],
        [Surname],
        [Password],
        [Departman],
        [eMail],
        [Phone],
        [isAdmin],
        [Active],
        [Birthday],
        [updateDate]
      )
      VALUES (
        @userName,
        @Name,
        @Surname,
        @Password,
        @Departman,
        @eMail,
        @Phone,
        @isAdmin,
        @Active,
        @Birthday,
        GETDATE()
      );
      
      SELECT SCOPE_IDENTITY() AS ID;
    `;
    
    const request = pool.request();
    request.input('userName', sql.NVarChar, userName.trim());
    request.input('Name', sql.NVarChar, Name ? Name.trim() : null);
    request.input('Surname', sql.NVarChar, Surname ? Surname.trim() : null);
    request.input('Password', sql.NVarChar, Password);
    request.input('Departman', sql.NVarChar, Departman ? Departman.trim() : null);
    request.input('eMail', sql.NVarChar, eMail ? eMail.trim() : null);
    request.input('Phone', sql.NVarChar, Phone ? Phone.trim() : null);
    request.input('isAdmin', sql.TinyInt, isAdmin);
    request.input('Active', sql.Int, Active);
    
    if (Birthday) {
      const birthdayDate = new Date(Birthday);
      if (isNaN(birthdayDate.getTime())) {
        return res.status(400).json({ error: 'Invalid birthday format' });
      }
      request.input('Birthday', sql.DateTime, birthdayDate);
    } else {
      request.input('Birthday', sql.DateTime, null);
    }
    
    const result = await request.query(query);
    const newUserId = result.recordset[0].ID;
    
    res.status(201).json({ 
      message: 'User created successfully', 
      userId: newUserId 
    });
  } catch (err) {
    console.error('Error creating user:', err);
    if (err.number === 2627 || err.message.includes('UNIQUE KEY constraint')) {
      res.status(409).json({ error: 'Username already exists', details: err.message });
    } else {
      res.status(500).json({ error: 'Failed to create user', details: err.message });
    }
  }
});

// Update a user
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const parsedId = parseInt(id, 10);
    
    if (isNaN(parsedId)) {
      return res.status(400).json({ error: 'Invalid user ID format' });
    }
    
    const { 
      userName, 
      Name, 
      Surname, 
      Password, 
      Departman, 
      eMail, 
      Phone, 
      isAdmin, 
      Active, 
      Birthday 
    } = req.body;
    
    // Ensure at least one field is being updated
    if (Object.keys(req.body).length === 0) {
      return res.status(400).json({ error: 'No update data provided' });
    }
    
    await pool.connect();
    
    // Build SET clause dynamically
    const setClauses = [];
    const request = pool.request();
    request.input('id', sql.Int, parsedId);
    
    if (userName !== undefined) {
      if (!userName || !userName.trim()) {
        return res.status(400).json({ error: 'Username cannot be empty' });
      }
      setClauses.push('[userName] = @userName');
      request.input('userName', sql.NVarChar, userName.trim());
    }
    
    if (Name !== undefined) {
      setClauses.push('[Name] = @Name');
      request.input('Name', sql.NVarChar, Name === null ? null : Name.trim());
    }
    
    if (Surname !== undefined) {
      setClauses.push('[Surname] = @Surname');
      request.input('Surname', sql.NVarChar, Surname === null ? null : Surname.trim());
    }
    
    if (Password !== undefined) {
      setClauses.push('[Password] = @Password');
      request.input('Password', sql.NVarChar, Password);
    }
    
    if (Departman !== undefined) {
      setClauses.push('[Departman] = @Departman');
      request.input('Departman', sql.NVarChar, Departman === null ? null : Departman.trim());
    }
    
    if (eMail !== undefined) {
      setClauses.push('[eMail] = @eMail');
      request.input('eMail', sql.NVarChar, eMail === null ? null : eMail.trim());
    }
    
    if (Phone !== undefined) {
      setClauses.push('[Phone] = @Phone');
      request.input('Phone', sql.NVarChar, Phone === null ? null : Phone.trim());
    }
    
    if (isAdmin !== undefined) {
      setClauses.push('[isAdmin] = @isAdmin');
      request.input('isAdmin', sql.TinyInt, isAdmin);
    }
    
    if (Active !== undefined) {
      setClauses.push('[Active] = @Active');
      request.input('Active', sql.Int, Active);
    }
    
    if (Birthday !== undefined) {
      if (Birthday === null) {
        setClauses.push('[Birthday] = NULL');
      } else {
        const birthdayDate = new Date(Birthday);
        if (isNaN(birthdayDate.getTime())) {
          return res.status(400).json({ error: 'Invalid birthday format' });
        }
        setClauses.push('[Birthday] = @Birthday');
        request.input('Birthday', sql.DateTime, birthdayDate);
      }
    }
    
    // Always update the updateDate field
    setClauses.push('[updateDate] = GETDATE()');
    
    if (setClauses.length === 0) {
      return res.status(400).json({ error: 'No valid update fields provided' });
    }
    
    const query = `
      UPDATE [LIBALSYS_NEW].[db_accessadmin].[Users]
      SET ${setClauses.join(', ')}
      WHERE ID = @id
    `;
    
    const result = await request.query(query);
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({ message: 'User updated successfully' });
  } catch (err) {
    console.error('Error updating user:', err);
    res.status(500).json({ error: 'Failed to update user', details: err.message });
  }
});

// Delete a user
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const parsedId = parseInt(id, 10);
    
    if (isNaN(parsedId)) {
      return res.status(400).json({ error: 'Invalid user ID format' });
    }
    
    await pool.connect();
    
    const query = `
      DELETE FROM [LIBALSYS_NEW].[db_accessadmin].[Users]
      WHERE ID = @id
    `;
    
    const result = await pool.request()
      .input('id', sql.Int, parsedId)
      .query(query);
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    console.error('Error deleting user:', err);
    res.status(500).json({ error: 'Failed to delete user', details: err.message });
  }
});

export default router; 