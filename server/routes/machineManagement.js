import express from 'express';
import { pool } from '../db/stajconfig.js';
import sql from 'mssql';

const router = express.Router();

console.log('Machine Management routes loaded!');

// Test route to verify routing is working
router.get('/test', (req, res) => {
  console.log('TEST ROUTE HIT: /machines/test');
  res.json({ message: 'Machine management routes are working!' });
});

// Get all processes for dropdown - MUST BE BEFORE /:id route
router.get('/processes', async (req, res) => {
  console.log('GET /machines/processes endpoint hit');
  try {
    console.log('Attempting to connect to database...');
    await pool.connect();
    console.log('Database connected successfully for processes');
    
    const request = pool.request();
    console.log('Database request created');

    console.log('Executing query to fetch processes...');
    
    // Try a simpler query first to test the connection
    const testResult = await request.query('SELECT 1 as test');
    console.log('Test query successful:', testResult.recordset);
    
    // Now try the actual query
    const result = await request.query(`
      SELECT TOP 100 [ID], [processName], [Active]
      FROM [LIBALSYS_NEW].[db_accessadmin].[Processes]
      WHERE [Active] = 1
      ORDER BY [processName] ASC
    `);

    console.log('Query executed successfully. Result count:', result.recordset.length);
    console.log('First few processes:', result.recordset.slice(0, 3));

    const response = {
      processes: result.recordset || []
    };

    console.log('Sending response with', response.processes.length, 'processes');
    res.status(200).json(response);

  } catch (err) {
    console.error('❌ DETAILED ERROR in /processes route:');
    console.error('Error name:', err.name);
    console.error('Error message:', err.message);
    console.error('Error code:', err.code);
    console.error('Error number:', err.number);
    console.error('Error state:', err.state);
    console.error('Error procedure:', err.procedure);
    console.error('Error line:', err.lineNumber);
    console.error('Full error object:', err);
    console.error('Error stack:', err.stack);
    
    // Return 500 for server errors, not 400
    res.status(500).json({ 
      error: 'Failed to fetch processes', 
      details: err.message,
      code: err.code || 'UNKNOWN_ERROR'
    });
  }
});

// Log all registered routes for debugging
console.log('Registering machine management routes:');
console.log('- GET /test');
console.log('- GET /processes');
console.log('- GET /');
console.log('- GET /:id');
console.log('- POST /');
console.log('- PUT /:id');
console.log('- DELETE /:id');

// ==============================================
// Machine Routes
// ==============================================

// Get all machines
router.get('/', async (req, res) => {
  console.log('GET /machines endpoint hit with query:', req.query);
  try {
    await pool.connect();
    const request = pool.request();

    // --- Parameters ---
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const sortBy = req.query.sortBy || 'ID';
    const sortDir = req.query.sortDir?.toLowerCase() === 'desc' ? 'DESC' : 'ASC';
    const searchTerm = req.query.searchTerm || '';

    console.log('Pagination params:', { page, limit, sortBy, sortDir, searchTerm });

    // Column Filters
    const columnFilters = {};
    Object.keys(req.query).forEach(key => {
      if (key.endsWith('Filter') && req.query[key]) {
        const columnName = key.replace('Filter', '');
        const effectiveColumnName = columnName === 'id' ? 'ID' : columnName;
        if (typeof effectiveColumnName === 'string') {
          columnFilters[effectiveColumnName] = req.query[key];
        }
      }
    });

    // --- Build WHERE Clause ---
    let whereClauses = [];
    let counter = 1;

    // Global Search Term
    if (searchTerm) {
      const searchFields = ['[machineName]', '[machineCode]', '[devCode]', '[processList]'];
      const searchConditions = searchFields.map(field => `${field} LIKE @searchTermParam`);
      whereClauses.push(`(${searchConditions.join(' OR ')})`);
      request.input('searchTermParam', sql.NVarChar, `%${searchTerm}%`);
    }

    // Column Filters
    Object.entries(columnFilters).forEach(([column, value]) => {
      const paramName = `colFilter_${counter++}`;
      
      // Numeric columns
      if (['Active', 'libalMachineCode', 'netsisMachineCode', 'machineBrandID', 'machineModelID', 'machineWorkstationID', 'machineControlUnitID', 'mandrelDiameterSize', 'numberOfTurrets', 'numberOfSpindles', 'haveDriver', 'driverSize', 'maxMachiningDiameter', 'maxMachiningLenght', 'maxDrillDiameter', 'clampingType', 'spindleSize', 'toolDigitValue', 'offsetDigitValue', 'numberOfTool', 'createdBy', 'supplierOwning', 'maintenancePeriod'].includes(column)) {
        whereClauses.push(`[${column}] = @${paramName}`);
        request.input(paramName, sql.Int, parseInt(value));
      } else if (column === 'machineProcessingCapability') {
        whereClauses.push(`[${column}] = @${paramName}`);
        request.input(paramName, sql.Float, parseFloat(value));
      } else {
        // Text columns
        whereClauses.push(`[${column}] LIKE @${paramName}`);
        request.input(paramName, sql.NVarChar, `%${value}%`);
      }
    });

    const whereCondition = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    // --- Build ORDER BY Clause ---
    const orderByColumn = `[${sortBy}]`;
    const orderByClause = `ORDER BY ${orderByColumn} ${sortDir}`;

    // --- Calculate OFFSET ---
    const offset = (page - 1) * limit;

    // --- Main Query ---
    const dataQuery = `
      SELECT [ID]
        ,[machineCode]
        ,[machineIP]
        ,[libalMachineCode]
        ,[netsisMachineCode]
        ,[machineName]
        ,[machineBrandID]
        ,[machineModelID]
        ,[machineWorkstationID]
        ,[machineControlUnitID]
        ,[mandrelDiameterSize]
        ,[axisJsonData]
        ,[numberOfTurrets]
        ,[numberOfSpindles]
        ,[haveDriver]
        ,[driverSize]
        ,[maxMachiningDiameter]
        ,[maxMachiningLenght]
        ,[machineProcessingCapability]
        ,[maxDrillDiameter]
        ,[clampingType]
        ,[spindleSize]
        ,[toolDigitValue]
        ,[offsetDigitValue]
        ,[numberOfTool]
        ,[devCode]
        ,[Active]
        ,[createdDate]
        ,[createdBy]
        ,[processList]
        ,[supplierOwning]
        ,[maintenancePeriod]
      FROM [LIBALSYS_NEW].[db_accessadmin].[Machines]
      ${whereCondition}
      ${orderByClause}
      OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY;
    `;

    request.input('offset', sql.Int, offset);
    request.input('limit', sql.Int, limit);

    const dataResult = await request.query(dataQuery);

    // --- Count Query ---
    const countRequest = pool.request();
    
    if (searchTerm) countRequest.input('searchTermParam', sql.NVarChar, `%${searchTerm}%`);
    counter = 1;
    Object.entries(columnFilters).forEach(([column, value]) => {
      const paramName = `colFilter_${counter++}`;
      
      if (['Active', 'libalMachineCode', 'netsisMachineCode', 'machineBrandID', 'machineModelID', 'machineWorkstationID', 'machineControlUnitID', 'mandrelDiameterSize', 'numberOfTurrets', 'numberOfSpindles', 'haveDriver', 'driverSize', 'maxMachiningDiameter', 'maxMachiningLenght', 'maxDrillDiameter', 'clampingType', 'spindleSize', 'toolDigitValue', 'offsetDigitValue', 'numberOfTool', 'createdBy', 'supplierOwning', 'maintenancePeriod'].includes(column)) {
        countRequest.input(paramName, sql.Int, parseInt(value));
      } else if (column === 'machineProcessingCapability') {
        countRequest.input(paramName, sql.Float, parseFloat(value));
      } else {
        countRequest.input(paramName, sql.NVarChar, `%${value}%`);
      }
    });

    const countQuery = `
      SELECT COUNT(*) AS totalCount
      FROM [LIBALSYS_NEW].[db_accessadmin].[Machines]
      ${whereCondition};
    `;

    const countResult = await countRequest.query(countQuery);
    const totalCount = countResult.recordset[0].totalCount;

    res.json({
      machines: dataResult.recordset,
      totalCount: totalCount,
      page: page,
      limit: limit,
      totalPages: Math.ceil(totalCount / limit)
    });

  } catch (err) {
    console.error('Error fetching machines:', err);
    res.status(500).json({ error: 'Failed to fetch machines', details: err.message });
  }
});

// Get machine by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({ error: 'Invalid machine ID' });
    }
    
    await pool.connect();
    const request = pool.request();
    request.input('id', sql.Int, parseInt(id));
    
    const result = await request.query(`
      SELECT [ID]
        ,[machineCode]
        ,[machineIP]
        ,[libalMachineCode]
        ,[netsisMachineCode]
        ,[machineName]
        ,[machineBrandID]
        ,[machineModelID]
        ,[machineWorkstationID]
        ,[machineControlUnitID]
        ,[mandrelDiameterSize]
        ,[axisJsonData]
        ,[numberOfTurrets]
        ,[numberOfSpindles]
        ,[haveDriver]
        ,[driverSize]
        ,[maxMachiningDiameter]
        ,[maxMachiningLenght]
        ,[machineProcessingCapability]
        ,[maxDrillDiameter]
        ,[clampingType]
        ,[spindleSize]
        ,[toolDigitValue]
        ,[offsetDigitValue]
        ,[numberOfTool]
        ,[devCode]
        ,[Active]
        ,[createdDate]
        ,[createdBy]
        ,[processList]
        ,[supplierOwning]
        ,[maintenancePeriod]
      FROM [LIBALSYS_NEW].[db_accessadmin].[Machines]
      WHERE ID = @id
    `);
    
    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Machine not found' });
    }
    
    res.json(result.recordset[0]);
  } catch (err) {
    console.error('Error fetching machine:', err);
    res.status(500).json({ error: 'Failed to fetch machine', details: err.message });
  }
});

// Create new machine
router.post('/', async (req, res) => {
  try {
    const {
      machineCode,
      machineIP,
      libalMachineCode,
      netsisMachineCode,
      machineName,
      machineBrandID,
      machineModelID,
      machineWorkstationID,
      machineControlUnitID,
      mandrelDiameterSize,
      axisJsonData,
      numberOfTurrets,
      numberOfSpindles,
      haveDriver,
      driverSize,
      maxMachiningDiameter,
      maxMachiningLenght,
      machineProcessingCapability,
      maxDrillDiameter,
      clampingType,
      spindleSize,
      toolDigitValue,
      offsetDigitValue,
      numberOfTool,
      devCode,
      Active,
      createdBy,
      processList,
      supplierOwning,
      maintenancePeriod
    } = req.body;

    await pool.connect();
    const request = pool.request();

    // Add parameters
    request.input('machineCode', sql.NVarChar, machineCode || null);
    request.input('machineIP', sql.NVarChar, machineIP || null);
    request.input('libalMachineCode', sql.Int, libalMachineCode || null);
    request.input('netsisMachineCode', sql.Int, netsisMachineCode || null);
    request.input('machineName', sql.NVarChar, machineName || null);
    request.input('machineBrandID', sql.Int, machineBrandID || null);
    request.input('machineModelID', sql.Int, machineModelID || null);
    request.input('machineWorkstationID', sql.Int, machineWorkstationID || null);
    request.input('machineControlUnitID', sql.Int, machineControlUnitID || null);
    request.input('mandrelDiameterSize', sql.Int, mandrelDiameterSize || null);
    request.input('axisJsonData', sql.NVarChar, axisJsonData || null);
    request.input('numberOfTurrets', sql.Int, numberOfTurrets || null);
    request.input('numberOfSpindles', sql.Int, numberOfSpindles || null);
    request.input('haveDriver', sql.Int, haveDriver || null);
    request.input('driverSize', sql.Int, driverSize || null);
    request.input('maxMachiningDiameter', sql.Int, maxMachiningDiameter || null);
    request.input('maxMachiningLenght', sql.Int, maxMachiningLenght || null);
    request.input('machineProcessingCapability', sql.Float, machineProcessingCapability || null);
    request.input('maxDrillDiameter', sql.Int, maxDrillDiameter || null);
    request.input('clampingType', sql.Int, clampingType || null);
    request.input('spindleSize', sql.Int, spindleSize || null);
    request.input('toolDigitValue', sql.Int, toolDigitValue || null);
    request.input('offsetDigitValue', sql.Int, offsetDigitValue || null);
    request.input('numberOfTool', sql.Int, numberOfTool || null);
    request.input('devCode', sql.NVarChar, devCode || null);
    request.input('Active', sql.Int, Active !== undefined ? Active : 1);
    request.input('createdBy', sql.Int, createdBy || null);
    request.input('processList', sql.NVarChar, processList || null);
    request.input('supplierOwning', sql.Int, supplierOwning || null);
    request.input('maintenancePeriod', sql.Int, maintenancePeriod || null);

    const result = await request.query(`
      INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[Machines]
      ([machineCode], [machineIP], [libalMachineCode], [netsisMachineCode], [machineName], 
       [machineBrandID], [machineModelID], [machineWorkstationID], [machineControlUnitID], 
       [mandrelDiameterSize], [axisJsonData], [numberOfTurrets], [numberOfSpindles], 
       [haveDriver], [driverSize], [maxMachiningDiameter], [maxMachiningLenght], 
       [machineProcessingCapability], [maxDrillDiameter], [clampingType], [spindleSize], 
       [toolDigitValue], [offsetDigitValue], [numberOfTool], [devCode], [Active], 
       [createdDate], [createdBy], [processList], [supplierOwning], [maintenancePeriod])
      OUTPUT INSERTED.ID
      VALUES 
      (@machineCode, @machineIP, @libalMachineCode, @netsisMachineCode, @machineName, 
       @machineBrandID, @machineModelID, @machineWorkstationID, @machineControlUnitID, 
       @mandrelDiameterSize, @axisJsonData, @numberOfTurrets, @numberOfSpindles, 
       @haveDriver, @driverSize, @maxMachiningDiameter, @maxMachiningLenght, 
       @machineProcessingCapability, @maxDrillDiameter, @clampingType, @spindleSize, 
       @toolDigitValue, @offsetDigitValue, @numberOfTool, @devCode, @Active, 
       GETDATE(), @createdBy, @processList, @supplierOwning, @maintenancePeriod)
    `);

    const newMachineId = result.recordset[0].ID;
    res.status(201).json({ message: 'Machine created successfully', id: newMachineId });

  } catch (err) {
    console.error('Error creating machine:', err);
    res.status(500).json({ error: 'Failed to create machine', details: err.message });
  }
});

// Update machine
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      machineCode,
      machineIP,
      libalMachineCode,
      netsisMachineCode,
      machineName,
      machineBrandID,
      machineModelID,
      machineWorkstationID,
      machineControlUnitID,
      mandrelDiameterSize,
      axisJsonData,
      numberOfTurrets,
      numberOfSpindles,
      haveDriver,
      driverSize,
      maxMachiningDiameter,
      maxMachiningLenght,
      machineProcessingCapability,
      maxDrillDiameter,
      clampingType,
      spindleSize,
      toolDigitValue,
      offsetDigitValue,
      numberOfTool,
      devCode,
      Active,
      processList,
      supplierOwning,
      maintenancePeriod
    } = req.body;

    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({ error: 'Invalid machine ID' });
    }

    await pool.connect();
    const request = pool.request();

    request.input('id', sql.Int, parseInt(id));
    request.input('machineCode', sql.NVarChar, machineCode || null);
    request.input('machineIP', sql.NVarChar, machineIP || null);
    request.input('libalMachineCode', sql.Int, libalMachineCode || null);
    request.input('netsisMachineCode', sql.Int, netsisMachineCode || null);
    request.input('machineName', sql.NVarChar, machineName || null);
    request.input('machineBrandID', sql.Int, machineBrandID || null);
    request.input('machineModelID', sql.Int, machineModelID || null);
    request.input('machineWorkstationID', sql.Int, machineWorkstationID || null);
    request.input('machineControlUnitID', sql.Int, machineControlUnitID || null);
    request.input('mandrelDiameterSize', sql.Int, mandrelDiameterSize || null);
    request.input('axisJsonData', sql.NVarChar, axisJsonData || null);
    request.input('numberOfTurrets', sql.Int, numberOfTurrets || null);
    request.input('numberOfSpindles', sql.Int, numberOfSpindles || null);
    request.input('haveDriver', sql.Int, haveDriver || null);
    request.input('driverSize', sql.Int, driverSize || null);
    request.input('maxMachiningDiameter', sql.Int, maxMachiningDiameter || null);
    request.input('maxMachiningLenght', sql.Int, maxMachiningLenght || null);
    request.input('machineProcessingCapability', sql.Float, machineProcessingCapability || null);
    request.input('maxDrillDiameter', sql.Int, maxDrillDiameter || null);
    request.input('clampingType', sql.Int, clampingType || null);
    request.input('spindleSize', sql.Int, spindleSize || null);
    request.input('toolDigitValue', sql.Int, toolDigitValue || null);
    request.input('offsetDigitValue', sql.Int, offsetDigitValue || null);
    request.input('numberOfTool', sql.Int, numberOfTool || null);
    request.input('devCode', sql.NVarChar, devCode || null);
    request.input('Active', sql.Int, Active);
    request.input('processList', sql.NVarChar, processList || null);
    request.input('supplierOwning', sql.Int, supplierOwning || null);
    request.input('maintenancePeriod', sql.Int, maintenancePeriod || null);

    const result = await request.query(`
      UPDATE [LIBALSYS_NEW].[db_accessadmin].[Machines]
      SET [machineCode] = @machineCode,
          [machineIP] = @machineIP,
          [libalMachineCode] = @libalMachineCode,
          [netsisMachineCode] = @netsisMachineCode,
          [machineName] = @machineName,
          [machineBrandID] = @machineBrandID,
          [machineModelID] = @machineModelID,
          [machineWorkstationID] = @machineWorkstationID,
          [machineControlUnitID] = @machineControlUnitID,
          [mandrelDiameterSize] = @mandrelDiameterSize,
          [axisJsonData] = @axisJsonData,
          [numberOfTurrets] = @numberOfTurrets,
          [numberOfSpindles] = @numberOfSpindles,
          [haveDriver] = @haveDriver,
          [driverSize] = @driverSize,
          [maxMachiningDiameter] = @maxMachiningDiameter,
          [maxMachiningLenght] = @maxMachiningLenght,
          [machineProcessingCapability] = @machineProcessingCapability,
          [maxDrillDiameter] = @maxDrillDiameter,
          [clampingType] = @clampingType,
          [spindleSize] = @spindleSize,
          [toolDigitValue] = @toolDigitValue,
          [offsetDigitValue] = @offsetDigitValue,
          [numberOfTool] = @numberOfTool,
          [devCode] = @devCode,
          [Active] = @Active,
          [processList] = @processList,
          [supplierOwning] = @supplierOwning,
          [maintenancePeriod] = @maintenancePeriod
      WHERE ID = @id
    `);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Machine not found' });
    }

    res.json({ message: 'Machine updated successfully' });

  } catch (err) {
    console.error('Error updating machine:', err);
    res.status(500).json({ error: 'Failed to update machine', details: err.message });
  }
});

// Toggle machine status
router.patch('/:id/toggle-status', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({ error: 'Invalid machine ID' });
    }
    
    await pool.connect();
    const request = pool.request();
    request.input('id', sql.Int, parseInt(id));
    
    // First get the current status
    const currentStatusResult = await request.query(`
      SELECT [Active] FROM [LIBALSYS_NEW].[db_accessadmin].[Machines]
      WHERE ID = @id
    `);
    
    if (currentStatusResult.recordset.length === 0) {
      return res.status(404).json({ error: 'Machine not found' });
    }
    
    const currentStatus = currentStatusResult.recordset[0].Active;
    const newStatus = currentStatus === 1 ? 0 : 1;
    
    // Update the status
    const updateRequest = pool.request();
    updateRequest.input('id', sql.Int, parseInt(id));
    updateRequest.input('newStatus', sql.Int, newStatus);
    
    const updateResult = await updateRequest.query(`
      UPDATE [LIBALSYS_NEW].[db_accessadmin].[Machines]
      SET [Active] = @newStatus
      WHERE ID = @id
    `);
    
    if (updateResult.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Machine not found' });
    }
    
    res.json({ 
      message: 'Machine status updated successfully',
      previousStatus: currentStatus,
      newStatus: newStatus
    });
    
  } catch (err) {
    console.error('Error toggling machine status:', err);
    res.status(500).json({ error: 'Failed to toggle machine status', details: err.message });
  }
});

// Delete machine
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({ error: 'Invalid machine ID' });
    }
    
    await pool.connect();
    const request = pool.request();
    request.input('id', sql.Int, parseInt(id));
    
    const result = await request.query(`
      DELETE FROM [LIBALSYS_NEW].[db_accessadmin].[Machines]
      WHERE ID = @id
    `);
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Machine not found' });
    }
    
    res.json({ message: 'Machine deleted successfully' });
  } catch (err) {
    console.error('Error deleting machine:', err);
    res.status(500).json({ error: 'Failed to delete machine', details: err.message });
  }
});

export default router;
