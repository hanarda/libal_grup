import express from 'express';
import {pool} from '../db/stajconfig.js';
import sql from 'mssql';
import {nanoid} from 'nanoid';

const router = express.Router();

// ===== PERFORMANCE OPTIMIZATION NOTES =====
// TODO: Create these indexes for better performance:
// CREATE INDEX IX_warehouses_search ON warehouses (warehouseCode, warehouseName, warehouseFeature);
// CREATE INDEX IX_warehouses_manager ON warehouses (warehouseManager);
// CREATE INDEX IX_warehouses_location ON warehouses (warehouseLocation);
// CREATE INDEX IX_warehouses_active_date ON warehouses (Active, createdDate);

// --- WAREHOUSES CRUD ---

// Get all warehouses - ULTRA-FAST like users module
router.get('/', async (req, res) => {
  try {
    await pool.connect();
    
    const query = `
      SELECT 
        [ID], 
        [warehouseCode], 
        [warehouseName], 
        [warehouseFeature], 
        [warehouseManager], 
        [warehouseCapacity], 
        [warehouseLocation], 
        [info], 
        [devCode], 
        [Active], 
        [createdDate], 
        [createdBy]
      FROM [LIBALSYS_NEW].[db_accessadmin].[warehouses]
    `;
    
    const result = await pool.request().query(query);
    
    res.json(result.recordset);
  } catch (err) {
    console.error('Error fetching warehouses:', err);
    res.status(500).json({ error: 'Failed to fetch warehouses', details: err.message });
  }
});

// endpoint to receive warehouses at the locations management at the frontend
router.get('/for-dropdown', async (req, res) => {
  try {
    const result = await pool.request().query(
      `SELECT w.ID, w.warehouseName
       FROM [LIBALSYS_NEW].[db_accessadmin].[warehouses] w
       LEFT JOIN [LIBALSYS_NEW].[db_accessadmin].[warehouseLocationAssignments] a
         ON w.ID = a.warehouseID
       WHERE w.Active = 1 AND a.locationID IS NULL
       ORDER BY w.warehouseName`
    );
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- GET all locations with assigned warehouses ---
router.get('/locations-with-warehouses', async (req, res) => {
  try {
    // Get all locations
    const locationsResult = await pool.request().query(
      'SELECT * FROM [LIBALSYS_NEW].[db_accessadmin].[warehouseLocations]'
    );
    const locations = locationsResult.recordset;
    // Get all assignments with warehouse names
    const assignmentsResult = await pool.request().query(
      `SELECT a.locationID, a.warehouseID, w.warehouseName
       FROM [LIBALSYS_NEW].[db_accessadmin].[warehouseLocationAssignments] a
       JOIN [LIBALSYS_NEW].[db_accessadmin].[warehouses] w ON a.warehouseID = w.ID`
    );
    // Group assignments by locationID
    const assignmentsByLocation = {};
    assignmentsResult.recordset.forEach(a => {
      if (!assignmentsByLocation[a.locationID]) assignmentsByLocation[a.locationID] = [];
      assignmentsByLocation[a.locationID].push({ warehouseID: a.warehouseID, warehouseName: a.warehouseName });
    });
    // Attach to locations
    const locationsWithWarehouses = locations.map(loc => ({
      ...loc,
      warehouses: assignmentsByLocation[loc.ID] || []
    }));
    res.json(locationsWithWarehouses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add a new warehouse - OPTIMIZED for speed like users module
router.post('/', async (req, res) => {
  const { warehouseCode, warehouseName, warehouseFeature, warehouseManager, warehouseCapacity, warehouseLocation, info, Active, createdBy } = req.body;
  
  const startTime = Date.now();
  console.log('--- [WAREHOUSES] POST / - Adding new warehouse (DEBUG) ---');
  console.log('--- [WAREHOUSES] Request body:', req.body);
  
  try {
    const devCode = nanoid();
    const createdDate = new Date();
    console.log('--- [WAREHOUSES] Generated devCode:', devCode);
    console.log('--- [WAREHOUSES] Generated createdDate:', createdDate);
    
    await pool.connect();
    
    // ATOMIC INSERT with MAX(ID)+1 - More efficient than separate queries
    const query = `
      DECLARE @NextID INT;
      SELECT @NextID = ISNULL(MAX(ID), 0) + 1 FROM [LIBALSYS_NEW].[db_accessadmin].[warehouses];
      
      INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[warehouses] (
        [ID],
        [warehouseCode],
        [warehouseName],
        [warehouseFeature],
        [warehouseManager],
        [warehouseCapacity],
        [warehouseLocation],
        [info],
        [devCode],
        [Active],
        [createdDate],
        [createdBy]
      )
      VALUES (
        @NextID,
        @warehouseCode,
        @warehouseName,
        @warehouseFeature,
        @warehouseManager,
        @warehouseCapacity,
        @warehouseLocation,
        @info,
        @devCode,
        @Active,
        @createdDate,
        @createdBy
      );
      
      SELECT @NextID AS ID;
    `;
    
    const request = pool.request();
    request.input('warehouseCode', sql.NVarChar, warehouseCode);
    request.input('warehouseName', sql.NVarChar, warehouseName);
    request.input('warehouseFeature', sql.NVarChar, warehouseFeature);
    request.input('warehouseManager', sql.Int, warehouseManager);
    request.input('warehouseCapacity', sql.Int, warehouseCapacity);
    request.input('warehouseLocation', sql.Int, warehouseLocation);
    request.input('info', sql.NVarChar, info);
    request.input('devCode', sql.NVarChar, devCode);
    request.input('Active', sql.Int, Active);
    request.input('createdDate', sql.DateTime, createdDate);
    request.input('createdBy', sql.Int, createdBy);
    console.log('--- [WAREHOUSES] SQL parameters:');
    console.log({
      warehouseCode, warehouseName, warehouseFeature, warehouseManager, warehouseCapacity, warehouseLocation, info, devCode, Active, createdDate, createdBy
    });
    
    const result = await request.query(query);
    const newWarehouseId = result.recordset[0].ID;
    
    console.log(`--- [WAREHOUSES] Warehouse added successfully with ID ${newWarehouseId} in ${Date.now() - startTime}ms`);
    res.status(201).json({ 
      message: 'Warehouse added successfully',
      id: newWarehouseId,
      devCode: devCode,
      createdDate: createdDate,
      performance: {
        insertTime: Date.now() - startTime
      }
    });
  } catch (err) {
    console.error('--- [WAREHOUSES] Error adding warehouse (DEBUG):', err);
    res.status(500).json({ error: err.message });
  }
});

router.get('/sorumlular', async (req, res) => {
  try 
  {
    const result = await pool.request().query(`SELECT ID, jobName FROM [LIBALSYS_NEW].[db_accessadmin].[isPlanlama] WHERE Active = 1 ORDER BY jobName`);

    res.json(result.recordset);
  }
  catch(err)
  {
    res.status(500).json({ error: err.message });
  }
});

router.get('/locations-dropdown', async (req, res) => {
  try {
    const result = await pool.request().query(`SELECT ID, locationName FROM [LIBALSYS_NEW].[db_accessadmin].[warehouseLocations] WHERE Active = 1 ORDER BY locationName`)
    res.json(result.recordset)
  }
  catch(err)
  {
    res.status(500).json({ error: err.message });
  }
});

router.get('/locations', async (req, res) => {
  try {
    const validSortColumns = {
      ID: 'l.ID',
      warehouseID: 'l.warehouseID',
      locationName: 'l.locationName',
      locationCapacity: 'l.locationCapacity',
      locationRawMaterialGroupID: 'l.locationRawMaterialGroupID',
      Active: 'l.Active',
      devCode: 'l.devCode',
      createdDate: 'l.createdDate',
      createdBy: 'l.createdBy'
    };

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const sortBy = req.query.sortBy || 'ID';
    const sortDir = req.query.sortDir?.toLowerCase() === 'desc' ? 'DESC' : 'ASC';
    const searchTerm = req.query.searchTerm || '';

    // Build filters from query
    const columnFilters = {};
    Object.keys(req.query).forEach(key => {
      if (key.endsWith('Filter') && req.query[key]) {
        const columnName = key.replace('Filter', '');
        if (validSortColumns[columnName]) {
          columnFilters[columnName] = req.query[key];
        }
      }
    });

    let whereClauses = [];
    let request = pool.request();
    let counter = 1;

    if (searchTerm) {
      const searchFields = [
        'l.locationName',
        'CAST(l.locationCapacity AS NVARCHAR(50))',
        'CAST(l.locationRawMaterialGroupID AS NVARCHAR(50))',
        'l.devCode'
      ];
      const searchConditions = searchFields.map(field => `${field} LIKE @searchTermParam`);
      whereClauses.push(`(${searchConditions.join(' OR ')})`);
      request = request.input('searchTermParam', sql.NVarChar, `%${searchTerm}%`);
    }

    Object.entries(columnFilters).forEach(([column, value]) => {
      const paramName = `filter_${counter++}`;
      // Handle integer columns by converting to string for LIKE comparison
      const columnRef = (column === 'warehouseManager' || column === 'warehouseCapacity') 
        ? `CAST(${validSortColumns[column]} AS NVARCHAR(50))`
        : validSortColumns[column];
      whereClauses.push(`${columnRef} LIKE @${paramName}`);
      request = request.input(paramName, sql.NVarChar, `%${value}%`);
    });

    const whereSQL = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';
    const offset = (page - 1) * limit;
    const orderSQL = validSortColumns[sortBy] ? validSortColumns[sortBy] : 'l.ID';

    // Main query (explicit columns)
    const selectColumns = `
      l.ID,
      l.warehouseID,
      l.locationName,
      l.locationCapacity,
      l.locationRawMaterialGroupID,
      l.Active,
      l.devCode,
      l.createdDate,
      l.createdBy
    `;
    const query = `
      SELECT * FROM (
        SELECT ${selectColumns}, ROW_NUMBER() OVER (ORDER BY ${orderSQL} ${sortDir}) as rn
        FROM [LIBALSYS_NEW].[db_accessadmin].[warehouseLocations] l
        ${whereSQL}
      ) as sub
      WHERE rn BETWEEN @startRow AND @endRow
    `;
    request = request.input('startRow', sql.Int, offset + 1).input('endRow', sql.Int, offset + limit);

    const result = await request.query(query);

    // Get total count for pagination
    const countQuery = `SELECT COUNT(*) as total FROM [LIBALSYS_NEW].[db_accessadmin].[warehouseLocations] l ${whereSQL}`;
    const countResult = await pool.request().query(countQuery);
    const total = countResult.recordset[0].total;

    res.json({
      data: result.recordset,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- RAW MATERIAL GROUPS DROPDOWN FOR LOCATIONS ---
router.get('/raw-materials-groups', async (req, res) => {
  try {
    const result = await pool.request().query(
      'SELECT ID, groupName FROM [LIBALSYS_NEW].[db_accessadmin].[rawMaterialsGroups] WHERE Active = 1 ORDER BY groupName'
    );
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:ID', async (req, res) => {
  const { ID } = req.params;
  
  try {
    // Validate that ID is a number
    const warehouseId = parseInt(ID);
    if (isNaN(warehouseId)) {
      return res.status(400).json({ 
        error: 'Invalid warehouse ID. ID must be a number.' 
      });
    }

    await pool.connect();

    // Query to get specific warehouse by ID (using SQL Server syntax)
    const query = `
      SELECT 
        [ID],
        [warehouseCode],
        [warehouseName],
        [warehouseFeature],
        [warehouseManager],
        [warehouseCapacity],
        [warehouseLocation],
        [info],
        [devCode],
        [Active],
        [createdDate],
        [createdBy]
      FROM [LIBALSYS_NEW].[db_accessadmin].[warehouses]
      WHERE [ID] = @ID
    `;

    const request = pool.request();
    request.input('ID', sql.Int, warehouseId);
    const result = await request.query(query);

    // Check if warehouse exists
    if (result.recordset.length === 0) {
      return res.status(404).json({ 
        error: 'Warehouse not found',
        message: `No warehouse found with ID: ${warehouseId}` 
      });
    }

    // Return the warehouse data
    const warehouse = result.recordset[0];
    
    //console.log(`[SUCCESS] Fetched warehouse ID: ${warehouseId}`);
    res.status(200).json(warehouse);

  } catch (error) {
    console.error('[ERROR] Error fetching warehouse by ID:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to fetch warehouse data' 
    });
  }
});

// Update a warehouse
router.put('/:ID', async (req, res) => {
  const { ID } = req.params;
  const { warehouseCode, warehouseName, warehouseFeature, warehouseManager, warehouseCapacity, warehouseLocation, info, Active } = req.body;
  
  const startTime = Date.now();
  //console.log(`--- [WAREHOUSES] PUT /${ID} - Updating warehouse ---`);
  //console.log('--- [WAREHOUSES] Request body:', req.body);
  
  try {
    // Validate that ID is a number
    const warehouseId = parseInt(ID);
    if (isNaN(warehouseId)) {
      return res.status(400).json({ 
        error: 'Invalid warehouse ID. ID must be a number.' 
      });
    }

    await pool.connect();

    // First check if warehouse exists
    const checkQuery = `
      SELECT [ID] FROM [LIBALSYS_NEW].[db_accessadmin].[warehouses]
      WHERE [ID] = @ID
    `;
    
    const checkRequest = pool.request();
    checkRequest.input('ID', sql.Int, warehouseId);
    const checkResult = await checkRequest.query(checkQuery);
    
    if (checkResult.recordset.length === 0) {
      return res.status(404).json({ 
        error: 'Warehouse not found',
        message: `No warehouse found with ID: ${warehouseId}` 
      });
    }

    // Update the warehouse
    const updateQuery = `
      UPDATE [LIBALSYS_NEW].[db_accessadmin].[warehouses] 
      SET 
        [warehouseCode] = @warehouseCode,
        [warehouseName] = @warehouseName,
        [warehouseFeature] = @warehouseFeature,
        [warehouseManager] = @warehouseManager,
        [warehouseCapacity] = @warehouseCapacity,
        [warehouseLocation] = @warehouseLocation,
        [info] = @info,
        [Active] = @Active
      WHERE [ID] = @ID
    `;

    const request = pool.request();
    request.input('ID', sql.Int, warehouseId);
    request.input('warehouseCode', sql.NVarChar, warehouseCode);
    request.input('warehouseName', sql.NVarChar, warehouseName);
    request.input('warehouseFeature', sql.NVarChar, warehouseFeature);
    request.input('warehouseManager', sql.Int, warehouseManager);
    request.input('warehouseCapacity', sql.Int, warehouseCapacity);
    request.input('warehouseLocation', sql.Int, warehouseLocation);
    request.input('info', sql.NVarChar, info);
    request.input('Active', sql.Int, Active);
    
    await request.query(updateQuery);
    
    //console.log(`--- [WAREHOUSES] Warehouse ID ${warehouseId} updated successfully in ${Date.now() - startTime}ms`);
    res.status(200).json({ 
      message: 'Warehouse updated successfully',
      id: warehouseId,
      performance: {
        updateTime: Date.now() - startTime
      }
    });
  } catch (err) {
    console.error('--- [WAREHOUSES] Error updating warehouse:', err);
    console.error(`--- [WAREHOUSES] Update failed after ${Date.now() - startTime}ms`);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to update warehouse',
      details: err.message 
    });
  }
});

// Delete a warehouse
router.delete('/:ID', async (req, res) => {
  const { ID } = req.params;
  try {
    await pool.request().input('ID', sql.Int, ID).query('DELETE FROM [LIBALSYS_NEW].[db_accessadmin].[warehouses] WHERE ID=@ID');
    res.json({ message: 'Warehouse deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- LOCATIONS ADVANCED GET ---

// Get all locations with filtering, searching, sorting, and pagination


// Add a new location
router.post('/addLocation', async (req, res) => {
  const { warehouseIDs, locationName, locationCapacity, locationRawMaterialGroupID, Active, createdBy } = req.body;
  try {
    const devCode = nanoid();
    // Generate next ID manually
    const idResult = await pool.request().query('SELECT ISNULL(MAX(ID), 0) + 1 AS NextID FROM [LIBALSYS_NEW].[db_accessadmin].[warehouseLocations]');
    const nextID = idResult.recordset[0].NextID;
    //console.log('[addLocation] Request body:', req.body);
    //console.log('[addLocation] Next ID:', nextID);
    // Insert location (no warehouseID field now)
    await pool.request()
      .input('ID', sql.Int, nextID)
      .input('locationName', sql.NVarChar, locationName)
      .input('locationCapacity', sql.Float, locationCapacity)
      .input('locationRawMaterialGroupID', sql.Int, locationRawMaterialGroupID)
      .input('Active', sql.Bit, Active)
      .input('devCode', sql.NVarChar, devCode)
      .input('createdBy', sql.Int, createdBy)
      .query('INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[warehouseLocations] (ID, locationName, locationCapacity, locationRawMaterialGroupID, Active, devCode, createdBy) VALUES (@ID, @locationName, @locationCapacity, @locationRawMaterialGroupID, @Active, @devCode, @createdBy)');
    // Insert assignments
    if (Array.isArray(warehouseIDs)) {
      for (const wid of warehouseIDs) {
        await pool.request()
          .input('locationID', sql.Int, nextID)
          .input('warehouseID', sql.Int, wid)
          .query('INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[warehouseLocationAssignments] (locationID, warehouseID) VALUES (@locationID, @warehouseID)');
      }
    }
    res.status(201).json({ message: 'Location added' });
  } catch (err) {
    console.error('[addLocation] Error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Update a location
router.put('/locations/:id', async (req, res) => {
  const { id } = req.params;
  const { warehouseIDs, locationName, locationCapacity, locationRawMaterialGroupID, Active } = req.body;
  try {
    // Update location
    await pool.request()
      .input('id', sql.Int, id)
      .input('locationName', sql.NVarChar, locationName)
      .input('locationCapacity', sql.Float, locationCapacity)
      .input('locationRawMaterialGroupID', sql.Int, locationRawMaterialGroupID)
      .input('Active', sql.Bit, Active)
      .query('UPDATE [LIBALSYS_NEW].[db_accessadmin].[warehouseLocations] SET locationName=@locationName, locationCapacity=@locationCapacity, locationRawMaterialGroupID=@locationRawMaterialGroupID, Active=@Active WHERE ID=@id');
    // Delete old assignments
    await pool.request().input('locationID', sql.Int, id).query('DELETE FROM [LIBALSYS_NEW].[db_accessadmin].[warehouseLocationAssignments] WHERE locationID=@locationID');
    // Insert new assignments
    if (Array.isArray(warehouseIDs)) {
      for (const wid of warehouseIDs) {
        await pool.request()
          .input('locationID', sql.Int, id)
          .input('warehouseID', sql.Int, wid)
          .query('INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[warehouseLocationAssignments] (locationID, warehouseID) VALUES (@locationID, @warehouseID)');
      }
    }
    res.json({ message: 'Location updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete a location
router.delete('/locations/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await pool.request().input('id', sql.Int, id).query('DELETE FROM [LIBALSYS_NEW].[db_accessadmin].[warehouseLocations] WHERE ID=@id');
    res.json({ message: 'Location deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- WAREHOUSE MOVEMENTS CRUD ---

// Get all movements
router.get('/movements', async (req, res) => {
  try {
    const result = await pool.request().query('SELECT * FROM [LIBALSYS_NEW].[db_accessadmin].[warehouseMovements]');
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add a new movement
router.post('/movements', async (req, res) => {
  const { stockID, locationID, reservedAmount, Active, createdBy } = req.body;
  try {
    await pool.request()
      .input('stockID', sql.Int, stockID)
      .input('locationID', sql.Int, locationID)
      .input('reservedAmount', sql.Float, reservedAmount)
      .input('Active', sql.Int, Active)
      .input('createdBy', sql.Int, createdBy)
      .query('INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[warehouseMovements] (stockID, locationID, reservedAmount, Active, createdBy) VALUES (@stockID, @locationID, @reservedAmount, @Active, @createdBy)');
    res.status(201).json({ message: 'Movement added' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update a movement
router.put('/movements/:ID', async (req, res) => {
  const { ID } = req.params;
  const { stockID, locationID, reservedAmount, Active } = req.body;
  try {
    await pool.request()
      .input('ID', sql.Int, ID)
      .input('stockID', sql.Int, stockID)
      .input('locationID', sql.Int, locationID)
      .input('reservedAmount', sql.Float, reservedAmount)
      .input('Active', sql.Int, Active)
      .query('UPDATE [LIBALSYS_NEW].[db_accessadmin].[warehouseMovements] SET stockID=@stockID, locationID=@locationID, reservedAmount=@reservedAmount, Active=@Active WHERE ID=@ID');
    res.json({ message: 'Movement updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete a movement
router.delete('/movements/:ID', async (req, res) => {
  const { ID } = req.params;
  try {
    await pool.request().input('ID', sql.Int, ID).query('DELETE FROM [LIBALSYS_NEW].[db_accessadmin].[warehouseMovements] WHERE ID=@ID');
    res.json({ message: 'Movement deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- RAW MATERIAL STOCK CRUD ---

// Get all raw material stocks
router.get('/raw-material-stock', async (req, res) => {
  try {
    const result = await pool.request().query('SELECT * FROM [db_accessadmin].[rawMaterialStock]');
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add new raw material stock
router.post('/raw-material-stock', async (req, res) => {
  const { rawMaterialOrderID, castingNumber, receivedDate, receivedTime, kilogram, quantity, certificateNo, certificateFileName, Active, createdBy } = req.body;
  try {
    const devCode = nanoid();
    await pool.request()
      .input('rawMaterialOrderID', sql.Int, rawMaterialOrderID)
      .input('castingNumber', sql.NVarChar, castingNumber)
      .input('receivedDate', sql.Date, receivedDate)
      .input('receivedTime', sql.Time, receivedTime)
      .input('kilogram', sql.Float, kilogram)
      .input('quantity', sql.Int, quantity)
      .input('certificateNo', sql.NVarChar, certificateNo)
      .input('certificateFileName', sql.NVarChar, certificateFileName)
      .input('devCode', sql.NVarChar, devCode)
      .input('Active', sql.Int, Active)
      .input('createdBy', sql.Int, createdBy)
      .query('INSERT INTO [db_accessadmin].[rawMaterialStock] (rawMaterialOrderID, castingNumber, receivedDate, receivedTime, kilogram, quantity, certificateNo, certificateFileName, devCode, Active, createdBy) VALUES (@rawMaterialOrderID, @castingNumber, @receivedDate, @receivedTime, @kilogram, @quantity, @certificateNo, @certificateFileName, @devCode, @Active, @createdBy)');
    res.status(201).json({ message: 'Raw material stock added' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update raw material stock
router.put('/raw-material-stock/:ID', async (req, res) => {
  const { ID } = req.params;
  const { rawMaterialOrderID, castingNumber, receivedDate, receivedTime, kilogram, quantity, certificateNo, certificateFileName, Active } = req.body;
  try {
    await pool.request()
      .input('ID', sql.Int, ID)
      .input('rawMaterialOrderID', sql.Int, rawMaterialOrderID)
      .input('castingNumber', sql.NVarChar, castingNumber)
      .input('receivedDate', sql.Date, receivedDate)
      .input('receivedTime', sql.Time, receivedTime)
      .input('kilogram', sql.Float, kilogram)
      .input('quantity', sql.Int, quantity)
      .input('certificateNo', sql.NVarChar, certificateNo)
      .input('certificateFileName', sql.NVarChar, certificateFileName)
      .input('Active', sql.Int, Active)
      .query('UPDATE [db_accessadmin].[rawMaterialStock] SET rawMaterialOrderID=@rawMaterialOrderID, castingNumber=@castingNumber, receivedDate=@receivedDate, receivedTime=@receivedTime, kilogram=@kilogram, quantity=@quantity, certificateNo=@certificateNo, certificateFileName=@certificateFileName, Active=@Active WHERE ID=@ID');
    res.json({ message: 'Raw material stock updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete raw material stock
router.delete('/raw-material-stock/:ID', async (req, res) => {
  const { ID } = req.params;
  try {
    await pool.request().input('ID', sql.Int, ID).query('DELETE FROM [db_accessadmin].[rawMaterialStock] WHERE ID=@ID');
    res.json({ message: 'Raw material stock deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- RAW MATERIAL STOCK MOVEMENTS CRUD ---

router.get('/raw-material-stock-movements', async (req, res) => {
  try {
    const result = await pool.request().query('SELECT * FROM [db_accessadmin].[rawMaterialStockMovements]');
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/raw-material-stock-movements', async (req, res) => {
  const { stockID, orderUsedID, movementQuantity, stockType, takeBackMovementsID, createdBy } = req.body;
  try {
    await pool.request()
      .input('stockID', sql.Int, stockID)
      .input('orderUsedID', sql.Int, orderUsedID)
      .input('movementQuantity', sql.Float, movementQuantity)
      .input('stockType', sql.Int, stockType)
      .input('takeBackMovementsID', sql.Int, takeBackMovementsID)
      .input('createdBy', sql.Int, createdBy)
      .query('INSERT INTO [db_accessadmin].[rawMaterialStockMovements] (stockID, orderUsedID, movementQuantity, stockType, takeBackMovementsID, createdBy) VALUES (@stockID, @orderUsedID, @movementQuantity, @stockType, @takeBackMovementsID, @createdBy)');
    res.status(201).json({ message: 'Raw material stock movement added' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/raw-material-stock-movements/:ID', async (req, res) => {
  const { ID } = req.params;
  const { stockID, orderUsedID, movementQuantity, stockType, takeBackMovementsID } = req.body;
  try {
    await pool.request()
      .input('ID', sql.Int, ID)
      .input('stockID', sql.Int, stockID)
      .input('orderUsedID', sql.Int, orderUsedID)
      .input('movementQuantity', sql.Float, movementQuantity)
      .input('stockType', sql.Int, stockType)
      .input('takeBackMovementsID', sql.Int, takeBackMovementsID)
      .query('UPDATE [db_accessadmin].[rawMaterialStockMovements] SET stockID=@stockID, orderUsedID=@orderUsedID, movementQuantity=@movementQuantity, stockType=@stockType, takeBackMovementsID=@takeBackMovementsID WHERE ID=@ID');
    res.json({ message: 'Raw material stock movement updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/raw-material-stock-movements/:ID', async (req, res) => {
  const { ID } = req.params;
  try {
    await pool.request().input('ID', sql.Int, ID).query('DELETE FROM [db_accessadmin].[rawMaterialStockMovements] WHERE ID=@ID');
    res.json({ message: 'Raw material stock movement deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- GET all warehouses for dropdown (ID, warehouseName) ---




export default router;