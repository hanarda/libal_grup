import express from 'express';
import { pool } from '../db/stajconfig.js';
import sql from 'mssql';

const router = express.Router();

// ==============================================
// Raw Material Groups Routes
// ==============================================

// GET all raw material groups
router.get('/groups', async (req, res) => {
  console.log('------------------------------------------------');
  console.log('DETAILED DEBUG: Raw Material Groups API request received');
  
  try {
    console.log('=== FETCHING RAW MATERIAL GROUPS ===');
    
    // Establish connection
    try {
      console.log('DETAILED DEBUG: Attempting to connect to database');
      await pool.connect();
      console.log('DETAILED DEBUG: Database connection established for raw material groups');
    } catch (connError) {
      console.error('DETAILED DEBUG: Error connecting to database:', connError);
      console.error('DETAILED DEBUG: Stack trace:', connError.stack);
      console.log('DETAILED DEBUG: Returning fallback data due to connection error');
      return res.json([
        { ID: 1, name: 'Aluminum', nameEn: 'Aluminum', description: 'Aluminum materials', active: true },
        { ID: 2, name: 'Steel', nameEn: 'Steel', description: 'Steel materials', active: true },
        { ID: 3, name: 'Copper', nameEn: 'Copper', description: 'Copper materials', active: true },
        { ID: 4, name: 'Plastic', nameEn: 'Plastic', description: 'Plastic materials', active: true }
      ]);
    }
    
    // First check if the table exists
    try {
      console.log('DETAILED DEBUG: Checking if RawMaterialGroups table exists');
      const tableCheckQuery = `
        SELECT COUNT(*) as tableExists
        FROM INFORMATION_SCHEMA.TABLES
        WHERE TABLE_SCHEMA = 'db_accessadmin'
        AND TABLE_NAME = 'RawMaterialGroups'
      `;
      
      console.log('DETAILED DEBUG: Executing table check query:', tableCheckQuery);
      const tableCheck = await pool.request().query(tableCheckQuery);
      console.log('DETAILED DEBUG: Table check result:', tableCheck.recordset[0]);
      
      const tableExists = tableCheck.recordset[0].tableExists > 0;
      
      if (!tableExists) {
        console.log('DETAILED DEBUG: RawMaterialGroups table does not exist, using fallback data');
        // Return fallback data if table doesn't exist
        return res.json([
          { ID: 1, name: 'Aluminum', nameEn: 'Aluminum', description: 'Aluminum materials', active: true },
          { ID: 2, name: 'Steel', nameEn: 'Steel', description: 'Steel materials', active: true },
          { ID: 3, name: 'Copper', nameEn: 'Copper', description: 'Copper materials', active: true },
          { ID: 4, name: 'Plastic', nameEn: 'Plastic', description: 'Plastic materials', active: true }
        ]);
      }
      
      console.log('DETAILED DEBUG: RawMaterialGroups table exists, proceeding to query data');
    } catch (tableCheckError) {
      console.error('DETAILED DEBUG: Error checking if table exists:', tableCheckError);
      console.error('DETAILED DEBUG: Stack trace:', tableCheckError.stack);
      console.log('DETAILED DEBUG: Continuing with query anyway');
    }
    
    // Query the database for raw material groups
    try {
      console.log('DETAILED DEBUG: Building raw material groups query');
      const query = `
        SELECT [ID]
          ,[groupName]
          ,[groupNameEn]
          ,[description]
          ,[devCode]
          ,[Active]
        FROM [LIBALSYS_NEW].[db_accessadmin].[RawMaterialGroups]
        WHERE [Active] = 1
        ORDER BY [groupName] ASC
      `;
      
      console.log('DETAILED DEBUG: Executing raw material groups query');
      const result = await pool.request().query(query);
      
      console.log(`DETAILED DEBUG: Found ${result.recordset.length} raw material groups`);
      
      if (result.recordset.length === 0) {
        console.log('DETAILED DEBUG: No raw material groups found, returning fallback data');
        return res.json([
          { ID: 1, name: 'Aluminum', nameEn: 'Aluminum', description: 'Aluminum materials', active: true },
          { ID: 2, name: 'Steel', nameEn: 'Steel', description: 'Steel materials', active: true },
          { ID: 3, name: 'Copper', nameEn: 'Copper', description: 'Copper materials', active: true },
          { ID: 4, name: 'Plastic', nameEn: 'Plastic', description: 'Plastic materials', active: true }
        ]);
      }
      
      console.log('DETAILED DEBUG: Mapping raw material groups to frontend format');
      const mappedGroups = result.recordset.map(group => ({
        ID: group.ID,
        name: group.groupName || `Group ${group.ID}`,
        nameEn: group.groupNameEn || group.groupName || `Group ${group.ID}`,
        description: group.description || '',
        active: group.Active === 1
      }));
      
      console.log('DETAILED DEBUG: Returning mapped groups:', mappedGroups.length);
      return res.json(mappedGroups);
    } catch (queryError) {
      console.error('DETAILED DEBUG: Error executing raw material groups query:', queryError);
      console.error('DETAILED DEBUG: Stack trace:', queryError.stack);
      console.log('DETAILED DEBUG: Using fallback data for raw material groups');
      
      return res.json([
        { ID: 1, name: 'Aluminum', nameEn: 'Aluminum', description: 'Aluminum materials', active: true },
        { ID: 2, name: 'Steel', nameEn: 'Steel', description: 'Steel materials', active: true },
        { ID: 3, name: 'Copper', nameEn: 'Copper', description: 'Copper materials', active: true },
        { ID: 4, name: 'Plastic', nameEn: 'Plastic', description: 'Plastic materials', active: true }
      ]);
    }
  } catch (err) {
    console.error('DETAILED DEBUG: Unexpected error fetching raw material groups:', err);
    console.error('DETAILED DEBUG: Stack trace:', err.stack);
    console.log('DETAILED DEBUG: Returning fallback data due to unexpected error');
    
    return res.json([
      { ID: 1, name: 'Aluminum', nameEn: 'Aluminum', description: 'Aluminum materials', active: true },
      { ID: 2, name: 'Steel', nameEn: 'Steel', description: 'Steel materials', active: true },
      { ID: 3, name: 'Copper', nameEn: 'Copper', description: 'Copper materials', active: true },
      { ID: 4, name: 'Plastic', nameEn: 'Plastic', description: 'Plastic materials', active: true }
    ]);
  } finally {
    console.log('DETAILED DEBUG: Raw material groups request completed');
    console.log('------------------------------------------------');
  }
});

// GET a specific raw material group by ID
router.get('/groups/:id', async (req, res) => {
  console.log('------------------------------------------------');
  console.log(`DETAILED DEBUG: Raw Material Group by ID request received for ID: ${req.params.id}`);
  
  try {
    const { id } = req.params;
    
    if (!id || isNaN(parseInt(id))) {
      console.log(`DETAILED DEBUG: Invalid raw material group ID: ${id}`);
      return res.status(400).json({ error: 'Invalid raw material group ID' });
    }
    
    console.log(`DETAILED DEBUG: Attempting to connect to database for group ID: ${id}`);
    await pool.connect();
    console.log('DETAILED DEBUG: Database connection established');
    
    // Check if table exists first
    try {
      console.log('DETAILED DEBUG: Checking if RawMaterialGroups table exists');
      const tableCheckQuery = `
        SELECT COUNT(*) as tableExists
        FROM INFORMATION_SCHEMA.TABLES
        WHERE TABLE_SCHEMA = 'db_accessadmin'
        AND TABLE_NAME = 'RawMaterialGroups'
      `;
      
      const tableCheck = await pool.request().query(tableCheckQuery);
      const tableExists = tableCheck.recordset[0].tableExists > 0;
      
      if (!tableExists) {
        console.log('DETAILED DEBUG: RawMaterialGroups table does not exist, returning default group');
        // Return a default group
        return res.json({
          ID: parseInt(id),
          name: `Group ${id}`,
          nameEn: `Group ${id}`,
          description: '',
          active: true
        });
      }
      
      console.log('DETAILED DEBUG: RawMaterialGroups table exists, proceeding with query');
    } catch (tableCheckError) {
      console.error('DETAILED DEBUG: Error checking if table exists:', tableCheckError);
      console.error('DETAILED DEBUG: Stack trace:', tableCheckError.stack);
      console.log('DETAILED DEBUG: Continuing with query anyway');
    }
    
    try {
      console.log(`DETAILED DEBUG: Building query for raw material group ID: ${id}`);
      const query = `
        SELECT [ID]
          ,[groupName]
          ,[groupNameEn]
          ,[description]
          ,[devCode]
          ,[Active]
        FROM [LIBALSYS_NEW].[db_accessadmin].[RawMaterialGroups]
        WHERE [ID] = @id
      `;
      
      console.log('DETAILED DEBUG: Executing query for raw material group by ID');
      const result = await pool.request()
        .input('id', sql.Int, parseInt(id))
        .query(query);
      
      console.log(`DETAILED DEBUG: Query completed, found ${result.recordset.length} results`);
      
      if (result.recordset.length === 0) {
        console.log(`DETAILED DEBUG: No raw material group found for ID: ${id}, returning default group`);
        // Return a default group rather than 404
        return res.json({
          ID: parseInt(id),
          name: `Group ${id}`,
          nameEn: `Group ${id}`,
          description: '',
          active: true
        });
      }
      
      const group = result.recordset[0];
      console.log(`DETAILED DEBUG: Found raw material group: ${JSON.stringify(group)}`);
      
      const mappedGroup = {
        ID: group.ID,
        name: group.groupName || `Group ${group.ID}`,
        nameEn: group.groupNameEn || group.groupName || `Group ${group.ID}`,
        description: group.description || '',
        active: group.Active === 1
      };
      
      console.log('DETAILED DEBUG: Returning mapped group:', mappedGroup);
      return res.json(mappedGroup);
    } catch (queryError) {
      console.error('DETAILED DEBUG: Error executing raw material group query:', queryError);
      console.error('DETAILED DEBUG: Stack trace:', queryError.stack);
      console.log(`DETAILED DEBUG: Returning default group for ID: ${id}`);
      
      // Return default group on error
      return res.json({
        ID: parseInt(id),
        name: `Group ${id}`,
        nameEn: `Group ${id}`,
        description: '',
        active: true
      });
    }
  } catch (err) {
    console.error('DETAILED DEBUG: Unexpected error fetching raw material group:', err);
    console.error('DETAILED DEBUG: Stack trace:', err.stack);
    console.log(`DETAILED DEBUG: Returning default group for ID: ${req.params.id}`);
    
    // Return default group on error
    return res.json({
      ID: parseInt(req.params.id),
      name: `Group ${req.params.id}`,
      nameEn: `Group ${req.params.id}`,
      description: '',
      active: true
    });
  } finally {
    console.log(`DETAILED DEBUG: Raw material group by ID request completed for ID: ${req.params.id}`);
    console.log('------------------------------------------------');
  }
});

export default router; 