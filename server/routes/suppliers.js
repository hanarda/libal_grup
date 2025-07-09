import express from 'express';
import { pool } from '../db/stajconfig.js';
import sql from 'mssql';

const router = express.Router();

// Define valid sortable columns for Suppliers
const validSortColumns = {
  ID: '[ID]',
  supplierType: '[supplierType]',
  customerTitle: '[customerTitle]',
  taxNumber: '[taxNumber]',
  eoriNumber: '[eoriNumber]',
  libalCustomerID: '[libalCustomerID]',
  workingWay: '[workingWay]',
  paymentMethod: '[paymentMethod]',
  currencyType: '[currencyType]',
  isDomestic: '[isDomestic]',
  exportCustomerID: '[exportCustomerID]',
  deliveryTime: '[deliveryTime]',
  Active: '[Active]',
  updateDate: '[updateDate]',
  updateBy: '[updateBy]',
  createdDate: '[createdDate]'
};

// ==============================================
// Constants Definition Routes
// ==============================================

// GET all constant definitions grouped by type
router.get('/definitions', async (req, res) => {
  try {
    console.log('Attempting to fetch supplier definitions...');
    
    // Establish database connection
    try {
      await pool.connect();
      console.log('Database connection established successfully');
    } catch (connErr) {
      console.error('Database connection error:', connErr);
      return res.status(500).json({ 
        error: 'Database connection failed', 
        details: connErr.message,
        code: 'DB_CONNECTION_ERROR'
      });
    }
    
    // Define the query
    const query = `
      SELECT 
        ID, 
        DefinitionType, 
        OptionID, 
        OptionValue,
        OptionValueEn, 
        IsActive 
      FROM [LIBALSYS_NEW].[db_accessadmin].[ConstantDefinitions]
      WHERE DefinitionType IN ('paymentMethod', 'deliveryMethod', 'currencyType', 'supplierType', 'status')
      ORDER BY DefinitionType, OptionID;
    `;
    
    // Execute the query with error handling
    let result;
    try {
      result = await pool.request().query(query);
      console.log(`Retrieved ${result.recordset.length} supplier definition records`);
    } catch (queryErr) {
      console.error('Database query error:', queryErr);
      return res.status(500).json({ 
        error: 'Failed to query definitions data', 
        details: queryErr.message,
        query: process.env.NODE_ENV === 'development' ? query : undefined,
        code: 'QUERY_ERROR'
      });
    }
    
    // Check if results exist and have recordset
    if (!result || !result.recordset || !Array.isArray(result.recordset)) {
      console.error('Invalid query result format:', result);
      return res.status(500).json({ 
        error: 'Invalid query result format', 
        code: 'INVALID_RESULT'
      });
    }
    
    // If recordset is empty, return an empty object
    if (result.recordset.length === 0) {
      console.log('No constant definitions found in database');
      return res.json({});
    }

    // Group the flat results by DefinitionType
    let groupedDefinitions = {};
    try {
      groupedDefinitions = result.recordset.reduce((acc, item) => {
        // Validate item properties exist
        if (!item || typeof item !== 'object') {
          console.warn('Invalid record found in results, skipping');
          return acc;
        }
        
        const { DefinitionType, OptionID, OptionValue, OptionValueEn, IsActive, ID } = item;
        
        // Skip records with missing essential data
        if (!DefinitionType) {
          console.warn('Record missing DefinitionType, skipping:', item);
          return acc;
        }
        
        const frontendKey = DefinitionType; 

        if (!acc[frontendKey]) {
          acc[frontendKey] = {
            translationKey: frontendKey,
            options: [],
          };
        }
        
        acc[frontendKey].options.push({ 
          dbId: ID || 0, 
          id: OptionID || 0, 
          value: OptionValue || '', 
          valueEn: OptionValueEn || '',
          active: IsActive ? true : false 
        });
        return acc;
      }, {});
      
      console.log(`Successfully grouped definitions into ${Object.keys(groupedDefinitions).length} categories`);
    } catch (groupErr) {
      console.error('Error grouping definition results:', groupErr);
      return res.status(500).json({ 
        error: 'Failed to process definition results', 
        details: groupErr.message,
        code: 'PROCESSING_ERROR' 
      });
    }

    res.json(groupedDefinitions);

  } catch (err) {
    console.error('Unexpected error fetching supplier definitions:', err);
    res.status(500).json({ 
      error: 'Failed to fetch definitions', 
      details: err.message,
      stack: process.env.NODE_ENV === 'development' ? err.stack : undefined 
    });
  }
});

// ==============================================
// Suppliers Routes
// ==============================================

// Get all suppliers with pagination, sorting, and filtering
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
    let whereClauses = []; // Removed the Active = 1 default filter to show all suppliers
    let counter = 1;

    // Global Search Term
    if (searchTerm) {
      const searchFields = ['[customerTitle]', '[taxNumber]', '[eoriNumber]', '[libalCustomerID]', '[exportCustomerID]'];
      const searchConditions = searchFields.map(field => `${field} LIKE @searchTermParam`);
      whereClauses.push(`(${searchConditions.join(' OR ')})`);
      request.input('searchTermParam', sql.NVarChar, `%${searchTerm}%`);
    }

    // Column Filters
    Object.entries(columnFilters).forEach(([column, value]) => {
      const paramName = `colFilter_${counter++}`;
      const dbColumn = validSortColumns[column];

      if (!dbColumn) return;

      if (['supplierType', 'workingWay', 'paymentMethod', 'currencyType', 'isDomestic', 'Active'].includes(column)) {
        whereClauses.push(`${dbColumn} = @${paramName}`);
        request.input(paramName, sql.Int, parseInt(value));
      } else {
        whereClauses.push(`${dbColumn} LIKE @${paramName}`);
        request.input(paramName, sql.NVarChar, `%${value}%`);
      }
    });

    const whereCondition = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    // --- Build ORDER BY Clause ---
    const orderByColumn = validSortColumns[sortBy] || validSortColumns.ID;
    const orderByClause = `ORDER BY ${orderByColumn} ${sortDir}`;

    // --- Calculate OFFSET ---
    const offset = (page - 1) * limit;

    // --- Main Query ---
    const dataQuery = `
      SELECT *
      FROM [LIBALSYS_NEW].[db_accessadmin].[Suppliers]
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

      if (['supplierType', 'workingWay', 'paymentMethod', 'currencyType', 'isDomestic', 'Active'].includes(column)) {
        countRequest.input(paramName, sql.Int, parseInt(value));
      } else {
        countRequest.input(paramName, sql.NVarChar, `%${value}%`);
      }
    });

    const countQuery = `
      SELECT COUNT(*) AS totalCount
      FROM [LIBALSYS_NEW].[db_accessadmin].[Suppliers]
      ${whereCondition};
    `;

    const countResult = await countRequest.query(countQuery);
    const totalCount = countResult.recordset[0].totalCount;

    res.json({
      suppliers: dataResult.recordset,
      totalCount: totalCount,
      page: page,
      limit: limit,
      totalPages: Math.ceil(totalCount / limit)
    });

  } catch (err) {
    console.error('Error fetching suppliers:', err);
    res.status(500).json({ error: 'Failed to fetch suppliers', details: err.message });
  }
});

// Get a supplier by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const parsedId = parseInt(id, 10);

    if (isNaN(parsedId)) {
      return res.status(400).json({ error: 'Invalid supplier ID format' });
    }

    await pool.connect();

    const query = `
      SELECT *
      FROM [LIBALSYS_NEW].[db_accessadmin].[Suppliers]
      WHERE ID = @id;
    `;

    const result = await pool.request()
      .input('id', sql.Int, parsedId)
      .query(query);

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Supplier not found' });
    }

    res.json(result.recordset[0]);
  } catch (err) {
    console.error('Error fetching supplier:', err);
    res.status(500).json({ error: 'Failed to fetch supplier', details: err.message });
  }
});

// Create a new supplier
router.post('/', async (req, res) => {
  try {
    // Map frontend field names to backend column names
    const {
      title,                // customerTitle in DB
      supplierType,
      paymentMethod,
      deliveryMethod,       // workingWay in DB
      currencyType,
      exportNumber,         // exportCustomerID in DB
      taxNumber,
      eoriNumber,
      libalNumber,          // libalCustomerID in DB
      deliveryTime,
      isDomestic,
      status               // Active in DB
    } = req.body;

    // Validate required fields
    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Company name is required' });
    }

    if (supplierType === null || paymentMethod === null || deliveryMethod === null || currencyType === null || status === null) {
      return res.status(400).json({ error: 'Required type selections are missing (supplierType, paymentMethod, deliveryMethod, currencyType, status)' });
    }

    if (!taxNumber || !eoriNumber || !exportNumber) {
      return res.status(400).json({ error: 'Required fields missing (taxNumber, eoriNumber, exportNumber)' });
    }

    if (!deliveryTime) {
      return res.status(400).json({ error: 'Delivery time is required' });
    }

    await pool.connect();

    // Determine the next libalCustomerID if not provided
    let nextLibalId = libalNumber;
    if (!nextLibalId) {
      try {
        const maxIdQuery = `SELECT MAX(CAST(libalCustomerID AS INT)) as maxId FROM [LIBALSYS_NEW].[db_accessadmin].[Suppliers] WHERE ISNUMERIC(libalCustomerID) = 1`;
        const maxIdResult = await pool.request().query(maxIdQuery);
        
        if (maxIdResult.recordset.length > 0 && maxIdResult.recordset[0].maxId !== null) {
          const maxId = parseInt(maxIdResult.recordset[0].maxId, 10);
          if (!isNaN(maxId)) {
            nextLibalId = String(maxId + 1);
          } else {
            nextLibalId = "1";
          }
        } else {
          nextLibalId = "1";
        }
      } catch (maxIdError) {
        console.error("Error fetching max libalCustomerID, using default:", maxIdError);
        nextLibalId = "1";
      }
    }

    const query = `
      INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[Suppliers] (
        [supplierType], 
        [customerTitle], 
        [taxNumber], 
        [eoriNumber],
        [libalCustomerID], 
        [workingWay], 
        [paymentMethod], 
        [currencyType],
        [isDomestic], 
        [exportCustomerID], 
        [deliveryTime],
        [Active],
        [updateDate], 
        [createdDate]
      )
      VALUES (
        @supplierType, 
        @customerTitle, 
        @taxNumber, 
        @eoriNumber,
        @libalCustomerID, 
        @workingWay, 
        @paymentMethod, 
        @currencyType,
        @isDomestic, 
        @exportCustomerID, 
        @deliveryTime,
        @Active,
        GETDATE(), 
        GETDATE()
      );
      
      SELECT SCOPE_IDENTITY() AS newId;
    `;

    const result = await pool.request()
      .input('supplierType', sql.Int, supplierType)
      .input('customerTitle', sql.NVarChar, title.trim())
      .input('taxNumber', sql.NVarChar, taxNumber)
      .input('eoriNumber', sql.NVarChar, eoriNumber)
      .input('libalCustomerID', sql.NVarChar, nextLibalId)
      .input('workingWay', sql.Int, deliveryMethod)
      .input('paymentMethod', sql.Int, paymentMethod)
      .input('currencyType', sql.Int, currencyType)
      .input('isDomestic', sql.Int, isDomestic)
      .input('exportCustomerID', sql.NVarChar, exportNumber)
      .input('deliveryTime', sql.NVarChar, deliveryTime)
      .input('Active', sql.Int, status)
      .query(query);

    const newId = result.recordset[0].newId;

    res.status(201).json({
      message: 'Supplier created successfully',
      id: newId
    });
  } catch (err) {
    console.error('Error creating supplier:', err);
    res.status(500).json({ error: 'Failed to create supplier', details: err.message });
  }
});

// Update a supplier
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const parsedId = parseInt(id, 10);

    if (isNaN(parsedId)) {
      return res.status(400).json({ error: 'Invalid supplier ID format' });
    }

    const {
      supplierType,
      customerTitle,
      taxNumber,
      eoriNumber,
      libalCustomerID,
      workingWay,
      paymentMethod,
      currencyType,
      isDomestic,
      exportCustomerID,
      deliveryTime,
      Active,
      updateBy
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
    if (supplierType !== undefined) { setClauses.push('[supplierType] = @supplierType'); request.input('supplierType', sql.Int, supplierType); }
    if (customerTitle !== undefined) { setClauses.push('[customerTitle] = @customerTitle'); request.input('customerTitle', sql.NVarChar, customerTitle); }
    if (taxNumber !== undefined) { setClauses.push('[taxNumber] = @taxNumber'); request.input('taxNumber', sql.NVarChar, taxNumber); }
    if (eoriNumber !== undefined) { setClauses.push('[eoriNumber] = @eoriNumber'); request.input('eoriNumber', sql.NVarChar, eoriNumber); }
    if (libalCustomerID !== undefined) { setClauses.push('[libalCustomerID] = @libalCustomerID'); request.input('libalCustomerID', sql.NVarChar, libalCustomerID); }
    if (workingWay !== undefined) { setClauses.push('[workingWay] = @workingWay'); request.input('workingWay', sql.Int, workingWay); }
    if (paymentMethod !== undefined) { setClauses.push('[paymentMethod] = @paymentMethod'); request.input('paymentMethod', sql.Int, paymentMethod); }
    if (currencyType !== undefined) { setClauses.push('[currencyType] = @currencyType'); request.input('currencyType', sql.Int, currencyType); }
    if (isDomestic !== undefined) { setClauses.push('[isDomestic] = @isDomestic'); request.input('isDomestic', sql.Int, isDomestic); }
    if (exportCustomerID !== undefined) { setClauses.push('[exportCustomerID] = @exportCustomerID'); request.input('exportCustomerID', sql.NVarChar, exportCustomerID); }
    if (deliveryTime !== undefined) { setClauses.push('[deliveryTime] = @deliveryTime'); request.input('deliveryTime', sql.NVarChar, deliveryTime); }
    if (Active !== undefined) { setClauses.push('[Active] = @Active'); request.input('Active', sql.Int, Active); }
    if (updateBy !== undefined) { 
      setClauses.push('[updateBy] = @updateBy'); 
      setClauses.push('[updateDate] = GETDATE()');
      request.input('updateBy', sql.Int, updateBy); 
    }

    if (setClauses.length === 0) {
      return res.status(400).json({ error: 'No valid update fields provided' });
    }

    const query = `
      UPDATE [LIBALSYS_NEW].[db_accessadmin].[Suppliers]
      SET ${setClauses.join(', ')}
      WHERE ID = @id
    `;

    const result = await request.query(query);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Supplier not found' });
    }

    res.json({ message: 'Supplier updated successfully' });
  } catch (err) {
    console.error('Error updating supplier:', err);
    res.status(500).json({ error: 'Failed to update supplier', details: err.message });
  }
});

// Delete a supplier (soft delete by setting Active = 0)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const parsedId = parseInt(id, 10);

    if (isNaN(parsedId)) {
      return res.status(400).json({ error: 'Invalid supplier ID format' });
    }

    await pool.connect();

    const query = `
      UPDATE [LIBALSYS_NEW].[db_accessadmin].[Suppliers]
      SET Active = 0
      WHERE ID = @id
    `;

    const result = await pool.request()
      .input('id', sql.Int, parsedId)
      .query(query);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Supplier not found' });
    }

    res.json({ message: 'Supplier deleted successfully' });
  } catch (err) {
    console.error('Error deleting supplier:', err);
    res.status(500).json({ error: 'Failed to delete supplier', details: err.message });
  }
});

// ==============================================
// Supplier Address Routes
// ==============================================

// GET addresses for a supplier
router.get('/:supplierId/addresses', async (req, res) => {
  try {
    const { supplierId } = req.params;
    
    if (!supplierId || isNaN(parseInt(supplierId))) {
      return res.status(400).json({ error: 'Invalid supplier ID' });
    }
    
    await pool.connect();
    const request = pool.request();
    request.input('supplierId', sql.Int, parseInt(supplierId));
    
    const result = await request.query(`
      SELECT [ID]
        ,[supplierID]
        ,[addressType]
        ,[streetAddress]
        ,[zipCode]
        ,[Country]
        ,[City]
        ,[devCode]
        ,[Active]
        ,[createdDate]
        ,[updateDate]
        ,[updateBy]
      FROM [LIBALSYS_NEW].[db_accessadmin].[SupplierAddresses]
      WHERE supplierID = @supplierId
    `);
    
    console.log('=== FETCHED ADDRESSES ===');
    console.log('Supplier ID:', supplierId);
    console.log('Result count:', result.recordset.length);
    
    // Map database field names to client-side field names
    const mappedAddresses = result.recordset.map(address => ({
      ...address,
      // Keep original field names but also add client-side expected fields
      addressLine1: address.streetAddress,
      addressLine2: address.addressLine2 || '',
      city: address.City,
      country: address.Country,
      postalCode: address.zipCode
    }));
    
    res.json(mappedAddresses);
  } catch (err) {
    console.error('Error fetching supplier addresses:', err);
    res.status(500).json({ error: 'Failed to fetch supplier addresses', details: err.message });
  }
});

// POST a new address for a supplier
router.post('/:supplierId/addresses', async (req, res) => {
  try {
    const { supplierId } = req.params;
    // Handle both field naming formats - client and server
    const { 
      // Original expected fields
      addressType, streetAddress, zipCode, Country, City, Active,
      // New client-side field names
      addressLine1, addressLine2, city, country, postalCode, 
      addressType: clientAddressType
    } = req.body;
    
    console.log('=== RECEIVED ADDRESS CREATE REQUEST ===');
    console.log('Supplier ID:', supplierId);
    console.log('Request body:', req.body);
    
    // Map client field names to server field names if needed
    const mappedStreetAddress = streetAddress || addressLine1 || '';
    const mappedAddressType = addressType || clientAddressType || 'Primary'; // Default to 'Primary' if not provided
    const mappedZipCode = zipCode || postalCode || null;
    const mappedCountry = Country || country || null;
    const mappedCity = City || city || null;
    
    console.log('Mapped fields:');
    console.log('- addressType:', mappedAddressType);
    console.log('- streetAddress:', mappedStreetAddress);
    console.log('- zipCode:', mappedZipCode);
    console.log('- Country:', mappedCountry);
    console.log('- City:', mappedCity);
    
    // Validate required fields
    if (!supplierId || isNaN(parseInt(supplierId))) {
      console.error('Invalid supplier ID:', supplierId);
      return res.status(400).json({ error: 'Invalid supplier ID' });
    }
    
    if (!mappedStreetAddress) {
      console.error('Missing required field - streetAddress/addressLine1');
      return res.status(400).json({ error: 'Street address is required' });
    }
    
    try {
      await pool.connect();
      console.log('Database connection established');
    } catch (connErr) {
      console.error('Database connection error:', connErr);
      return res.status(500).json({ error: 'Database connection failed', details: connErr.message });
    }
    
    const query = `
      INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[SupplierAddresses]
        ([supplierID]
        ,[addressType]
        ,[streetAddress]
        ,[zipCode]
        ,[Country]
        ,[City]
        ,[Active]
        ,[createdDate]
        ,[updateDate])
      VALUES
        (@supplierId
        ,@addressType
        ,@streetAddress
        ,@zipCode
        ,@Country
        ,@City
        ,@Active
        ,GETDATE()
        ,GETDATE());
      SELECT SCOPE_IDENTITY() AS ID;
    `;
    
    console.log('Preparing SQL query with params:');
    console.log('- supplierID:', parseInt(supplierId));
    console.log('- addressType:', mappedAddressType);
    console.log('- streetAddress:', mappedStreetAddress);
    console.log('- zipCode:', mappedZipCode);
    console.log('- Country:', mappedCountry);
    console.log('- City:', mappedCity);
    console.log('- Active:', Active || "1");
    
    const request = pool.request()
      .input('supplierId', sql.Int, parseInt(supplierId))
      .input('addressType', sql.NVarChar, mappedAddressType)
      .input('streetAddress', sql.NVarChar, mappedStreetAddress)
      .input('zipCode', sql.NVarChar, mappedZipCode)
      .input('Country', sql.NVarChar, mappedCountry)
      .input('City', sql.NVarChar, mappedCity)
      .input('Active', sql.NVarChar, Active || "1");
    
    try {
      const result = await request.query(query);
      const newAddressId = result.recordset[0].ID;
      console.log('Address inserted successfully with ID:', newAddressId);
      
      res.status(201).json({ 
        message: 'Address created successfully', 
        addressId: newAddressId 
      });
    } catch (queryErr) {
      console.error('SQL execution error:', queryErr);
      console.error('SQL error details:', queryErr.message);
      return res.status(500).json({ 
        error: 'Failed to create address in database', 
        details: queryErr.message,
        sqlMessage: queryErr.originalError ? queryErr.originalError.message : null
      });
    }
  } catch (err) {
    console.error('Unexpected error creating address:', err);
    res.status(500).json({ error: 'Failed to create address', details: err.message });
  }
});

// PUT to update an address
router.put('/:supplierId/addresses/:addressId', async (req, res) => {
  try {
    const { supplierId, addressId } = req.params;
    // Handle both field naming formats - client and server
    const { 
      // Original expected fields
      addressType, streetAddress, zipCode, Country, City, Active,
      // New client-side field names
      addressLine1, addressLine2, city, country, postalCode, 
      addressType: clientAddressType
    } = req.body;
    
    console.log('=== RECEIVED ADDRESS UPDATE REQUEST ===');
    console.log('Supplier ID:', supplierId);
    console.log('Address ID:', addressId);
    console.log('Request body:', req.body);
    
    // Map client field names to server field names if needed
    const mappedStreetAddress = streetAddress || addressLine1 || '';
    const mappedAddressType = addressType || clientAddressType || 'Primary';
    const mappedZipCode = zipCode || postalCode || null;
    const mappedCountry = Country || country || null;
    const mappedCity = City || city || null;
    
    // Validate required fields
    if (!supplierId || isNaN(parseInt(supplierId)) || !addressId || isNaN(parseInt(addressId))) {
      return res.status(400).json({ error: 'Invalid supplier ID or address ID' });
    }
    
    if (!mappedStreetAddress) {
      return res.status(400).json({ error: 'Street address is required' });
    }
    
    await pool.connect();
    
    const query = `
      UPDATE [LIBALSYS_NEW].[db_accessadmin].[SupplierAddresses]
      SET 
        [addressType] = @addressType,
        [streetAddress] = @streetAddress,
        [zipCode] = @zipCode,
        [Country] = @Country,
        [City] = @City,
        [updateDate] = GETDATE()
      WHERE ID = @addressId AND supplierID = @supplierId
    `;
    
    const result = await pool.request()
      .input('supplierId', sql.Int, parseInt(supplierId))
      .input('addressId', sql.Int, parseInt(addressId))
      .input('addressType', sql.NVarChar, mappedAddressType)
      .input('streetAddress', sql.NVarChar, mappedStreetAddress)
      .input('zipCode', sql.NVarChar, mappedZipCode)
      .input('Country', sql.NVarChar, mappedCountry)
      .input('City', sql.NVarChar, mappedCity)
      .query(query);
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Address not found or no changes made' });
    }
    
    res.status(200).json({ message: 'Address updated successfully' });
  } catch (err) {
    console.error('Error updating address:', err);
    res.status(500).json({ error: 'Failed to update address', details: err.message });
  }
});

// DELETE an address
router.delete('/:supplierId/addresses/:addressId', async (req, res) => {
  try {
    const { supplierId, addressId } = req.params;
    
    // Validate parameters
    if (!supplierId || isNaN(parseInt(supplierId)) || !addressId || isNaN(parseInt(addressId))) {
      return res.status(400).json({ error: 'Invalid supplier ID or address ID' });
    }
    
    await pool.connect();
    
    const query = `
      DELETE FROM [LIBALSYS_NEW].[db_accessadmin].[SupplierAddresses]
      WHERE ID = @addressId AND supplierID = @supplierId
    `;
    
    const result = await pool.request()
      .input('supplierId', sql.Int, parseInt(supplierId))
      .input('addressId', sql.Int, parseInt(addressId))
      .query(query);
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Address not found' });
    }
    
    res.status(200).json({ message: 'Address deleted successfully' });
  } catch (err) {
    console.error('Error deleting address:', err);
    res.status(500).json({ error: 'Failed to delete address', details: err.message });
  }
});

// ==============================================
// Supplier Authorized Personnel Routes
// ==============================================

// GET all authorized personnel for a specific supplier
router.get('/:supplierId/personnel', async (req, res) => {
  try {
    const { supplierId } = req.params;
    
    console.log('=== FETCHING AUTHORIZED PERSONNEL FOR SUPPLIER ===');
    console.log('Supplier ID:', supplierId);
    
    if (!supplierId || isNaN(parseInt(supplierId))) {
      console.error('Invalid supplier ID:', supplierId);
      return res.status(400).json({ error: 'Invalid supplier ID' });
    }
    
    try {
      await pool.connect();
      console.log('Database connection established for fetching personnel');
    } catch (connErr) {
      console.error('Database connection error:', connErr);
      return res.status(500).json({ error: 'Database connection failed', details: connErr.message });
    }
    
    const query = `
      SELECT [ID]
        ,[supplierID]
        ,[fullName]
        ,[position]
        ,[email]
        ,[phone]
        ,[department]
        ,[isPrimary]
        ,[notes]
        ,[Active]
        ,[createdDate]
        ,[updateDate]
      FROM [LIBALSYS_NEW].[db_accessadmin].[SupplierAuthorizedPersonnel]
      WHERE supplierID = @supplierId
      ORDER BY [isPrimary] DESC, [fullName] ASC
    `;
    
    console.log('Executing query with supplierID:', parseInt(supplierId));
    
    try {
      const result = await pool.request()
        .input('supplierId', sql.Int, parseInt(supplierId))
        .query(query);
      
      console.log(`Found ${result.recordset.length} personnel for supplier ID ${supplierId}`);
      res.json(result.recordset);
    } catch (queryErr) {
      console.error('Error executing personnel fetch query:', queryErr);
      return res.status(500).json({ 
        error: 'Failed to fetch personnel from database', 
        details: queryErr.message 
      });
    }
  } catch (err) {
    console.error('Unexpected error fetching supplier personnel:', err);
    res.status(500).json({ error: 'Failed to fetch personnel', details: err.message });
  }
});

// POST a new authorized personnel for a supplier
router.post('/:supplierId/personnel', async (req, res) => {
  try {
    const { supplierId } = req.params;
    const { 
      fullName, position, email, phone, department, 
      isPrimary = 0, notes = null, Active = 1 
    } = req.body;
    
    console.log('=== RECEIVED PERSONNEL CREATE REQUEST ===');
    console.log('Supplier ID:', supplierId);
    console.log('Request body:', req.body);
    
    // Validate required fields
    if (!supplierId || isNaN(parseInt(supplierId))) {
      console.error('Invalid supplier ID:', supplierId);
      return res.status(400).json({ error: 'Invalid supplier ID' });
    }
    
    if (!fullName) {
      console.error('Missing required field - fullName');
      return res.status(400).json({ error: 'Full name is required' });
    }
    
    try {
      await pool.connect();
      console.log('Database connection established');
    } catch (connErr) {
      console.error('Database connection error:', connErr);
      return res.status(500).json({ error: 'Database connection failed', details: connErr.message });
    }
    
    const query = `
      INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[SupplierAuthorizedPersonnel]
        ([supplierID]
        ,[fullName]
        ,[position]
        ,[email]
        ,[phone]
        ,[department]
        ,[isPrimary]
        ,[notes]
        ,[Active]
        ,[createdDate]
        ,[updateDate])
      VALUES
        (@supplierId
        ,@fullName
        ,@position
        ,@email
        ,@phone
        ,@department
        ,@isPrimary
        ,@notes
        ,@Active
        ,GETDATE()
        ,GETDATE());
      SELECT SCOPE_IDENTITY() AS ID;
    `;
    
    const request = pool.request()
      .input('supplierId', sql.Int, parseInt(supplierId))
      .input('fullName', sql.NVarChar, fullName)
      .input('position', sql.NVarChar, position || null)
      .input('email', sql.NVarChar, email || null)
      .input('phone', sql.NVarChar, phone || null)
      .input('department', sql.NVarChar, department || null)
      .input('isPrimary', sql.TinyInt, isPrimary ? 1 : 0)
      .input('notes', sql.NVarChar, notes || null)
      .input('Active', sql.Int, Active);
    
    try {
      const result = await request.query(query);
      const newPersonnelId = result.recordset[0].ID;
      console.log('Personnel added successfully with ID:', newPersonnelId);
      
      res.status(201).json({ 
        message: 'Personnel added successfully', 
        personnelId: newPersonnelId 
      });
    } catch (queryErr) {
      console.error('SQL execution error:', queryErr);
      return res.status(500).json({ 
        error: 'Failed to create personnel in database', 
        details: queryErr.message
      });
    }
  } catch (err) {
    console.error('Unexpected error creating personnel:', err);
    res.status(500).json({ error: 'Failed to create personnel', details: err.message });
  }
});

// PUT to update an authorized personnel
router.put('/:supplierId/personnel/:personnelId', async (req, res) => {
  try {
    const { supplierId, personnelId } = req.params;
    const { 
      fullName, position, email, phone, department, 
      isPrimary, notes, Active 
    } = req.body;
    
    // Validate required fields
    if (!supplierId || isNaN(parseInt(supplierId)) || !personnelId || isNaN(parseInt(personnelId))) {
      return res.status(400).json({ error: 'Invalid supplier ID or personnel ID' });
    }
    
    if (!fullName) {
      return res.status(400).json({ error: 'Full name is required' });
    }
    
    await pool.connect();
    
    const query = `
      UPDATE [LIBALSYS_NEW].[db_accessadmin].[SupplierAuthorizedPersonnel]
      SET 
        [fullName] = @fullName,
        [position] = @position,
        [email] = @email,
        [phone] = @phone,
        [department] = @department,
        [isPrimary] = @isPrimary,
        [notes] = @notes,
        [Active] = @Active,
        [updateDate] = GETDATE()
      WHERE ID = @personnelId AND supplierID = @supplierId
    `;
    
    const result = await pool.request()
      .input('supplierId', sql.Int, parseInt(supplierId))
      .input('personnelId', sql.Int, parseInt(personnelId))
      .input('fullName', sql.NVarChar, fullName)
      .input('position', sql.NVarChar, position || null)
      .input('email', sql.NVarChar, email || null)
      .input('phone', sql.NVarChar, phone || null)
      .input('department', sql.NVarChar, department || null)
      .input('isPrimary', sql.TinyInt, isPrimary !== undefined ? isPrimary : null)
      .input('notes', sql.NVarChar, notes || null)
      .input('Active', sql.Int, Active !== undefined ? Active : null)
      .query(query);
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Personnel not found or no changes made' });
    }
    
    res.status(200).json({ message: 'Personnel updated successfully' });
  } catch (err) {
    console.error('Error updating personnel:', err);
    res.status(500).json({ error: 'Failed to update personnel', details: err.message });
  }
});

// DELETE an authorized personnel
router.delete('/:supplierId/personnel/:personnelId', async (req, res) => {
  try {
    const { supplierId, personnelId } = req.params;
    
    // Validate parameters
    if (!supplierId || isNaN(parseInt(supplierId)) || !personnelId || isNaN(parseInt(personnelId))) {
      return res.status(400).json({ error: 'Invalid supplier ID or personnel ID' });
    }
    
    await pool.connect();
    
    const query = `
      DELETE FROM [LIBALSYS_NEW].[db_accessadmin].[SupplierAuthorizedPersonnel]
      WHERE ID = @personnelId AND supplierID = @supplierId
    `;
    
    const result = await pool.request()
      .input('supplierId', sql.Int, parseInt(supplierId))
      .input('personnelId', sql.Int, parseInt(personnelId))
      .query(query);
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Personnel not found' });
    }
    
    res.status(200).json({ message: 'Personnel deleted successfully' });
  } catch (err) {
    console.error('Error deleting personnel:', err);
    res.status(500).json({ error: 'Failed to delete personnel', details: err.message });
  }
});

// ==============================================
// Supplier Transports Routes
// ==============================================

// GET all transports for a specific supplier
router.get('/:supplierId/transports', async (req, res) => {
  try {
    const { supplierId } = req.params;
    
    console.log('=== FETCHING TRANSPORTS FOR SUPPLIER ===');
    console.log('Supplier ID:', supplierId);
    
    if (!supplierId || isNaN(parseInt(supplierId))) {
      console.error('Invalid supplier ID:', supplierId);
      return res.status(400).json({ error: 'Invalid supplier ID' });
    }
    
    try {
      await pool.connect();
      console.log('Database connection established for fetching transports');
    } catch (connErr) {
      console.error('Database connection error:', connErr);
      return res.status(500).json({ error: 'Database connection failed', details: connErr.message });
    }
    
    const query = `
      SELECT [ID]
        ,[supplierID]
        ,[preferenceID]
        ,[transportsID]
        ,[Active]
        ,[updateDate]
        ,[updateBy]
      FROM [LIBALSYS_NEW].[db_accessadmin].[SupplierTransports]
      WHERE supplierID = @supplierId
      ORDER BY [preferenceID] ASC
    `;
    
    console.log('Executing query with supplierID:', parseInt(supplierId));
    
    try {
      const result = await pool.request()
        .input('supplierId', sql.Int, parseInt(supplierId))
        .query(query);
      
      console.log(`Found ${result.recordset.length} transports for supplier ID ${supplierId}`);
      res.json(result.recordset);
    } catch (queryErr) {
      console.error('Error executing transports fetch query:', queryErr);
      return res.status(500).json({ 
        error: 'Failed to fetch transports from database', 
        details: queryErr.message 
      });
    }
  } catch (err) {
    console.error('Unexpected error fetching supplier transports:', err);
    res.status(500).json({ error: 'Failed to fetch transports', details: err.message });
  }
});

// POST a new transport for a supplier
router.post('/:supplierId/transports', async (req, res) => {
  try {
    const { supplierId } = req.params;
    const { 
      preferenceID,
      transportsID,
      Active = "1"
    } = req.body;
    
    console.log('=== RECEIVED TRANSPORT CREATE REQUEST ===');
    console.log('Supplier ID:', supplierId);
    console.log('Request body:', req.body);
    
    // Validate required fields
    if (!supplierId || isNaN(parseInt(supplierId))) {
      console.error('Invalid supplier ID:', supplierId);
      return res.status(400).json({ error: 'Invalid supplier ID' });
    }
    
    if (!transportsID) {
      console.error('Missing required field - transportsID');
      return res.status(400).json({ error: 'Transport ID is required' });
    }
    
    try {
      await pool.connect();
      console.log('Database connection established');
    } catch (connErr) {
      console.error('Database connection error:', connErr);
      return res.status(500).json({ error: 'Database connection failed', details: connErr.message });
    }
    
    // If preferenceID is not provided, get the next available one
    let nextPreferenceID = preferenceID;
    if (!nextPreferenceID) {
      const maxPreferenceQuery = `
        SELECT ISNULL(MAX(preferenceID), 0) as maxPreference
        FROM [LIBALSYS_NEW].[db_accessadmin].[SupplierTransports]
        WHERE supplierID = @supplierId
      `;
      
      const maxResult = await pool.request()
        .input('supplierId', sql.Int, parseInt(supplierId))
        .query(maxPreferenceQuery);
      
      nextPreferenceID = (maxResult.recordset[0].maxPreference || 0) + 1;
      console.log('Automatically assigned preference ID:', nextPreferenceID);
    }
    
    const query = `
      INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[SupplierTransports]
        ([supplierID]
        ,[preferenceID]
        ,[transportsID]
        ,[Active]
        ,[updateDate])
      VALUES
        (@supplierId
        ,@preferenceID
        ,@transportsID
        ,@Active
        ,GETDATE());
      SELECT SCOPE_IDENTITY() AS ID;
    `;
    
    const request = pool.request()
      .input('supplierId', sql.Int, parseInt(supplierId))
      .input('preferenceID', sql.Int, parseInt(nextPreferenceID))
      .input('transportsID', sql.Int, parseInt(transportsID))
      .input('Active', sql.NVarChar, Active);
    
    try {
      const result = await request.query(query);
      const newTransportId = result.recordset[0].ID;
      console.log('Transport added successfully with ID:', newTransportId);
      
      res.status(201).json({ 
        message: 'Transport added successfully', 
        transportId: newTransportId 
      });
    } catch (queryErr) {
      console.error('SQL execution error:', queryErr);
      return res.status(500).json({ 
        error: 'Failed to create transport in database', 
        details: queryErr.message
      });
    }
  } catch (err) {
    console.error('Unexpected error creating transport:', err);
    res.status(500).json({ error: 'Failed to create transport', details: err.message });
  }
});

// PUT to update a transport's preference or active status
router.put('/:supplierId/transports/:transportId', async (req, res) => {
  try {
    const { supplierId, transportId } = req.params;
    const { 
      preferenceID,
      Active
    } = req.body;
    
    // Validate required fields
    if (!supplierId || isNaN(parseInt(supplierId)) || !transportId || isNaN(parseInt(transportId))) {
      return res.status(400).json({ error: 'Invalid supplier ID or transport ID' });
    }
    
    // At least one field to update is required
    if (preferenceID === undefined && Active === undefined) {
      return res.status(400).json({ error: 'No update data provided' });
    }
    
    await pool.connect();
    
    // Build SET clause dynamically
    const setClauses = [];
    const request = pool.request()
      .input('supplierId', sql.Int, parseInt(supplierId))
      .input('transportId', sql.Int, parseInt(transportId));
    
    if (preferenceID !== undefined) {
      setClauses.push('[preferenceID] = @preferenceID');
      request.input('preferenceID', sql.Int, parseInt(preferenceID));
    }
    
    if (Active !== undefined) {
      setClauses.push('[Active] = @Active');
      request.input('Active', sql.NVarChar, Active);
    }
    
    setClauses.push('[updateDate] = GETDATE()');
    
    const query = `
      UPDATE [LIBALSYS_NEW].[db_accessadmin].[SupplierTransports]
      SET ${setClauses.join(', ')}
      WHERE ID = @transportId AND supplierID = @supplierId
    `;
    
    const result = await request.query(query);
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Transport not found or no changes made' });
    }
    
    res.status(200).json({ message: 'Transport updated successfully' });
  } catch (err) {
    console.error('Error updating transport:', err);
    res.status(500).json({ error: 'Failed to update transport', details: err.message });
  }
});

// DELETE a transport
router.delete('/:supplierId/transports/:transportId', async (req, res) => {
  try {
    const { supplierId, transportId } = req.params;
    
    // Validate parameters
    if (!supplierId || isNaN(parseInt(supplierId)) || !transportId || isNaN(parseInt(transportId))) {
      return res.status(400).json({ error: 'Invalid supplier ID or transport ID' });
    }
    
    await pool.connect();
    
    const query = `
      DELETE FROM [LIBALSYS_NEW].[db_accessadmin].[SupplierTransports]
      WHERE ID = @transportId AND supplierID = @supplierId
    `;
    
    const result = await pool.request()
      .input('supplierId', sql.Int, parseInt(supplierId))
      .input('transportId', sql.Int, parseInt(transportId))
      .query(query);
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Transport not found' });
    }
    
    res.status(200).json({ message: 'Transport deleted successfully' });
  } catch (err) {
    console.error('Error deleting transport:', err);
    res.status(500).json({ error: 'Failed to delete transport', details: err.message });
  }
});

// ==============================================
// Supplier Abilities Routes
// ==============================================

// GET all abilities for a specific supplier
router.get('/:supplierId/abilities', async (req, res) => {
  try {
    const { supplierId } = req.params;
    
    console.log('=== FETCHING ABILITIES FOR SUPPLIER ===');
    console.log('Supplier ID:', supplierId);
    
    if (!supplierId || isNaN(parseInt(supplierId))) {
      console.error('Invalid supplier ID:', supplierId);
      return res.status(400).json({ error: 'Invalid supplier ID' });
    }
    
    try {
      await pool.connect();
      console.log('Database connection established for fetching abilities');
    } catch (connErr) {
      console.error('Database connection error:', connErr);
      return res.status(500).json({ error: 'Database connection failed', details: connErr.message });
    }
    
    const query = `
      SELECT [ID]
        ,[supplierID]
        ,[processID]
        ,[processTime]
        ,[purchasePrice]
        ,[currencyType]
        ,[priorityNumber]
        ,[devCode]
        ,[Active]
        ,[createdDate]
        ,[createdBy]
      FROM [LIBALSYS_NEW].[db_accessadmin].[SupplierAbilities]
      WHERE supplierID = @supplierId
      ORDER BY [priorityNumber] ASC, [processID] ASC
    `;
    
    console.log('Executing query with supplierID:', parseInt(supplierId));
    
    try {
      const result = await pool.request()
        .input('supplierId', sql.Int, parseInt(supplierId))
        .query(query);
      
      console.log(`Found ${result.recordset.length} abilities for supplier ID ${supplierId}`);
      res.json(result.recordset);
    } catch (queryErr) {
      console.error('Error executing abilities fetch query:', queryErr);
      return res.status(500).json({ 
        error: 'Failed to fetch abilities from database', 
        details: queryErr.message 
      });
    }
  } catch (err) {
    console.error('Unexpected error fetching supplier abilities:', err);
    res.status(500).json({ error: 'Failed to fetch abilities', details: err.message });
  }
});

// POST a new ability for a supplier
router.post('/:supplierId/abilities', async (req, res) => {
  try {
    const { supplierId } = req.params;
    const { 
      processID,
      processTime,
      purchasePrice,
      currencyType,
      priorityNumber,
      devCode,
      Active = 1
    } = req.body;
    
    console.log('=== RECEIVED ABILITY CREATE REQUEST ===');
    console.log('Supplier ID:', supplierId);
    console.log('Request body:', req.body);
    
    // Validate required fields
    if (!supplierId || isNaN(parseInt(supplierId))) {
      console.error('Invalid supplier ID:', supplierId);
      return res.status(400).json({ error: 'Invalid supplier ID' });
    }
    
    if (!processID) {
      console.error('Missing required field - processID');
      return res.status(400).json({ error: 'Process ID is required' });
    }
    
    if (purchasePrice === undefined) {
      console.error('Missing required field - purchasePrice');
      return res.status(400).json({ error: 'Purchase price is required' });
    }
    
    if (!currencyType) {
      console.error('Missing required field - currencyType');
      return res.status(400).json({ error: 'Currency type is required' });
    }
    
    try {
      await pool.connect();
      console.log('Database connection established');
    } catch (connErr) {
      console.error('Database connection error:', connErr);
      return res.status(500).json({ error: 'Database connection failed', details: connErr.message });
    }
    
    // If priorityNumber is not provided, get the next available one
    let nextPriorityNumber = priorityNumber;
    if (!nextPriorityNumber) {
      const maxPriorityQuery = `
        SELECT ISNULL(MAX(priorityNumber), 0) as maxPriority
        FROM [LIBALSYS_NEW].[db_accessadmin].[SupplierAbilities]
        WHERE supplierID = @supplierId
      `;
      
      const maxResult = await pool.request()
        .input('supplierId', sql.Int, parseInt(supplierId))
        .query(maxPriorityQuery);
      
      nextPriorityNumber = (maxResult.recordset[0].maxPriority || 0) + 1;
      console.log('Automatically assigned priority number:', nextPriorityNumber);
    }
    
    const query = `
      INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[SupplierAbilities]
        ([supplierID]
        ,[processID]
        ,[processTime]
        ,[purchasePrice]
        ,[currencyType]
        ,[priorityNumber]
        ,[devCode]
        ,[Active]
        ,[createdDate])
      VALUES
        (@supplierId
        ,@processID
        ,@processTime
        ,@purchasePrice
        ,@currencyType
        ,@priorityNumber
        ,@devCode
        ,@Active
        ,GETDATE());
      SELECT SCOPE_IDENTITY() AS ID;
    `;
    
    const request = pool.request()
      .input('supplierId', sql.Int, parseInt(supplierId))
      .input('processID', sql.Int, parseInt(processID))
      .input('processTime', sql.Int, processTime || null)
      .input('purchasePrice', sql.Float, parseFloat(purchasePrice))
      .input('currencyType', sql.Int, parseInt(currencyType))
      .input('priorityNumber', sql.Int, parseInt(nextPriorityNumber))
      .input('devCode', sql.NVarChar, devCode || null)
      .input('Active', sql.Int, Active);
    
    try {
      const result = await request.query(query);
      const newAbilityId = result.recordset[0].ID;
      console.log('Ability added successfully with ID:', newAbilityId);
      
      res.status(201).json({ 
        message: 'Ability added successfully', 
        abilityId: newAbilityId 
      });
    } catch (queryErr) {
      console.error('SQL execution error:', queryErr);
      return res.status(500).json({ 
        error: 'Failed to create ability in database', 
        details: queryErr.message
      });
    }
  } catch (err) {
    console.error('Unexpected error creating ability:', err);
    res.status(500).json({ error: 'Failed to create ability', details: err.message });
  }
});

// PUT to update an ability
router.put('/:supplierId/abilities/:abilityId', async (req, res) => {
  try {
    const { supplierId, abilityId } = req.params;
    const { 
      processTime,
      purchasePrice,
      currencyType,
      priorityNumber,
      devCode,
      Active
    } = req.body;
    
    // Validate required fields
    if (!supplierId || isNaN(parseInt(supplierId)) || !abilityId || isNaN(parseInt(abilityId))) {
      return res.status(400).json({ error: 'Invalid supplier ID or ability ID' });
    }
    
    await pool.connect();
    
    // Build SET clause dynamically
    const setClauses = [];
    const request = pool.request()
      .input('supplierId', sql.Int, parseInt(supplierId))
      .input('abilityId', sql.Int, parseInt(abilityId));
    
    if (processTime !== undefined) {
      setClauses.push('[processTime] = @processTime');
      request.input('processTime', sql.Int, processTime || null);
    }
    
    if (purchasePrice !== undefined) {
      setClauses.push('[purchasePrice] = @purchasePrice');
      request.input('purchasePrice', sql.Float, parseFloat(purchasePrice));
    }
    
    if (currencyType !== undefined) {
      setClauses.push('[currencyType] = @currencyType');
      request.input('currencyType', sql.Int, parseInt(currencyType));
    }
    
    if (priorityNumber !== undefined) {
      setClauses.push('[priorityNumber] = @priorityNumber');
      request.input('priorityNumber', sql.Int, parseInt(priorityNumber));
    }
    
    if (devCode !== undefined) {
      setClauses.push('[devCode] = @devCode');
      request.input('devCode', sql.NVarChar, devCode || null);
    }
    
    if (Active !== undefined) {
      setClauses.push('[Active] = @Active');
      request.input('Active', sql.Int, parseInt(Active));
    }
    
    if (setClauses.length === 0) {
      return res.status(400).json({ error: 'No update data provided' });
    }
    
    const query = `
      UPDATE [LIBALSYS_NEW].[db_accessadmin].[SupplierAbilities]
      SET ${setClauses.join(', ')}
      WHERE ID = @abilityId AND supplierID = @supplierId
    `;
    
    const result = await request.query(query);
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Ability not found or no changes made' });
    }
    
    res.status(200).json({ message: 'Ability updated successfully' });
  } catch (err) {
    console.error('Error updating ability:', err);
    res.status(500).json({ error: 'Failed to update ability', details: err.message });
  }
});

// DELETE an ability
router.delete('/:supplierId/abilities/:abilityId', async (req, res) => {
  try {
    const { supplierId, abilityId } = req.params;
    
    // Validate parameters
    if (!supplierId || isNaN(parseInt(supplierId)) || !abilityId || isNaN(parseInt(abilityId))) {
      return res.status(400).json({ error: 'Invalid supplier ID or ability ID' });
    }
    
    await pool.connect();
    
    const query = `
      DELETE FROM [LIBALSYS_NEW].[db_accessadmin].[SupplierAbilities]
      WHERE ID = @abilityId AND supplierID = @supplierId
    `;
    
    const result = await pool.request()
      .input('supplierId', sql.Int, parseInt(supplierId))
      .input('abilityId', sql.Int, parseInt(abilityId))
      .query(query);
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Ability not found' });
    }
    
    res.status(200).json({ message: 'Ability deleted successfully' });
  } catch (err) {
    console.error('Error deleting ability:', err);
    res.status(500).json({ error: 'Failed to delete ability', details: err.message });
  }
});

// ==============================================
// Process Routes
// ==============================================

// GET all processes
router.get('/processes', async (req, res) => {
  try {
    console.log('=== FETCHING PROCESSES FROM DATABASE ===');
    await pool.connect();
    
    const query = `
      SELECT 
        ID,
        parentID,
        processType,
        processName,
        info,
        Active,
        devCode
      FROM [LIBALSYS_NEW].[db_accessadmin].[Processes]
      WHERE Active = 1
      ORDER BY processName
    `;
    
    const result = await pool.request().query(query);
    console.log(`Found ${result.recordset.length} processes in database`);
    
    // Log raw process data for debugging
    console.log('Raw data sample from DB (first 3 records):');
    result.recordset.slice(0, 3).forEach(proc => {
      console.log(` - ID: ${proc.ID} (${typeof proc.ID}), processName: ${proc.processName}, info: ${proc.info}`);
    });
    
    // Map the results to match the expected format in frontend
    const mappedProcesses = result.recordset.map(process => {
      // Log detailed type information for debugging
      if (process.ID === '39') {
        console.log(`=== PROCESS ID 39 FOUND ===`);
        console.log('Original:', process);
      }
      
      const processId = parseInt(process.ID, 10);
      return {
        id: processId,
        name: process.processName || `Process ${process.ID}`,
        nameEn: process.info || process.processName || `Process ${process.ID}`,
        type: process.processType,
        parentID: process.parentID ? parseInt(process.parentID, 10) : 0,
        active: process.Active === 1
      };
    });
    
    // Log transformed data for debugging
    const process39 = mappedProcesses.find(p => p.id === 39);
    if (process39) {
      console.log('Process 39 after mapping:', process39);
    } else {
      console.log('Process 39 not found in mapped data');
    }
    
    console.log(`Returning ${mappedProcesses.length} processes to client`);
    res.json(mappedProcesses);
  } catch (err) {
    console.error('Error fetching processes:', err);
    res.status(500).json({ error: 'Failed to fetch processes', details: err.message });
  }
});

// GET a process by name
router.get('/process-by-name/:name', async (req, res) => {
  try {
    const { name } = req.params;
    console.log(`=== FETCHING PROCESS BY NAME: ${name} ===`);
    
    await pool.connect();
    
    const query = `
      SELECT 
        ID,
        parentID,
        processType,
        processName,
        info,
        Active,
        devCode
      FROM [LIBALSYS_NEW].[db_accessadmin].[Processes]
      WHERE processName = @name
    `;
    
    const result = await pool.request()
      .input('name', sql.NVarChar, name)
      .query(query);
    
    console.log(`Found ${result.recordset.length} processes with name: ${name}`);
    
    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Process not found' });
    }
    
    const process = result.recordset[0];
    console.log('Raw process data:', process);
    
    const mappedProcess = {
      id: parseInt(process.ID, 10),
      name: process.processName || `Process ${process.ID}`,
      nameEn: process.info || process.processName || `Process ${process.ID}`,
      type: process.processType,
      parentID: process.parentID ? parseInt(process.parentID, 10) : 0,
      active: process.Active === 1
    };
    
    console.log('Mapped process data:', mappedProcess);
    res.json(mappedProcess);
  } catch (err) {
    console.error('Error fetching process by name:', err);
    res.status(500).json({ error: 'Failed to fetch process', details: err.message });
  }
});

export default router; 