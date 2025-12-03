import express from 'express';
import sql from 'mssql';
import { poolConnect } from '../db/stajconfig.js';

const router = express.Router();

// Get all measure types
router.get('/measure-types', async (req, res) => {
  try {
    const pool = await poolConnect;
    
    const result = await pool.request()
      .query(`
        SELECT ID, measureName, measureNameEN, measureType, formID
        FROM db_accessadmin.rawMaterialFormNameRows
        WHERE Active = 1
      `);

    res.json(result.recordset);
  } catch (err) {
    console.error('Error fetching measure types:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all form names
router.get('/form-names', async (req, res) => {
  try {
    const pool = await poolConnect;
    
    const result = await pool.request()
      .query(`
        SELECT ID, formName, info, Active
        FROM db_accessadmin.rawMaterialFormNames
        WHERE Active = 1
      `);

    res.json(result.recordset);
  } catch (err) {
    console.error('Error fetching form names:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get production requirements with pagination and filtering
router.get('/production-requirements', async (req, res) => {
  try {
    const pool = await poolConnect;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const sortBy = req.query.sortBy || 'ID';
    const sortDir = req.query.sortDir || 'asc';
    const searchTerm = req.query.searchTerm || '';

    // Build the base query for ProductionRequirements table
    let query = `
      SELECT *
      FROM db_accessadmin.ProductionRequirements
      WHERE 1=1
    `;

    // Add search conditions if searchTerm exists
    if (searchTerm) {
      query += `
        AND (
          CAST(ID AS VARCHAR) LIKE @searchTerm
          OR OrderNumber LIKE @searchTerm
          OR ProductCode LIKE @searchTerm
          OR CAST(Quantity AS VARCHAR) LIKE @searchTerm
          OR RawMaterialForm LIKE @searchTerm
          OR RawMaterialMeasures LIKE @searchTerm
          OR RawMaterialName LIKE @searchTerm
          OR RawMaterialGroup LIKE @searchTerm
          OR Status LIKE @searchTerm
          OR CAST(CalculatedQuantity AS VARCHAR) LIKE @searchTerm
          OR CAST(OrderQuantity AS VARCHAR) LIKE @searchTerm
        )
      `;
    }

    // Add column filters
    Object.keys(req.query).forEach(key => {
      if (key.endsWith('Filter') && req.query[key]) {
        const columnName = key.replace('Filter', '');
        if (['ID', 'OrderNumber', 'ProductCode', 'Quantity', 'RawMaterialForm', 'RawMaterialMeasures', 
             'RawMaterialName', 'RawMaterialGroup', 'Status', 'CalculatedQuantity', 'OrderQuantity', 'Active'].includes(columnName)) {
          if (columnName === 'Active') {
            query += ` AND ${columnName} = @${columnName}Filter`;
          } else {
            query += ` AND CAST(${columnName} AS VARCHAR) LIKE @${columnName}Filter`;
          }
        }
      }
    });

    // Add sorting
    query += ` ORDER BY ${sortBy} ${sortDir}`;

    // Add pagination
    query += ` OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY`;

    // Get total count
    let countQuery = `
      SELECT COUNT(*) as totalCount
      FROM db_accessadmin.ProductionRequirements
      WHERE 1=1
    `;

    if (searchTerm) {
      countQuery += `
        AND (
          CAST(ID AS VARCHAR) LIKE @searchTerm
          OR OrderNumber LIKE @searchTerm
          OR ProductCode LIKE @searchTerm
          OR CAST(Quantity AS VARCHAR) LIKE @searchTerm
          OR RawMaterialForm LIKE @searchTerm
          OR RawMaterialMeasures LIKE @searchTerm
          OR RawMaterialName LIKE @searchTerm
          OR RawMaterialGroup LIKE @searchTerm
          OR Status LIKE @searchTerm
          OR CAST(CalculatedQuantity AS VARCHAR) LIKE @searchTerm
          OR CAST(OrderQuantity AS VARCHAR) LIKE @searchTerm
        )
      `;
    }

    // Add column filters to count query
    Object.keys(req.query).forEach(key => {
      if (key.endsWith('Filter') && req.query[key]) {
        const columnName = key.replace('Filter', '');
        if (['ID', 'OrderNumber', 'ProductCode', 'Quantity', 'RawMaterialForm', 'RawMaterialMeasures', 
             'RawMaterialName', 'RawMaterialGroup', 'Status', 'CalculatedQuantity', 'OrderQuantity', 'Active'].includes(columnName)) {
          if (columnName === 'Active') {
            countQuery += ` AND ${columnName} = @${columnName}Filter`;
          } else {
            countQuery += ` AND CAST(${columnName} AS VARCHAR) LIKE @${columnName}Filter`;
          }
        }
      }
    });

    const request = pool.request()
      .input('searchTerm', sql.VarChar, `%${searchTerm}%`)
      .input('offset', sql.Int, offset)
      .input('limit', sql.Int, limit);

    // Add column filter parameters
    Object.keys(req.query).forEach(key => {
      if (key.endsWith('Filter') && req.query[key]) {
        const columnName = key.replace('Filter', '');
        if (['ID', 'OrderNumber', 'ProductCode', 'Quantity', 'RawMaterialForm', 'RawMaterialMeasures', 
             'RawMaterialName', 'RawMaterialGroup', 'Status', 'CalculatedQuantity', 'OrderQuantity', 'Active'].includes(columnName)) {
          if (columnName === 'Active') {
            request.input(`${columnName}Filter`, sql.Bit, parseInt(req.query[key]));
          } else {
            request.input(`${columnName}Filter`, sql.VarChar, `%${req.query[key]}%`);
          }
        }
      }
    });

    const result = await request.query(query);

    const countRequest = pool.request()
      .input('searchTerm', sql.VarChar, `%${searchTerm}%`);

    // Add column filter parameters to count request
    Object.keys(req.query).forEach(key => {
      if (key.endsWith('Filter') && req.query[key]) {
        const columnName = key.replace('Filter', '');
        if (['ID', 'OrderNumber', 'ProductCode', 'Quantity', 'RawMaterialForm', 'RawMaterialMeasures', 
             'RawMaterialName', 'RawMaterialGroup', 'Status', 'CalculatedQuantity', 'OrderQuantity', 'Active'].includes(columnName)) {
          if (columnName === 'Active') {
            countRequest.input(`${columnName}Filter`, sql.Bit, parseInt(req.query[key]));
          } else {
            countRequest.input(`${columnName}Filter`, sql.VarChar, `%${req.query[key]}%`);
          }
        }
      }
    });

    const countResult = await countRequest.query(countQuery);

    const totalCount = countResult.recordset[0].totalCount;
    const totalPages = Math.ceil(totalCount / limit);

    res.json({
      productionRequirements: result.recordset,
      totalCount,
      totalPages,
      currentPage: page
    });

  } catch (err) {
    console.error('Error fetching production requirements:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all prescriptions with pagination and filtering
router.get('/', async (req, res) => {
  try {
    const pool = await poolConnect;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const sortBy = req.query.sortBy || 'ID';
    const sortDir = req.query.sortDir || 'asc';
    const searchTerm = req.query.searchTerm || '';

    // Build the base query for ProductionRequirements table with form name join
    let query = `
      SELECT pr.*, rmfn.formName as RawMaterialFormName
      FROM db_accessadmin.ProductionRequirements pr
      LEFT JOIN db_accessadmin.rawMaterialFormNames rmfn ON pr.RawMaterialForm = rmfn.ID
      WHERE pr.Status != 0
    `;

    // Add search conditions if searchTerm exists
    if (searchTerm) {
      query += `
        AND (
          CAST(pr.ID AS VARCHAR) LIKE @searchTerm
          OR pr.OrderNumber LIKE @searchTerm
          OR pr.ProductCode LIKE @searchTerm
          OR CAST(pr.Quantity AS VARCHAR) LIKE @searchTerm
          OR pr.RawMaterialForm LIKE @searchTerm
          OR rmfn.formName LIKE @searchTerm
          OR pr.RawMaterialMeasures LIKE @searchTerm
          OR pr.RawMaterialName LIKE @searchTerm
          OR pr.RawMaterialGroup LIKE @searchTerm
          OR CAST(pr.Status AS VARCHAR) LIKE @searchTerm
          OR CAST(pr.CalculatedQuantity AS VARCHAR) LIKE @searchTerm
          OR CAST(pr.OrderQuantity AS VARCHAR) LIKE @searchTerm
          OR CAST(pr.RMOrderQuantity AS VARCHAR) LIKE @searchTerm
          OR CAST(pr.SupplierID AS VARCHAR) LIKE @searchTerm
          OR CAST(pr.UnitPrice AS VARCHAR) LIKE @searchTerm
          OR pr.CurrencyType LIKE @searchTerm
          OR CAST(pr.DeliveryDate AS VARCHAR) LIKE @searchTerm
        )
      `;
    }

    // Add column filters
    Object.keys(req.query).forEach(key => {
      if (key.endsWith('Filter') && req.query[key]) {
        const columnName = key.replace('Filter', '');
        if (['ID', 'OrderNumber', 'ProductCode', 'Quantity', 'RawMaterialForm', 'RawMaterialMeasures', 
             'RawMaterialName', 'RawMaterialGroup', 'Status', 'CalculatedQuantity', 'OrderQuantity', 
             'RMOrderQuantity', 'Active', 'SupplierID', 'UnitPrice', 'CurrencyType', 'DeliveryDate'].includes(columnName)) {
          if (columnName === 'Active') {
            query += ` AND pr.${columnName} = @${columnName}Filter`;
          } else {
            query += ` AND CAST(pr.${columnName} AS VARCHAR) LIKE @${columnName}Filter`;
          }
        }
      }
    });

    // Add sorting
    query += ` ORDER BY pr.${sortBy} ${sortDir}`;

    // Add pagination
    query += ` OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY`;

    // Get total count
    let countQuery = `
      SELECT COUNT(*) as totalCount
      FROM db_accessadmin.ProductionRequirements pr
      LEFT JOIN db_accessadmin.rawMaterialFormNames rmfn ON pr.RawMaterialForm = rmfn.ID
      WHERE pr.Status != 0
    `;

    if (searchTerm) {
      countQuery += `
        AND (
          CAST(pr.ID AS VARCHAR) LIKE @searchTerm
          OR pr.OrderNumber LIKE @searchTerm
          OR pr.ProductCode LIKE @searchTerm
          OR CAST(pr.Quantity AS VARCHAR) LIKE @searchTerm
          OR pr.RawMaterialForm LIKE @searchTerm
          OR rmfn.formName LIKE @searchTerm
          OR pr.RawMaterialMeasures LIKE @searchTerm
          OR pr.RawMaterialName LIKE @searchTerm
          OR pr.RawMaterialGroup LIKE @searchTerm
          OR CAST(pr.Status AS VARCHAR) LIKE @searchTerm
          OR CAST(pr.CalculatedQuantity AS VARCHAR) LIKE @searchTerm
          OR CAST(pr.OrderQuantity AS VARCHAR) LIKE @searchTerm
          OR CAST(pr.RMOrderQuantity AS VARCHAR) LIKE @searchTerm
          OR CAST(pr.SupplierID AS VARCHAR) LIKE @searchTerm
          OR CAST(pr.UnitPrice AS VARCHAR) LIKE @searchTerm
          OR pr.CurrencyType LIKE @searchTerm
          OR CAST(pr.DeliveryDate AS VARCHAR) LIKE @searchTerm
        )
      `;
    }

    // Add column filters to count query
    Object.keys(req.query).forEach(key => {
      if (key.endsWith('Filter') && req.query[key]) {
        const columnName = key.replace('Filter', '');
        if (['ID', 'OrderNumber', 'ProductCode', 'Quantity', 'RawMaterialForm', 'RawMaterialMeasures', 
             'RawMaterialName', 'RawMaterialGroup', 'Status', 'CalculatedQuantity', 'OrderQuantity', 
             'RMOrderQuantity', 'Active', 'SupplierID', 'UnitPrice', 'CurrencyType', 'DeliveryDate'].includes(columnName)) {
          if (columnName === 'Active') {
            countQuery += ` AND pr.${columnName} = @${columnName}Filter`;
          } else {
            countQuery += ` AND CAST(pr.${columnName} AS VARCHAR) LIKE @${columnName}Filter`;
          }
        }
      }
    });

    const request = pool.request()
      .input('searchTerm', sql.VarChar, `%${searchTerm}%`)
      .input('offset', sql.Int, offset)
      .input('limit', sql.Int, limit);

    // Add column filter parameters
    Object.keys(req.query).forEach(key => {
      if (key.endsWith('Filter') && req.query[key]) {
        const columnName = key.replace('Filter', '');
        if (['ID', 'OrderNumber', 'ProductCode', 'Quantity', 'RawMaterialForm', 'RawMaterialMeasures', 
             'RawMaterialName', 'RawMaterialGroup', 'Status', 'CalculatedQuantity', 'OrderQuantity', 
             'RMOrderQuantity', 'Active', 'SupplierID', 'UnitPrice', 'CurrencyType', 'DeliveryDate'].includes(columnName)) {
          if (columnName === 'Active') {
            request.input(`${columnName}Filter`, sql.Bit, parseInt(req.query[key]));
          } else {
            request.input(`${columnName}Filter`, sql.VarChar, `%${req.query[key]}%`);
          }
        }
      }
    });

    const result = await request.query(query);

    const countRequest = pool.request()
      .input('searchTerm', sql.VarChar, `%${searchTerm}%`);

    // Add column filter parameters to count request
    Object.keys(req.query).forEach(key => {
      if (key.endsWith('Filter') && req.query[key]) {
        const columnName = key.replace('Filter', '');
        if (['ID', 'OrderNumber', 'ProductCode', 'Quantity', 'RawMaterialForm', 'RawMaterialMeasures', 
             'RawMaterialName', 'RawMaterialGroup', 'Status', 'CalculatedQuantity', 'OrderQuantity', 
             'RMOrderQuantity', 'Active', 'SupplierID', 'UnitPrice', 'CurrencyType', 'DeliveryDate'].includes(columnName)) {
          if (columnName === 'Active') {
            countRequest.input(`${columnName}Filter`, sql.Bit, parseInt(req.query[key]));
          } else {
            countRequest.input(`${columnName}Filter`, sql.VarChar, `%${req.query[key]}%`);
          }
        }
      }
    });

    const countResult = await countRequest.query(countQuery);

    const totalCount = countResult.recordset[0].totalCount;
    const totalPages = Math.ceil(totalCount / limit);

    res.json({
      prescriptions: result.recordset,
      totalCount,
      totalPages,
      currentPage: page
    });

  } catch (err) {
    console.error('Error fetching prescriptions:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get a single prescription by ID
router.get('/:id', async (req, res) => {
  try {
    const pool = await poolConnect;
    const id = parseInt(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid prescription ID' });
    }

    const result = await pool.request()
      .input('id', sql.Int, id)
      .query(`
        SELECT 
          p.*,
          rm.rawMaterialName,
          rmg.groupName,
          rms.StandardName,
          rmn.formName
        FROM db_accessadmin.Prescriptions p
        LEFT JOIN db_accessadmin.rawMaterials rm ON p.rawMaterialID = rm.ID
        LEFT JOIN db_accessadmin.rawMaterialsGroups rmg ON rm.rawMaterialGroupID = rmg.ID
        LEFT JOIN db_accessadmin.rawMaterialStandards rms ON rm.rawMaterialStandardID = rms.ID
        LEFT JOIN db_accessadmin.rawMaterialFormNames rmn ON p.rawMaterialFormID = rmn.ID
        WHERE p.ID = @id
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Prescription not found' });
    }

    res.json(result.recordset[0]);
  } catch (err) {
    console.error('Error fetching prescription:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create a new prescription
router.post('/', async (req, res) => {
  try {
    const pool = await poolConnect;
    const {
      libalProductID,
      rawMaterialID,
      rawMaterialQuantity,
      rawMaterialMeasureType,
      rawMaterialFormID,
      variationNumber,
      isFavorite,
      Active,
      devCode,
      measureValues
    } = req.body;

    const result = await pool.request()
      .input('libalProductID', sql.Int, libalProductID)
      .input('rawMaterialID', sql.Int, rawMaterialID)
      .input('rawMaterialQuantity', sql.Float, rawMaterialQuantity)
      .input('rawMaterialMeasureType', sql.NVarChar, rawMaterialMeasureType)
      .input('rawMaterialFormID', sql.Int, rawMaterialFormID)
      .input('variationNumber', sql.Int, variationNumber)
      .input('isFavorite', sql.Int, isFavorite)
      .input('Active', sql.Int, Active)
      .input('devCode', sql.NVarChar, devCode)
      .input('measureValues', sql.NVarChar, measureValues)
      .input('createdBy', sql.Int, req.user?.ID || 1)
      .query(`
        INSERT INTO db_accessadmin.Prescriptions (
          libalProductID,
          rawMaterialID,
          rawMaterialQuantity,
          rawMaterialMeasureType,
          rawMaterialFormID,
          variationNumber,
          isFavorite,
          Active,
          devCode,
          measureValues,
          createdDate,
          createdBy
        )
        VALUES (
          @libalProductID,
          @rawMaterialID,
          @rawMaterialQuantity,
          @rawMaterialMeasureType,
          @rawMaterialFormID,
          @variationNumber,
          @isFavorite,
          @Active,
          @devCode,
          @measureValues,
          GETDATE(),
          @createdBy
        );
        
        SELECT SCOPE_IDENTITY() AS ID;
      `);

    res.status(201).json({
      ID: result.recordset[0].ID,
      message: 'Prescription created successfully'
    });
  } catch (err) {
    console.error('Error creating prescription:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update a prescription
router.put('/:id', async (req, res) => {
  try {
    const pool = await poolConnect;
    const id = parseInt(req.params.id);
    const {
      libalProductID,
      rawMaterialID,
      rawMaterialQuantity,
      rawMaterialMeasureType,
      rawMaterialFormID,
      variationNumber,
      isFavorite,
      Active,
      devCode,
      measureValues
    } = req.body;

    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid prescription ID' });
    }

    const result = await pool.request()
      .input('id', sql.Int, id)
      .input('libalProductID', sql.Int, libalProductID)
      .input('rawMaterialID', sql.Int, rawMaterialID)
      .input('rawMaterialQuantity', sql.Float, rawMaterialQuantity)
      .input('rawMaterialMeasureType', sql.NVarChar, rawMaterialMeasureType)
      .input('rawMaterialFormID', sql.Int, rawMaterialFormID)
      .input('variationNumber', sql.Int, variationNumber)
      .input('isFavorite', sql.Int, isFavorite)
      .input('Active', sql.Int, Active)
      .input('devCode', sql.NVarChar, devCode)
      .input('measureValues', sql.NVarChar, measureValues)
      .query(`
        UPDATE db_accessadmin.Prescriptions
        SET 
          libalProductID = @libalProductID,
          rawMaterialID = @rawMaterialID,
          rawMaterialQuantity = @rawMaterialQuantity,
          rawMaterialMeasureType = @rawMaterialMeasureType,
          rawMaterialFormID = @rawMaterialFormID,
          variationNumber = @variationNumber,
          isFavorite = @isFavorite,
          Active = @Active,
          devCode = @devCode,
          measureValues = @measureValues
        WHERE ID = @id
      `);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Prescription not found' });
    }

    res.json({ message: 'Prescription updated successfully' });
  } catch (err) {
    console.error('Error updating prescription:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete a prescription
router.delete('/:id', async (req, res) => {
  try {
    const pool = await poolConnect;
    const id = parseInt(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid prescription ID' });
    }

    const result = await pool.request()
      .input('id', sql.Int, id)
      .query('DELETE FROM db_accessadmin.Prescriptions WHERE ID = @id');

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Prescription not found' });
    }

    res.json({ message: 'Prescription deleted successfully' });
  } catch (err) {
    console.error('Error deleting prescription:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Toggle favorite status
router.put('/:id/favorite', async (req, res) => {
  try {
    const pool = await poolConnect;
    const id = parseInt(req.params.id);
    const { isFavorite } = req.body;

    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid prescription ID' });
    }

    const result = await pool.request()
      .input('id', sql.Int, id)
      .input('isFavorite', sql.Int, isFavorite)
      .query(`
        UPDATE db_accessadmin.Prescriptions
        SET isFavorite = @isFavorite
        WHERE ID = @id
      `);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Prescription not found' });
    }

    res.json({ message: 'Favorite status updated successfully' });
  } catch (err) {
    console.error('Error updating favorite status:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Toggle active status
router.put('/:id/active', async (req, res) => {
  try {
    const pool = await poolConnect;
    const id = parseInt(req.params.id);
    const { Active } = req.body;

    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid prescription ID' });
    }

    const result = await pool.request()
      .input('id', sql.Int, id)
      .input('Active', sql.Int, Active)
      .query(`
        UPDATE db_accessadmin.Prescriptions
        SET Active = @Active
        WHERE ID = @id
      `);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Prescription not found' });
    }

    res.json({ message: 'Active status updated successfully' });
  } catch (err) {
    console.error('Error updating active status:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update a production requirement (edit order)
router.put('/production-requirement/:id', async (req, res) => {
  try {
    const pool = await poolConnect;
    const id = parseInt(req.params.id);
    const { 
      supplierId,
      unitPrice,
      quantity,
      currencyType,
      deliveryDate 
    } = req.body;

    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid production requirement ID' });
    }

    // Validate required fields
    if (!supplierId || !unitPrice || !quantity) {
      return res.status(400).json({ 
        error: 'Missing required fields: supplierId, unitPrice, quantity' 
      });
    }

    // Validate that unitPrice and quantity are not negative
    if (parseFloat(unitPrice) < 0) {
      return res.status(400).json({ 
        error: 'Unit price cannot be negative' 
      });
    }

    if (parseFloat(quantity) <= 0) {
      return res.status(400).json({ 
        error: 'Quantity must be greater than zero' 
      });
    }

    // Update the ProductionRequirements record
    const result = await pool.request()
      .input('id', sql.Int, id)
      .input('supplierId', sql.Int, supplierId)
      .input('unitPrice', sql.Decimal(18, 2), parseFloat(unitPrice))
      .input('quantity', sql.Decimal(18, 2), parseFloat(quantity))
      .input('currencyType', sql.VarChar(3), currencyType || 'EUR')
      .input('deliveryDate', sql.DateTime, deliveryDate ? new Date(deliveryDate) : null)
      .input('modifiedDate', sql.DateTime, new Date())
      .query(`
        UPDATE db_accessadmin.ProductionRequirements 
        SET 
          SupplierID = @supplierId,
          UnitPrice = @unitPrice,
          RMOrderQuantity = @quantity,
          CurrencyType = @currencyType,
          DeliveryDate = @deliveryDate,
          ModifiedDate = @modifiedDate
        WHERE ID = @id
      `);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Production requirement not found' });
    }

    res.json({
      success: true,
      productionRequirementId: id,
      message: 'Order updated successfully'
    });

  } catch (err) {
    console.error('Error updating production requirement:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete a production requirement
router.delete('/production-requirement/:id', async (req, res) => {
  try {
    const pool = await poolConnect;
    const id = parseInt(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid production requirement ID' });
    }

    const result = await pool.request()
      .input('id', sql.Int, id)
      .query('DELETE FROM db_accessadmin.ProductionRequirements WHERE ID = @id');

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Production requirement not found' });
    }

    res.json({ message: 'Production requirement deleted successfully' });
  } catch (err) {
    console.error('Error deleting production requirement:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Cancel an order (set status to 5 - Cancelled)
router.put('/cancel-order/:id', async (req, res) => {
  try {
    const pool = await poolConnect;
    const id = parseInt(req.params.id);
    const { cancelReason } = req.body;

    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid production requirement ID' });
    }

    // Log the cancel reason if provided (for future implementation)
    if (cancelReason) {
      console.log(`Order ${id} cancelled with reason: ${cancelReason}`);
    }

    // Update the ProductionRequirements record status to 5 (Cancelled)
    const result = await pool.request()
      .input('id', sql.Int, id)
      .input('modifiedDate', sql.DateTime, new Date())
      .query(`
        UPDATE db_accessadmin.ProductionRequirements 
        SET 
          Status = 5,
          ModifiedDate = @modifiedDate
        WHERE ID = @id
      `);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Production requirement not found' });
    }

    res.json({
      success: true,
      productionRequirementId: id,
      message: 'Order cancelled successfully',
      cancelReason: cancelReason || null
    });

  } catch (err) {
    console.error('Error cancelling order:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update ProductionRequirements status to 3 (Shipment Recorded)
router.put('/shipment-record/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ID
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({ error: 'Invalid production requirement ID' });
    }

    const pool = await poolConnect;

    // Update the ProductionRequirements record status to 3 (Shipment Recorded)
    const result = await pool.request()
      .input('id', sql.Int, parseInt(id))
      .input('modifiedDate', sql.DateTime, new Date())
      .query(`
        UPDATE db_accessadmin.ProductionRequirements
        SET 
          Status = 3,
          ModifiedDate = @modifiedDate
        WHERE ID = @id
      `);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Production requirement not found' });
    }

    res.json({ 
      message: 'Shipment recorded successfully',
      id: parseInt(id),
      status: 3
    });

  } catch (err) {
    console.error('Error recording shipment:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update ProductionRequirements status to 4 (Recorded) - Reserve action
router.put('/reserve/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ID
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({ error: 'Invalid production requirement ID' });
    }

    const pool = await poolConnect;

    // Update the ProductionRequirements record status to 4 (Recorded)
    const result = await pool.request()
      .input('id', sql.Int, parseInt(id))
      .input('modifiedDate', sql.DateTime, new Date())
      .query(`
        UPDATE db_accessadmin.ProductionRequirements
        SET 
          Status = 4,
          ModifiedDate = @modifiedDate
        WHERE ID = @id
      `);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Production requirement not found' });
    }

    res.json({ 
      message: 'Item reserved successfully',
      id: parseInt(id),
      status: 4
    });

  } catch (err) {
    console.error('Error reserving item:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create a new work order when material is reserved
router.post('/create-work-order', async (req, res) => {
  try {
    const pool = await poolConnect;
    const { 
      orderNumber,
      libalProductID,
      customerProductCode,
      customerRevision,
      orderDate,
      deliveryDate,
      status
    } = req.body;

    console.log('Received work order data:', req.body);

    // Validate required fields
    if (!orderNumber || !customerProductCode) {
      return res.status(400).json({ 
        error: 'Missing required fields: orderNumber, customerProductCode',
        received: { orderNumber, customerProductCode }
      });
    }

    // Parse orderNumber first
    const orderNumberInt = parseInt(orderNumber);

    // Look up the ProductCode by joining with ProductList table using customerProductCode
    const productLookupResult = await pool.request()
      .input('customerProductCode', sql.VarChar(50), customerProductCode)
      .query(`
        SELECT TOP 1 libalProductID 
        FROM db_accessadmin.ProductList 
        WHERE customerProductCode = @customerProductCode AND Active = 1
      `);

    let productCodeToUse;

    if (productLookupResult.recordset.length > 0) {
      // Found libalProductID from ProductList table
      productCodeToUse = productLookupResult.recordset[0].libalProductID;
      console.log('Found libalProductID from ProductList:', productCodeToUse);
    } else {
      // If not found in ProductList, use the libalProductID from request as fallback
      productCodeToUse = parseInt(libalProductID) || 1;
      console.log('Using fallback libalProductID as ProductCode:', productCodeToUse);
    }

    // Look up the CustomerRevision by joining with Orders table using OrderNumber
    const orderLookupResult = await pool.request()
      .input('orderNumber', sql.Int, orderNumberInt)
      .query(`
        SELECT TOP 1 customerProductRevision 
        FROM db_accessadmin.Orders 
        WHERE orderNo = @orderNumber
      `);

    let customerRevisionToUse;

    if (orderLookupResult.recordset.length > 0) {
      // Found customerProductRevision from Orders table
      customerRevisionToUse = orderLookupResult.recordset[0].customerProductRevision;
      console.log('Found customerProductRevision from Orders:', customerRevisionToUse);
    } else {
      // If not found in Orders, use the customerRevision from request as fallback
      customerRevisionToUse = customerRevision;
      console.log('Using fallback customerRevision:', customerRevisionToUse);
    }
    
    if (isNaN(orderNumberInt)) {
      return res.status(400).json({ 
        error: 'OrderNumber must be a valid integer',
        received: { orderNumber }
      });
    }

    // Insert into WorkOrders table
    const result = await pool.request()
      .input('orderNumber', sql.Int, orderNumberInt)
      .input('productCode', sql.Int, productCodeToUse)
      .input('customerProductCode', sql.VarChar(50), customerProductCode)
      .input('customerRevision', sql.Char(1), customerRevisionToUse)
      .input('orderDate', sql.Date, orderDate ? new Date(orderDate) : new Date())
      .input('deliveryDate', sql.Date, deliveryDate ? new Date(deliveryDate) : null)
      .input('status', sql.VarChar(50), status || 'Reserved')
      .query(`
        INSERT INTO db_accessadmin.WorkOrders (
          OrderNumber,
          ProductCode,
          CustomerProductCode,
          CustomerRevision,
          OrderDate,
          DeliveryDate,
          Status
        )
        VALUES (
          @orderNumber,
          @productCode,
          @customerProductCode,
          @customerRevision,
          @orderDate,
          @deliveryDate,
          @status
        );
        
        SELECT SCOPE_IDENTITY() AS ID;
      `);

    const newWorkOrderId = result.recordset[0].ID;

    res.status(201).json({
      success: true,
      message: 'Work order created successfully',
      workOrderId: newWorkOrderId,
      data: {
        orderNumber: orderNumberInt,
        productCode: productCodeToUse,
        customerProductCode,
        customerRevision: customerRevisionToUse,
        orderDate,
        deliveryDate,
        status
      }
    });

  } catch (err) {
    console.error('Error creating work order:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router; 