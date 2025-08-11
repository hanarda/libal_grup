import express from 'express';
import sql from 'mssql';
import { poolConnect } from '../db/stajconfig.js';

const router = express.Router();

// Get all measure fields for a given formID
router.get('/form-measures/:formID', async (req, res) => {
  try {
    const pool = await poolConnect;
    const formID = parseInt(req.params.formID);
    if (isNaN(formID)) {
      return res.status(400).json({ error: 'Invalid formID' });
    }
    const result = await pool.request()
      .input('formID', sql.Int, formID)
      .query(`
        SELECT ID, formID, measureName, measureNameEN, measureType, Active
        FROM db_accessadmin.rawMaterialFormNameRows
        WHERE formID = @formID AND Active = 1
        ORDER BY ID ASC
      `);
    res.json(result.recordset);
  } catch (err) {
    console.error('Error fetching form measures:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all raw material form names for dropdown
router.get('/form-names', async (req, res) => {
  try {
    const pool = await poolConnect;
    
    const result = await pool.request()
      .query(`
        SELECT 
          ID,
          formName,
          info,
          Active
        FROM db_accessadmin.rawMaterialFormNames
        WHERE Active = 1
        ORDER BY formName ASC
      `);

    res.json(result.recordset);
  } catch (err) {
    console.error('Error fetching raw material form names:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all suppliers for dropdown
router.get('/suppliers', async (req, res) => {
  try {
    const pool = await poolConnect;
    
    const result = await pool.request()
      .query(`
        SELECT 
          ID,
          customerTitle,
          Active
        FROM db_accessadmin.Customers
        WHERE customerType = 2 AND Active = 1
        ORDER BY customerTitle ASC
      `);

    res.json(result.recordset);
  } catch (err) {
    console.error('Error fetching suppliers:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all processes for dropdown
router.get('/processes', async (req, res) => {
  try {
    const pool = await poolConnect;
    
    const result = await pool.request()
      .query(`
        SELECT 
          ID,
          processName,
          processType,
          parentID,
          info,
          Active
        FROM db_accessadmin.Processes
        WHERE Active = 1
        ORDER BY processName ASC
      `);

    res.json(result.recordset);
  } catch (err) {
    console.error('Error fetching processes:', err);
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

    // Build the base query
    let query = `
      SELECT 
        p.ID,
        p.orderID,
        o.orderNo as orderNumber,
        p.libalProductID,
        o.Active,
        p.createdDate,
        p.createdBy,
        pl.customerProductCode,
        o.orderDate,
        o.dueDate,
        o.orderQuantity as willBeProducedQuantity,
        o.orderQuantity
      FROM db_accessadmin.orderPrescriptions p
      LEFT JOIN db_accessadmin.ProductList pl ON p.libalProductID = pl.libalProductID
      LEFT JOIN db_accessadmin.Orders o ON p.orderID = o.ID
      WHERE 1=1
    `;

    // Add search conditions if searchTerm exists
    if (searchTerm) {
      query += `
        AND (
          CAST(p.ID AS VARCHAR) LIKE @searchTerm
          OR CAST(p.orderID AS VARCHAR) LIKE @searchTerm
          OR CAST(o.orderNo AS VARCHAR) LIKE @searchTerm
          OR CAST(p.libalProductID AS VARCHAR) LIKE @searchTerm
          OR pl.customerProductCode LIKE @searchTerm
        )
      `;
    }

    // Add sorting
    query += ` ORDER BY ${sortBy} ${sortDir}`;

    // Add pagination
    query += ` OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY`;

    // Get total count
    const countQuery = `
      SELECT COUNT(*) as totalCount
      FROM db_accessadmin.orderPrescriptions p
      LEFT JOIN db_accessadmin.ProductList pl ON p.libalProductID = pl.libalProductID
      LEFT JOIN db_accessadmin.Orders o ON p.orderID = o.ID
      WHERE 1=1
      ${searchTerm ? `
        AND (
          CAST(p.ID AS VARCHAR) LIKE @searchTerm
          OR CAST(p.orderID AS VARCHAR) LIKE @searchTerm
          OR CAST(o.orderNo AS VARCHAR) LIKE @searchTerm
          OR CAST(p.libalProductID AS VARCHAR) LIKE @searchTerm
          OR pl.customerProductCode LIKE @searchTerm
        )
      ` : ''}
    `;

    const result = await pool.request()
      .input('searchTerm', sql.VarChar, `%${searchTerm}%`)
      .input('offset', sql.Int, offset)
      .input('limit', sql.Int, limit)
      .query(query);

    const countResult = await pool.request()
      .input('searchTerm', sql.VarChar, `%${searchTerm}%`)
      .query(countQuery);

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

// Get raw material details with additional specifications
router.get('/raw-material-details/:rawMaterialID', async (req, res) => {
  try {
    const pool = await poolConnect;
    const rawMaterialID = req.params.rawMaterialID;
    
    console.log(`Fetching details for raw material ID: ${rawMaterialID}`);
    
    const result = await pool.request()
      .input('rawMaterialID', sql.Int, rawMaterialID)
      .query(`
        SELECT 
          rm.ID,
          rm.rawMaterialName,
          rm.rawMaterialStandardNO,
          rm.specificWeight,
          rm.info,
          rm.Active,
          rm.rawMaterialGroupID,
          rmg.groupName,
          rm.rawMaterialStandardID,
          rms.StandardName,
          p.rawMaterialQuantity,
          'kg' AS measurementUnit,  -- Default measurement unit (can be adjusted based on your data model)
          'AA' AS materialForm,     -- Default material form (can be adjusted based on your data model)
          24 AS length              -- Default length (can be adjusted based on your data model)
        FROM db_accessadmin.rawMaterials rm
        LEFT JOIN db_accessadmin.rawMaterialsGroups rmg ON rm.rawMaterialGroupID = rmg.ID
        LEFT JOIN db_accessadmin.rawMaterialStandards rms ON rm.rawMaterialStandardID = rms.ID
        LEFT JOIN db_accessadmin.Prescriptions p ON p.rawMaterialID = rm.ID
        WHERE rm.ID = @rawMaterialID
      `);

    if (result.recordset.length === 0) {
      console.log(`Raw material with ID ${rawMaterialID} not found`);
      return res.status(404).json({ error: 'Raw material not found' });
    }

    res.json(result.recordset[0]);
  } catch (err) {
    console.error('Error fetching raw material details:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all raw materials with pagination, filtering and sorting
router.get('/raw-materials', async (req, res) => {
  try {
    const pool = await poolConnect;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const sortBy = req.query.sortBy || 'ID';
    const sortDir = req.query.sortDir || 'asc';
    const searchTerm = req.query.searchTerm || '';

    // Build the base query with all necessary joins
    let query = `
      SELECT 
        rm.ID,
        rm.rawMaterialName,
        rm.rawMaterialStandardNO,
        rm.specificWeight,
        rm.info,
        rm.Active,
        rm.rawMaterialGroupID,
        rmg.groupName,
        rm.rawMaterialStandardID,
        rms.StandardName
      FROM db_accessadmin.rawMaterials rm
      LEFT JOIN db_accessadmin.rawMaterialsGroups rmg ON rm.rawMaterialGroupID = rmg.ID
      LEFT JOIN db_accessadmin.rawMaterialStandards rms ON rm.rawMaterialStandardID = rms.ID
      WHERE 1=1
    `;

    // Add search conditions if searchTerm exists
    if (searchTerm) {
      query += `
        AND (
          CAST(rm.ID AS VARCHAR) LIKE @searchTerm
          OR rm.rawMaterialName LIKE @searchTerm
          OR rm.rawMaterialStandardNO LIKE @searchTerm
          OR rmg.groupName LIKE @searchTerm
          OR rms.StandardName LIKE @searchTerm
        )
      `;
    }

    // Add sorting
    query += ` ORDER BY ${sortBy} ${sortDir}`;

    // Add pagination
    query += ` OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY`;

    // Get total count
    const countQuery = `
      SELECT COUNT(*) as totalCount
      FROM db_accessadmin.rawMaterials rm
      LEFT JOIN db_accessadmin.rawMaterialsGroups rmg ON rm.rawMaterialGroupID = rmg.ID
      LEFT JOIN db_accessadmin.rawMaterialStandards rms ON rm.rawMaterialStandardID = rms.ID
      WHERE 1=1
      ${searchTerm ? `
        AND (
          CAST(rm.ID AS VARCHAR) LIKE @searchTerm
          OR rm.rawMaterialName LIKE @searchTerm
          OR rm.rawMaterialStandardNO LIKE @searchTerm
          OR rmg.groupName LIKE @searchTerm
          OR rms.StandardName LIKE @searchTerm
        )
      ` : ''}
    `;

    const result = await pool.request()
      .input('searchTerm', sql.VarChar, `%${searchTerm}%`)
      .input('offset', sql.Int, offset)
      .input('limit', sql.Int, limit)
      .query(query);

    const countResult = await pool.request()
      .input('searchTerm', sql.VarChar, `%${searchTerm}%`)
      .query(countQuery);

    const totalCount = countResult.recordset[0].totalCount;
    const totalPages = Math.ceil(totalCount / limit);

    res.json({
      rawMaterials: result.recordset,
      totalCount,
      totalPages,
      currentPage: page
    });

  } catch (err) {
    console.error('Error fetching raw materials:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get a single prescription by ID
router.get('/:id', async (req, res) => {
  try {
    const pool = await poolConnect;
    const id = parseInt(req.params.id);

    // Validate that id is a valid number
    if (isNaN(id)) {
      console.error('Invalid prescription ID:', req.params.id);
      return res.status(400).json({ error: 'Invalid prescription ID' });
    }

    const result = await pool.request()
      .input('id', sql.Int, id)
      .query(`
        SELECT *
        FROM db_accessadmin.orderPrescriptions
        WHERE ID = @id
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

// Find order by orderNo
router.get('/order/find-by-number/:orderNo', async (req, res) => {
  try {
    const pool = await poolConnect;
    const orderNo = req.params.orderNo;
    
    console.log(`Searching for order with orderNo: ${orderNo}`);
    
    const result = await pool.request()
      .input('orderNo', sql.VarChar, orderNo)
      .query(`
        SELECT ID, orderNo, orderDate, dueDate, Active, orderQuantity
        FROM db_accessadmin.Orders
        WHERE orderNo = @orderNo
      `);

    if (result.recordset.length === 0) {
      console.log(`Order with orderNo ${orderNo} not found`);
      return res.status(404).json({ error: 'Order not found' });
    }

    const order = result.recordset[0];
    console.log(`Found order: ID=${order.ID}, orderNo=${order.orderNo}, orderQuantity=${order.orderQuantity}`);
    
    res.json(order);
  } catch (err) {
    console.error('Error finding order by orderNo:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get complete order data including quantity (specialized for EditPrescriptionModal)
router.get('/order/complete-data/:orderNo', async (req, res) => {
  try {
    const pool = await poolConnect;
    const orderNo = req.params.orderNo;
    
    console.log(`Fetching complete data for order with orderNo: ${orderNo}`);
    
    const orderResult = await pool.request()
      .input('orderNo', sql.VarChar, orderNo)
      .query(`
        SELECT ID, orderNo as orderNumber, orderDate, dueDate, Active, orderQuantity
        FROM db_accessadmin.Orders
        WHERE orderNo = @orderNo
      `);

    if (orderResult.recordset.length === 0) {
      console.log(`Order with orderNo ${orderNo} not found`);
      return res.status(404).json({ error: 'Order not found' });
    }

    const order = orderResult.recordset[0];
    console.log(`Found order: ID=${order.ID}, orderNo=${order.orderNumber}, orderQuantity=${order.orderQuantity}`);
    
    res.json(order);
  } catch (err) {
    console.error('Error fetching complete order data:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Find libalProductID by orderID
router.get('/order/products/:orderID', async (req, res) => {
  try {
    const pool = await poolConnect;
    const orderID = req.params.orderID;
    
    console.log(`Searching for products with orderID: ${orderID}`);
    
    const result = await pool.request()
      .input('orderID', sql.Int, orderID)
      .query(`
        SELECT op.ID, op.orderID, op.libalProductID, pl.customerProductCode
        FROM db_accessadmin.orderPrescriptions op
        LEFT JOIN db_accessadmin.ProductList pl ON op.libalProductID = pl.libalProductID
        WHERE op.orderID = @orderID
      `);

    if (result.recordset.length === 0) {
      console.log(`No products found for orderID ${orderID}`);
      return res.status(404).json({ error: 'No products found for this order' });
    }

    console.log(`Found ${result.recordset.length} products for orderID ${orderID}:`);
    result.recordset.forEach(product => {
      console.log(`Prescription ID=${product.ID}, libalProductID=${product.libalProductID}, customerProductCode=${product.customerProductCode || 'N/A'}`);
    });
    
    res.json(result.recordset);
  } catch (err) {
    console.error('Error finding products by orderID:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Find rawMaterialID by libalProductID
router.get('/product/material/:libalProductID', async (req, res) => {
  try {
    const pool = await poolConnect;
    const libalProductID = req.params.libalProductID;
    
    console.log(`Searching for rawMaterialID with libalProductID: ${libalProductID}`);
    
    const result = await pool.request()
      .input('libalProductID', sql.Int, libalProductID)
      .query(`
        SELECT 
          p.ID as prescriptionID, 
          p.libalProductID, 
          p.rawMaterialID,
          p.isFavorite,
          p.Active,
          p.rawMaterialQuantity,
          rm.rawMaterialName,
          rm.rawMaterialGroupID,
          rm.rawMaterialStandardID,
          rmg.groupName,
          rms.StandardName
        FROM db_accessadmin.Prescriptions p
        LEFT JOIN db_accessadmin.rawMaterials rm ON p.rawMaterialID = rm.ID
        LEFT JOIN db_accessadmin.rawMaterialsGroups rmg ON rm.rawMaterialGroupID = rmg.ID
        LEFT JOIN db_accessadmin.rawMaterialStandards rms ON rm.rawMaterialStandardID = rms.ID
        WHERE p.libalProductID = @libalProductID
      `);

    if (result.recordset.length === 0) {
      console.log(`No raw material found for libalProductID ${libalProductID}`);
      return res.status(404).json({ error: 'No raw material found for this product' });
    }

    console.log(`Found raw material for libalProductID ${libalProductID}:`);
    result.recordset.forEach(material => {
      console.log(`Product ID=${material.libalProductID}, rawMaterialID=${material.rawMaterialID}, rawMaterialName=${material.rawMaterialName || 'N/A'}`);
      console.log(`Group: ID=${material.rawMaterialGroupID || 'N/A'}, Name=${material.groupName || 'N/A'}`);
      console.log(`Standard: ID=${material.rawMaterialStandardID || 'N/A'}, Name=${material.StandardName || 'N/A'}`);
      console.log(`Favorite: ${material.isFavorite === 1 ? 'Yes' : 'No'}`);
      console.log(`Active: ${material.Active === 1 ? 'Active' : 'Inactive'}`);
    });
    
    res.json(result.recordset);
  } catch (err) {
    console.error('Error finding raw material by libalProductID:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create a new prescription
router.post('/', async (req, res) => {
  try {
    const pool = await poolConnect;
    const { orderID, libalProductID, Active } = req.body;

    const result = await pool.request()
      .input('orderID', sql.Int, orderID)
      .input('libalProductID', sql.Int, libalProductID)
      .input('Active', sql.Int, Active)
      .input('createdBy', sql.Int, req.user?.ID || 1) // Assuming you have user info in request
      .query(`
        INSERT INTO db_accessadmin.orderPrescriptions (orderID, libalProductID, Active, createdDate, createdBy)
        VALUES (@orderID, @libalProductID, @Active, GETDATE(), @createdBy);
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
    const { orderID, libalProductID, Active } = req.body;

    const result = await pool.request()
      .input('id', sql.Int, req.params.id)
      .input('orderID', sql.Int, orderID)
      .input('libalProductID', sql.Int, libalProductID)
      .input('Active', sql.Int, Active)
      .query(`
        UPDATE db_accessadmin.orderPrescriptions
        SET orderID = @orderID,
            libalProductID = @libalProductID,
            Active = @Active
        WHERE ID = @id;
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
    const result = await pool.request()
      .input('id', sql.Int, req.params.id)
      .query('DELETE FROM db_accessadmin.orderPrescriptions WHERE ID = @id');

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Prescription not found' });
    }

    res.json({ message: 'Prescription deleted successfully' });
  } catch (err) {
    console.error('Error deleting prescription:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update prescription status (Active field)
router.put('/status/:prescriptionId', async (req, res) => {
  try {
    const pool = await poolConnect;
    const prescriptionId = req.params.prescriptionId;
    const { status } = req.body;

    if (status === undefined) {
      return res.status(400).json({ error: 'Status value is required' });
    }

    console.log(`Updating prescription status: ID=${prescriptionId}, new status=${status}`);

    const result = await pool.request()
      .input('prescriptionId', sql.Int, prescriptionId)
      .input('status', sql.Bit, status ? 1 : 0)
      .query(`
        UPDATE db_accessadmin.Prescriptions
        SET Active = @status
        WHERE ID = @prescriptionId
      `);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Prescription not found' });
    }

    res.json({ 
      message: 'Prescription status updated successfully',
      prescriptionId,
      status: status ? 1 : 0
    });
  } catch (err) {
    console.error('Error updating prescription status:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update prescription favorite status (isFavorite field)
router.put('/favorite/:prescriptionId', async (req, res) => {
  try {
    const pool = await poolConnect;
    const prescriptionId = req.params.prescriptionId;
    const { isFavorite } = req.body;

    if (isFavorite === undefined) {
      return res.status(400).json({ error: 'Favorite status is required' });
    }

    console.log(`Updating prescription favorite status: ID=${prescriptionId}, new favorite status=${isFavorite}`);

    // When making a prescription a favorite, first remove favorite status from other prescriptions with the same libalProductID
    if (isFavorite) {
      // First, get the libalProductID for this prescription
      const productResult = await pool.request()
        .input('prescriptionId', sql.Int, prescriptionId)
        .query(`
          SELECT libalProductID
          FROM db_accessadmin.Prescriptions
          WHERE ID = @prescriptionId
        `);

      if (productResult.recordset.length === 0) {
        return res.status(404).json({ error: 'Prescription not found' });
      }

      const libalProductID = productResult.recordset[0].libalProductID;

      // Remove favorite status from all other prescriptions with the same libalProductID
      await pool.request()
        .input('libalProductID', sql.Int, libalProductID)
        .input('prescriptionId', sql.Int, prescriptionId)
        .query(`
          UPDATE db_accessadmin.Prescriptions
          SET isFavorite = 0
          WHERE libalProductID = @libalProductID AND ID != @prescriptionId AND isFavorite = 1
        `);
    }

    // Update the target prescription's favorite status
    const result = await pool.request()
      .input('prescriptionId', sql.Int, prescriptionId)
      .input('isFavorite', sql.Bit, isFavorite ? 1 : 0)
      .query(`
        UPDATE db_accessadmin.Prescriptions
        SET isFavorite = @isFavorite
        WHERE ID = @prescriptionId
      `);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Prescription not found' });
    }

    res.json({ 
      message: 'Prescription favorite status updated successfully',
      prescriptionId,
      isFavorite: isFavorite ? 1 : 0
    });
  } catch (err) {
    console.error('Error updating prescription favorite status:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get measure values for a prescription
router.get('/prescription/measures/:prescriptionID', async (req, res) => {
  try {
    const pool = await poolConnect;
    const prescriptionID = req.params.prescriptionID;
    
    console.log(`Searching for measure values with prescriptionID: ${prescriptionID}`);
    
    const result = await pool.request()
      .input('prescriptionID', sql.Int, prescriptionID)
      .query(`
        SELECT 
          p.prescriptionID,
          p.measureValue,
          p.measureID,
          f.formName
        FROM db_accessadmin.prescriptionRawMaterialFormMeasureValues p
        LEFT JOIN db_accessadmin.rawMaterialFormNames f ON p.measureID = f.ID
        WHERE p.prescriptionID = @prescriptionID
      `);

    if (result.recordset.length === 0) {
      console.log(`No measure values found for prescriptionID ${prescriptionID}`);
      return res.status(404).json({ error: 'No measure values found for this prescription' });
    }

    console.log(`Found ${result.recordset.length} measure values for prescriptionID ${prescriptionID}`);
    
    res.json(result.recordset);
  } catch (err) {
    console.error('Error finding measure values by prescriptionID:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update prescription details
router.put('/update-prescription/:prescriptionId', async (req, res) => {
  try {
    const pool = await poolConnect;
    const prescriptionId = req.params.prescriptionId;
    const {
      rawMaterialID,
      rawMaterialQuantity,
      rawMaterialForm,
      measurementUnit,
      variationNumber,
      measureValues,
      orderNumber
    } = req.body;

    console.log(`Updating prescription ID ${prescriptionId} with new values:`, req.body);

    // First get all prescription rows for this prescription
    const rowsResult = await pool.request()
      .input('prescriptionId', sql.Int, prescriptionId)
      .query(`
        SELECT ID, rowNumber, outputQuantity, wastageQuantity
        FROM db_accessadmin.prescriptionsRows
        WHERE prescriptionID = @prescriptionId
        ORDER BY rowNumber DESC
      `);

    console.log('Found prescription rows:', rowsResult.recordset);

    // Calculate weights for each row
    let currentWeight = parseFloat(rawMaterialQuantity) || 0;
    let currentPrescriptionWeight = currentWeight;

    // Update each row with calculated weights
    for (const row of rowsResult.recordset) {
      const outputVal = parseFloat(row.outputQuantity) || 1;
      const wastageVal = parseFloat(row.wastageQuantity) || 0;
      
      currentPrescriptionWeight = currentWeight * outputVal + wastageVal;
      
      console.log(`Updating row ${row.ID}:`, {
        currentWeight,
        currentPrescriptionWeight,
        outputVal,
        wastageVal
      });

      // Update the row with calculated weights
      await pool.request()
        .input('rowId', sql.Int, row.ID)
        .input('unitWeight', sql.Float, currentWeight)
        .input('unitPrescriptionWeight', sql.Float, currentPrescriptionWeight)
        .query(`
          UPDATE db_accessadmin.prescriptionsRows
          SET unitWeight = @unitWeight,
              unitPrescriptionWeight = @unitPrescriptionWeight
          WHERE ID = @rowId
        `);

      // Update current weight for next iteration
      currentWeight = currentPrescriptionWeight;
    }

    // Continue with the rest of the prescription update
    const formResult = await pool.request()
      .input('formName', sql.NVarChar, rawMaterialForm)
      .query(`
        SELECT ID 
        FROM db_accessadmin.rawMaterialFormNames 
        WHERE formName = @formName AND Active = 1
      `);

    if (formResult.recordset.length === 0) {
      return res.status(400).json({ error: 'Invalid raw material form' });
    }

    const rawMaterialFormID = formResult.recordset[0].ID;

    // Get all measure types for this form
    const measureTypesResult = await pool.request()
      .input('formID', sql.Int, rawMaterialFormID)
      .query(`
        SELECT ID 
        FROM db_accessadmin.rawMaterialFormNameRows 
        WHERE formID = @formID AND Active = 1
        ORDER BY ID ASC
      `);

    // Convert the measure types to a comma-separated string of IDs
    const rawMaterialMeasureType = measureTypesResult.recordset
      .map(row => row.ID)
      .join(',');

    // Create measure values string in the same order as measure types
    let measureValuesString;
    if (typeof measureValues === 'object' && measureValues !== null) {
      console.log('Processing measure values as object:', measureValues);
      measureValuesString = measureTypesResult.recordset
        .map(row => {
          const value = measureValues[row.ID] || '';
          console.log(`Measure type ${row.ID} value:`, value);
          return value;
        })
        .join(',');
    } else {
      console.log('Processing measure values as string/array:', measureValues);
      measureValuesString = Array.isArray(measureValues) ? measureValues.join(',') : measureValues || '';
    }
    
    console.log('Final measure values being saved:', {
      measureTypes: rawMaterialMeasureType,
      measureValues: measureValuesString,
      originalMeasureValues: measureValues
    });

    // Update the prescription
    const updateResult = await pool.request()
      .input('prescriptionId', sql.Int, prescriptionId)
      .input('rawMaterialID', sql.Int, rawMaterialID)
      .input('rawMaterialQuantity', sql.Float, parseFloat(rawMaterialQuantity) || null)
      .input('rawMaterialFormID', sql.Int, rawMaterialFormID)
      .input('rawMaterialMeasureType', sql.NVarChar, rawMaterialMeasureType)
      .input('measureValues', sql.NVarChar, measureValuesString)
      .input('variationNumber', sql.Int, variationNumber)
      .query(`
        UPDATE db_accessadmin.Prescriptions
        SET 
          rawMaterialID = @rawMaterialID,
          rawMaterialQuantity = @rawMaterialQuantity,
          rawMaterialFormID = @rawMaterialFormID,
          rawMaterialMeasureType = @rawMaterialMeasureType,
          measureValues = @measureValues,
          variationNumber = @variationNumber
        WHERE ID = @prescriptionId
      `);

    res.json({
      success: true,
      message: 'Prescription updated successfully',
      prescriptionId,
      measureValues: measureValuesString
    });
  } catch (err) {
    console.error('Error updating prescription:', err);
    res.status(500).json({ error: 'Internal server error', details: err.message });
  }
});

// Create a new prescription (for the 'Yeni Reçete Ekle' functionality)
router.post('/create-prescription', async (req, res) => {
  try {
    const pool = await poolConnect;
    const {
      libalProductID,
      rawMaterialID,
      rawMaterialQuantity,
      rawMaterialForm,
      measurementUnit,
      length,
      measureValues, // This will be an object with measure IDs as keys and their values
      active = 1  // Default to active
    } = req.body;

    console.log('Creating new prescription with values:', req.body);

    // First, find existing prescriptions with the same libalProductID to determine variationNumber
    const existingPrescriptionsResult = await pool.request()
      .input('libalProductID', sql.Int, libalProductID)
      .query(`
        SELECT * FROM db_accessadmin.Prescriptions 
        WHERE libalProductID = @libalProductID 
        ORDER BY variationNumber DESC
      `);

    // Get the highest variation number for this product
    let nextVariationNumber = 1; // Default if no existing prescriptions
    if (existingPrescriptionsResult.recordset.length > 0) {
      // Find the maximum variation number
      const maxVariationNumber = Math.max(
        ...existingPrescriptionsResult.recordset
          .map(p => p.variationNumber || 0)
          .filter(v => !isNaN(v))
      );
      nextVariationNumber = maxVariationNumber + 1;
    }
    
    console.log(`Determined next variation number: ${nextVariationNumber}`);

    // Get the form ID from the form name
    const formResult = await pool.request()
      .input('formName', sql.NVarChar, rawMaterialForm)
      .query(`
        SELECT ID 
        FROM db_accessadmin.rawMaterialFormNames 
        WHERE formName = @formName AND Active = 1
      `);

    if (formResult.recordset.length === 0) {
      return res.status(400).json({ error: 'Invalid raw material form' });
    }

    const rawMaterialFormID = formResult.recordset[0].ID;

    // Get all measure types for this form
    const measureTypesResult = await pool.request()
      .input('formID', sql.Int, rawMaterialFormID)
      .query(`
        SELECT ID 
        FROM db_accessadmin.rawMaterialFormNameRows 
        WHERE formID = @formID AND Active = 1
        ORDER BY ID ASC
      `);

    // Convert the measure types to a comma-separated string of IDs
    const rawMaterialMeasureType = measureTypesResult.recordset
      .map(row => row.ID)
      .join(',');

    // Create measure values string in the same order as measure types
    const measureValuesString = measureTypesResult.recordset
      .map(row => (measureValues && measureValues[row.ID]) || '')
      .join(',');

    // Find an existing prescription with the same libalProductID to copy other values from
    const existingPrescriptionResult = await pool.request()
      .input('libalProductID', sql.Int, libalProductID)
      .query(`
        SELECT TOP 1 * FROM db_accessadmin.Prescriptions 
        WHERE libalProductID = @libalProductID 
        ORDER BY ID DESC
      `);
      
    console.log(`Using libalProductID ${libalProductID} as the primary identifier for prescription lookup`);

    // Prepare the insert query
    let insertQuery = '';

    if (existingPrescriptionResult.recordset.length > 0) {
      // We found an existing prescription with the same libalProductID
      // Use it as a template but override the values specified by the user
      const existingPrescription = existingPrescriptionResult.recordset[0];
      console.log('Found existing prescription with same libalProductID:', existingPrescription);

      // Create a query that copies all columns from the existing prescription
      // but overrides the values that the user has specified
      insertQuery = `
        INSERT INTO db_accessadmin.Prescriptions (
          libalProductID, 
          rawMaterialID, 
          rawMaterialQuantity, 
          rawMaterialMeasureType,
          rawMaterialFormID,
          measureValues,
          variationNumber, 
          isFavorite,
          Active,
          devCode,
          createdDate
        )
        VALUES (
          @libalProductID,
          @rawMaterialID,
          @rawMaterialQuantity,
          @rawMaterialMeasureType,
          @rawMaterialFormID,
          @measureValues,
          @variationNumber, 
          0,
          @active,
          NULL,
          GETDATE()
        );
        
        SELECT SCOPE_IDENTITY() AS ID;
      `;
      
      // Execute the query with parameters
      const result = await pool.request()
        .input('libalProductID', sql.Int, libalProductID)
        .input('rawMaterialID', sql.Int, rawMaterialID)
        .input('rawMaterialQuantity', sql.Float, parseFloat(rawMaterialQuantity) || null)
        .input('rawMaterialMeasureType', sql.NVarChar, rawMaterialMeasureType)
        .input('rawMaterialFormID', sql.Int, rawMaterialFormID)
        .input('measureValues', sql.NVarChar, measureValuesString)
        .input('active', sql.Bit, active)
        .input('variationNumber', sql.Int, nextVariationNumber)
        .query(insertQuery);

      const newPrescriptionId = result.recordset[0].ID;
      
      res.status(201).json({
        success: true,
        message: 'Prescription created successfully using existing prescription as template',
        prescriptionId: newPrescriptionId
      });
    } else {
      // No existing prescription found, create a new one with basic values and set variationNumber to 1
      insertQuery = `
        INSERT INTO db_accessadmin.Prescriptions (
          libalProductID, 
          rawMaterialID, 
          rawMaterialQuantity, 
          rawMaterialMeasureType,
          rawMaterialFormID,
          measureValues,
          variationNumber,
          Active,
          createdDate
        )
        VALUES (
          @libalProductID,
          @rawMaterialID,
          @rawMaterialQuantity,
          @rawMaterialMeasureType,
          @rawMaterialFormID,
          @measureValues,
          @variationNumber,
          @active,
          GETDATE()
        );
        
        SELECT SCOPE_IDENTITY() AS ID;
      `;
      
      const result = await pool.request()
        .input('libalProductID', sql.Int, libalProductID)
        .input('rawMaterialID', sql.Int, rawMaterialID)
        .input('rawMaterialQuantity', sql.Float, parseFloat(rawMaterialQuantity) || null)
        .input('rawMaterialMeasureType', sql.NVarChar, rawMaterialMeasureType)
        .input('rawMaterialFormID', sql.Int, rawMaterialFormID)
        .input('measureValues', sql.NVarChar, measureValuesString)
        .input('variationNumber', sql.Int, nextVariationNumber) // Start with variation 1
        .input('active', sql.Bit, active)
        .query(insertQuery);

      const newPrescriptionId = result.recordset[0].ID;
      
      res.status(201).json({
        success: true,
        message: 'Prescription created successfully',
        prescriptionId: newPrescriptionId
      });
    }
  } catch (err) {
    console.error('Error creating prescription:', err);
    res.status(500).json({ error: 'Internal server error', details: err.message });
  }
});

// Get prescriptions by libalProductID
router.get('/by-product/:libalProductID', async (req, res) => {
  try {
    const pool = await poolConnect;
    const libalProductID = req.params.libalProductID;
    
    console.log(`Fetching all prescriptions for libalProductID: ${libalProductID}`);
    
    const result = await pool.request()
      .input('libalProductID', sql.Int, libalProductID)
      .query(`
        SELECT 
          p.ID,
          p.libalProductID,
          p.rawMaterialID,
          p.rawMaterialQuantity,
          p.rawMaterialMeasureType,
          p.rawMaterialFormID,
          p.measureValues,
          p.variationNumber,
          p.isFavorite,
          p.Active,
          p.devCode,
          p.createdDate,
          rm.rawMaterialName,
          rmg.groupName,
          rms.StandardName,
          rmf.formName as rawMaterialFormName
        FROM db_accessadmin.Prescriptions p
        LEFT JOIN db_accessadmin.rawMaterials rm ON p.rawMaterialID = rm.ID
        LEFT JOIN db_accessadmin.rawMaterialsGroups rmg ON rm.rawMaterialGroupID = rmg.ID
        LEFT JOIN db_accessadmin.rawMaterialStandards rms ON rm.rawMaterialStandardID = rms.ID
        LEFT JOIN db_accessadmin.rawMaterialFormNames rmf ON p.rawMaterialFormID = rmf.ID
        WHERE p.libalProductID = @libalProductID
        ORDER BY p.createdDate DESC
      `);

    if (result.recordset.length === 0) {
      console.log(`No prescriptions found for libalProductID ${libalProductID}`);
      return res.status(404).json({ error: 'No prescriptions found for this product' });
    }

    console.log(`Found ${result.recordset.length} prescriptions for libalProductID ${libalProductID}`);
    
    // Log variation numbers and form names for debugging
    result.recordset.forEach((prescription, index) => {
      console.log(`Prescription ${index+1} (ID: ${prescription.ID}): variationNumber = ${prescription.variationNumber ?? 'NULL'}, rawMaterialFormID = ${prescription.rawMaterialFormID}, formName = ${prescription.rawMaterialFormName || 'NULL'}`);
    });
    
    // Ensure each record has a variation number (default to 1 if none exists)
    result.recordset = result.recordset.map((prescription, index) => {
      if (prescription.variationNumber === null || prescription.variationNumber === undefined) {
        console.log(`Setting default variation number (1) for prescription ID ${prescription.ID}`);
        prescription.variationNumber = 1;
      }
      return prescription;
    });
    
    res.json(result.recordset);
  } catch (err) {
    console.error('Error fetching prescriptions by libalProductID:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get prescription rows by orderPrescriptionID
router.get('/rows/:prescriptionID', async (req, res) => {
  try {
    const pool = await poolConnect;
    const orderPrescriptionID = req.params.prescriptionID;
    
    console.log(`Fetching prescription rows for orderPrescriptionID: ${orderPrescriptionID}`);
    
    // Get the prescription rows using orderPrescriptionID
    // Removing reference to Suppliers table and supplierName column since they don't exist
    const result = await pool.request()
      .input('orderPrescriptionID', sql.Int, orderPrescriptionID)
      .query(`
        SELECT 
          pr.ID,
          pr.prescriptionID,
          pr.processID,
          p.processName,
          pr.rowNumber,
          pr.inputQuantity,
          pr.outputQuantity,
          pr.wastageQuantity,
          pr.processTime,
          pr.weight,
          pr.mandatorySupplierID,
          pr.unitWeight,
          pr.unitPrescriptionWeight,
          pr.driver,
          pr.Active,
          pr.createdDate,
          op.ID as orderPrescriptionID,
          op.orderID,
          op.libalProductID
        FROM db_accessadmin.prescriptionsRows pr
        LEFT JOIN db_accessadmin.Processes p ON pr.processID = p.ID
        LEFT JOIN db_accessadmin.orderPrescriptions op ON pr.prescriptionID = op.ID
        WHERE pr.prescriptionID = @orderPrescriptionID
        ORDER BY pr.rowNumber ASC
      `);

    if (result.recordset.length === 0) {
      console.log(`No prescription rows found for orderPrescriptionID ${orderPrescriptionID}`);
      return res.status(200).json({ rows: [] });
    }

    console.log(`Found ${result.recordset.length} prescription rows for orderPrescriptionID ${orderPrescriptionID}`);
    
    res.json({ rows: result.recordset });
  } catch (err) {
    console.error('Error fetching prescription rows:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create a new prescription row
router.post('/rows', async (req, res) => {
  try {
    const pool = await poolConnect;
    const {
      orderPrescriptionID,
      processID,
      rowNumber,
      inputQuantity,
      outputQuantity,
      wastageQuantity,
      processTime,
      weight,
      mandatorySupplierID,
      unitWeight: providedUnitWeight,
      unitPrescriptionWeight: providedUnitPrescriptionWeight,
      driver,
      Active = 1
    } = req.body;
    
    console.log('=== CREATING NEW PRESCRIPTION ROW ===');
    console.log('Raw request body:', req.body);

    // Validate required fields
    if (!orderPrescriptionID || !processID) {
      console.log('Validation failed: Missing required fields');
      return res.status(400).json({ error: 'Order Prescription ID and Process ID are required' });
    }

    // Check if both weight values are already provided (for new prescriptions)
    const arePrecalculatedWeightsProvided = 
      providedUnitWeight !== undefined && providedUnitWeight !== null &&
      providedUnitPrescriptionWeight !== undefined && providedUnitPrescriptionWeight !== null;
      
    console.log('Pre-calculated weights provided:', arePrecalculatedWeightsProvided);
    
    let unitWeight, unitPrescriptionWeight;
    
    if (arePrecalculatedWeightsProvided) {
      // Use the pre-calculated weights provided by the frontend
      unitWeight = parseFloat(providedUnitWeight);
      unitPrescriptionWeight = parseFloat(providedUnitPrescriptionWeight);
      
      console.log('Using pre-calculated weights:', { unitWeight, unitPrescriptionWeight });
    } else {
    // First get the prescription's raw material quantity
    const prescriptionResult = await pool.request()
      .input('orderPrescriptionID', sql.Int, orderPrescriptionID)
      .query(`
        SELECT p.rawMaterialQuantity
        FROM db_accessadmin.Prescriptions p
        WHERE p.ID = @orderPrescriptionID
      `);

    if (prescriptionResult.recordset.length === 0) {
      return res.status(404).json({ error: 'Prescription not found' });
    }

      // Get the base quantity (Unit Raw Material Quantity)
    const baseQuantity = parseFloat(prescriptionResult.recordset[0].rawMaterialQuantity) || 0;
    console.log('Base quantity from prescription:', baseQuantity);

      // Get all existing rows for this prescription sorted by row number in descending order (bottom to top)
    const existingRowsResult = await pool.request()
      .input('orderPrescriptionID', sql.Int, orderPrescriptionID)
      .query(`
          SELECT ID, rowNumber, outputQuantity, wastageQuantity, unitWeight, unitPrescriptionWeight
        FROM db_accessadmin.prescriptionsRows
        WHERE prescriptionID = @orderPrescriptionID
        ORDER BY rowNumber DESC
      `);

    console.log('Existing rows (sorted descending):', existingRowsResult.recordset);

      // Parse the row number we're adding
    const thisRowNumber = parseInt(rowNumber);
    console.log('This row number:', thisRowNumber);
    
      // Get the total number of rows (including this new one)
      const totalRows = existingRowsResult.recordset.length + 1;
      console.log('Total rows after adding this one:', totalRows);
      
      // Determine if this is the bottom row (highest row number)
      const isBottomRow = thisRowNumber === totalRows;
      console.log('Is this the bottom row?', isBottomRow);
      
      if (isBottomRow) {
        // For the bottom row, unitWeight is always baseQuantity
        unitWeight = baseQuantity;
        
        // Calculate unitPrescriptionWeight
    const outputVal = parseFloat(outputQuantity) || 1;
    const wastageVal = parseFloat(wastageQuantity) || 0;
        unitPrescriptionWeight = unitWeight * outputVal + wastageVal;
        
        console.log('Bottom row calculation:', {
          unitWeight,
          outputVal,
          wastageVal,
          unitPrescriptionWeight
        });
      } else {
        // For rows above the bottom, we need to find all rows below this one
        // This requires a recalculation of the weights for all rows from bottom to top
        
        // Create an array of all rows including the new one
        const allRows = [...existingRowsResult.recordset];
        
        // Add the new row
        allRows.push({
          rowNumber: thisRowNumber,
          outputQuantity: outputQuantity,
          wastageQuantity: wastageQuantity
        });
        
        // Sort by row number descending (bottom to top)
        allRows.sort((a, b) => b.rowNumber - a.rowNumber);
        
        // Recalculate weights for all rows
        let currentWeight = baseQuantity;
        
        for (const row of allRows) {
          // If this is the row we're adding, store its calculated weights
          if (row.rowNumber === thisRowNumber) {
            unitWeight = currentWeight;
            
            // Calculate unitPrescriptionWeight
            const outputVal = parseFloat(row.outputQuantity) || 1;
            const wastageVal = parseFloat(row.wastageQuantity) || 0;
      unitPrescriptionWeight = unitWeight * outputVal + wastageVal;
            
            console.log(`Row ${thisRowNumber} calculation:`, {
              unitWeight,
              outputVal,
              wastageVal,
              unitPrescriptionWeight
            });
          } else {
            // For other rows, just update currentWeight for next iteration
            const outputVal = parseFloat(row.outputQuantity) || 1;
            const wastageVal = parseFloat(row.wastageQuantity) || 0;
            currentWeight = currentWeight * outputVal + wastageVal;
          }
        }
      }
    }
    
    console.log('Final weight values to be saved:', { unitWeight, unitPrescriptionWeight });
    
    // Insert the new prescription row
    const request = pool.request()
      .input('orderPrescriptionID', sql.Int, orderPrescriptionID)
      .input('processID', sql.NVarChar, processID)
      .input('rowNumber', sql.Int, rowNumber || 1)
      .input('inputQuantity', sql.Int, inputQuantity || null)
      .input('outputQuantity', sql.Int, outputQuantity || null)
      .input('wastageQuantity', sql.Float, wastageQuantity || null)
      .input('processTime', sql.Int, processTime || null)
      .input('weight', sql.Float, weight || null)
      .input('mandatorySupplierID', sql.Int, mandatorySupplierID || null)
      .input('unitWeight', sql.Float, unitWeight)
      .input('unitPrescriptionWeight', sql.Float, unitPrescriptionWeight)
      .input('driver', sql.Bit, driver === 'Sürücülü' ? 1 : 0)
      .input('Active', sql.Int, Active)
      .input('createdBy', sql.Int, req.user?.ID || 1);

    console.log('SQL Parameters:', {
      orderPrescriptionID,
      processID,
      rowNumber: rowNumber || 1,
      inputQuantity: inputQuantity || null,
      outputQuantity: outputQuantity || null,
      wastageQuantity: wastageQuantity || null,
      processTime: processTime || null,
      weight: weight || null,
      mandatorySupplierID: mandatorySupplierID || null,
      unitWeight: unitWeight,
      unitPrescriptionWeight: unitPrescriptionWeight,
      driver: driver === 'Sürücülü' ? 1 : 0,
      Active
    });

    const result = await request.query(`
      INSERT INTO db_accessadmin.prescriptionsRows (
        prescriptionID,
        processID,
        rowNumber,
        inputQuantity,
        outputQuantity,
        wastageQuantity,
        processTime,
        weight,
        mandatorySupplierID,
        unitWeight,
        unitPrescriptionWeight,
        driver,
        Active,
        createdDate,
        createdBy
      )
      VALUES (
        @orderPrescriptionID,
        @processID,
        @rowNumber,
        @inputQuantity,
        @outputQuantity,
        @wastageQuantity,
        @processTime,
        @weight,
        @mandatorySupplierID,
        @unitWeight,
        @unitPrescriptionWeight,
        @driver,
        @Active,
        GETDATE(),
        @createdBy
      );
      
      SELECT SCOPE_IDENTITY() AS ID;
    `);

    console.log('Insert result:', {
      rowId: result.recordset[0].ID,
      rowsAffected: result.rowsAffected
    });

    // Verify the inserted row
    const verifyResult = await pool.request()
      .input('rowId', sql.Int, result.recordset[0].ID)
      .query(`
        SELECT unitWeight, unitPrescriptionWeight
        FROM db_accessadmin.prescriptionsRows
        WHERE ID = @rowId
      `);

    console.log('Verification of inserted row:', verifyResult.recordset[0]);

    // Update weights for all other rows if needed
    if (!arePrecalculatedWeightsProvided) {
      console.log('Recalculating weights for all rows after insertion...');
      
      // Get all rows again
      const allRowsResult = await pool.request()
        .input('prescriptionID', sql.Int, orderPrescriptionID)
        .query(`
          SELECT ID, rowNumber, outputQuantity, wastageQuantity
          FROM db_accessadmin.prescriptionsRows
          WHERE prescriptionID = @prescriptionID
          ORDER BY rowNumber DESC
        `);
      
      // Start with the base quantity
      let currentWeight = baseQuantity;
      
      // Update weights for all rows from bottom to top
      for (const row of allRowsResult.recordset) {
        const outputVal = parseFloat(row.outputQuantity) || 1;
        const wastageVal = parseFloat(row.wastageQuantity) || 0;
        
        // Calculate new weights
        const rowUnitWeight = currentWeight;
        const rowUnitPrescriptionWeight = rowUnitWeight * outputVal + wastageVal;
        
        // Update the row
        await pool.request()
          .input('rowId', sql.Int, row.ID)
          .input('unitWeight', sql.Float, rowUnitWeight)
          .input('unitPrescriptionWeight', sql.Float, rowUnitPrescriptionWeight)
          .query(`
            UPDATE db_accessadmin.prescriptionsRows
            SET unitWeight = @unitWeight,
                unitPrescriptionWeight = @unitPrescriptionWeight
            WHERE ID = @rowId
          `);
        
        // Update current weight for next iteration
        currentWeight = rowUnitPrescriptionWeight;
      }
    }

    res.status(201).json({
      success: true,
      message: 'Process row added successfully',
      rowId: result.recordset[0].ID
    });
  } catch (err) {
    console.error('Error creating prescription row:', err);
    console.error('Error details:', {
      message: err.message,
      stack: err.stack
    });
    res.status(500).json({ error: 'Internal server error', details: err.message });
  }
});

// Update a prescription row
router.put('/rows/:rowId', async (req, res) => {
  try {
    const pool = await poolConnect;
    const rowId = req.params.rowId;
    const {
      processID,
      rowNumber,
      inputQuantity,
      outputQuantity,
      wastageQuantity,
      processTime,
      weight,
      mandatorySupplierID,
      unitWeight,
      unitPrescriptionWeight,
      driver,
      Active
    } = req.body;
    
    console.log(`Updating prescription row ID ${rowId} with data:`, req.body);

    // Ensure unitWeight and unitPrescriptionWeight are numbers
    const parsedUnitWeight = unitWeight !== null && unitWeight !== undefined ? parseFloat(unitWeight) : null;
    const parsedUnitPrescriptionWeight = unitPrescriptionWeight !== null && unitPrescriptionWeight !== undefined ? parseFloat(unitPrescriptionWeight) : null;
    
    console.log('Parsed weights:', { unitWeight: parsedUnitWeight, unitPrescriptionWeight: parsedUnitPrescriptionWeight });
    
    // Update the prescription row
    const result = await pool.request()
      .input('rowId', sql.Int, rowId)
      .input('processID', sql.NVarChar, processID)
      .input('rowNumber', sql.Int, rowNumber)
      .input('inputQuantity', sql.Int, inputQuantity || null)
      .input('outputQuantity', sql.Int, outputQuantity || null)
      .input('wastageQuantity', sql.Float, wastageQuantity || null)
      .input('processTime', sql.Int, processTime || null)
      .input('weight', sql.Float, weight || null)
      .input('mandatorySupplierID', sql.Int, mandatorySupplierID || null)
      .input('unitWeight', sql.Float, parsedUnitWeight)
      .input('unitPrescriptionWeight', sql.Float, parsedUnitPrescriptionWeight)
      .input('driver', sql.Bit, driver === 'Sürücülü' ? 1 : 0)
      .input('Active', sql.Int, Active)
      .query(`
        UPDATE db_accessadmin.prescriptionsRows
        SET 
          processID = @processID,
          rowNumber = @rowNumber,
          inputQuantity = @inputQuantity,
          outputQuantity = @outputQuantity,
          wastageQuantity = @wastageQuantity,
          processTime = @processTime,
          weight = @weight,
          mandatorySupplierID = @mandatorySupplierID,
          unitWeight = @unitWeight,
          unitPrescriptionWeight = @unitPrescriptionWeight,
          driver = @driver,
          Active = @Active
        WHERE ID = @rowId
      `);
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Prescription row not found' });
    }
    
    res.json({
      success: true,
      message: 'Prescription row updated successfully',
      rowId
    });
  } catch (err) {
    console.error('Error updating prescription row:', err);
    res.status(500).json({ error: 'Internal server error', details: err.message });
  }
});

// Toggle active status of a prescription row
router.put('/rows/:rowId/toggle-status', async (req, res) => {
  try {
    const pool = await poolConnect;
    const rowId = req.params.rowId;
    
    console.log(`Toggling active status for prescription row ID: ${rowId}`);
    
    // First get the current active status
    const checkResult = await pool.request()
      .input('rowId', sql.Int, rowId)
      .query(`
        SELECT Active 
        FROM db_accessadmin.prescriptionsRows 
        WHERE ID = @rowId
      `);
    
    if (checkResult.recordset.length === 0) {
      return res.status(404).json({ error: 'Prescription row not found' });
    }
    
    // Current active status
    const currentStatus = checkResult.recordset[0].Active;
    
    // New status is the opposite of current status
    const newStatus = currentStatus === 1 ? 0 : 1;
    
    console.log(`Changing active status from ${currentStatus} to ${newStatus}`);
    
    // Update the status
    const result = await pool.request()
      .input('rowId', sql.Int, rowId)
      .input('active', sql.Int, newStatus)
      .query(`
        UPDATE db_accessadmin.prescriptionsRows
        SET Active = @active
        WHERE ID = @rowId
      `);
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Prescription row not found' });
    }
    
    res.json({
      success: true,
      message: 'Prescription row status toggled successfully',
      rowId,
      newStatus
    });
  } catch (err) {
    console.error('Error toggling prescription row status:', err);
    res.status(500).json({ error: 'Internal server error', details: err.message });
  }
});

// Save calculation results to ProductionRequirements table
router.post('/production-requirements', async (req, res) => {
  try {
    const pool = await poolConnect;
    const {
      orderNumber,
      quantity,
      calculatedQuantity,
      orderQuantity,
      rawMaterialFormID,
      rawMaterialMeasures,
      rawMaterialName,
      rawMaterialGroup
    } = req.body;

    console.log('Saving to ProductionRequirements table:', {
      orderNumber,
      orderNumberType: typeof orderNumber,
      quantity, // PRESCRIPTION QUANTITY CALCULATION result
      calculatedQuantity, // TOTAL WEIGHT CALCULATION result
      orderQuantity,
      rawMaterialFormID,
      rawMaterialMeasures,
      rawMaterialName,
      rawMaterialGroup
    });

    // First, fetch the customerProductCode from Orders table using orderNo
    let customerProductCode = null;
    if (orderNumber) {
      try {
        const orderResult = await pool.request()
          .input('orderNo', sql.Int, parseInt(orderNumber))
          .query(`
            SELECT customerProductCode
            FROM db_accessadmin.Orders
            WHERE orderNo = @orderNo
          `);
        
        if (orderResult.recordset.length > 0) {
          customerProductCode = orderResult.recordset[0].customerProductCode;
          console.log(`Found customerProductCode: ${customerProductCode} for orderNo: ${orderNumber}`);
        } else {
          console.log(`No order found with orderNo: ${orderNumber}`);
        }
      } catch (err) {
        console.error('Error fetching customerProductCode:', err);
        // Continue with null value if there's an error
      }
    }

    // Insert into ProductionRequirements table
    const result = await pool.request()
      .input('orderNumber', sql.NVarChar, orderNumber ? String(orderNumber) : null)
      .input('productCode', sql.NVarChar, customerProductCode)
      .input('quantity', sql.Float, quantity || null)
      .input('rawMaterialForm', sql.NVarChar, rawMaterialFormID ? String(rawMaterialFormID) : null)
      .input('rawMaterialMeasures', sql.NVarChar, rawMaterialMeasures || null)
      .input('rawMaterialName', sql.NVarChar, rawMaterialName || null)
      .input('rawMaterialGroup', sql.NVarChar, rawMaterialGroup || null)
      .input('status', sql.NVarChar, "0" || null) // NULL for now
      .input('calculatedQuantity', sql.Float, calculatedQuantity || null)
      .input('orderQuantity', sql.Float, orderQuantity || null)
      .input('active', sql.Bit, 1) // Default to active
      .query(`
        INSERT INTO db_accessadmin.ProductionRequirements (
          OrderNumber,
          ProductCode,
          Quantity,
          RawMaterialForm,
          RawMaterialMeasures,
          RawMaterialName,
          RawMaterialGroup,
          Status,
          CalculatedQuantity,
          OrderQuantity,
          CreatedDate,
          ModifiedDate,
          Active
        )
        VALUES (
          @orderNumber,
          @productCode,
          @quantity,
          @rawMaterialForm,
          @rawMaterialMeasures,
          @rawMaterialName,
          @rawMaterialGroup,
          @status,
          @calculatedQuantity,
          @orderQuantity,
          GETDATE(),
          GETDATE(),
          @active
        );
        
        SELECT SCOPE_IDENTITY() AS ID;
      `);

    const newId = result.recordset[0].ID;
    
    console.log(`ProductionRequirement created successfully with ID: ${newId}`);

    res.status(201).json({
      success: true,
      message: 'Production requirement saved successfully',
      id: newId,
      data: {
        orderNumber,
        quantity,
        calculatedQuantity,
        orderQuantity
      }
    });
  } catch (err) {
    console.error('Error saving to ProductionRequirements:', err);
    res.status(500).json({ 
      error: 'Internal server error', 
      details: err.message 
    });
  }
});

// Get prescription details from Prescriptions table by orderPrescriptionID
router.get('/prescription-details/:orderPrescriptionID', async (req, res) => {
  try {
    const pool = await poolConnect;
    const orderPrescriptionID = req.params.orderPrescriptionID;
    
    console.log(`Fetching prescription details for orderPrescriptionID: ${orderPrescriptionID}`);
    
    const result = await pool.request()
      .input('orderPrescriptionID', sql.Int, orderPrescriptionID)
      .query(`
        SELECT 
          p.ID as prescriptionID,
          p.libalProductID,
          p.rawMaterialID,
          p.rawMaterialQuantity,
          p.rawMaterialFormID,
          p.rawMaterialMeasureType,
          p.measureValues,
          p.variationNumber,
          p.isFavorite,
          p.Active,
          p.devCode,
          p.createdDate,
          rm.rawMaterialName,
          rm.rawMaterialStandardNO,
          rm.specificWeight,
          rm.info as rawMaterialInfo,
          rm.rawMaterialGroupID,
          rmg.groupName,
          rm.rawMaterialStandardID,
          rms.StandardName,
          rmf.formName as rawMaterialForm,
          op.orderID
        FROM db_accessadmin.orderPrescriptions op
        LEFT JOIN db_accessadmin.Prescriptions p ON op.libalProductID = p.libalProductID AND p.isFavorite = 1
        LEFT JOIN db_accessadmin.rawMaterials rm ON p.rawMaterialID = rm.ID
        LEFT JOIN db_accessadmin.rawMaterialsGroups rmg ON rm.rawMaterialGroupID = rmg.ID
        LEFT JOIN db_accessadmin.rawMaterialStandards rms ON rm.rawMaterialStandardID = rms.ID
        LEFT JOIN db_accessadmin.rawMaterialFormNames rmf ON p.rawMaterialFormID = rmf.ID
        WHERE op.ID = @orderPrescriptionID
      `);

    if (result.recordset.length === 0) {
      console.log(`No prescription details found for orderPrescriptionID ${orderPrescriptionID}`);
      return res.status(404).json({ error: 'Prescription details not found' });
    }

    const prescriptionDetails = result.recordset[0];
    console.log(`Found prescription details for orderPrescriptionID ${orderPrescriptionID}:`, {
      prescriptionID: prescriptionDetails.prescriptionID,
      rawMaterialFormID: prescriptionDetails.rawMaterialFormID,
      rawMaterialForm: prescriptionDetails.rawMaterialForm,
      rawMaterialName: prescriptionDetails.rawMaterialName
    });
    
    res.json(prescriptionDetails);
  } catch (err) {
    console.error('Error fetching prescription details:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;