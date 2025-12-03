import express from 'express';
import { pool } from '../db/stajconfig.js';
import sql from 'mssql'; // Import sql object for types
import multer from 'multer';
import path from 'path';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// ==============================================
// Customer Routes
// ==============================================

// Get all customers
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
    const customerType = req.query.customerType ? parseInt(req.query.customerType) : 1; // Default to customer type if not specified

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
    
    // Only add customerType filter when it's not 0 (0 means "get all types")
    if (customerType !== 0) {
        whereClauses.push(`[customerType] = @customerType`);
        request.input('customerType', sql.Int, customerType);
    }
    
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
      
      if (['workingWay', 'paymentMethod', 'currencyType', 'isDomestic', 'Active'].includes(column)) {
        whereClauses.push(`[${column}] = @${paramName}`);
        request.input(paramName, sql.Int, parseInt(value));
      } else {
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
      SELECT *
      FROM [LIBALSYS_NEW].[db_accessadmin].[Customers]
      ${whereCondition}
      ${orderByClause}
      OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY;
    `;

    request.input('offset', sql.Int, offset);
    request.input('limit', sql.Int, limit);

    const dataResult = await request.query(dataQuery);

    // --- Count Query ---
    const countRequest = pool.request();
    
    // Only add customerType parameter for count query when it's not 0
    if (customerType !== 0) {
        countRequest.input('customerType', sql.Int, customerType);
    }
    
    if (searchTerm) countRequest.input('searchTermParam', sql.NVarChar, `%${searchTerm}%`);
    counter = 1;
    Object.entries(columnFilters).forEach(([column, value]) => {
      const paramName = `colFilter_${counter++}`;
      
      if (['workingWay', 'paymentMethod', 'currencyType', 'isDomestic', 'Active'].includes(column)) {
        countRequest.input(paramName, sql.Int, parseInt(value));
      } else {
        countRequest.input(paramName, sql.NVarChar, `%${value}%`);
      }
    });

    const countQuery = `
      SELECT COUNT(*) AS totalCount
      FROM [LIBALSYS_NEW].[db_accessadmin].[Customers]
      ${whereCondition};
    `;

    const countResult = await countRequest.query(countQuery);
    const totalCount = countResult.recordset[0].totalCount;

    res.json({
      customers: dataResult.recordset,
      totalCount: totalCount,
      page: page,
      limit: limit,
      totalPages: Math.ceil(totalCount / limit)
    });

  } catch (err) {
    console.error('Error fetching customers:', err);
    res.status(500).json({ error: 'Failed to fetch customers', details: err.message });
  }
});

// ==============================================
// Customer Address Routes
// ==============================================

// GET addresses for a customer
router.get('/:customerId/addresses', async (req, res) => {
  try {
    const { customerId } = req.params;
    
    if (!customerId || isNaN(parseInt(customerId))) {
      return res.status(400).json({ error: 'Invalid customer ID' });
    }
    
    await pool.connect();
    const request = pool.request();
    request.input('customerId', sql.Int, parseInt(customerId));
    
    const result = await request.query(`
      SELECT [ID]
        ,[customerID]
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
      FROM [LIBALSYS_NEW].[db_accessadmin].[CustomerAddresses]
      WHERE customerID = @customerId
    `);
    
    console.log('=== FETCHED ADDRESSES ===');
    console.log('Customer ID:', customerId);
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
    console.error('Error fetching customer addresses:', err);
    res.status(500).json({ error: 'Failed to fetch customer addresses', details: err.message });
  }
});

// POST a new address for a customer
router.post('/:customerId/addresses', async (req, res) => {
  try {
    const { customerId } = req.params;
    // Handle both field naming formats - client and server
    const { 
      // Original expected fields
      addressType, streetAddress, zipCode, Country, City, Active,
      // New client-side field names
      addressLine1, addressLine2, city, country, postalCode, 
      addressType: clientAddressType
    } = req.body;
    
    console.log('=== RECEIVED ADDRESS CREATE REQUEST ===');
    console.log('Customer ID:', customerId);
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
    if (!customerId || isNaN(parseInt(customerId))) {
      console.error('Invalid customer ID:', customerId);
      return res.status(400).json({ error: 'Invalid customer ID' });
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
      INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[CustomerAddresses]
        ([customerID]
        ,[addressType]
        ,[streetAddress]
        ,[zipCode]
        ,[Country]
        ,[City]
        ,[Active]
        ,[createdDate]
        ,[updateDate])
      VALUES
        (@customerId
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
    console.log('- customerID:', parseInt(customerId));
    console.log('- addressType:', mappedAddressType);
    console.log('- streetAddress:', mappedStreetAddress);
    console.log('- zipCode:', mappedZipCode);
    console.log('- Country:', mappedCountry);
    console.log('- City:', mappedCity);
    console.log('- Active:', Active || "1");
    
    const request = pool.request()
      .input('customerId', sql.Int, parseInt(customerId))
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
router.put('/:customerId/addresses/:addressId', async (req, res) => {
  try {
    const { customerId, addressId } = req.params;
    // Handle both field naming formats - client and server
    const { 
      // Original expected fields
      addressType, streetAddress, zipCode, Country, City, Active,
      // New client-side field names
      addressLine1, addressLine2, city, country, postalCode, 
      addressType: clientAddressType
    } = req.body;
    
    console.log('=== RECEIVED ADDRESS UPDATE REQUEST ===');
    console.log('Customer ID:', customerId);
    console.log('Address ID:', addressId);
    console.log('Request body:', req.body);
    
    // Map client field names to server field names if needed
    const mappedStreetAddress = streetAddress || addressLine1 || '';
    const mappedAddressType = addressType || clientAddressType || 'Primary';
    const mappedZipCode = zipCode || postalCode || null;
    const mappedCountry = Country || country || null;
    const mappedCity = City || city || null;
    
    // Validate required fields
    if (!customerId || isNaN(parseInt(customerId)) || !addressId || isNaN(parseInt(addressId))) {
      return res.status(400).json({ error: 'Invalid customer ID or address ID' });
    }
    
    if (!mappedStreetAddress) {
      return res.status(400).json({ error: 'Street address is required' });
    }
    
    await pool.connect();
    
    const query = `
      UPDATE [LIBALSYS_NEW].[db_accessadmin].[CustomerAddresses]
      SET 
        [addressType] = @addressType,
        [streetAddress] = @streetAddress,
        [zipCode] = @zipCode,
        [Country] = @Country,
        [City] = @City,
        [updateDate] = GETDATE()
      WHERE ID = @addressId AND customerID = @customerId
    `;
    
    const result = await pool.request()
      .input('customerId', sql.Int, parseInt(customerId))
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
router.delete('/:customerId/addresses/:addressId', async (req, res) => {
  try {
    const { customerId, addressId } = req.params;
    
    // Validate parameters
    if (!customerId || isNaN(parseInt(customerId)) || !addressId || isNaN(parseInt(addressId))) {
      return res.status(400).json({ error: 'Invalid customer ID or address ID' });
    }
    
    await pool.connect();
    
    const query = `
      DELETE FROM [LIBALSYS_NEW].[db_accessadmin].[CustomerAddresses]
      WHERE ID = @addressId AND customerID = @customerId
    `;
    
    const result = await pool.request()
      .input('customerId', sql.Int, parseInt(customerId))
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
// Authorized Personnel Routes
// ==============================================

// GET all authorized personnel for a specific customer
router.get('/:customerId/personnel', async (req, res) => {
  try {
    const { customerId } = req.params;
    
    console.log('=== FETCHING AUTHORIZED PERSONNEL FOR CUSTOMER ===');
    console.log('Customer ID:', customerId);
    
    if (!customerId || isNaN(parseInt(customerId))) {
      console.error('Invalid customer ID:', customerId);
      return res.status(400).json({ error: 'Invalid customer ID' });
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
        ,[customerID]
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
      FROM [LIBALSYS_NEW].[db_accessadmin].[AuthorizedPersonnel]
      WHERE customerID = @customerId
      ORDER BY [isPrimary] DESC, [fullName] ASC
    `;
    
    console.log('Executing query with customerID:', parseInt(customerId));
    
    try {
      const result = await pool.request()
        .input('customerId', sql.Int, parseInt(customerId))
        .query(query);
      
      console.log(`Found ${result.recordset.length} personnel for customer ID ${customerId}`);
      res.json(result.recordset);
    } catch (queryErr) {
      console.error('Error executing personnel fetch query:', queryErr);
      return res.status(500).json({ 
        error: 'Failed to fetch personnel from database', 
        details: queryErr.message 
      });
    }
  } catch (err) {
    console.error('Unexpected error fetching authorized personnel:', err);
    res.status(500).json({ error: 'Failed to fetch personnel', details: err.message });
  }
});

// POST a new authorized personnel for a customer
router.post('/:customerId/personnel', async (req, res) => {
  try {
    const { customerId } = req.params;
    const { 
      fullName, position, email, phone, department, 
      isPrimary = 0, notes = null, Active = 1 
    } = req.body;
    
    console.log('=== RECEIVED PERSONNEL CREATE REQUEST ===');
    console.log('Customer ID:', customerId);
    console.log('Request body:', req.body);
    
    // Validate required fields
    if (!customerId || isNaN(parseInt(customerId))) {
      console.error('Invalid customer ID:', customerId);
      return res.status(400).json({ error: 'Invalid customer ID' });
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
      INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[AuthorizedPersonnel]
        ([customerID]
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
        (@customerId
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
      .input('customerId', sql.Int, parseInt(customerId))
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
router.put('/:customerId/personnel/:personnelId', async (req, res) => {
  try {
    const { customerId, personnelId } = req.params;
    const { 
      fullName, position, email, phone, department, 
      isPrimary, notes, Active 
    } = req.body;
    
    // Validate required fields
    if (!customerId || isNaN(parseInt(customerId)) || !personnelId || isNaN(parseInt(personnelId))) {
      return res.status(400).json({ error: 'Invalid customer ID or personnel ID' });
    }
    
    if (!fullName) {
      return res.status(400).json({ error: 'Full name is required' });
    }
    
    await pool.connect();
    
    const query = `
      UPDATE [LIBALSYS_NEW].[db_accessadmin].[AuthorizedPersonnel]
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
      WHERE ID = @personnelId AND customerID = @customerId
    `;
    
    const result = await pool.request()
      .input('customerId', sql.Int, parseInt(customerId))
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
router.delete('/:customerId/personnel/:personnelId', async (req, res) => {
  try {
    const { customerId, personnelId } = req.params;
    
    // Validate parameters
    if (!customerId || isNaN(parseInt(customerId)) || !personnelId || isNaN(parseInt(personnelId))) {
      return res.status(400).json({ error: 'Invalid customer ID or personnel ID' });
    }
    
    await pool.connect();
    
    const query = `
      DELETE FROM [LIBALSYS_NEW].[db_accessadmin].[AuthorizedPersonnel]
      WHERE ID = @personnelId AND customerID = @customerId
    `;
    
    const result = await pool.request()
      .input('customerId', sql.Int, parseInt(customerId))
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
// Constant Definition Routes
// ==============================================

// GET all constant definitions grouped by type
router.get('/definitions', async (req, res) => {
  try {
    // Add a more thorough error message
    console.log('Attempting to fetch constant definitions...');
    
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
    
    // Define the query - Updated to include OptionValueEn
    const query = `
      SELECT 
        ID, 
        DefinitionType, 
        OptionID, 
        OptionValue,
        OptionValueEn, 
        IsActive 
      FROM [LIBALSYS_NEW].[db_accessadmin].[ConstantDefinitions]
      ORDER BY DefinitionType, OptionID;
    `;
    
    // Execute the query with error handling
    let result;
    try {
      result = await pool.request().query(query);
      console.log(`Retrieved ${result.recordset.length} definition records`);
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
    console.error('Unexpected error fetching constant definitions:', err);
    res.status(500).json({ 
      error: 'Failed to fetch definitions', 
      details: err.message,
      stack: process.env.NODE_ENV === 'development' ? err.stack : undefined 
    });
  }
});

// POST a new constant definition option
router.post('/definitions', async (req, res) => {
  const { definitionType, optionId, optionValue, optionValueEn } = req.body;

  // Validation
  if (!definitionType || optionId === undefined || !optionValue) {
    return res.status(400).json({ error: 'Missing required fields (definitionType, optionId, optionValue)' });
  }
  if (typeof optionValue !== 'string' || optionValue.trim() === '') {
     return res.status(400).json({ error: 'optionValue must be a non-empty string' });
  }
  const parsedOptionId = parseInt(optionId, 10);
  if (isNaN(parsedOptionId)) {
      return res.status(400).json({ error: 'optionId must be a valid integer' });
  }

  try {
    await pool.connect();

    // Optional: Check if OptionID already exists for this DefinitionType
    const checkQuery = `
      SELECT COUNT(*) as count 
      FROM [LIBALSYS_NEW].[db_accessadmin].[ConstantDefinitions] 
      WHERE DefinitionType = @DefinitionType AND OptionID = @OptionID;
    `;
    const checkResult = await pool.request()
      .input('DefinitionType', sql.NVarChar, definitionType)
      .input('OptionID', sql.Int, parsedOptionId)
      .query(checkQuery);

    if (checkResult.recordset[0].count > 0) {
      return res.status(409).json({ error: `OptionID ${parsedOptionId} already exists for DefinitionType ${definitionType}` });
    }

    // Insert new definition - Updated to include OptionValueEn
    const insertQuery = `
      INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[ConstantDefinitions] 
        (DefinitionType, OptionID, OptionValue, OptionValueEn, IsActive, createdDate, updateDate)
      VALUES 
        (@DefinitionType, @OptionID, @OptionValue, @OptionValueEn, 1, GETDATE(), GETDATE());
      SELECT SCOPE_IDENTITY() AS ID;
    `;

    const result = await pool.request()
      .input('DefinitionType', sql.NVarChar, definitionType)
      .input('OptionID', sql.Int, parsedOptionId)
      .input('OptionValue', sql.NVarChar, optionValue.trim())
      .input('OptionValueEn', sql.NVarChar, optionValueEn ? optionValueEn.trim() : optionValue.trim())
      .query(insertQuery);
      
    const newDefinitionId = result.recordset[0].ID;

    res.status(201).json({ 
        message: 'Definition created successfully', 
        definitionId: newDefinitionId,
        // Return the newly created object for potential frontend update
        newDefinition: {
            dbId: newDefinitionId,
            id: parsedOptionId,
            value: optionValue.trim(),
            valueEn: optionValueEn ? optionValueEn.trim() : optionValue.trim(),
            active: true
        }
     });

  } catch (err) {
    console.error('Error creating constant definition:', err);
    res.status(500).json({ error: 'Failed to create definition', details: err.message });
  }
});

// PUT to update a definition's value (by ConstantDefinitions ID)
router.put('/definitions/:id', async (req, res) => {
  const { id } = req.params;
  const { optionValue, optionValueEn } = req.body;

  // Validation
  if (optionValue === undefined || typeof optionValue !== 'string' || optionValue.trim() === '') {
    return res.status(400).json({ error: 'optionValue must be provided as a non-empty string' });
  }
  const parsedId = parseInt(id, 10);
   if (isNaN(parsedId)) {
       return res.status(400).json({ error: 'Invalid ID format' });
   }

  try {
    await pool.connect();
    const query = `
      UPDATE [LIBALSYS_NEW].[db_accessadmin].[ConstantDefinitions]
      SET 
        OptionValue = @OptionValue,
        OptionValueEn = @OptionValueEn,
        updateDate = GETDATE()
      WHERE ID = @ID;
    `;

    const result = await pool.request()
      .input('ID', sql.Int, parsedId)
      .input('OptionValue', sql.NVarChar, optionValue.trim())
      .input('OptionValueEn', sql.NVarChar, optionValueEn ? optionValueEn.trim() : null)
      .query(query);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Definition not found or no changes made' });
    }

    res.status(200).json({ message: 'Definition updated successfully' });

  } catch (err) {
    console.error('Error updating constant definition:', err);
    res.status(500).json({ error: 'Failed to update definition', details: err.message });
  }
});

// PUT to toggle a definition's status (by ConstantDefinitions ID)
router.put('/definitions/status/:id', async (req, res) => {
  const { id } = req.params;
  const parsedId = parseInt(id, 10);
   if (isNaN(parsedId)) {
       return res.status(400).json({ error: 'Invalid ID format' });
   }

  try {
    await pool.connect();
    const query = `
      UPDATE [LIBALSYS_NEW].[db_accessadmin].[ConstantDefinitions]
      SET 
        IsActive = CASE WHEN IsActive = 1 THEN 0 ELSE 1 END, -- Toggle the bit
        updateDate = GETDATE()
      WHERE ID = @ID;
    `;

    const result = await pool.request()
      .input('ID', sql.Int, parsedId)
      .query(query);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Definition not found' });
    }

    res.status(200).json({ message: 'Definition status toggled successfully' });

  } catch (err) {
    console.error('Error toggling definition status:', err);
    res.status(500).json({ error: 'Failed to toggle definition status', details: err.message });
  }
});

// ==============================================
// Individual Customer Routes
// ==============================================

// Get a specific customer by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    await pool.connect();
    const query = `
      SELECT [ID]
        ,[customerTitle]
        ,[taxNumber]
        ,[eoriNumber]
        ,[libalCustomerID]
        ,[workingWay]
        ,[paymentMethod]
        ,[currencyType]
        ,[isDomestic]
        ,[exportCustomerID]
        ,[deliveryTime]
        ,[shippingDay]
        ,[taxAdministration]
        ,[lineType]
        ,[isToleratedToOrderIncrease]
        ,[Active]
        ,[updateDate]
        ,[updateBy]
        ,[createdDate]
      FROM [LIBALSYS_NEW].[db_accessadmin].[Customers]
      WHERE ID = @id
    `;
    
    const result = await pool.request()
      .input('id', id)
      .query(query);
    
    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    
    res.json(result.recordset[0]);
  } catch (err) {
    console.error('Error fetching customer:', err);
    res.status(500).json({ error: 'Failed to fetch customer', details: err.message });
  }
});

// Update a customer by ID
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    console.log('========= CUSTOMER UPDATE REQUEST =========');
    console.log('Request ID:', id);
    console.log('Request Body:', JSON.stringify(req.body, null, 2));
    
    // Correctly destructure using field names sent by the client
    const { 
      customerTitle, supplierType, paymentMethod, workingWay, currencyType, 
      exportCustomerID, taxNumber, eoriNumber, libalCustomerID, deliveryTime, 
      shippingDay, taxAdministration, isDomestic, Active, customerType
    } = req.body;

    console.log('Parsed values:');
    console.log('- customerTitle:', customerTitle);
    console.log('- paymentMethod:', paymentMethod, typeof paymentMethod);
    console.log('- workingWay:', workingWay, typeof workingWay);
    console.log('- currencyType:', currencyType, typeof currencyType);
    console.log('- Active:', Active, typeof Active);
    console.log('- deliveryTime:', deliveryTime, typeof deliveryTime);
    console.log('- customerType:', customerType);

    // Basic validation using the correct field names
    if (!customerTitle || !paymentMethod || !workingWay || !currencyType || Active === undefined) {
      console.log('VALIDATION FAILED: Missing required fields');
      console.log('- customerTitle present:', !!customerTitle);
      console.log('- paymentMethod present:', paymentMethod !== null && paymentMethod !== undefined);
      console.log('- workingWay present:', workingWay !== null && workingWay !== undefined);
      console.log('- currencyType present:', currencyType !== null && currencyType !== undefined);
      console.log('- Active present:', Active !== undefined);
      return res.status(400).json({ error: 'Missing required fields', details: {
        customerTitle: !!customerTitle,
        paymentMethod: paymentMethod !== null && paymentMethod !== undefined,
        workingWay: workingWay !== null && workingWay !== undefined,
        currencyType: currencyType !== null && currencyType !== undefined,
        Active: Active !== undefined
      }});
    }

    await pool.connect();
    console.log('Database connection established');
    
    // Map frontend fields to backend columns
    const query = `
      UPDATE [LIBALSYS_NEW].[db_accessadmin].[Customers]
      SET 
        [customerTitle] = @customerTitle,
        [paymentMethod] = @paymentMethod,
        [workingWay] = @workingWay, 
        [currencyType] = @currencyType,
        [exportCustomerID] = @exportCustomerID,
        [taxNumber] = @taxNumber,
        [eoriNumber] = @eoriNumber,
        [libalCustomerID] = @libalCustomerID,
        [deliveryTime] = @deliveryTime,
        [shippingDay] = @shippingDay,
        [taxAdministration] = @taxAdministration,
        [isDomestic] = @isDomestic,
        [Active] = @Active,
        [customerType] = @customerType,
        [updateDate] = GETDATE(),
        [updateBy] = NULL -- Use NULL instead of 'API_USER' for the INT column
      WHERE ID = @id
    `;
    
    const request = pool.request();
    request.input('id', sql.Int, id);
    request.input('customerTitle', sql.NVarChar, customerTitle);
    request.input('paymentMethod', sql.Int, paymentMethod !== null && paymentMethod !== '' ? parseInt(paymentMethod) : null);
    request.input('workingWay', sql.Int, workingWay !== null && workingWay !== '' ? parseInt(workingWay) : null);
    request.input('currencyType', sql.Int, currencyType !== null && currencyType !== '' ? parseInt(currencyType) : null);
    request.input('exportCustomerID', sql.NVarChar, exportCustomerID || null);
    request.input('taxNumber', sql.NVarChar, taxNumber || null);
    request.input('eoriNumber', sql.NVarChar, eoriNumber || null);
    request.input('libalCustomerID', sql.NVarChar, libalCustomerID || null);
    request.input('deliveryTime', sql.Int, deliveryTime !== null ? parseInt(deliveryTime) : null);
    request.input('shippingDay', sql.Int, shippingDay !== null && shippingDay !== '' ? parseInt(shippingDay) : null);
    request.input('taxAdministration', sql.NVarChar, taxAdministration || null);
    request.input('isDomestic', sql.Int, isDomestic !== null ? parseInt(isDomestic) : null);
    request.input('Active', sql.Int, Active !== null ? parseInt(Active) : null);
    request.input('customerType', sql.Int, customerType || 2); // Default to supplier type if not provided

    console.log('Executing SQL update query...');
    
    const result = await request.query(query);
    console.log('Query executed, rows affected:', result.rowsAffected[0]);

    if (result.rowsAffected[0] === 0) {
      console.log('No rows affected - customer not found or no changes made');
      return res.status(404).json({ error: 'Customer not found or no changes made' });
    }

    console.log('Customer updated successfully');
    res.status(200).json({ message: 'Customer updated successfully' });

  } catch (err) {
    console.error('Error updating customer:', err);
    res.status(500).json({ error: 'Failed to update customer', details: err.message });
  }
});

// Create a new customer
router.post('/', async (req, res) => {
  try {
    console.log('========= CREATE CUSTOMER REQUEST =========');
    console.log('Request Body:', JSON.stringify(req.body, null, 2));
    
    // Destructure using the keys sent by the frontend's apiData object
    // Fix field mappings to handle frontend field names appropriately
    const { 
      title, // Maps to customerTitle
      supplierType,
      paymentMethod, 
      deliveryMethod, // Maps to workingWay
      currencyType, 
      exportNumber, // Maps to exportCustomerID
      taxNumber, 
      eoriNumber, 
      libalNumber, // Maps to libalCustomerID
      deliveryTime, 
      isDomestic, 
      status, // Maps to Active
      customerType = 1 // Default to customer (1) if not provided
    } = req.body;

    // Map the fields to what the server expects
    const customerTitle = title;
    const workingWay = deliveryMethod;
    const exportCustomerID = exportNumber;
    const libalCustomerID = libalNumber;
    const Active = status;

    console.log('Parsed values:');
    console.log('- customerTitle:', customerTitle);
    console.log('- paymentMethod:', paymentMethod, typeof paymentMethod);
    console.log('- workingWay:', workingWay, typeof workingWay);
    console.log('- currencyType:', currencyType, typeof currencyType);
    console.log('- Active:', Active, typeof Active);
    console.log('- deliveryTime:', deliveryTime, typeof deliveryTime);
    console.log('- customerType:', customerType);

    // --- Backend Validation --- 
    // Use the correctly mapped variables
    if (!customerTitle || !customerTitle.trim() || paymentMethod === null || workingWay === null || currencyType === null || Active === null) {
      console.log('VALIDATION FAILED: Missing required fields');
      console.log('- customerTitle present:', !!customerTitle && !!customerTitle.trim());
      console.log('- paymentMethod present:', paymentMethod !== null && paymentMethod !== undefined);
      console.log('- workingWay present:', workingWay !== null && workingWay !== undefined);
      console.log('- currencyType present:', currencyType !== null && currencyType !== undefined);
      console.log('- Active present:', Active !== null && Active !== undefined);
      
      // Updated error message for clarity
      return res.status(400).json({ 
        error: 'Missing required fields (customerTitle, paymentMethod, workingWay, currencyType, Active)',
        details: {
          customerTitle: !!customerTitle && !!customerTitle.trim(),
          paymentMethod: paymentMethod !== null && paymentMethod !== undefined,
          workingWay: workingWay !== null && workingWay !== undefined,
          currencyType: currencyType !== null && currencyType !== undefined,
          Active: Active !== null && Active !== undefined
        }
      });
    }
    // Ensure required text fields from frontend are also checked here 
    if (!taxNumber || !taxNumber.trim()) {
        console.log('VALIDATION FAILED: Missing taxNumber');
        return res.status(400).json({ error: 'Missing required field: taxNumber' });
    }
    // Only check taxAdministration for customers (type 1), not suppliers (type 2)
    if (customerType === 1 && (!taxAdministration || !taxAdministration.trim())) {
        console.log('VALIDATION FAILED: Missing taxAdministration (required for customerType=1)');
        return res.status(400).json({ error: 'Missing required field: taxAdministration' });
    }

    await pool.connect();
    console.log('Database connection established');
    
    // --- Determine the next libalCustomerID --- 
    let nextLibalCustomerId = libalCustomerID; // Use provided value if available
    if (!nextLibalCustomerId) {
        try {
            const maxIdQuery = `SELECT MAX(CAST(libalCustomerID AS INT)) as maxId FROM [LIBALSYS_NEW].[db_accessadmin].[Customers] WHERE ISNUMERIC(libalCustomerID) = 1`;
            const maxIdResult = await pool.request().query(maxIdQuery);
            
            if (maxIdResult.recordset.length > 0 && maxIdResult.recordset[0].maxId !== null) {
                const maxId = parseInt(maxIdResult.recordset[0].maxId, 10);
                if (!isNaN(maxId)) {
                    nextLibalCustomerId = String(maxId + 1);
                } else {
                    nextLibalCustomerId = "1";
                }
            } else {
                nextLibalCustomerId = "1";
            }
        } catch (maxIdError) {
            console.error("Error fetching max libalCustomerID, using default:", maxIdError);
            // Proceed with the default value
            nextLibalCustomerId = "1";
        }
    }

    // --- Proceed with INSERT --- 
    // INSERT query already uses correct column names
    const query = ` 
      INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[Customers] (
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
        [customerType], 
        [createdDate],
        [updateDate]
      )
      VALUES (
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
        @customerType,
        GETDATE(), 
        GETDATE()  
      );
      SELECT SCOPE_IDENTITY() AS ID; 
    `;
    
    const request = pool.request();
    // Bind parameters using the correctly mapped variables
    request.input('customerTitle', sql.NVarChar, customerTitle);
    request.input('taxNumber', sql.NVarChar, taxNumber || null);
    request.input('eoriNumber', sql.NVarChar, eoriNumber || null);
    request.input('libalCustomerID', sql.NVarChar, nextLibalCustomerId);
    request.input('workingWay', sql.Int, workingWay !== null ? parseInt(workingWay) : null);
    request.input('paymentMethod', sql.Int, paymentMethod !== null ? parseInt(paymentMethod) : null);
    request.input('currencyType', sql.Int, currencyType !== null ? parseInt(currencyType) : null);
    request.input('isDomestic', sql.Int, isDomestic !== null ? parseInt(isDomestic) : 0); 
    request.input('exportCustomerID', sql.NVarChar, exportCustomerID || null);
    request.input('deliveryTime', sql.Int, deliveryTime !== null ? parseInt(deliveryTime) : null);
    request.input('Active', sql.Int, Active !== null ? parseInt(Active) : 1);
    request.input('customerType', sql.Int, customerType); 

    const result = await request.query(query);
    const newCustomerId = result.recordset[0].ID;

    res.status(201).json({ message: 'Customer created successfully', customerId: newCustomerId });

  } catch (err) {
    console.error('Error creating customer:', err);
    // Provide more specific error message if possible (e.g., duplicate entry)
    if (err.number === 2627) { // Example: Unique constraint violation
        res.status(409).json({ error: 'Customer creation failed: Duplicate value detected.', details: err.message });
    } else {
        res.status(500).json({ error: 'Failed to create customer', details: err.message });
    }
  }
});

// ==============================================
// Order Types Routes
// ==============================================

// GET all order types for a specific customer
router.get('/:customerId/order-types', async (req, res) => {
  try {
    const { customerId } = req.params;
    
    if (!customerId || isNaN(parseInt(customerId))) {
      return res.status(400).json({ error: 'Invalid customer ID' });
    }
    
    await pool.connect();
    
    const query = `
      SELECT [ID]
        ,[CustomerOrderType]
        ,[OrderType]
        ,[CustomerID]
        ,[Active]
        ,[updateDate]
        ,[updateBy]
        ,[createdDate]
      FROM [LIBALSYS_NEW].[db_accessadmin].[OrderTypes]
      WHERE CustomerID = @customerId
      ORDER BY [CustomerOrderType]
    `;
    
    const result = await pool.request()
      .input('customerId', sql.Int, parseInt(customerId))
      .query(query);
    
    res.json(result.recordset);
  } catch (err) {
    console.error('Error fetching order types:', err);
    res.status(500).json({ error: 'Failed to fetch order types', details: err.message });
  }
});

// POST a new order type for a customer
router.post('/:customerId/order-types', async (req, res) => {
  try {
    const { customerId } = req.params;
    const { customerOrderType, orderType } = req.body;
    
    // Validate required fields
    if (!customerId || isNaN(parseInt(customerId))) {
      return res.status(400).json({ error: 'Invalid customer ID' });
    }
    
    if (!customerOrderType) {
      return res.status(400).json({ error: 'Order type name is required' });
    }
    
    await pool.connect();
    
    const query = `
      INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[OrderTypes]
        ([CustomerOrderType]
        ,[OrderType]
        ,[CustomerID]
        ,[Active]
        ,[updateDate]
        ,[createdDate])
      VALUES
        (@customerOrderType
        ,@orderType
        ,@customerId
        ,1
        ,GETDATE()
        ,GETDATE());
      SELECT SCOPE_IDENTITY() AS ID;
    `;
    
    const result = await pool.request()
      .input('customerId', sql.Int, parseInt(customerId))
      .input('customerOrderType', sql.NVarChar, customerOrderType)
      .input('orderType', sql.Int, orderType || null)
      .query(query);
    
    const newOrderTypeId = result.recordset[0].ID;
    
    res.status(201).json({ 
      message: 'Order type created successfully', 
      orderTypeId: newOrderTypeId 
    });
  } catch (err) {
    console.error('Error creating order type:', err);
    res.status(500).json({ error: 'Failed to create order type', details: err.message });
  }
});

// PUT to update an order type
router.put('/:customerId/order-types/:orderTypeId', async (req, res) => {
  try {
    const { customerId, orderTypeId } = req.params;
    const { customerOrderType, orderType, active } = req.body;
    
    // Validate required fields
    if (!customerId || isNaN(parseInt(customerId)) || !orderTypeId || isNaN(parseInt(orderTypeId))) {
      return res.status(400).json({ error: 'Invalid customer ID or order type ID' });
    }
    
    if (!customerOrderType) {
      return res.status(400).json({ error: 'Order type name is required' });
    }
    
    await pool.connect();
    
    const query = `
      UPDATE [LIBALSYS_NEW].[db_accessadmin].[OrderTypes]
      SET 
        [CustomerOrderType] = @customerOrderType,
        [OrderType] = @orderType,
        [Active] = @active,
        [updateDate] = GETDATE()
      WHERE ID = @orderTypeId AND CustomerID = @customerId
    `;
    
    const result = await pool.request()
      .input('customerId', sql.Int, parseInt(customerId))
      .input('orderTypeId', sql.Int, parseInt(orderTypeId))
      .input('customerOrderType', sql.NVarChar, customerOrderType)
      .input('orderType', sql.Int, orderType || null)
      .input('active', sql.Int, active !== undefined ? parseInt(active) : 1)
      .query(query);
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Order type not found or no changes made' });
    }
    
    res.status(200).json({ message: 'Order type updated successfully' });
  } catch (err) {
    console.error('Error updating order type:', err);
    res.status(500).json({ error: 'Failed to update order type', details: err.message });
  }
});

// DELETE an order type
router.delete('/:customerId/order-types/:orderTypeId', async (req, res) => {
  try {
    const { customerId, orderTypeId } = req.params;
    
    // Validate parameters
    if (!customerId || isNaN(parseInt(customerId)) || !orderTypeId || isNaN(parseInt(orderTypeId))) {
      return res.status(400).json({ error: 'Invalid customer ID or order type ID' });
    }
    
    await pool.connect();
    
    const query = `
      DELETE FROM [LIBALSYS_NEW].[db_accessadmin].[OrderTypes]
      WHERE ID = @orderTypeId AND CustomerID = @customerId
    `;
    
    const result = await pool.request()
      .input('customerId', sql.Int, parseInt(customerId))
      .input('orderTypeId', sql.Int, parseInt(orderTypeId))
      .query(query);
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Order type not found' });
    }
    
    res.status(200).json({ message: 'Order type deleted successfully' });
  } catch (err) {
    console.error('Error deleting order type:', err);
    res.status(500).json({ error: 'Failed to delete order type', details: err.message });
  }
});

// ==============================================
// Customer Transports Routes
// ==============================================

// GET all transports for a specific customer
router.get('/:customerId/transports', async (req, res) => {
  try {
    const { customerId } = req.params;
    
    console.log('=== FETCHING TRANSPORTS FOR CUSTOMER ===');
    console.log('Customer ID:', customerId);
    
    if (!customerId || isNaN(parseInt(customerId))) {
      console.error('Invalid customer ID:', customerId);
      return res.status(400).json({ error: 'Invalid customer ID' });
    }
    
    await pool.connect();
    
    // Check if CustomerTransports table exists, if not, use SupplierTransports
    const tableCheckQuery = `
      SELECT COUNT(*) as tableExists
      FROM INFORMATION_SCHEMA.TABLES
      WHERE TABLE_SCHEMA = 'db_accessadmin'
      AND TABLE_NAME = 'CustomerTransports'
    `;
    
    const tableCheck = await pool.request().query(tableCheckQuery);
    const customerTransportsTableExists = tableCheck.recordset[0].tableExists > 0;
    
    // Determine which table to use
    const tableName = customerTransportsTableExists ? 'CustomerTransports' : 'SupplierTransports';
    const idColumn = customerTransportsTableExists ? 'customerID' : 'supplierID';
    
    console.log(`Using table ${tableName} with ID column ${idColumn}`);
    
    const query = `
      SELECT [ID]
        ,[${idColumn}] as customerID
        ,[preferenceID]
        ,[transportsID]
        ,[Active]
        ,[updateDate]
        ,[updateBy]
      FROM [LIBALSYS_NEW].[db_accessadmin].[${tableName}]
      WHERE [${idColumn}] = @customerId
      ORDER BY [preferenceID] ASC
    `;
    
    console.log('Executing query with customerID:', parseInt(customerId));
    
    const result = await pool.request()
      .input('customerId', sql.Int, parseInt(customerId))
      .query(query);
    
    console.log(`Found ${result.recordset.length} transports for customer ID ${customerId}`);
    
    // Add transport names to the result
    const enrichedData = result.recordset.map(transport => ({
      ...transport,
      transportName: getTransportName(transport.transportsID)
    }));
    
    res.json(enrichedData);
  } catch (err) {
    console.error('Error fetching customer transports:', err);
    res.status(500).json({ error: 'Failed to fetch transports', details: err.message });
  }
});

// POST a new transport for a customer
router.post('/:customerId/transports', async (req, res) => {
  try {
    const { customerId } = req.params;
    const { 
      preferenceID,
      transportsID,
      Active = "1"
    } = req.body;
    
    console.log('=== RECEIVED TRANSPORT CREATE REQUEST ===');
    console.log('Customer ID:', customerId);
    console.log('Request body:', req.body);
    
    // Validate required fields
    if (!customerId || isNaN(parseInt(customerId))) {
      console.error('Invalid customer ID:', customerId);
      return res.status(400).json({ error: 'Invalid customer ID' });
    }
    
    if (!transportsID) {
      console.error('Missing required field - transportsID');
      return res.status(400).json({ error: 'Transport ID is required' });
    }
    
    await pool.connect();
    
    // Check if CustomerTransports table exists, if not, use SupplierTransports
    const tableCheckQuery = `
      SELECT COUNT(*) as tableExists
      FROM INFORMATION_SCHEMA.TABLES
      WHERE TABLE_SCHEMA = 'db_accessadmin'
      AND TABLE_NAME = 'CustomerTransports'
    `;
    
    const tableCheck = await pool.request().query(tableCheckQuery);
    const customerTransportsTableExists = tableCheck.recordset[0].tableExists > 0;
    
    // Determine which table to use
    const tableName = customerTransportsTableExists ? 'CustomerTransports' : 'SupplierTransports';
    const idColumn = customerTransportsTableExists ? 'customerID' : 'supplierID';
    
    console.log(`Using table ${tableName} with ID column ${idColumn}`);
    
    // If preferenceID is not provided, get the next available one
    let nextPreferenceID = preferenceID;
    if (!nextPreferenceID) {
      const maxPreferenceQuery = `
        SELECT ISNULL(MAX(preferenceID), 0) as maxPreference
        FROM [LIBALSYS_NEW].[db_accessadmin].[${tableName}]
        WHERE [${idColumn}] = @customerId
      `;
      
      const maxResult = await pool.request()
        .input('customerId', sql.Int, parseInt(customerId))
        .query(maxPreferenceQuery);
      
      nextPreferenceID = (maxResult.recordset[0].maxPreference || 0) + 1;
      console.log('Automatically assigned preference ID:', nextPreferenceID);
    }
    
    const query = `
      INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[${tableName}]
        ([${idColumn}]
        ,[preferenceID]
        ,[transportsID]
        ,[Active]
        ,[updateDate])
      VALUES
        (@customerId
        ,@preferenceID
        ,@transportsID
        ,@Active
        ,GETDATE());
      SELECT SCOPE_IDENTITY() AS ID;
    `;
    
    const result = await pool.request()
      .input('customerId', sql.Int, parseInt(customerId))
      .input('preferenceID', sql.Int, parseInt(nextPreferenceID))
      .input('transportsID', sql.Int, parseInt(transportsID))
      .input('Active', sql.NVarChar, Active)
      .query(query);
    
    const newTransportId = result.recordset[0].ID;
    console.log('Transport added successfully with ID:', newTransportId);
    
    res.status(201).json({ 
      message: 'Transport added successfully', 
      transportId: newTransportId 
    });
  } catch (err) {
    console.error('Error creating customer transport:', err);
    res.status(500).json({ error: 'Failed to create transport', details: err.message });
  }
});

// PUT to update a transport's preference or active status
router.put('/:customerId/transports/:transportId', async (req, res) => {
  try {
    const { customerId, transportId } = req.params;
    const { 
      preferenceID,
      Active
    } = req.body;
    
    // Validate required fields
    if (!customerId || isNaN(parseInt(customerId)) || !transportId || isNaN(parseInt(transportId))) {
      return res.status(400).json({ error: 'Invalid customer ID or transport ID' });
    }
    
    // At least one field to update is required
    if (preferenceID === undefined && Active === undefined) {
      return res.status(400).json({ error: 'No update data provided' });
    }
    
    await pool.connect();
    
    // Check if CustomerTransports table exists, if not, use SupplierTransports
    const tableCheckQuery = `
      SELECT COUNT(*) as tableExists
      FROM INFORMATION_SCHEMA.TABLES
      WHERE TABLE_SCHEMA = 'db_accessadmin'
      AND TABLE_NAME = 'CustomerTransports'
    `;
    
    const tableCheck = await pool.request().query(tableCheckQuery);
    const customerTransportsTableExists = tableCheck.recordset[0].tableExists > 0;
    
    // Determine which table to use
    const tableName = customerTransportsTableExists ? 'CustomerTransports' : 'SupplierTransports';
    const idColumn = customerTransportsTableExists ? 'customerID' : 'supplierID';
    
    // Build SET clause dynamically
    const setClauses = [];
    const request = pool.request()
      .input('customerId', sql.Int, parseInt(customerId))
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
      UPDATE [LIBALSYS_NEW].[db_accessadmin].[${tableName}]
      SET ${setClauses.join(', ')}
      WHERE ID = @transportId AND [${idColumn}] = @customerId
    `;
    
    const result = await request.query(query);
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Transport not found or no changes made' });
    }
    
    res.status(200).json({ message: 'Transport updated successfully' });
  } catch (err) {
    console.error('Error updating customer transport:', err);
    res.status(500).json({ error: 'Failed to update transport', details: err.message });
  }
});

// DELETE a transport
router.delete('/:customerId/transports/:transportId', async (req, res) => {
  try {
    const { customerId, transportId } = req.params;
    
    // Validate parameters
    if (!customerId || isNaN(parseInt(customerId)) || !transportId || isNaN(parseInt(transportId))) {
      return res.status(400).json({ error: 'Invalid customer ID or transport ID' });
    }
    
    await pool.connect();
    
    // Check if CustomerTransports table exists, if not, use SupplierTransports
    const tableCheckQuery = `
      SELECT COUNT(*) as tableExists
      FROM INFORMATION_SCHEMA.TABLES
      WHERE TABLE_SCHEMA = 'db_accessadmin'
      AND TABLE_NAME = 'CustomerTransports'
    `;
    
    const tableCheck = await pool.request().query(tableCheckQuery);
    const customerTransportsTableExists = tableCheck.recordset[0].tableExists > 0;
    
    // Determine which table to use
    const tableName = customerTransportsTableExists ? 'CustomerTransports' : 'SupplierTransports';
    const idColumn = customerTransportsTableExists ? 'customerID' : 'supplierID';
    
    const query = `
      DELETE FROM [LIBALSYS_NEW].[db_accessadmin].[${tableName}]
      WHERE ID = @transportId AND [${idColumn}] = @customerId
    `;
    
    const result = await pool.request()
      .input('customerId', sql.Int, parseInt(customerId))
      .input('transportId', sql.Int, parseInt(transportId))
      .query(query);
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Transport not found' });
    }
    
    res.status(200).json({ message: 'Transport deleted successfully' });
  } catch (err) {
    console.error('Error deleting customer transport:', err);
    res.status(500).json({ error: 'Failed to delete transport', details: err.message });
  }
});

// Helper function to get transport name based on ID
function getTransportName(transportId) {
  const transportTypes = [
    { id: 1, name: "Kargo", nameEn: "Courier" },
    { id: 2, name: "Özel Kargo", nameEn: "Special Courier" },
    { id: 3, name: "Deniz Yolu", nameEn: "Sea Freight" },
    { id: 4, name: "Hava Yolu", nameEn: "Air Freight" },
    { id: 5, name: "Kara Yolu", nameEn: "Road Transport" }
  ];
  
  const transport = transportTypes.find(t => t.id === transportId);
  return transport ? transport.nameEn : `Transport ${transportId}`;
}

// ==============================================
// Customer Abilities Routes
// ==============================================

// GET all abilities for a specific customer
router.get('/:customerId/abilities', async (req, res) => {
  try {
    const { customerId } = req.params;
    
    console.log('=== FETCHING ABILITIES FOR CUSTOMER ===');
    console.log('Customer ID:', customerId);
    
    if (!customerId || isNaN(parseInt(customerId))) {
      console.error('Invalid customer ID:', customerId);
      return res.status(400).json({ error: 'Invalid customer ID' });
    }
    
    await pool.connect();
    
    // Check if CustomerAbilities table exists, if not, use SupplierAbilities
    const tableCheckQuery = `
      SELECT COUNT(*) as tableExists
      FROM INFORMATION_SCHEMA.TABLES
      WHERE TABLE_SCHEMA = 'db_accessadmin'
      AND TABLE_NAME = 'CustomerAbilities'
    `;
    
    const tableCheck = await pool.request().query(tableCheckQuery);
    const customerAbilitiesTableExists = tableCheck.recordset[0].tableExists > 0;
    
    // Determine which table to use
    const tableName = customerAbilitiesTableExists ? 'CustomerAbilities' : 'SupplierAbilities';
    const idColumn = customerAbilitiesTableExists ? 'customerID' : 'supplierID';
    
    console.log(`Using table ${tableName} with ID column ${idColumn}`);
    
    const query = `
      SELECT [ID]
        ,[${idColumn}] as customerId
        ,[processID]
        ,[processTime]
        ,[purchasePrice]
        ,[currencyType]
        ,[priorityNumber]
        ,[devCode]
        ,[Active]
        ,[createdDate]
        ,[createdBy]
      FROM [LIBALSYS_NEW].[db_accessadmin].[${tableName}]
      WHERE [${idColumn}] = @customerId
      ORDER BY [priorityNumber] ASC, [processID] ASC
    `;
    
    console.log('Executing query with customerID:', parseInt(customerId));
    
    const result = await pool.request()
      .input('customerId', sql.Int, parseInt(customerId))
      .query(query);
    
    console.log(`Found ${result.recordset.length} abilities for customer ID ${customerId}`);
    res.json(result.recordset);
  } catch (err) {
    console.error('Error fetching customer abilities:', err);
    res.status(500).json({ error: 'Failed to fetch abilities', details: err.message });
  }
});

// POST a new ability for a customer
router.post('/:customerId/abilities', async (req, res) => {
  try {
    const { customerId } = req.params;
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
    console.log('Customer ID:', customerId);
    console.log('Request body:', req.body);
    
    // Validate required fields
    if (!customerId || isNaN(parseInt(customerId))) {
      console.error('Invalid customer ID:', customerId);
      return res.status(400).json({ error: 'Invalid customer ID' });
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
    
    await pool.connect();
    
    // Check if CustomerAbilities table exists, if not, use SupplierAbilities
    const tableCheckQuery = `
      SELECT COUNT(*) as tableExists
      FROM INFORMATION_SCHEMA.TABLES
      WHERE TABLE_SCHEMA = 'db_accessadmin'
      AND TABLE_NAME = 'CustomerAbilities'
    `;
    
    const tableCheck = await pool.request().query(tableCheckQuery);
    const customerAbilitiesTableExists = tableCheck.recordset[0].tableExists > 0;
    
    // Determine which table to use
    const tableName = customerAbilitiesTableExists ? 'CustomerAbilities' : 'SupplierAbilities';
    const idColumn = customerAbilitiesTableExists ? 'customerID' : 'supplierID';
    
    console.log(`Using table ${tableName} with ID column ${idColumn}`);
    
    // If priorityNumber is not provided, get the next available one
    let nextPriorityNumber = priorityNumber;
    if (!nextPriorityNumber) {
      const maxPriorityQuery = `
        SELECT ISNULL(MAX(priorityNumber), 0) as maxPriority
        FROM [LIBALSYS_NEW].[db_accessadmin].[${tableName}]
        WHERE [${idColumn}] = @customerId
      `;
      
      const maxResult = await pool.request()
        .input('customerId', sql.Int, parseInt(customerId))
        .query(maxPriorityQuery);
      
      nextPriorityNumber = (maxResult.recordset[0].maxPriority || 0) + 1;
      console.log('Automatically assigned priority number:', nextPriorityNumber);
    }
    
    const query = `
      INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[${tableName}]
        ([${idColumn}]
        ,[processID]
        ,[processTime]
        ,[purchasePrice]
        ,[currencyType]
        ,[priorityNumber]
        ,[devCode]
        ,[Active]
        ,[createdDate])
      VALUES
        (@customerId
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
      .input('customerId', sql.Int, parseInt(customerId))
      .input('processID', sql.Int, parseInt(processID))
      .input('processTime', sql.Int, processTime || null)
      .input('purchasePrice', sql.Float, parseFloat(purchasePrice))
      .input('currencyType', sql.Int, parseInt(currencyType))
      .input('priorityNumber', sql.Int, parseInt(nextPriorityNumber))
      .input('devCode', sql.NVarChar, devCode || null)
      .input('Active', sql.Int, Active);
    
    const result = await request.query(query);
    const newAbilityId = result.recordset[0].ID;
    console.log('Ability added successfully with ID:', newAbilityId);
    
    res.status(201).json({ 
      message: 'Ability added successfully', 
      abilityId: newAbilityId 
    });
  } catch (err) {
    console.error('Error creating customer ability:', err);
    res.status(500).json({ error: 'Failed to create ability', details: err.message });
  }
});

// PUT to update an ability
router.put('/:customerId/abilities/:abilityId', async (req, res) => {
  try {
    const { customerId, abilityId } = req.params;
    const { 
      processTime,
      purchasePrice,
      currencyType,
      priorityNumber,
      devCode,
      Active
    } = req.body;
    
    // Validate required fields
    if (!customerId || isNaN(parseInt(customerId)) || !abilityId || isNaN(parseInt(abilityId))) {
      return res.status(400).json({ error: 'Invalid customer ID or ability ID' });
    }
    
    await pool.connect();
    
    // Check if CustomerAbilities table exists, if not, use SupplierAbilities
    const tableCheckQuery = `
      SELECT COUNT(*) as tableExists
      FROM INFORMATION_SCHEMA.TABLES
      WHERE TABLE_SCHEMA = 'db_accessadmin'
      AND TABLE_NAME = 'CustomerAbilities'
    `;
    
    const tableCheck = await pool.request().query(tableCheckQuery);
    const customerAbilitiesTableExists = tableCheck.recordset[0].tableExists > 0;
    
    // Determine which table to use
    const tableName = customerAbilitiesTableExists ? 'CustomerAbilities' : 'SupplierAbilities';
    const idColumn = customerAbilitiesTableExists ? 'customerID' : 'supplierID';
    
    // Build SET clause dynamically
    const setClauses = [];
    const request = pool.request()
      .input('customerId', sql.Int, parseInt(customerId))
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
      UPDATE [LIBALSYS_NEW].[db_accessadmin].[${tableName}]
      SET ${setClauses.join(', ')}
      WHERE ID = @abilityId AND [${idColumn}] = @customerId
    `;
    
    const result = await request.query(query);
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Ability not found or no changes made' });
    }
    
    res.status(200).json({ message: 'Ability updated successfully' });
  } catch (err) {
    console.error('Error updating customer ability:', err);
    res.status(500).json({ error: 'Failed to update ability', details: err.message });
  }
});

// DELETE an ability
router.delete('/:customerId/abilities/:abilityId', async (req, res) => {
  try {
    const { customerId, abilityId } = req.params;
    
    // Validate parameters
    if (!customerId || isNaN(parseInt(customerId)) || !abilityId || isNaN(parseInt(abilityId))) {
      return res.status(400).json({ error: 'Invalid customer ID or ability ID' });
    }
    
    await pool.connect();
    
    // Check if CustomerAbilities table exists, if not, use SupplierAbilities
    const tableCheckQuery = `
      SELECT COUNT(*) as tableExists
      FROM INFORMATION_SCHEMA.TABLES
      WHERE TABLE_SCHEMA = 'db_accessadmin'
      AND TABLE_NAME = 'CustomerAbilities'
    `;
    
    const tableCheck = await pool.request().query(tableCheckQuery);
    const customerAbilitiesTableExists = tableCheck.recordset[0].tableExists > 0;
    
    // Determine which table to use
    const tableName = customerAbilitiesTableExists ? 'CustomerAbilities' : 'SupplierAbilities';
    const idColumn = customerAbilitiesTableExists ? 'customerID' : 'supplierID';
    
    const query = `
      DELETE FROM [LIBALSYS_NEW].[db_accessadmin].[${tableName}]
      WHERE ID = @abilityId AND [${idColumn}] = @customerId
    `;
    
    const result = await pool.request()
      .input('customerId', sql.Int, parseInt(customerId))
      .input('abilityId', sql.Int, parseInt(abilityId))
      .query(query);
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Ability not found' });
    }
    
    res.status(200).json({ message: 'Ability deleted successfully' });
  } catch (err) {
    console.error('Error deleting customer ability:', err);
    res.status(500).json({ error: 'Failed to delete ability', details: err.message });
  }
});

// ==============================================
// Raw Material Prices Routes
// ==============================================

// GET all raw material prices for a specific customer/supplier
router.get('/:customerId/raw-material-prices', async (req, res) => {
  try {
    const { customerId } = req.params;
    
    console.log('=== FETCHING RAW MATERIAL PRICES FOR SUPPLIER ===');
    console.log('Supplier ID:', customerId);
    
    if (!customerId || isNaN(parseInt(customerId))) {
      console.error('Invalid supplier ID:', customerId);
      return res.status(400).json({ error: 'Invalid supplier ID' });
    }
    
    await pool.connect();
    
    const query = `
      SELECT [ID]
        ,[supplierID]
        ,[rawMaterialGroupID]
        ,[priceFileName]
        ,[Active]
        ,[devCode]
        ,[createdDate]
        ,[createdBy]
      FROM [LIBALSYS_NEW].[db_accessadmin].[SupplierGroupPrices]
      WHERE [supplierID] = @supplierId
      ORDER BY [rawMaterialGroupID] ASC
    `;
    
    console.log('Executing query with supplierID:', parseInt(customerId));
    
    const result = await pool.request()
      .input('supplierId', sql.Int, parseInt(customerId))
      .query(query);
    
    console.log(`Found ${result.recordset.length} raw material prices for supplier ID ${customerId}`);
    res.json(result.recordset);
  } catch (err) {
    console.error('Error fetching supplier raw material prices:', err);
    res.status(500).json({ error: 'Failed to fetch raw material prices', details: err.message });
  }
});

// ... existing router code ...

// POST a new raw material price for a supplier
router.post('/:customerId/raw-material-prices', upload.single('priceFile'), async (req, res) => {
  try {
    const { customerId } = req.params;
    
    console.log('=== RECEIVED RAW MATERIAL PRICE CREATE REQUEST ===');
    console.log('Supplier ID:', customerId);
    console.log('Request body:', req.body);
    console.log('File:', req.file);
    
    // We'll handle both FormData and JSON requests
    const rawMaterialGroupID = req.body.rawMaterialGroupID;
    let priceFileName = req.body.priceFileName;
    
    // If a file was uploaded, use the file name
    if (req.file) {
      priceFileName = req.file.filename;
    }
    
    const Active = req.body.Active || 1;
    
    // Validate required fields
    if (!customerId || isNaN(parseInt(customerId))) {
      console.error('Invalid supplier ID:', customerId);
      return res.status(400).json({ error: 'Invalid supplier ID' });
    }
    
    if (!rawMaterialGroupID) {
      console.error('Missing required field - rawMaterialGroupID');
      return res.status(400).json({ error: 'Raw material group ID is required' });
    }
    
    if (!priceFileName) {
      console.error('Missing required field - priceFileName');
      return res.status(400).json({ error: 'Price file name is required' });
    }
    
    await pool.connect();
    
    // If a file was uploaded, handle the file storage here
    // This is simplified - in a real implementation, you would save the file to storage
    // and store the file path/name in the database
    
    const query = `
      INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[SupplierGroupPrices]
        ([supplierID]
        ,[rawMaterialGroupID]
        ,[priceFileName]
        ,[Active]
        ,[createdDate])
      VALUES
        (@supplierId
        ,@rawMaterialGroupID
        ,@priceFileName
        ,@Active
        ,GETDATE());
      SELECT SCOPE_IDENTITY() AS ID;
    `;
    
    const request = pool.request()
      .input('supplierId', sql.Int, parseInt(customerId))
      .input('rawMaterialGroupID', sql.Int, parseInt(rawMaterialGroupID))
      .input('priceFileName', sql.NVarChar, priceFileName)
      .input('Active', sql.Int, parseInt(Active));
    
    const result = await request.query(query);
    const newPriceId = result.recordset[0].ID;
    console.log('Raw material price added successfully with ID:', newPriceId);
    
    res.status(201).json({ 
      message: 'Raw material price added successfully', 
      priceId: newPriceId 
    });
  } catch (err) {
    console.error('Error creating raw material price:', err);
    res.status(500).json({ error: 'Failed to create raw material price', details: err.message });
  }
});

// PUT to update raw material price status
router.put('/:customerId/raw-material-prices/:priceId', async (req, res) => {
  try {
    const { customerId, priceId } = req.params;
    const { Active } = req.body;
    
    // Validate required fields
    if (!customerId || isNaN(parseInt(customerId)) || !priceId || isNaN(parseInt(priceId))) {
      return res.status(400).json({ error: 'Invalid supplier ID or price ID' });
    }
    
    if (Active === undefined) {
      return res.status(400).json({ error: 'Active status is required' });
    }
    
    await pool.connect();
    
    const query = `
      UPDATE [LIBALSYS_NEW].[db_accessadmin].[SupplierGroupPrices]
      SET [Active] = @Active
      WHERE ID = @priceId AND supplierID = @supplierId
    `;
    
    const result = await pool.request()
      .input('supplierId', sql.Int, parseInt(customerId))
      .input('priceId', sql.Int, parseInt(priceId))
      .input('Active', sql.Int, parseInt(Active))
      .query(query);
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Raw material price not found or no changes made' });
    }
    
    res.status(200).json({ message: 'Raw material price updated successfully' });
  } catch (err) {
    console.error('Error updating raw material price:', err);
    res.status(500).json({ error: 'Failed to update raw material price', details: err.message });
  }
});

// DELETE a raw material price
router.delete('/:customerId/raw-material-prices/:priceId', async (req, res) => {
  try {
    const { customerId, priceId } = req.params;
    
    // Validate parameters
    if (!customerId || isNaN(parseInt(customerId)) || !priceId || isNaN(parseInt(priceId))) {
      return res.status(400).json({ error: 'Invalid supplier ID or price ID' });
    }
    
    await pool.connect();
    
    const query = `
      DELETE FROM [LIBALSYS_NEW].[db_accessadmin].[SupplierGroupPrices]
      WHERE ID = @priceId AND supplierID = @supplierId
    `;
    
    const result = await pool.request()
      .input('supplierId', sql.Int, parseInt(customerId))
      .input('priceId', sql.Int, parseInt(priceId))
      .query(query);
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Raw material price not found' });
    }
    
    res.status(200).json({ message: 'Raw material price deleted successfully' });
  } catch (err) {
    console.error('Error deleting raw material price:', err);
    res.status(500).json({ error: 'Failed to delete raw material price', details: err.message });
  }
});

export default router; 