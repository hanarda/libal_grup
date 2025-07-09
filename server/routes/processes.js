import express from 'express';
import { pool } from '../db/stajconfig.js';
import sql from 'mssql';

const router = express.Router();

// Define valid sortable columns to prevent SQL injection in ORDER BY
const validSortColumns = {
  ID: 'p.[ID]',
  parentID: 'p.[parentID]',
  processType: 'p.[processType]',
  processName: 'p.[processName]',
  info: 'p.[info]',
  Active: 'p.[Active]',
  devCode: 'p.[devCode]',
  createdDate: 'p.[createdDate]',
  createdBy: 'p.[createdBy]'
};

// ==============================================
// Process Routes
// ==============================================

// Get all processes with pagination, sorting, and filtering
router.get('/', async (req, res) => {
  try {
    await pool.connect();
    const request = pool.request();

    // --- Parameters ---
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const sortBy = req.query.sortBy || 'ID';
    const sortDir = req.query.sortDir?.toLowerCase() === 'desc' ? 'DESC' : 'ASC';
    const searchTerm = req.query.searchTerm || '';

    // Column Filters
    const columnFilters = {};
    Object.keys(req.query).forEach(key => {
      if (key.endsWith('Filter') && req.query[key]) {
        const columnName = key.replace('Filter', '');
        if (validSortColumns[columnName] || columnName === 'id') {
          columnFilters[columnName === 'id' ? 'ID' : columnName] = req.query[key];
        }
      }
    });

    // Date Range Filters
    const dateRangeFilters = {};
    ['createdDate'].forEach(dateCol => {
      if (req.query[`${dateCol}Start`] || req.query[`${dateCol}End`]) {
        dateRangeFilters[dateCol] = {
          start: req.query[`${dateCol}Start`],
          end: req.query[`${dateCol}End`]
        };
      }
    });

    // --- Build WHERE Clause ---
    let whereClauses = [];
    let counter = 1;

    // Global Search Term
    if (searchTerm) {
      const searchFields = ['p.[processName]', 'p.[info]', 'p.[devCode]'];
      const searchConditions = searchFields.map(field => `${field} LIKE @searchTermParam`);
      whereClauses.push(`(${searchConditions.join(' OR ')})`);
      request.input('searchTermParam', sql.NVarChar, `%${searchTerm}%`);
    }

    // Column Filters
    Object.entries(columnFilters).forEach(([column, value]) => {
      const paramName = `filter_${counter++}`;
      whereClauses.push(`${validSortColumns[column]} LIKE @${paramName}`);
      request.input(paramName, sql.NVarChar, `%${value}%`);
    });

    // Date Range Filters
    Object.entries(dateRangeFilters).forEach(([column, range]) => {
      if (range.start) {
        const startParam = `dateStart_${counter++}`;
        whereClauses.push(`${validSortColumns[column]} >= @${startParam}`);
        request.input(startParam, sql.Date, new Date(range.start));
      }
      if (range.end) {
        const endParam = `dateEnd_${counter++}`;
        whereClauses.push(`${validSortColumns[column]} <= @${endParam}`);
        request.input(endParam, sql.Date, new Date(range.end));
      }
    });

    const whereCondition = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    // --- Build and Execute Main Query ---
    const offset = (page - 1) * limit;
    const query = `
      SELECT 
        p.[ID],
        p.[parentID],
        p.[processType],
        p.[processName],
        p.[info],
        p.[Active],
        p.[devCode],
        p.[createdDate],
        p.[createdBy]
      FROM [LIBALSYS_NEW].[db_accessadmin].[Processes] AS p
      ${whereCondition}
      ORDER BY ${validSortColumns[sortBy] || 'p.[ID]'} ${sortDir}
      OFFSET @offset ROWS
      FETCH NEXT @limit ROWS ONLY
    `;

    request.input('offset', sql.Int, offset);
    request.input('limit', sql.Int, limit);

    const dataResult = await request.query(query);

    // --- Get Total Count ---
    const countRequest = pool.request();
    Object.entries(request.parameters).forEach(([key, value]) => {
      countRequest.input(key, value.type, value.value);
    });

    const countQuery = `
      SELECT COUNT(*) AS totalCount
      FROM [LIBALSYS_NEW].[db_accessadmin].[Processes] AS p
      ${whereCondition}
    `;

    const countResult = await countRequest.query(countQuery);
    const totalCount = countResult.recordset[0].totalCount;

    res.json({
      processes: dataResult.recordset,
      totalCount: totalCount,
      page: page,
      limit: limit,
      totalPages: Math.ceil(totalCount / limit)
    });

  } catch (err) {
    console.error('Error fetching processes:', err);
    res.status(500).json({ error: 'Failed to fetch processes', details: err.message });
  }
});

// Get a process by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    await pool.connect();
    
    const query = `
      SELECT 
        [ID],
        [parentID],
        [processType],
        [processName],
        [info],
        [Active],
        [devCode],
        [createdDate],
        [createdBy]
      FROM [LIBALSYS_NEW].[db_accessadmin].[Processes]
      WHERE ID = @id
    `;
    
    const result = await pool.request()
      .input('id', sql.NVarChar, id)
      .query(query);
    
    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Process not found' });
    }
    
    res.json(result.recordset[0]);
  } catch (err) {
    console.error('Error fetching process:', err);
    res.status(500).json({ error: 'Failed to fetch process', details: err.message });
  }
});

// Create a new process
router.post('/', async (req, res) => {
  try {
    const { 
      ID,
      parentID,
      processType,
      processName,
      info,
      Active = 1,
      devCode,
      createdBy
    } = req.body;
    
    // Validate required fields
    if (!processName) {
      return res.status(400).json({ error: 'Process name is required' });
    }
    
    await pool.connect();
    
    const query = `
      INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[Processes]
        ([ID],
        [parentID],
        [processType],
        [processName],
        [info],
        [Active],
        [devCode],
        [createdDate],
        [createdBy])
      VALUES
        (@ID,
        @parentID,
        @processType,
        @processName,
        @info,
        @Active,
        @devCode,
        GETDATE(),
        @createdBy);
      
      SELECT SCOPE_IDENTITY() AS ID;
    `;
    
    const result = await pool.request()
      .input('ID', sql.NVarChar, ID)
      .input('parentID', sql.NVarChar, parentID || null)
      .input('processType', sql.Int, processType || null)
      .input('processName', sql.NVarChar, processName)
      .input('info', sql.NVarChar, info || null)
      .input('Active', sql.Int, Active)
      .input('devCode', sql.NVarChar, devCode || null)
      .input('createdBy', sql.Int, createdBy || null)
      .query(query);
    
    const newProcessId = result.recordset[0].ID;
    
    res.status(201).json({
      message: 'Process created successfully',
      processId: newProcessId
    });
  } catch (err) {
    console.error('Error creating process:', err);
    res.status(500).json({ error: 'Failed to create process', details: err.message });
  }
});

// Update a process
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      parentID,
      processType,
      processName,
      info,
      Active,
      devCode,
      createdBy
    } = req.body;
    
    // Ensure at least one field is being updated
    if (Object.keys(req.body).length === 0) {
      return res.status(400).json({ error: 'No update data provided' });
    }
    
    await pool.connect();
    
    // Build SET clause dynamically
    const setClauses = [];
    const request = pool.request();
    request.input('id', sql.NVarChar, id);
    
    if (parentID !== undefined) {
      setClauses.push('[parentID] = @parentID');
      request.input('parentID', sql.NVarChar, parentID);
    }
    
    if (processType !== undefined) {
      setClauses.push('[processType] = @processType');
      request.input('processType', sql.Int, processType);
    }
    
    if (processName !== undefined) {
      setClauses.push('[processName] = @processName');
      request.input('processName', sql.NVarChar, processName);
    }
    
    if (info !== undefined) {
      setClauses.push('[info] = @info');
      request.input('info', sql.NVarChar, info);
    }
    
    if (Active !== undefined) {
      setClauses.push('[Active] = @Active');
      request.input('Active', sql.Int, Active);
    }
    
    if (devCode !== undefined) {
      setClauses.push('[devCode] = @devCode');
      request.input('devCode', sql.NVarChar, devCode);
    }
    
    if (createdBy !== undefined) {
      setClauses.push('[createdBy] = @createdBy');
      request.input('createdBy', sql.Int, createdBy);
    }
    
    const query = `
      UPDATE [LIBALSYS_NEW].[db_accessadmin].[Processes]
      SET ${setClauses.join(', ')}
      WHERE ID = @id
    `;
    
    const result = await request.query(query);
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Process not found' });
    }
    
    res.json({ message: 'Process updated successfully' });
  } catch (err) {
    console.error('Error updating process:', err);
    res.status(500).json({ error: 'Failed to update process', details: err.message });
  }
});

// Delete a process
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    await pool.connect();
    
    const query = `
      DELETE FROM [LIBALSYS_NEW].[db_accessadmin].[Processes]
      WHERE ID = @id
    `;
    
    const result = await pool.request()
      .input('id', sql.NVarChar, id)
      .query(query);
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Process not found' });
    }
    
    res.json({ message: 'Process deleted successfully' });
  } catch (err) {
    console.error('Error deleting process:', err);
    res.status(500).json({ error: 'Failed to delete process', details: err.message });
  }
});

export default router; 