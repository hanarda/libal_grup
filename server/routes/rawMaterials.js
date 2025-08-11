import express from 'express';
import { pool } from '../db/stajconfig.js';
import sql from 'mssql';

const router = express.Router();

// Define valid sortable columns for RawMaterials
const validSortColumns = {
  ID: '[ID]',
  rawMaterialGroupID: '[rawMaterialGroupID]',
  rawMaterialStandardID: '[rawMaterialStandardID]',
  rawMaterialName: '[rawMaterialName]',
  rawMaterialStandardNO: '[rawMaterialStandardNO]',
  specificWeight: '[specificWeight]',
  info: '[info]',
  Active: '[Active]',
  devCode: '[devCode]',
  createdDate: '[createdDate]',
  createdBy: '[createdBy]'
};

// ==============================================
// Raw Materials Routes
// ==============================================

// Get all raw material groups
router.get('/groups', async (req, res) => {
  try {
    await pool.connect();
    
    const query = `
      SELECT *
      FROM [LIBALSYS_NEW].[db_accessadmin].[rawMaterialsGroups]
      WHERE Active = 1
      ORDER BY groupName;
    `;
    
    const result = await pool.request().query(query);
    res.json(result.recordset);
  } catch (err) {
    console.error('Error fetching raw material groups:', err);
    res.status(500).json({ error: 'Failed to fetch raw material groups', details: err.message });
  }
});

// Get all raw materials with pagination, sorting, and filtering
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
        const effectiveColumnName = columnName === 'id' ? 'ID' : columnName;
        if (validSortColumns[effectiveColumnName]) {
          columnFilters[effectiveColumnName] = req.query[key];
        }
      }
    });

    // --- Build WHERE Clause ---
    let whereClauses = [`r.Active = 1`]; // Base condition: only active raw materials
    let counter = 1;

    // Global Search Term
    if (searchTerm) {
      const searchFields = ['r.[rawMaterialName]', 'r.[rawMaterialStandardNO]', 'r.[info]'];
      const searchConditions = searchFields.map(field => `${field} LIKE @searchTermParam`);
      whereClauses.push(`(${searchConditions.join(' OR ')})`);
      request.input('searchTermParam', sql.NVarChar, `%${searchTerm}%`);
    }

    // Column Filters
    Object.entries(columnFilters).forEach(([column, value]) => {
      const paramName = `colFilter_${counter++}`;
      let dbColumn = validSortColumns[column];

      if (!dbColumn) return;
      
      // Add table alias to the column reference
      dbColumn = 'r.' + dbColumn;

      if (column === 'Active') {
        whereClauses.push(`${dbColumn} = @${paramName}`);
        request.input(paramName, sql.Int, parseInt(value));
      } else if (column === 'specificWeight') {
        whereClauses.push(`${dbColumn} = @${paramName}`);
        request.input(paramName, sql.Float, parseFloat(value));
      } else {
        whereClauses.push(`${dbColumn} LIKE @${paramName}`);
        request.input(paramName, sql.NVarChar, `%${value}%`);
      }
    });

    const whereCondition = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    // --- Build ORDER BY Clause ---
    const orderByColumn = validSortColumns[sortBy] || validSortColumns.ID;
    const orderByClause = `ORDER BY r.${orderByColumn} ${sortDir}`;

    // --- Calculate OFFSET ---
    const offset = (page - 1) * limit;

    // --- Main Query ---
    const dataQuery = `
      SELECT r.*, 
             g.groupName as rawMaterialGroupName,
             s.StandardName as rawMaterialStandardName
      FROM [LIBALSYS_NEW].[db_accessadmin].[rawMaterials] r
      LEFT JOIN [LIBALSYS_NEW].[db_accessadmin].[rawMaterialsGroups] g ON r.rawMaterialGroupID = g.ID
      LEFT JOIN [LIBALSYS_NEW].[db_accessadmin].[rawMaterialStandards] s ON r.rawMaterialStandardID = s.ID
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
      const dbColumn = validSortColumns[column];
      if (!dbColumn) return;

      if (column === 'Active') {
        countRequest.input(paramName, sql.Int, parseInt(value));
      } else if (column === 'specificWeight') {
        countRequest.input(paramName, sql.Float, parseFloat(value));
      } else {
        countRequest.input(paramName, sql.NVarChar, `%${value}%`);
      }
    });

    const countQuery = `
      SELECT COUNT(*) AS totalCount
      FROM [LIBALSYS_NEW].[db_accessadmin].[rawMaterials] r
      ${whereCondition};
    `;

    const countResult = await countRequest.query(countQuery);
    const totalCount = countResult.recordset[0].totalCount;

    res.json({
      rawMaterials: dataResult.recordset,
      totalCount: totalCount,
      page: page,
      limit: limit,
      totalPages: Math.ceil(totalCount / limit)
    });

  } catch (err) {
    console.error('Error fetching raw materials:', err);
    res.status(500).json({ error: 'Failed to fetch raw materials', details: err.message });
  }
});

// Get a raw material by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const parsedId = parseInt(id, 10);

    if (isNaN(parsedId)) {
      return res.status(400).json({ error: 'Invalid raw material ID format' });
    }

    await pool.connect();

    const query = `
      SELECT r.*,
             g.groupName as rawMaterialGroupName,
             s.StandardName as rawMaterialStandardName
      FROM [LIBALSYS_NEW].[db_accessadmin].[rawMaterials] r
      LEFT JOIN [LIBALSYS_NEW].[db_accessadmin].[rawMaterialsGroups] g ON r.rawMaterialGroupID = g.ID
      LEFT JOIN [LIBALSYS_NEW].[db_accessadmin].[rawMaterialStandards] s ON r.rawMaterialStandardID = s.ID
      WHERE r.ID = @id;
    `;

    const result = await pool.request()
      .input('id', sql.Int, parsedId)
      .query(query);

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Raw material not found' });
    }

    res.json(result.recordset[0]);
  } catch (err) {
    console.error('Error fetching raw material:', err);
    res.status(500).json({ error: 'Failed to fetch raw material', details: err.message });
  }
});

// Create a new raw material
router.post('/', async (req, res) => {
  try {
    const {
      rawMaterialGroupID,
      rawMaterialStandardID,
      rawMaterialName,
      rawMaterialStandardNO,
      specificWeight,
      info,
      Active = 1,
      devCode,
      createdBy
    } = req.body;

    // Validate required fields
    if (!rawMaterialName) {
      return res.status(400).json({ error: 'Raw material name is required' });
    }

    await pool.connect();

    const query = `
      INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[rawMaterials] (
        [rawMaterialGroupID], [rawMaterialStandardID], [rawMaterialName],
        [rawMaterialStandardNO], [specificWeight], [info], [Active],
        [devCode], [createdDate], [createdBy]
      )
      VALUES (
        @rawMaterialGroupID, @rawMaterialStandardID, @rawMaterialName,
        @rawMaterialStandardNO, @specificWeight, @info, @Active,
        @devCode, GETDATE(), @createdBy
      );
      
      SELECT SCOPE_IDENTITY() AS newId;
    `;

    const result = await pool.request()
      .input('rawMaterialGroupID', sql.Int, rawMaterialGroupID || null)
      .input('rawMaterialStandardID', sql.Int, rawMaterialStandardID || null)
      .input('rawMaterialName', sql.NVarChar, rawMaterialName)
      .input('rawMaterialStandardNO', sql.NVarChar, rawMaterialStandardNO || null)
      .input('specificWeight', sql.Float, specificWeight || null)
      .input('info', sql.NVarChar, info || null)
      .input('Active', sql.Int, Active)
      .input('devCode', sql.NVarChar, devCode || null)
      .input('createdBy', sql.Int, createdBy || null)
      .query(query);

    const newId = result.recordset[0].newId;

    res.status(201).json({
      message: 'Raw material created successfully',
      id: newId
    });
  } catch (err) {
    console.error('Error creating raw material:', err);
    res.status(500).json({ error: 'Failed to create raw material', details: err.message });
  }
});

// Update a raw material
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const parsedId = parseInt(id, 10);

    if (isNaN(parsedId)) {
      return res.status(400).json({ error: 'Invalid raw material ID format' });
    }

    const {
      rawMaterialGroupID,
      rawMaterialStandardID,
      rawMaterialName,
      rawMaterialStandardNO,
      specificWeight,
      info,
      Active,
      devCode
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

    // Add fields to update if they exist in the request body
    if (rawMaterialGroupID !== undefined) { setClauses.push('[rawMaterialGroupID] = @rawMaterialGroupID'); request.input('rawMaterialGroupID', sql.Int, rawMaterialGroupID); }
    if (rawMaterialStandardID !== undefined) { setClauses.push('[rawMaterialStandardID] = @rawMaterialStandardID'); request.input('rawMaterialStandardID', sql.Int, rawMaterialStandardID); }
    if (rawMaterialName !== undefined) { setClauses.push('[rawMaterialName] = @rawMaterialName'); request.input('rawMaterialName', sql.NVarChar, rawMaterialName); }
    if (rawMaterialStandardNO !== undefined) { setClauses.push('[rawMaterialStandardNO] = @rawMaterialStandardNO'); request.input('rawMaterialStandardNO', sql.NVarChar, rawMaterialStandardNO); }
    if (specificWeight !== undefined) { setClauses.push('[specificWeight] = @specificWeight'); request.input('specificWeight', sql.Float, specificWeight); }
    if (info !== undefined) { setClauses.push('[info] = @info'); request.input('info', sql.NVarChar, info); }
    if (Active !== undefined) { setClauses.push('[Active] = @Active'); request.input('Active', sql.Int, Active); }
    if (devCode !== undefined) { setClauses.push('[devCode] = @devCode'); request.input('devCode', sql.NVarChar, devCode); }

    if (setClauses.length === 0) {
      return res.status(400).json({ error: 'No valid update fields provided' });
    }

    const query = `
      UPDATE [LIBALSYS_NEW].[db_accessadmin].[rawMaterials]
      SET ${setClauses.join(', ')}
      WHERE ID = @id
    `;

    const result = await request.query(query);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Raw material not found' });
    }

    res.json({ message: 'Raw material updated successfully' });
  } catch (err) {
    console.error('Error updating raw material:', err);
    res.status(500).json({ error: 'Failed to update raw material', details: err.message });
  }
});

// Delete a raw material (soft delete by setting Active = 0)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const parsedId = parseInt(id, 10);

    if (isNaN(parsedId)) {
      return res.status(400).json({ error: 'Invalid raw material ID format' });
    }

    await pool.connect();

    const query = `
      UPDATE [LIBALSYS_NEW].[db_accessadmin].[rawMaterials]
      SET Active = 0
      WHERE ID = @id
    `;

    const result = await pool.request()
      .input('id', sql.Int, parsedId)
      .query(query);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Raw material not found' });
    }

    res.json({ message: 'Raw material deleted successfully' });
  } catch (err) {
    console.error('Error deleting raw material:', err);
    res.status(500).json({ error: 'Failed to delete raw material', details: err.message });
  }
});

export default router;