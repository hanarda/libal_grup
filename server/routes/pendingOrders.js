import express from 'express';
import { pool } from '../db/stajconfig.js';
import sql from 'mssql'; // Import sql object for types
import nodemailer from 'nodemailer'; // Add nodemailer for sending emails
import path from 'path'; // Import path for handling file paths
import fs from 'fs'; // Import fs for file system operations
import { fileURLToPath } from 'url'; // Import fileURLToPath
import multer from 'multer'; // Import multer for file uploads
import { v4 as uuidv4 } from 'uuid'; // Import uuid for generating unique filenames

const router = express.Router();

// Configure multer for file storage
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, '../../uploads/emails');

// Ensure uploads directory exists
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const uniqueFilename = `${Date.now()}-${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueFilename);
  }
});

// Configure file filter
const fileFilter = (req, file, cb) => {
  // Accept email formats and text files for testing
  const allowedMimeTypes = ['message/rfc822', 'application/vnd.ms-outlook', 'text/plain'];
  const allowedExtensions = ['.eml', '.msg', '.txt'];
  
  const fileExtension = path.extname(file.originalname).toLowerCase();
  
  if (allowedMimeTypes.includes(file.mimetype) || allowedExtensions.includes(fileExtension)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file format. Only email files (.eml, .msg) are allowed.'), false);
  }
};

// Configure multer upload
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

// Define valid sortable columns for PendingOrders, using 'po' alias
const validSortColumns = {
  ID: 'po.[ID]',
  orderNo: 'po.[orderNo]',
  customerID: 'po.[customerID]',
  customerTitle: 'c.[customerTitle]', // From joined Customers table
  customerOrderNo: 'po.[customerOrderNo]',
  orderLineNo: 'po.[orderLineNo]',
  orderPrice: 'po.[orderPrice]',
  orderQuantity: 'po.[orderQuantity]',
  orderTypeID: 'po.[orderTypeID]',
  orderDate: 'po.[orderDate]',
  customerProductRevision: 'po.[customerProductRevision]',
  customerProductCode: 'po.[customerProductCode]',
  deliveryAddressID: 'po.[deliveryAddressID]',
  dueDate: 'po.[dueDate]',
  Active: 'po.[Active]',
  createdDate: 'po.[createdDate]',
  updateDate: 'po.[updateDate]',
  requiredPrice: 'opt.[unitPrice]', // From joined Options table
  requiredQuantity: 'opt.[minOrderQuantity]', // From joined Options table
};

// ==============================================
// Pending Order Routes
// ==============================================

// Get all pending orders with pagination, sorting, filtering, and requirement checks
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
        // Adjust for potential aliases needed in the filter keys
        const effectiveColumnName = columnName === 'id' ? 'ID' : columnName;
        if (validSortColumns[effectiveColumnName]) {
           columnFilters[effectiveColumnName] = req.query[key];
        }
      }
    });

    // Date Range Filters
    const dateRangeFilters = {};
    ['orderDate', 'dueDate', 'createdDate', 'updateDate'].forEach(dateCol => {
        if (req.query[`${dateCol}Start`] || req.query[`${dateCol}End`]) {
            dateRangeFilters[dateCol] = {
                start: req.query[`${dateCol}Start`],
                end: req.query[`${dateCol}End`]
            };
        }
    });


    // --- Build WHERE Clause ---
    let whereClauses = [`po.Active = 1`]; // Base condition: only active pending orders
    let counter = 1; // For unique parameter names

    // Global Search Term
    if (searchTerm) {
      // Include customerTitle from joined Customers table
      const searchFields = ['po.[orderNo]', 'c.[customerTitle]', 'po.[customerOrderNo]', 'po.[customerProductCode]'];
      const searchConditions = searchFields.map(field => `${field} LIKE @searchTermParam`);
      whereClauses.push(`(${searchConditions.join(' OR ')})`);
      request.input('searchTermParam', sql.NVarChar, `%${searchTerm}%`);
    }

    // Column Filters
    Object.entries(columnFilters).forEach(([column, value]) => {
        const paramName = `colFilter_${counter++}`;
        const dbColumn = validSortColumns[column]; // Get the actual DB column name including alias

        if (!dbColumn) return; // Skip if column mapping not found

        if (column === 'Active') { // Note: Base query already filters for Active=1, this allows searching 0 explicitly if needed
            whereClauses.push(`${dbColumn} = @${paramName}`);
            request.input(paramName, sql.Int, parseInt(value));
        } else if (dbColumn.startsWith('c.')) { // Filter on customer title
             whereClauses.push(`${dbColumn} LIKE @${paramName}`);
             request.input(paramName, sql.NVarChar, `%${value}%`);
        } else if (dbColumn.startsWith('po.')) { // Filter on PendingOrders columns
            whereClauses.push(`${dbColumn} LIKE @${paramName}`);
            request.input(paramName, sql.NVarChar, `%${value}%`);
        }
         // Add handling for opt. columns if filtering is needed later
    });

    // Date Range Filters
    Object.entries(dateRangeFilters).forEach(([column, range]) => {
        const dbColumn = validSortColumns[column];
        if (!dbColumn || !dbColumn.startsWith('po.')) return; // Only apply date filters to PendingOrders columns

        if (range.start) {
            const paramName = `dateStart_${counter++}`;
            const startDate = new Date(range.start);
            if (!isNaN(startDate.getTime())) {
                 whereClauses.push(`${dbColumn} >= @${paramName}`);
                 request.input(paramName, sql.Date, startDate);
            }
        }
        if (range.end) {
            const paramName = `dateEnd_${counter++}`;
             // Add 1 day to end date to include the whole day
            const endDate = new Date(range.end);
            if (!isNaN(endDate.getTime())) {
                endDate.setDate(endDate.getDate() + 1);
                whereClauses.push(`${dbColumn} < @${paramName}`);
                request.input(paramName, sql.Date, endDate);
            }
        }
    });


    const whereCondition = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    // --- Build ORDER BY Clause ---
    const orderByColumn = validSortColumns[sortBy] || validSortColumns.ID; // Default to ID if invalid
    const orderByClause = `ORDER BY ${orderByColumn} ${sortDir}`;

    // --- Calculate OFFSET ---
    const offset = (page - 1) * limit;

    // --- Main Query (Fetch paginated data with Joins and Requirement Checks) ---
    const dataQuery = `
      SELECT
        po.[ID], po.[orderNo], po.[customerID], c.[customerTitle], po.[customerOrderNo],
        po.[orderLineNo], po.[orderPrice], po.[orderQuantity], po.[orderTypeID], po.[orderDate],
        po.[customerProductRevision], po.[customerProductCode], po.[deliveryAddressID], po.[dueDate],
        po.[useOptionID], po.[usePrescriptionID], po.[Active], po.[orderMetaData], po.[devCode],
        po.[createdDate], po.[updateBy], po.[updateDate], po.[libalNetsisOrderNo], po.[bondedOrderID],
        opt.[ID] AS optionId,
        opt.[unitPrice] AS requiredPrice,
        opt.[minOrderQuantity] AS requiredQuantity,
        pl.[ID] AS productID,
        CASE
            WHEN opt.[unitPrice] IS NULL THEN 1 -- Price requirement satisfied if no option price defined
            WHEN po.[orderPrice] >= opt.[unitPrice] THEN 1
            ELSE 0
        END AS isPriceSatisfied,
        CASE
            WHEN opt.[minOrderQuantity] IS NULL THEN 1 -- Quantity requirement satisfied if no option quantity defined
            WHEN po.[orderQuantity] >= opt.[minOrderQuantity] THEN 1
            ELSE 0
        END AS isQuantitySatisfied
      FROM [LIBALSYS_NEW].[db_accessadmin].[PendingOrders] AS po
      LEFT JOIN [LIBALSYS_NEW].[db_accessadmin].[Customers] AS c ON po.customerID = c.ID
      LEFT JOIN [LIBALSYS_NEW].[db_accessadmin].[ProductList] AS pl ON po.customerProductCode = pl.customerProductCode AND pl.Active = 1 -- Assuming ProductList links customer code to internal product ID
      LEFT JOIN [LIBALSYS_NEW].[db_accessadmin].[Options] AS opt ON po.customerID = opt.customerID AND pl.ID = opt.productID AND opt.Active = 1 -- Join Options based on customer and product
      ${whereCondition}
      ${orderByClause}
      OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY;
    `;

    request.input('offset', sql.Int, offset);
    request.input('limit', sql.Int, limit);

    const dataResult = await request.query(dataQuery);

    // --- Count Query (Fetch total count matching filters) ---
    // Need a new request object for the count query as inputs are bound
    const countRequest = pool.request();
    // Re-bind all the filter parameters to the new request object
    if (searchTerm) countRequest.input('searchTermParam', sql.NVarChar, `%${searchTerm}%`);
    counter = 1; // Reset counter
    Object.entries(columnFilters).forEach(([column, value]) => {
        const paramName = `colFilter_${counter++}`;
        const dbColumn = validSortColumns[column];
        if (!dbColumn) return;

         if (column === 'Active') {
            countRequest.input(paramName, sql.Int, parseInt(value));
        } else if (dbColumn.startsWith('c.') || dbColumn.startsWith('po.')) {
            countRequest.input(paramName, sql.NVarChar, `%${value}%`);
        }
         // Add handling for opt. columns if filtering is needed later
    });
    Object.entries(dateRangeFilters).forEach(([column, range]) => {
       const dbColumn = validSortColumns[column];
       if (!dbColumn || !dbColumn.startsWith('po.')) return;

        if (range.start) {
            const paramName = `dateStart_${counter++}`;
             const startDate = new Date(range.start);
            if (!isNaN(startDate.getTime())) {
                countRequest.input(paramName, sql.Date, startDate);
            }
        }
        if (range.end) {
            const paramName = `dateEnd_${counter++}`;
             const endDate = new Date(range.end);
             if (!isNaN(endDate.getTime())) {
                endDate.setDate(endDate.getDate() + 1);
                countRequest.input(paramName, sql.Date, endDate);
            }
        }
    });


    const countQuery = `
      SELECT COUNT(DISTINCT po.ID) AS totalCount -- Count distinct pending orders
      FROM [LIBALSYS_NEW].[db_accessadmin].[PendingOrders] AS po
      LEFT JOIN [LIBALSYS_NEW].[db_accessadmin].[Customers] AS c ON po.customerID = c.ID
      LEFT JOIN [LIBALSYS_NEW].[db_accessadmin].[ProductList] AS pl ON po.customerProductCode = pl.customerProductCode AND pl.Active = 1
      LEFT JOIN [LIBALSYS_NEW].[db_accessadmin].[Options] AS opt ON po.customerID = opt.customerID AND pl.ID = opt.productID AND opt.Active = 1
      ${whereCondition};
    `;

    const countResult = await countRequest.query(countQuery);
    const totalCount = countResult.recordset[0].totalCount;

    // Rename 'orders' key to 'pendingOrders' for clarity
    res.json({
      pendingOrders: dataResult.recordset,
      totalCount: totalCount,
      page: page,
      limit: limit,
      totalPages: Math.ceil(totalCount / limit)
    });

  } catch (err) {
    console.error('Error fetching pending orders:', err);
    res.status(500).json({ error: 'Failed to fetch pending orders', details: err.message });
  }
});

// Get a pending order by ID with requirement checks
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const parsedId = parseInt(id, 10);

    if (isNaN(parsedId)) {
      return res.status(400).json({ error: 'Invalid pending order ID format' });
    }

    await pool.connect();

    const query = `
      SELECT
        po.[ID], po.[orderNo], po.[customerID], c.[customerTitle], po.[customerOrderNo],
        po.[orderLineNo], po.[orderPrice], po.[orderQuantity], po.[orderTypeID], po.[orderDate],
        po.[customerProductRevision], po.[customerProductCode], po.[deliveryAddressID], po.[dueDate],
        po.[useOptionID], po.[usePrescriptionID], po.[Active], po.[orderMetaData], po.[devCode],
        po.[createdDate], po.[updateBy], po.[updateDate], po.[libalNetsisOrderNo], po.[bondedOrderID],
        opt.[ID] AS optionId,
        opt.[unitPrice] AS requiredPrice,
        opt.[minOrderQuantity] AS requiredQuantity,
        pl.[ID] AS productID,
        CASE
            WHEN opt.[unitPrice] IS NULL THEN 1
            WHEN po.[orderPrice] >= opt.[unitPrice] THEN 1
            ELSE 0
        END AS isPriceSatisfied,
        CASE
            WHEN opt.[minOrderQuantity] IS NULL THEN 1
            WHEN po.[orderQuantity] >= opt.[minOrderQuantity] THEN 1
            ELSE 0
        END AS isQuantitySatisfied
      FROM [LIBALSYS_NEW].[db_accessadmin].[PendingOrders] AS po
      LEFT JOIN [LIBALSYS_NEW].[db_accessadmin].[Customers] AS c ON po.customerID = c.ID
      LEFT JOIN [LIBALSYS_NEW].[db_accessadmin].[ProductList] AS pl ON po.customerProductCode = pl.customerProductCode AND pl.Active = 1
      LEFT JOIN [LIBALSYS_NEW].[db_accessadmin].[Options] AS opt ON po.customerID = opt.customerID AND pl.ID = opt.productID AND opt.Active = 1
      WHERE po.ID = @id;
    `;

    const result = await pool.request()
      .input('id', sql.Int, parsedId)
      .query(query);

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Pending order not found' });
    }

    res.json(result.recordset[0]);
  } catch (err) {
    console.error('Error fetching pending order:', err);
    res.status(500).json({ error: 'Failed to fetch pending order', details: err.message });
  }
});

// Create a new pending order (or orders based on rows)
router.post('/', async (req, res) => {
  try {
    const {
      customerID,
      deliveryAddressID,
      orderTypeID,
      customerOrderNo,
      orderDate,
      Active = 1, // Default to active
      orderRows // Expecting an array of order lines
    } = req.body;

    // Validate required fields
    if (!customerID || !deliveryAddressID || !orderTypeID || !customerOrderNo || !orderRows || !Array.isArray(orderRows) || orderRows.length === 0) {
      return res.status(400).json({ error: 'Missing required fields or invalid order rows' });
    }

    await pool.connect();

    // Start a transaction
    const transaction = new sql.Transaction(pool);
    await transaction.begin();

    let newOrderNo = null; // Initialize order number

    try {
      // Get the maximum orderNo only once if creating multiple rows for the same order
      const maxOrderNoRequest = new sql.Request(transaction);
      const maxOrderNoResult = await maxOrderNoRequest.query(`
        SELECT MAX([orderNo]) as maxOrderNo
        FROM [LIBALSYS_NEW].[db_accessadmin].[PendingOrders]
      `);
      newOrderNo = (maxOrderNoResult.recordset[0].maxOrderNo || 0) + 1;

      // For each order row, create a separate pending order record
      for (const row of orderRows) {
        // Basic validation for row data
        if (row.orderLineNo === undefined || row.orderPrice === undefined || row.orderQuantity === undefined || !row.customerProductCode || !row.deliveryDate) {
           console.warn('Skipping row due to missing data:', row);
           continue; // Or throw an error if all rows must be valid
        }

        const orderQuery = `
          INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[PendingOrders] (
            [orderNo],
            [customerID],
            [deliveryAddressID],
            [orderTypeID],
            [customerOrderNo],
            [orderLineNo],
            [orderPrice],
            [orderQuantity],
            [orderDate],
            [customerProductRevision],
            [customerProductCode],
            [dueDate],
            [Active],
            [createdDate],
            [updateDate]
            -- Fields like useOptionID, usePrescriptionID, etc., are omitted unless provided
          )
          VALUES (
            @orderNo,
            @customerID,
            @deliveryAddressID,
            @orderTypeID,
            @customerOrderNo,
            @orderLineNo,
            @orderPrice,
            @orderQuantity,
            @orderDate,
            @customerProductRevision,
            @customerProductCode,
            @dueDate,
            @Active,
            GETDATE(),
            GETDATE()
          );
        `;

        const orderRequest = new sql.Request(transaction);
        orderRequest.input('orderNo', sql.Int, newOrderNo);
        orderRequest.input('customerID', sql.Int, customerID);
        orderRequest.input('deliveryAddressID', sql.Int, deliveryAddressID);
        orderRequest.input('orderTypeID', sql.Int, orderTypeID);
        orderRequest.input('customerOrderNo', sql.NVarChar, customerOrderNo);
        orderRequest.input('orderLineNo', sql.Int, row.orderLineNo);
        orderRequest.input('orderPrice', sql.Float, row.orderPrice);
        orderRequest.input('orderQuantity', sql.Int, row.orderQuantity);
        orderRequest.input('orderDate', sql.Date, orderDate || new Date()); // Use provided orderDate or current date
        orderRequest.input('customerProductRevision', sql.NVarChar, row.revision); // Assuming 'revision' field in row
        orderRequest.input('customerProductCode', sql.NVarChar, row.customerProductCode);
        orderRequest.input('dueDate', sql.Date, row.deliveryDate); // Assuming 'deliveryDate' field in row
        orderRequest.input('Active', sql.Int, Active);

        await orderRequest.query(orderQuery);
        // We don't need SCOPE_IDENTITY() here if we are reporting the common orderNo
      }

      // Commit the transaction
      await transaction.commit();

      res.status(201).json({
        message: 'Pending order(s) created successfully',
        orderNo: newOrderNo // Return the common order number used
      });
    } catch (error) {
      // Rollback the transaction on error
      await transaction.rollback();
      console.error('Transaction error creating pending order:', error); // Log specific error
      // Provide more specific error message if possible
      if (error.message.includes('FOREIGN KEY constraint')) {
          return res.status(400).json({ error: 'Failed to create pending order: Invalid reference ID (e.g., customerID, deliveryAddressID).', details: error.message });
      }
      throw error; // Re-throw for generic handling
    }
  } catch (err) {
    console.error('Error creating pending order:', err);
    res.status(500).json({ error: 'Failed to create pending order', details: err.message });
  }
});

// Update a pending order
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const parsedId = parseInt(id, 10);

    if (isNaN(parsedId)) {
      return res.status(400).json({ error: 'Invalid pending order ID format' });
    }

    // Extract only fields relevant to PendingOrders table from req.body
    const {
      orderNo,
      customerID,
      customerOrderNo,
      orderLineNo,
      orderPrice,
      orderQuantity,
      orderTypeID,
      orderDate,
      customerProductRevision,
      customerProductCode,
      deliveryAddressID,
      dueDate,
      useOptionID,
      usePrescriptionID,
      Active,
      orderMetaData,
      devCode,
      libalNetsisOrderNo,
      bondedOrderID,
      updateBy
      // Any other fields from PendingOrders schema that can be updated
    } = req.body;

    // Ensure at least one field is being updated
    if (Object.keys(req.body).length === 0) {
      return res.status(400).json({ error: 'No update data provided' });
    }

    await pool.connect();
    
    // Start a transaction to update both PendingOrders and Orders tables
    const transaction = new sql.Transaction(pool);
    await transaction.begin();
    
    try {
      // First, get the orderNo of the pending order being updated
      const getOrderNoRequest = new sql.Request(transaction);
      getOrderNoRequest.input('id', sql.Int, parsedId);
      const orderNoResult = await getOrderNoRequest.query(`
        SELECT [orderNo] FROM [LIBALSYS_NEW].[db_accessadmin].[PendingOrders]
        WHERE ID = @id
      `);
      
      if (orderNoResult.recordset.length === 0) {
        return res.status(404).json({ error: 'Pending order not found' });
      }
      
      const currentOrderNo = orderNoResult.recordset[0].orderNo;

      // Build SET clause dynamically
      const setClauses = [];
      const pendingOrdersRequest = new sql.Request(transaction);
      pendingOrdersRequest.input('id', sql.Int, parsedId);

      // Add fields to update if they exist in the request body
      if (orderNo !== undefined) { setClauses.push('[orderNo] = @orderNo'); pendingOrdersRequest.input('orderNo', sql.Int, orderNo); }
      if (customerID !== undefined) { setClauses.push('[customerID] = @customerID'); pendingOrdersRequest.input('customerID', sql.Int, customerID); }
      if (customerOrderNo !== undefined) { setClauses.push('[customerOrderNo] = @customerOrderNo'); pendingOrdersRequest.input('customerOrderNo', sql.NVarChar, customerOrderNo); }
      if (orderLineNo !== undefined) { setClauses.push('[orderLineNo] = @orderLineNo'); pendingOrdersRequest.input('orderLineNo', sql.Int, orderLineNo); }
      if (orderPrice !== undefined) { setClauses.push('[orderPrice] = @orderPrice'); pendingOrdersRequest.input('orderPrice', sql.Float, orderPrice); }
      if (orderQuantity !== undefined) { setClauses.push('[orderQuantity] = @orderQuantity'); pendingOrdersRequest.input('orderQuantity', sql.Int, orderQuantity); }
      if (orderTypeID !== undefined) { setClauses.push('[orderTypeID] = @orderTypeID'); pendingOrdersRequest.input('orderTypeID', sql.Int, orderTypeID); }
      if (customerProductRevision !== undefined) { setClauses.push('[customerProductRevision] = @customerProductRevision'); pendingOrdersRequest.input('customerProductRevision', sql.NVarChar, customerProductRevision); }
      if (customerProductCode !== undefined) { setClauses.push('[customerProductCode] = @customerProductCode'); pendingOrdersRequest.input('customerProductCode', sql.NVarChar, customerProductCode); }
      if (deliveryAddressID !== undefined) { setClauses.push('[deliveryAddressID] = @deliveryAddressID'); pendingOrdersRequest.input('deliveryAddressID', sql.Int, deliveryAddressID); }
      if (useOptionID !== undefined) { setClauses.push('[useOptionID] = @useOptionID'); pendingOrdersRequest.input('useOptionID', sql.Int, useOptionID); }
      if (usePrescriptionID !== undefined) { setClauses.push('[usePrescriptionID] = @usePrescriptionID'); pendingOrdersRequest.input('usePrescriptionID', sql.Int, usePrescriptionID); }
      if (Active !== undefined) { setClauses.push('[Active] = @Active'); pendingOrdersRequest.input('Active', sql.Int, Active); }
      if (orderMetaData !== undefined) { setClauses.push('[orderMetaData] = @orderMetaData'); pendingOrdersRequest.input('orderMetaData', sql.NVarChar, orderMetaData); }
      if (devCode !== undefined) { setClauses.push('[devCode] = @devCode'); pendingOrdersRequest.input('devCode', sql.NVarChar, devCode); }
      if (libalNetsisOrderNo !== undefined) { setClauses.push('[libalNetsisOrderNo] = @libalNetsisOrderNo'); pendingOrdersRequest.input('libalNetsisOrderNo', sql.NVarChar, libalNetsisOrderNo); }
      if (bondedOrderID !== undefined) { setClauses.push('[bondedOrderID] = @bondedOrderID'); pendingOrdersRequest.input('bondedOrderID', sql.Int, bondedOrderID); }
      if (updateBy !== undefined) { setClauses.push('[updateBy] = @updateBy'); pendingOrdersRequest.input('updateBy', sql.Int, updateBy); }

      // Handle date fields carefully (allow setting to NULL)
      if (orderDate !== undefined) {
        if (orderDate === null) {
          setClauses.push('[orderDate] = NULL');
        } else {
          const parsedOrderDate = new Date(orderDate);
          if (isNaN(parsedOrderDate.getTime())) return res.status(400).json({ error: 'Invalid order date format' });
          setClauses.push('[orderDate] = @orderDate');
          pendingOrdersRequest.input('orderDate', sql.Date, parsedOrderDate);
        }
      }
      if (dueDate !== undefined) {
        if (dueDate === null) {
          setClauses.push('[dueDate] = NULL');
        } else {
          const parsedDueDate = new Date(dueDate);
          if (isNaN(parsedDueDate.getTime())) return res.status(400).json({ error: 'Invalid due date format' });
          setClauses.push('[dueDate] = @dueDate');
          pendingOrdersRequest.input('dueDate', sql.Date, parsedDueDate);
        }
      }

      // Always update the updateDate field
      setClauses.push('[updateDate] = GETDATE()');

      if (setClauses.length <= 1) { // Only updateDate is present
        return res.status(400).json({ error: 'No valid update fields provided' });
      }

      // Update PendingOrders table
      const pendingOrderQuery = `
        UPDATE [LIBALSYS_NEW].[db_accessadmin].[PendingOrders]
        SET ${setClauses.join(', ')}
        WHERE ID = @id
      `;

      const pendingOrderResult = await pendingOrdersRequest.query(pendingOrderQuery);

      if (pendingOrderResult.rowsAffected[0] === 0) {
        throw new Error('Pending order not found');
      }

      // Now update Orders table with same orderNo
      const ordersRequest = new sql.Request(transaction);
      ordersRequest.input('orderNo', sql.Int, currentOrderNo);
      
      // Reuse the same SET clauses for Orders
      // Copy all parameters from pendingOrdersRequest
      for (const paramName in pendingOrdersRequest.parameters) {
        if (paramName !== 'id') { // Don't copy the ID parameter
          ordersRequest.parameters[paramName] = pendingOrdersRequest.parameters[paramName];
        }
      }
      
      const ordersQuery = `
        UPDATE [LIBALSYS_NEW].[db_accessadmin].[Orders]
        SET ${setClauses.join(', ')}
        WHERE [orderNo] = @orderNo
      `;
      
      const ordersResult = await ordersRequest.query(ordersQuery);
      
      // Commit the transaction
      await transaction.commit();
      
      res.json({ 
        message: 'Pending order updated successfully',
        ordersUpdated: ordersResult.rowsAffected[0]
      });
    } catch (error) {
      // Rollback the transaction on error
      await transaction.rollback();
      throw error;
    }
  } catch (err) {
    console.error('Error updating pending order:', err);
    // Provide more specific error message if possible
    if (err.message.includes('FOREIGN KEY constraint')) {
      return res.status(400).json({ error: 'Failed to update pending order: Invalid reference ID provided.', details: err.message });
    }
    res.status(500).json({ error: 'Failed to update pending order', details: err.message });
  }
});

// Delete a pending order
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const parsedId = parseInt(id, 10);

    if (isNaN(parsedId)) {
      return res.status(400).json({ error: 'Invalid pending order ID format' });
    }

    await pool.connect();

    const query = `
      DELETE FROM [LIBALSYS_NEW].[db_accessadmin].[PendingOrders]
      WHERE ID = @id
    `;

    const result = await pool.request()
      .input('id', sql.Int, parsedId)
      .query(query);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Pending order not found' });
    }

    res.json({ message: 'Pending order deleted successfully' });
  } catch (err) {
    console.error('Error deleting pending order:', err);
    res.status(500).json({ error: 'Failed to delete pending order', details: err.message });
  }
});

// Get primary authorized personnel email by customer ID
router.get('/customer/:customerId/primary-email', async (req, res) => {
  try {
    const { customerId } = req.params;
    const parsedId = parseInt(customerId, 10);

    if (isNaN(parsedId)) {
      return res.status(400).json({ error: 'Invalid customer ID format' });
    }

    await pool.connect();

    const query = `
      SELECT email, fullName
      FROM [LIBALSYS_NEW].[db_accessadmin].[AuthorizedPersonnel]
      WHERE customerID = @customerId 
      AND isPrimary = 1 
      AND Active = 1
    `;

    const result = await pool.request()
      .input('customerId', sql.Int, parsedId)
      .query(query);

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Primary contact not found for this customer' });
    }

    res.json(result.recordset[0]);
  } catch (err) {
    console.error('Error fetching primary contact email:', err);
    res.status(500).json({ error: 'Failed to fetch primary contact email', details: err.message });
  }
});

// Send email to primary contact for a pending order
router.post('/:id/send-email', async (req, res) => {
  try {
    const { id } = req.params;
    const { emailContent, subject } = req.body;
    const parsedId = parseInt(id, 10);

    if (isNaN(parsedId)) {
      return res.status(400).json({ error: 'Invalid pending order ID format' });
    }

    if (!emailContent) {
      return res.status(400).json({ error: 'Email content is required' });
    }

    await pool.connect();

    // 1. Get the pending order details including customerID
    const orderQuery = `
      SELECT po.*, c.customerTitle
      FROM [LIBALSYS_NEW].[db_accessadmin].[PendingOrders] AS po
      LEFT JOIN [LIBALSYS_NEW].[db_accessadmin].[Customers] AS c ON po.customerID = c.ID
      WHERE po.ID = @id;
    `;

    const orderResult = await pool.request()
      .input('id', sql.Int, parsedId)
      .query(orderQuery);

    if (orderResult.recordset.length === 0) {
      return res.status(404).json({ error: 'Pending order not found' });
    }

    const order = orderResult.recordset[0];

    // 2. Get the primary contact for the customer
    const contactQuery = `
      SELECT email, fullName
      FROM [LIBALSYS_NEW].[db_accessadmin].[AuthorizedPersonnel]
      WHERE customerID = @customerId 
      AND isPrimary = 1 
      AND Active = 1
    `;

    const contactResult = await pool.request()
      .input('customerId', sql.Int, order.customerID)
      .query(contactQuery);

    if (contactResult.recordset.length === 0) {
      return res.status(404).json({ error: 'Primary contact not found for this customer' });
    }

    const contact = contactResult.recordset[0];

    // 3. Send the email using nodemailer
    // Create a transporter (configure with your email settings)
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER || 'emreee.t99@gmail.com',
        pass: process.env.SMTP_PASSWORD || 'nmvs elqn xdvt rlrh',
      },
    });

    // Get the path to the logo file
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);
    // Correct relative path from server/routes to src/assets
    const logoPath = path.resolve(__dirname, '../../src/assets/liballogo.png');
    
    // Check if logo file exists, use default path if not found
    let attachments = [];
    
    try {
      // Check if the file exists
      if (fs.existsSync(logoPath)) {
        attachments.push({
          filename: 'liballogo.png',
          path: logoPath,
          cid: 'liballogo' // Same cid value as in the img src in the HTML
        });
      } else {
        console.warn(`Logo file not found at ${logoPath}. Email will be sent without logo.`);
      }
    } catch (err) {
      console.error('Error checking logo file:', err);
    }

    // Setup email data
    const mailOptions = {
      from: process.env.SMTP_FROM || '"Libal System" <no-reply@libal.com.tr>',
      to: contact.email,
      subject: subject || `Order Update: ${order.orderNo}`,
      html: emailContent,
      attachments: attachments
    };

    // Send mail
    await transporter.sendMail(mailOptions);

    // 4. Log the email in the database (optional)
    // This could be implemented in the future

    res.json({ 
      message: 'Email sent successfully', 
      recipient: contact.email,
      recipientName: contact.fullName
    });
  } catch (err) {
    console.error('Error sending email:', err);
    res.status(500).json({ 
      error: 'Failed to send email', 
      details: err.message 
    });
  }
});

// ==============================================
// Email Attachment Routes for Pending Orders
// ==============================================

// Store email attachment for a pending order
router.post('/:id/email', upload.single('emailFile'), async (req, res) => {
  try {
    const { id } = req.params;
    const parsedId = parseInt(id, 10);

    if (isNaN(parsedId)) {
      // Remove the uploaded file if the ID is invalid
      if (req.file) {
        fs.unlink(req.file.path, (err) => {
          if (err) console.error('Error removing file after invalid ID:', err);
        });
      }
      return res.status(400).json({ error: 'Invalid pending order ID format' });
    }

    // Verify the pending order exists
    await pool.connect();
    const orderCheckResult = await pool.request()
      .input('id', sql.Int, parsedId)
      .query(`
        SELECT ID FROM [LIBALSYS_NEW].[db_accessadmin].[PendingOrders]
        WHERE ID = @id
      `);

    if (orderCheckResult.recordset.length === 0) {
      // Remove the uploaded file if the order doesn't exist
      if (req.file) {
        fs.unlink(req.file.path, (err) => {
          if (err) console.error('Error removing file after order not found:', err);
        });
      }
      return res.status(404).json({ error: 'Pending order not found' });
    }

    // Extract email metadata from the request
    const { subject, sender, recipients, emailDate, notes } = req.body;

    // Get file information
    const fileInfo = req.file;
    if (!fileInfo) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Store email metadata in the database
    // First, create a table if it doesn't exist
    await pool.request().query(`
      IF NOT EXISTS (SELECT * FROM sys.objects 
                      WHERE object_id = OBJECT_ID(N'[LIBALSYS_NEW].[db_accessadmin].[PendingOrderEmails]') 
                      AND type in (N'U'))
      BEGIN
        CREATE TABLE [LIBALSYS_NEW].[db_accessadmin].[PendingOrderEmails] (
          [ID] INT IDENTITY(1,1) PRIMARY KEY,
          [pendingOrderID] INT NOT NULL,
          [fileName] NVARCHAR(255) NOT NULL,
          [originalFileName] NVARCHAR(255) NOT NULL,
          [filePath] NVARCHAR(500) NOT NULL,
          [fileSize] INT NOT NULL,
          [emailSubject] NVARCHAR(500),
          [emailSender] NVARCHAR(255),
          [emailRecipients] NVARCHAR(500),
          [emailDate] DATETIME,
          [notes] NVARCHAR(MAX),
          [uploadDate] DATETIME DEFAULT GETDATE(),
          CONSTRAINT FK_PendingOrderEmails_PendingOrders 
            FOREIGN KEY ([pendingOrderID]) 
            REFERENCES [LIBALSYS_NEW].[db_accessadmin].[PendingOrders]([ID])
        )
      END
    `);

    // Insert the email record
    const insertQuery = `
      INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[PendingOrderEmails]
        ([pendingOrderID], [fileName], [originalFileName], [filePath], [fileSize], 
         [emailSubject], [emailSender], [emailRecipients], [emailDate], [notes])
      VALUES
        (@pendingOrderID, @fileName, @originalFileName, @filePath, @fileSize,
         @emailSubject, @emailSender, @emailRecipients, @emailDate, @notes);
      
      SELECT SCOPE_IDENTITY() AS emailID;
    `;

    const insertResult = await pool.request()
      .input('pendingOrderID', sql.Int, parsedId)
      .input('fileName', sql.NVarChar, fileInfo.filename)
      .input('originalFileName', sql.NVarChar, fileInfo.originalname)
      .input('filePath', sql.NVarChar, fileInfo.path)
      .input('fileSize', sql.Int, fileInfo.size)
      .input('emailSubject', sql.NVarChar, subject || null)
      .input('emailSender', sql.NVarChar, sender || null)
      .input('emailRecipients', sql.NVarChar, recipients || null)
      .input('emailDate', sql.DateTime, emailDate ? new Date(emailDate) : null)
      .input('notes', sql.NVarChar, notes || null)
      .query(insertQuery);

    const emailID = insertResult.recordset[0].emailID;

    res.status(201).json({
      message: 'Email uploaded and saved successfully',
      emailID: emailID,
      fileName: fileInfo.filename,
      originalFileName: fileInfo.originalname
    });

  } catch (err) {
    console.error('Error uploading email:', err);
    
    // Remove uploaded file if there was an error
    if (req.file) {
      fs.unlink(req.file.path, (unlinkErr) => {
        if (unlinkErr) console.error('Error removing file after upload error:', unlinkErr);
      });
    }
    
    res.status(500).json({ 
      error: 'Failed to upload email', 
      details: err.message 
    });
  }
});

// Get emails for a pending order
router.get('/:id/emails', async (req, res) => {
  try {
    const { id } = req.params;
    const parsedId = parseInt(id, 10);

    if (isNaN(parsedId)) {
      return res.status(400).json({ error: 'Invalid pending order ID format' });
    }

    await pool.connect();

    // Check if the table exists first
    const tableCheckResult = await pool.request().query(`
      SELECT OBJECT_ID(N'[LIBALSYS_NEW].[db_accessadmin].[PendingOrderEmails]') as TableExists
    `);

    if (!tableCheckResult.recordset[0].TableExists) {
      return res.json({ emails: [] }); // Return empty array if table doesn't exist yet
    }

    const query = `
      SELECT [ID], [fileName], [originalFileName], [fileSize], 
             [emailSubject], [emailSender], [emailRecipients], 
             [emailDate], [notes], [uploadDate]
      FROM [LIBALSYS_NEW].[db_accessadmin].[PendingOrderEmails]
      WHERE [pendingOrderID] = @id
      ORDER BY [uploadDate] DESC
    `;

    const result = await pool.request()
      .input('id', sql.Int, parsedId)
      .query(query);

    res.json({ emails: result.recordset });
  } catch (err) {
    console.error('Error fetching emails for pending order:', err);
    res.status(500).json({ error: 'Failed to fetch emails', details: err.message });
  }
});

// Get a specific email for a pending order
router.get('/:orderId/emails/:emailId', async (req, res) => {
  try {
    const { orderId, emailId } = req.params;
    const parsedOrderId = parseInt(orderId, 10);
    const parsedEmailId = parseInt(emailId, 10);

    if (isNaN(parsedOrderId) || isNaN(parsedEmailId)) {
      return res.status(400).json({ error: 'Invalid ID format' });
    }

    await pool.connect();

    const query = `
      SELECT [ID], [fileName], [originalFileName], [filePath], [fileSize], 
             [emailSubject], [emailSender], [emailRecipients], 
             [emailDate], [notes], [uploadDate]
      FROM [LIBALSYS_NEW].[db_accessadmin].[PendingOrderEmails]
      WHERE [pendingOrderID] = @orderId AND [ID] = @emailId
    `;

    const result = await pool.request()
      .input('orderId', sql.Int, parsedOrderId)
      .input('emailId', sql.Int, parsedEmailId)
      .query(query);

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Email not found' });
    }

    const emailRecord = result.recordset[0];
    
    // Check if file exists
    if (!fs.existsSync(emailRecord.filePath)) {
      return res.status(404).json({ 
        error: 'Email file not found on server',
        emailRecord: {
          ...emailRecord,
          filePath: undefined // Don't send the file path to client
        }
      });
    }

    // Return email metadata
    res.json({ email: {
      ...emailRecord,
      filePath: undefined // Don't send the file path to client
    }});
  } catch (err) {
    console.error('Error fetching email:', err);
    res.status(500).json({ error: 'Failed to fetch email', details: err.message });
  }
});

// Download a specific email file
router.get('/:orderId/emails/:emailId/download', async (req, res) => {
  try {
    const { orderId, emailId } = req.params;
    const parsedOrderId = parseInt(orderId, 10);
    const parsedEmailId = parseInt(emailId, 10);

    if (isNaN(parsedOrderId) || isNaN(parsedEmailId)) {
      return res.status(400).json({ error: 'Invalid ID format' });
    }

    await pool.connect();

    const query = `
      SELECT [originalFileName], [filePath]
      FROM [LIBALSYS_NEW].[db_accessadmin].[PendingOrderEmails]
      WHERE [pendingOrderID] = @orderId AND [ID] = @emailId
    `;

    const result = await pool.request()
      .input('orderId', sql.Int, parsedOrderId)
      .input('emailId', sql.Int, parsedEmailId)
      .query(query);

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Email not found' });
    }

    const { originalFileName, filePath } = result.recordset[0];
    
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Email file not found on server' });
    }

    // Set response headers
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(originalFileName)}"`);
    
    // Send the file
    fs.createReadStream(filePath).pipe(res);
  } catch (err) {
    console.error('Error downloading email:', err);
    res.status(500).json({ error: 'Failed to download email', details: err.message });
  }
});

// Delete a specific email
router.delete('/:orderId/emails/:emailId', async (req, res) => {
  try {
    const { orderId, emailId } = req.params;
    const parsedOrderId = parseInt(orderId, 10);
    const parsedEmailId = parseInt(emailId, 10);

    if (isNaN(parsedOrderId) || isNaN(parsedEmailId)) {
      return res.status(400).json({ error: 'Invalid ID format' });
    }

    await pool.connect();

    // First get the file path to delete the file
    const fileQuery = `
      SELECT [filePath]
      FROM [LIBALSYS_NEW].[db_accessadmin].[PendingOrderEmails]
      WHERE [pendingOrderID] = @orderId AND [ID] = @emailId
    `;

    const fileResult = await pool.request()
      .input('orderId', sql.Int, parsedOrderId)
      .input('emailId', sql.Int, parsedEmailId)
      .query(fileQuery);

    if (fileResult.recordset.length === 0) {
      return res.status(404).json({ error: 'Email not found' });
    }

    const { filePath } = fileResult.recordset[0];

    // Delete the record from the database
    const deleteQuery = `
      DELETE FROM [LIBALSYS_NEW].[db_accessadmin].[PendingOrderEmails]
      WHERE [pendingOrderID] = @orderId AND [ID] = @emailId
    `;

    const deleteResult = await pool.request()
      .input('orderId', sql.Int, parsedOrderId)
      .input('emailId', sql.Int, parsedEmailId)
      .query(deleteQuery);

    if (deleteResult.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Email not found or already deleted' });
    }

    // Delete the file
    if (fs.existsSync(filePath)) {
      fs.unlink(filePath, (err) => {
        if (err) console.error('Error deleting email file:', err);
      });
    }

    res.json({ message: 'Email deleted successfully' });
  } catch (err) {
    console.error('Error deleting email:', err);
    res.status(500).json({ error: 'Failed to delete email', details: err.message });
  }
});

// Confirm a pending order - update corresponding order in Orders table
router.post('/:id/confirm', async (req, res) => {
  console.log('=== ORDER CONFIRMATION STARTED ===');
  console.log(`Confirming order with ID: ${req.params.id}`);
  console.log('Request body:', req.body);
  
  try {
    const { id } = req.params;
    const parsedId = parseInt(id, 10);

    if (isNaN(parsedId)) {
      console.log('Invalid pending order ID format:', id);
      return res.status(400).json({ error: 'Invalid pending order ID format' });
    }
    
    // Check if request contains offer values to use for order confirmation
    const {
      offerPrice,
      offerQuantity,
      offerDueDate,
      offerRevision,
      createdBy = 1, // Default value for createdBy if not provided
      libalProductID  // Added parameter for libalProductID
    } = req.body;
    
    console.log('Request parameters extracted:', { 
      offerPrice, 
      offerQuantity, 
      offerDueDate, 
      offerRevision,
      createdBy,
      libalProductID
    });
    
    const useOfferValues = offerPrice !== undefined || 
                          offerQuantity !== undefined || 
                          offerDueDate !== undefined || 
                          offerRevision !== undefined;

    await pool.connect();
    console.log('Connected to database');
    
    // Start a transaction
    const transaction = new sql.Transaction(pool);
    await transaction.begin();
    console.log('Transaction started');
    
    try {
      // 1. Get the orderNo from the pending order
      const getPendingOrderQuery = `
        SELECT orderNo, customerID, customerOrderNo, orderLineNo, orderPrice, 
               orderQuantity, orderTypeID, orderDate, customerProductRevision, 
               customerProductCode, deliveryAddressID, dueDate, useOptionID
        FROM [LIBALSYS_NEW].[db_accessadmin].[PendingOrders]
        WHERE ID = @id
      `;
      
      console.log('Executing query to get pending order:', getPendingOrderQuery.replace(/\s+/g, ' ').trim());
      
      const pendingOrderRequest = new sql.Request(transaction);
      pendingOrderRequest.input('id', sql.Int, parsedId);
      const pendingOrderResult = await pendingOrderRequest.query(getPendingOrderQuery);
      
      if (pendingOrderResult.recordset.length === 0) {
        console.log('Pending order not found with ID:', parsedId);
        throw new Error('Pending order not found');
      }
      
      const pendingOrder = pendingOrderResult.recordset[0];
      console.log('Found pending order:', pendingOrder);
      console.log('useOptionID from pendingOrder:', pendingOrder.useOptionID);
      
      // If we have offer values, use them to update the pendingOrder object
      if (useOfferValues) {
        console.log('Using offer values to update pending order');
        if (offerPrice !== undefined) pendingOrder.orderPrice = offerPrice;
        if (offerQuantity !== undefined) pendingOrder.orderQuantity = offerQuantity;
        if (offerRevision !== undefined) pendingOrder.customerProductRevision = offerRevision;
        if (offerDueDate !== undefined) {
          // Convert to proper date format if needed
          const parsedDate = new Date(offerDueDate);
          if (!isNaN(parsedDate.getTime())) {
            pendingOrder.dueDate = parsedDate;
          }
        }
        
        // Also update the PendingOrders record with these values for consistency
        const updatePendingWithOfferQuery = `
          UPDATE [LIBALSYS_NEW].[db_accessadmin].[PendingOrders]
          SET orderPrice = @orderPrice,
              orderQuantity = @orderQuantity,
              dueDate = @dueDate,
              customerProductRevision = @customerProductRevision,
              updateDate = GETDATE()
          WHERE ID = @id
        `;
        
        console.log('Updating pending order with offer values');
        const updatePendingWithOfferRequest = new sql.Request(transaction);
        updatePendingWithOfferRequest.input('id', sql.Int, parsedId);
        updatePendingWithOfferRequest.input('orderPrice', sql.Float, pendingOrder.orderPrice);
        updatePendingWithOfferRequest.input('orderQuantity', sql.Int, pendingOrder.orderQuantity);
        updatePendingWithOfferRequest.input('dueDate', sql.Date, pendingOrder.dueDate);
        updatePendingWithOfferRequest.input('customerProductRevision', sql.NVarChar, pendingOrder.customerProductRevision);
        
        await updatePendingWithOfferRequest.query(updatePendingWithOfferQuery);
        console.log('Pending order updated with offer values');
      }
      
      // 2. Check if there's already a record in Orders table with this orderNo
      const checkOrderQuery = `
        SELECT ID
        FROM [LIBALSYS_NEW].[db_accessadmin].[Orders]
        WHERE orderNo = @orderNo
      `;
      
      console.log('Checking if order exists with orderNo:', pendingOrder.orderNo);
      const checkOrderRequest = new sql.Request(transaction);
      checkOrderRequest.input('orderNo', sql.Int, pendingOrder.orderNo);
      const existingOrderResult = await checkOrderRequest.query(checkOrderQuery);
      
      let orderId;
      
      if (existingOrderResult.recordset.length > 0) {
        console.log('Order already exists, updating it');
        // 3a. If exists, update all fields with current pending order values
        const updateOrderQuery = `
          UPDATE [LIBALSYS_NEW].[db_accessadmin].[Orders]
          SET Active = 1,
              customerID = @customerID,
              customerOrderNo = @customerOrderNo,
              orderLineNo = @orderLineNo,
              orderPrice = @orderPrice,
              orderQuantity = @orderQuantity,
              orderTypeID = @orderTypeID,
              orderDate = @orderDate,
              customerProductRevision = @customerProductRevision,
              customerProductCode = @customerProductCode,
              deliveryAddressID = @deliveryAddressID,
              dueDate = @dueDate,
              updateDate = GETDATE()
          WHERE orderNo = @orderNo;
          SELECT ID FROM [LIBALSYS_NEW].[db_accessadmin].[Orders] WHERE orderNo = @orderNo;
        `;
        
        const updateOrderRequest = new sql.Request(transaction);
        updateOrderRequest.input('orderNo', sql.Int, pendingOrder.orderNo);
        updateOrderRequest.input('customerID', sql.Int, pendingOrder.customerID);
        updateOrderRequest.input('customerOrderNo', sql.NVarChar, pendingOrder.customerOrderNo);
        updateOrderRequest.input('orderLineNo', sql.Int, pendingOrder.orderLineNo);
        updateOrderRequest.input('orderPrice', sql.Float, pendingOrder.orderPrice);
        updateOrderRequest.input('orderQuantity', sql.Int, pendingOrder.orderQuantity);
        updateOrderRequest.input('orderTypeID', sql.Int, pendingOrder.orderTypeID);
        updateOrderRequest.input('orderDate', sql.Date, pendingOrder.orderDate);
        updateOrderRequest.input('customerProductRevision', sql.NVarChar, pendingOrder.customerProductRevision);
        updateOrderRequest.input('customerProductCode', sql.NVarChar, pendingOrder.customerProductCode);
        updateOrderRequest.input('deliveryAddressID', sql.Int, pendingOrder.deliveryAddressID);
        updateOrderRequest.input('dueDate', sql.Date, pendingOrder.dueDate);
        const updateResult = await updateOrderRequest.query(updateOrderQuery);
        
        orderId = updateResult.recordset[0].ID;
        console.log('Order updated, retrieved orderId:', orderId);
      } else {
        console.log('Order does not exist, creating new order');
        // 3b. If doesn't exist, insert a new record with the same data
        const insertOrderQuery = `
          INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[Orders] (
            orderNo, customerID, customerOrderNo, orderLineNo, orderPrice, 
            orderQuantity, orderTypeID, orderDate, customerProductRevision, 
            customerProductCode, deliveryAddressID, dueDate, Active, 
            createdDate, updateDate
          )
          VALUES (
            @orderNo, @customerID, @customerOrderNo, @orderLineNo, @orderPrice, 
            @orderQuantity, @orderTypeID, @orderDate, @customerProductRevision, 
            @customerProductCode, @deliveryAddressID, @dueDate, 1, 
            GETDATE(), GETDATE()
          );
          SELECT SCOPE_IDENTITY() AS ID;
        `;
        
        const insertOrderRequest = new sql.Request(transaction);
        insertOrderRequest.input('orderNo', sql.Int, pendingOrder.orderNo);
        insertOrderRequest.input('customerID', sql.Int, pendingOrder.customerID);
        insertOrderRequest.input('customerOrderNo', sql.NVarChar, pendingOrder.customerOrderNo);
        insertOrderRequest.input('orderLineNo', sql.Int, pendingOrder.orderLineNo);
        insertOrderRequest.input('orderPrice', sql.Float, pendingOrder.orderPrice);
        insertOrderRequest.input('orderQuantity', sql.Int, pendingOrder.orderQuantity);
        insertOrderRequest.input('orderTypeID', sql.Int, pendingOrder.orderTypeID);
        insertOrderRequest.input('orderDate', sql.Date, pendingOrder.orderDate);
        insertOrderRequest.input('customerProductRevision', sql.NVarChar, pendingOrder.customerProductRevision);
        insertOrderRequest.input('customerProductCode', sql.NVarChar, pendingOrder.customerProductCode);
        insertOrderRequest.input('deliveryAddressID', sql.Int, pendingOrder.deliveryAddressID);
        insertOrderRequest.input('dueDate', sql.Date, pendingOrder.dueDate);
        
        const insertResult = await insertOrderRequest.query(insertOrderQuery);
        orderId = insertResult.recordset[0].ID;
        console.log('New order created, generated orderId:', orderId);
      }
      
      // 4. Now that we have the orderId, add a record to the orderPrescriptions table
      let productId = libalProductID;
      console.log('Initial productId from request:', productId);
      
      // First try: If no explicit libalProductID was provided, try to get it from the option if available
      if (!productId && pendingOrder.useOptionID) {
        console.log('No productId provided, trying to get from option with ID:', pendingOrder.useOptionID);
        // Query to get the productID from the option
        const getProductIdQuery = `
          SELECT productID 
          FROM [LIBALSYS_NEW].[db_accessadmin].[Options] 
          WHERE ID = @optionId
        `;
        
        const getProductIdRequest = new sql.Request(transaction);
        getProductIdRequest.input('optionId', sql.Int, pendingOrder.useOptionID);
        const productIdResult = await getProductIdRequest.query(getProductIdQuery);
        
        console.log('Product ID query result from Options:', productIdResult.recordset);
        
        if (productIdResult.recordset.length > 0) {
          productId = productIdResult.recordset[0].productID;
          console.log('Found productId from option:', productId);
        } else {
          console.log('No product found in Options table for optionId:', pendingOrder.useOptionID);
        }
      }
      
      // Second try: If still no productId, look it up in the ProductList table using customerProductCode
      if (!productId && pendingOrder.customerProductCode) {
        console.log('Looking up product ID from ProductList using customerProductCode:', pendingOrder.customerProductCode);
        
        const getProductFromCodeQuery = `
          SELECT libalProductID
          FROM [LIBALSYS_NEW].[db_accessadmin].[ProductList]
          WHERE customerProductCode = @customerProductCode
        `;
        
        const getProductFromCodeRequest = new sql.Request(transaction);
        getProductFromCodeRequest.input('customerProductCode', sql.NVarChar, pendingOrder.customerProductCode);
        
        try {
          const productFromCodeResult = await getProductFromCodeRequest.query(getProductFromCodeQuery);
          console.log('Product lookup result from ProductList:', productFromCodeResult.recordset);
          
          if (productFromCodeResult.recordset.length > 0) {
            productId = productFromCodeResult.recordset[0].libalProductID;
            console.log('Found productId from ProductList:', productId);
          } else {
            console.log('No matching product found in ProductList for customerProductCode:', pendingOrder.customerProductCode);
          }
        } catch (lookupError) {
          console.error('Error looking up product from ProductList:', lookupError.message);
        }
      }
      
      console.log('Final productId to use:', productId);
      
      // Only insert into orderPrescriptions if we have a valid productId
      if (productId) {
        console.log('Inserting into orderPrescriptions with orderID:', orderId, 'and productId:', productId);
        const insertOrderPrescriptionQuery = `
          INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[orderPrescriptions] (
            orderID, libalProductID, Active, createdDate, createdBy
          )
          VALUES (
            @orderID, @libalProductID, 1, GETDATE(), @createdBy
          )
        `;
        
        const insertOrderPrescriptionRequest = new sql.Request(transaction);
        insertOrderPrescriptionRequest.input('orderID', sql.Int, orderId);
        insertOrderPrescriptionRequest.input('libalProductID', sql.Int, productId);
        insertOrderPrescriptionRequest.input('createdBy', sql.Int, createdBy);
        
        try {
          await insertOrderPrescriptionRequest.query(insertOrderPrescriptionQuery);
          console.log('Successfully inserted record into orderPrescriptions');
        } catch (prescriptionError) {
          console.error('Error inserting into orderPrescriptions:', prescriptionError);
          console.error('SQL parameters:', { orderID: orderId, libalProductID: productId, createdBy });
          throw prescriptionError; // Re-throw to rollback transaction
        }
      } else {
        console.log('No valid productId found, skipping orderPrescriptions insert');
      }
      
      // 5. Optionally, update the status of the pending order (e.g., mark as handled)
      const updatePendingOrderQuery = `
        UPDATE [LIBALSYS_NEW].[db_accessadmin].[PendingOrders]
        SET Active = 0,
            updateDate = GETDATE()
        WHERE ID = @id
      `;
      
      console.log('Deactivating pending order');
      const updatePendingOrderRequest = new sql.Request(transaction);
      updatePendingOrderRequest.input('id', sql.Int, parsedId);
      await updatePendingOrderRequest.query(updatePendingOrderQuery);
      console.log('Pending order deactivated');
      
      // Commit the transaction
      await transaction.commit();
      console.log('Transaction committed successfully');
      
      // Try to verify the prescription was created
      try {
        const verifyPrescriptionQuery = `
          SELECT COUNT(*) AS count FROM [LIBALSYS_NEW].[db_accessadmin].[orderPrescriptions] 
          WHERE orderID = @orderID
        `;
        const verifyRequest = new sql.Request(pool);
        verifyRequest.input('orderID', sql.Int, orderId);
        const verifyResult = await verifyRequest.query(verifyPrescriptionQuery);
        console.log('Verification query result:', verifyResult.recordset);
        console.log('Number of prescription records found:', verifyResult.recordset[0].count);
      } catch (verifyError) {
        console.log('Verification query failed, but transaction was committed:', verifyError.message);
      }
      
      console.log('=== ORDER CONFIRMATION COMPLETED SUCCESSFULLY ===');
      res.json({ 
        message: 'Order confirmed successfully',
        orderNo: pendingOrder.orderNo,
        orderID: orderId,
        orderPrescriptionCreated: !!productId,
        debug: {
          pendingOrderId: parsedId,
          orderId: orderId,
          productId: productId,
          useOptionID: pendingOrder.useOptionID
        }
      });
      
    } catch (error) {
      // Rollback the transaction on error
      console.error('Error in transaction, rolling back:', error);
      await transaction.rollback();
      console.log('Transaction rolled back');
      throw error;
    }
  } catch (err) {
    console.error('Error confirming order:', err);
    console.error('Stack trace:', err.stack);
    res.status(500).json({ 
      error: 'Failed to confirm order', 
      details: err.message,
      stack: err.stack
    });
  }
});

// ==============================================
// Options Routes for Pending Orders
// ==============================================

// Update an option
router.put('/options/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const parsedId = parseInt(id, 10);

    if (isNaN(parsedId)) {
      return res.status(400).json({ error: 'Invalid option ID format' });
    }

    const {
      customerID,
      productID,
      estimateAnnualUsage,
      minOrderQuantity,
      minStockQuantity,
      proposedRevision,
      unitPrice,
      devCode,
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
    if (customerID !== undefined) { setClauses.push('[customerID] = @customerID'); request.input('customerID', sql.Int, customerID); }
    if (productID !== undefined) { setClauses.push('[productID] = @productID'); request.input('productID', sql.Int, productID); }
    if (estimateAnnualUsage !== undefined) { setClauses.push('[estimateAnnualUsage] = @estimateAnnualUsage'); request.input('estimateAnnualUsage', sql.Int, estimateAnnualUsage); }
    if (minOrderQuantity !== undefined) { setClauses.push('[minOrderQuantity] = @minOrderQuantity'); request.input('minOrderQuantity', sql.Int, minOrderQuantity); }
    if (minStockQuantity !== undefined) { setClauses.push('[minStockQuantity] = @minStockQuantity'); request.input('minStockQuantity', sql.Int, minStockQuantity); }
    if (proposedRevision !== undefined) { setClauses.push('[proposedRevision] = @proposedRevision'); request.input('proposedRevision', sql.NVarChar, proposedRevision); }
    if (unitPrice !== undefined) { setClauses.push('[unitPrice] = @unitPrice'); request.input('unitPrice', sql.Float, unitPrice); }
    if (devCode !== undefined) { setClauses.push('[devCode] = @devCode'); request.input('devCode', sql.NVarChar, devCode); }
    if (Active !== undefined) { setClauses.push('[Active] = @Active'); request.input('Active', sql.Int, Active); }
    if (updateBy !== undefined) { setClauses.push('[updateBy] = @updateBy'); request.input('updateBy', sql.Int, updateBy); }

    // Always update the updateDate field
    setClauses.push('[updateDate] = GETDATE()');

    if (setClauses.length <= 1) { // Only updateDate is present
      return res.status(400).json({ error: 'No valid update fields provided' });
    }

    const query = `
      UPDATE [LIBALSYS_NEW].[db_accessadmin].[Options]
      SET ${setClauses.join(', ')}
      WHERE ID = @id
    `;

    const result = await request.query(query);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Option not found' });
    }

    res.json({ 
      message: 'Option updated successfully',
      optionID: parsedId
    });
  } catch (err) {
    console.error('----------------------------------------');
    console.error('ERROR UPDATING OPTION (ID: ', parsedId, '):');
    console.error('Timestamp:', new Date().toISOString());
    console.error('Request Body:', req.body);
    console.error('Error Details:', err);
    console.error('----------------------------------------');
    console.error('Error updating option:', err);
    // Provide more specific error message if possible
    if (err.message.includes('FOREIGN KEY constraint')) {
      return res.status(400).json({ 
        error: 'Failed to update option: Invalid reference ID provided.', 
        details: err.message 
      });
    }
    res.status(500).json({ 
      error: 'Failed to update option', 
      details: err.message 
    });
  }
});

// Get an option by ID
router.get('/options/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const parsedId = parseInt(id, 10);

    if (isNaN(parsedId)) {
      return res.status(400).json({ error: 'Invalid option ID format' });
    }

    await pool.connect();

    const query = `
      SELECT *
      FROM [LIBALSYS_NEW].[db_accessadmin].[Options]
      WHERE ID = @id
    `;

    const result = await pool.request()
      .input('id', sql.Int, parsedId)
      .query(query);

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Option not found' });
    }

    res.json(result.recordset[0]);
  } catch (err) {
    console.error('Error fetching option:', err);
    res.status(500).json({ error: 'Failed to fetch option', details: err.message });
  }
});

// ==============================================
// Pending Order Offer Routes
// ==============================================

// Ensure PendingOrderOffers table exists
router.get('/offers/ensure-table', async (req, res) => {
  try {
    await pool.connect();
    
    // Create the PendingOrderOffers table if it doesn't exist
    await pool.request().query(`
      IF NOT EXISTS (SELECT * FROM sys.objects 
                     WHERE object_id = OBJECT_ID(N'[LIBALSYS_NEW].[db_accessadmin].[PendingOrderOffers]') 
                     AND type in (N'U'))
      BEGIN
        CREATE TABLE [LIBALSYS_NEW].[db_accessadmin].[PendingOrderOffers] (
          [ID] INT IDENTITY(1,1) PRIMARY KEY,
          [pendingOrderID] INT NOT NULL,
          [offerPrice] FLOAT,
          [offerQuantity] INT,
          [offerDueDate] DATE,
          [offerRevision] NVARCHAR(255),
          [isAccepted] BIT DEFAULT 0,
          [offerDate] DATETIME DEFAULT GETDATE(),
          [sentBy] INT,
          [emailSent] BIT DEFAULT 0,
          [notes] NVARCHAR(MAX),
          CONSTRAINT FK_PendingOrderOffers_PendingOrders 
            FOREIGN KEY ([pendingOrderID]) 
            REFERENCES [LIBALSYS_NEW].[db_accessadmin].[PendingOrders]([ID])
        )
      END
    `);
    
    res.json({ message: 'PendingOrderOffers table verified/created successfully' });
  } catch (err) {
    console.error('Error ensuring PendingOrderOffers table exists:', err);
    res.status(500).json({ error: 'Failed to verify/create PendingOrderOffers table', details: err.message });
  }
});

// Create a new offer for a pending order
router.post('/:id/offers', async (req, res) => {
  try {
    const { id } = req.params;
    const parsedId = parseInt(id, 10);

    if (isNaN(parsedId)) {
      return res.status(400).json({ error: 'Invalid pending order ID format' });
    }

    // Extract offer data from request body
    const {
      offerPrice,
      offerQuantity,
      offerDueDate,
      offerRevision,
      isAccepted,
      sentBy,
      notes
    } = req.body;

    // Validate required fields
    if (offerPrice === undefined && offerQuantity === undefined && 
        offerDueDate === undefined && offerRevision === undefined) {
      return res.status(400).json({ error: 'At least one offer field must be provided' });
    }

    await pool.connect();

    // First ensure the pending order exists
    const orderResult = await pool.request()
      .input('id', sql.Int, parsedId)
      .query(`
        SELECT ID FROM [LIBALSYS_NEW].[db_accessadmin].[PendingOrders]
        WHERE ID = @id
      `);

    if (orderResult.recordset.length === 0) {
      return res.status(404).json({ error: 'Pending order not found' });
    }

    // Ensure the PendingOrderOffers table exists
    await pool.request().query(`
      IF NOT EXISTS (SELECT * FROM sys.objects 
                     WHERE object_id = OBJECT_ID(N'[LIBALSYS_NEW].[db_accessadmin].[PendingOrderOffers]') 
                     AND type in (N'U'))
      BEGIN
        CREATE TABLE [LIBALSYS_NEW].[db_accessadmin].[PendingOrderOffers] (
          [ID] INT IDENTITY(1,1) PRIMARY KEY,
          [pendingOrderID] INT NOT NULL,
          [offerPrice] FLOAT,
          [offerQuantity] INT,
          [offerDueDate] DATE,
          [offerRevision] NVARCHAR(255),
          [isAccepted] BIT DEFAULT 0,
          [offerDate] DATETIME DEFAULT GETDATE(),
          [sentBy] INT,
          [emailSent] BIT DEFAULT 0,
          [notes] NVARCHAR(MAX),
          CONSTRAINT FK_PendingOrderOffers_PendingOrders 
            FOREIGN KEY ([pendingOrderID]) 
            REFERENCES [LIBALSYS_NEW].[db_accessadmin].[PendingOrders]([ID])
        )
      END
    `);

    // Insert the new offer
    const insertQuery = `
      INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[PendingOrderOffers]
        ([pendingOrderID], [offerPrice], [offerQuantity], [offerDueDate], 
         [offerRevision], [isAccepted], [sentBy], [emailSent], [notes])
      VALUES
        (@pendingOrderID, @offerPrice, @offerQuantity, @offerDueDate, 
         @offerRevision, @isAccepted, @sentBy, 1, @notes);
      
      SELECT SCOPE_IDENTITY() AS offerID;
    `;

    const request = pool.request()
      .input('pendingOrderID', sql.Int, parsedId)
      .input('offerPrice', sql.Float, offerPrice)
      .input('offerQuantity', sql.Int, offerQuantity)
      .input('sentBy', sql.Int, sentBy || null)
      .input('notes', sql.NVarChar, notes || null)
      .input('isAccepted', sql.Bit, isAccepted ? 1 : 0);

    // Handle date conversion if provided
    if (offerDueDate) {
      const parsedDate = new Date(offerDueDate);
      if (!isNaN(parsedDate.getTime())) {
        request.input('offerDueDate', sql.Date, parsedDate);
      } else {
        request.input('offerDueDate', sql.Date, null);
      }
    } else {
      request.input('offerDueDate', sql.Date, null);
    }

    // Handle optional revision
    request.input('offerRevision', sql.NVarChar, offerRevision || null);

    const result = await request.query(insertQuery);
    const offerID = result.recordset[0].offerID;

    res.status(201).json({
      message: 'Offer created successfully',
      offerID: offerID
    });
  } catch (err) {
    console.error('Error creating pending order offer:', err);
    res.status(500).json({ error: 'Failed to create pending order offer', details: err.message });
  }
});

// Get all offers for a pending order
router.get('/:id/offers', async (req, res) => {
  try {
    const { id } = req.params;
    const parsedId = parseInt(id, 10);

    if (isNaN(parsedId)) {
      return res.status(400).json({ error: 'Invalid pending order ID format' });
    }

    await pool.connect();

    // Check if the PendingOrderOffers table exists
    const tableExistsResult = await pool.request().query(`
      SELECT OBJECT_ID(N'[LIBALSYS_NEW].[db_accessadmin].[PendingOrderOffers]') as TableExists
    `);

    if (!tableExistsResult.recordset[0].TableExists) {
      // If table doesn't exist, return empty array
      return res.json({ offers: [] });
    }

    // Get offers for the pending order, ordered by newest first
    const query = `
      SELECT [ID], [offerPrice], [offerQuantity], [offerDueDate], 
             [offerRevision], [isAccepted], [offerDate], [sentBy],
             [emailSent], [notes]
      FROM [LIBALSYS_NEW].[db_accessadmin].[PendingOrderOffers]
      WHERE [pendingOrderID] = @id
      ORDER BY [offerDate] DESC
    `;

    const result = await pool.request()
      .input('id', sql.Int, parsedId)
      .query(query);

    res.json({ offers: result.recordset });
  } catch (err) {
    console.error('Error fetching pending order offers:', err);
    res.status(500).json({ error: 'Failed to fetch pending order offers', details: err.message });
  }
});

// Update an offer (e.g., mark as accepted)
router.put('/:orderId/offers/:offerId', async (req, res) => {
  try {
    const { orderId, offerId } = req.params;
    const parsedOrderId = parseInt(orderId, 10);
    const parsedOfferId = parseInt(offerId, 10);

    if (isNaN(parsedOrderId) || isNaN(parsedOfferId)) {
      return res.status(400).json({ error: 'Invalid ID format' });
    }

    const { isAccepted, notes } = req.body;

    if (isAccepted === undefined && notes === undefined) {
      return res.status(400).json({ error: 'No update data provided' });
    }

    await pool.connect();

    // Build SET clause dynamically
    const setClauses = [];
    const request = pool.request()
      .input('orderId', sql.Int, parsedOrderId)
      .input('offerId', sql.Int, parsedOfferId);

    if (isAccepted !== undefined) {
      setClauses.push('[isAccepted] = @isAccepted');
      request.input('isAccepted', sql.Bit, isAccepted ? 1 : 0);
    }

    if (notes !== undefined) {
      setClauses.push('[notes] = @notes');
      request.input('notes', sql.NVarChar, notes);
    }

    if (setClauses.length === 0) {
      return res.status(400).json({ error: 'No valid update fields provided' });
    }

    const query = `
      UPDATE [LIBALSYS_NEW].[db_accessadmin].[PendingOrderOffers]
      SET ${setClauses.join(', ')}
      WHERE [ID] = @offerId AND [pendingOrderID] = @orderId
    `;

    const result = await request.query(query);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Offer not found or does not belong to the specified order' });
    }

    res.json({ message: 'Offer updated successfully' });
  } catch (err) {
    console.error('Error updating pending order offer:', err);
    res.status(500).json({ error: 'Failed to update pending order offer', details: err.message });
  }
});

export default router; 