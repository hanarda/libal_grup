import express from 'express';
import { pool } from '../db/stajconfig.js';
import sql from 'mssql'; // Import sql object for types

const router = express.Router();

// Define valid sortable columns to prevent SQL injection in ORDER BY
const validSortColumns = {
  ID: 'o.[ID]',
  orderNo: 'o.[orderNo]',
  customerID: 'o.[customerID]',
  customerTitle: 'c.[customerTitle]',
  customerOrderNo: 'o.[customerOrderNo]',
  orderLineNo: 'o.[orderLineNo]',
  orderPrice: 'o.[orderPrice]',
  orderQuantity: 'o.[orderQuantity]',
  orderTypeID: 'o.[orderTypeID]',
  orderDate: 'o.[orderDate]',
  customerProductRevision: 'o.[customerProductRevision]',
  customerProductCode: 'o.[customerProductCode]',
  deliveryAddressID: 'o.[deliveryAddressID]',
  dueDate: 'o.[dueDate]',
  Active: 'o.[Active]',
  createdDate: 'o.[createdDate]',
  updateDate: 'o.[updateDate]',
};

// ==============================================
// Order Routes
// ==============================================

// Get all orders with pagination, sorting, and filtering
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
        if (validSortColumns[columnName] || columnName === 'id') { // Allow 'id' for 'ID' filter
           columnFilters[columnName === 'id' ? 'ID' : columnName] = req.query[key];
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
    let whereClauses = [];
    let counter = 1; // For unique parameter names

    // Global Search Term
    if (searchTerm) {
      const searchFields = ['o.[orderNo]', 'c.[customerTitle]', 'o.[customerOrderNo]', 'o.[customerProductCode]'];
      const searchConditions = searchFields.map(field => `${field} LIKE @searchTermParam`);
      whereClauses.push(`(${searchConditions.join(' OR ')})`);
      request.input('searchTermParam', sql.NVarChar, `%${searchTerm}%`);
    }

    // Column Filters
    Object.entries(columnFilters).forEach(([column, value]) => {
        const paramName = `colFilter_${counter++}`;
        const dbColumn = validSortColumns[column]; // Get the actual DB column name

        if (column === 'Active') {
            // Assuming 'Active' filter values are '1' or '0'
            whereClauses.push(`${dbColumn} = @${paramName}`);
            request.input(paramName, sql.Int, parseInt(value));
        } else if (dbColumn) {
            whereClauses.push(`${dbColumn} LIKE @${paramName}`);
            request.input(paramName, sql.NVarChar, `%${value}%`);
        }
    });

    // Date Range Filters
    Object.entries(dateRangeFilters).forEach(([column, range]) => {
        const dbColumn = validSortColumns[column];
        if (!dbColumn) return; // Skip if column is not valid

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

    // --- Main Query (Fetch paginated data) ---
    const dataQuery = `
      SELECT
        o.[ID], o.[orderNo], o.[customerID], c.[customerTitle], o.[customerOrderNo],
        o.[orderLineNo], o.[orderPrice], o.[orderQuantity], o.[orderTypeID], o.[orderDate],
        o.[customerProductRevision], o.[customerProductCode], o.[deliveryAddressID], o.[dueDate],
        o.[useOptionID], o.[usePrescriptionID], o.[Active], o.[orderMetaData], o.[devCode],
        o.[createdDate], o.[updateBy], o.[updateDate], o.[libalNetsisOrderNo], o.[bondedOrderID]
      FROM [LIBALSYS_NEW].[db_accessadmin].[Orders] AS o
      LEFT JOIN [LIBALSYS_NEW].[db_accessadmin].[Customers] AS c ON o.customerID = c.ID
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
         if (column === 'Active') {
            countRequest.input(paramName, sql.Int, parseInt(value));
        } else {
            countRequest.input(paramName, sql.NVarChar, `%${value}%`);
        }
    });
    Object.entries(dateRangeFilters).forEach(([column, range]) => {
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
      SELECT COUNT(*) AS totalCount
      FROM [LIBALSYS_NEW].[db_accessadmin].[Orders] AS o
      LEFT JOIN [LIBALSYS_NEW].[db_accessadmin].[Customers] AS c ON o.customerID = c.ID
      ${whereCondition};
    `;

    const countResult = await countRequest.query(countQuery);
    const totalCount = countResult.recordset[0].totalCount;

    res.json({
      orders: dataResult.recordset,
      totalCount: totalCount,
      page: page,
      limit: limit,
      totalPages: Math.ceil(totalCount / limit)
    });

  } catch (err) {
    console.error('Error fetching orders:', err);
    res.status(500).json({ error: 'Failed to fetch orders', details: err.message });
  }
});

// Get an order by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const parsedId = parseInt(id, 10);
    
    if (isNaN(parsedId)) {
      return res.status(400).json({ error: 'Invalid order ID format' });
    }
    
    await pool.connect();
    
    const query = `
      SELECT 
        [ID],
        [orderNo],
        [customerID],
        [customerOrderNo],
        [orderLineNo],
        [orderPrice],
        [orderQuantity],
        [orderTypeID],
        [orderDate],
        [customerProductRevision],
        [customerProductCode],
        [deliveryAddressID],
        [dueDate],
        [useOptionID],
        [usePrescriptionID],
        [Active],
        [orderMetaData],
        [devCode],
        [createdDate],
        [updateBy],
        [updateDate],
        [libalNetsisOrderNo],
        [bondedOrderID]
      FROM [LIBALSYS_NEW].[db_accessadmin].[Orders]
      WHERE ID = @id
    `;
    
    const result = await pool.request()
      .input('id', sql.Int, parsedId)
      .query(query);
    
    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    res.json(result.recordset[0]);
  } catch (err) {
    console.error('Error fetching order:', err);
    res.status(500).json({ error: 'Failed to fetch order', details: err.message });
  }
});

// Create a new order
router.post('/', async (req, res) => {
  try {
    const { 
      customerID,
      deliveryAddressID,
      orderTypeID,
      customerOrderNo,
      orderDate,
      Active = 1,
      orderRows
    } = req.body;
    
    // Validate required fields
    if (!customerID || !deliveryAddressID || !orderTypeID || !customerOrderNo || !orderRows || !Array.isArray(orderRows) || orderRows.length === 0) {
      return res.status(400).json({ error: 'Missing required fields or invalid order rows' });
    }
    
    await pool.connect();
    
    // Start a transaction
    const transaction = new sql.Transaction(pool);
    await transaction.begin();
    
    try {
      // Get the maximum orderNo from the Orders table
      const maxOrderNoRequest = new sql.Request(transaction);
      const maxOrderNoResult = await maxOrderNoRequest.query(`
        SELECT MAX([orderNo]) as maxOrderNo
        FROM [LIBALSYS_NEW].[db_accessadmin].[Orders] 
      `);
      const newOrderNo = (maxOrderNoResult.recordset[0].maxOrderNo || 0) + 1;

      // For each order row, create records in both PendingOrders and Orders tables
      for (const row of orderRows) {
        // --- Insert into PendingOrders ---
        const pendingOrderQuery = `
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
        
        const pendingOrderRequest = new sql.Request(transaction);
        pendingOrderRequest.input('orderNo', sql.Int, newOrderNo);
        pendingOrderRequest.input('customerID', sql.Int, customerID);
        pendingOrderRequest.input('deliveryAddressID', sql.Int, deliveryAddressID);
        pendingOrderRequest.input('orderTypeID', sql.Int, orderTypeID);
        pendingOrderRequest.input('customerOrderNo', sql.NVarChar, customerOrderNo);
        pendingOrderRequest.input('orderLineNo', sql.Int, row.orderLineNo);
        pendingOrderRequest.input('orderPrice', sql.Float, row.orderPrice);
        pendingOrderRequest.input('orderQuantity', sql.Int, row.orderQuantity);
        pendingOrderRequest.input('orderDate', sql.Date, orderDate || new Date());
        pendingOrderRequest.input('customerProductRevision', sql.NVarChar, row.revision === '' || row.revision === null || row.revision === undefined ? null : row.revision);
        pendingOrderRequest.input('customerProductCode', sql.NVarChar, row.customerProductCode);
        pendingOrderRequest.input('dueDate', sql.Date, row.deliveryDate);
        pendingOrderRequest.input('Active', sql.Int, Active);
        
        await pendingOrderRequest.query(pendingOrderQuery);

        // --- Insert into Orders ---
        const orderQuery = `
          INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[Orders] (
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
            -- Add other relevant fields from Orders schema if needed, ensuring they are available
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
            0, -- Hardcode Active to 0 for Orders table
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
        orderRequest.input('orderDate', sql.Date, orderDate || new Date());
        orderRequest.input('customerProductRevision', sql.NVarChar, row.revision === '' || row.revision === null || row.revision === undefined ? null : row.revision);
        orderRequest.input('customerProductCode', sql.NVarChar, row.customerProductCode);
        orderRequest.input('dueDate', sql.Date, row.deliveryDate);

        await orderRequest.query(orderQuery);
      }
      
      // Commit the transaction
      await transaction.commit();
      
      res.status(201).json({
        message: 'Order(s) created successfully in Orders and PendingOrders', // Updated message
        orderNo: newOrderNo
      });
    } catch (error) {
      // Rollback the transaction on error
      await transaction.rollback();
      throw error;
    }
  } catch (err) {
    console.error('Error creating order:', err);
    res.status(500).json({ error: 'Failed to create order', details: err.message });
  }
});

// Update an order
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const parsedId = parseInt(id, 10);
    
    if (isNaN(parsedId)) {
      return res.status(400).json({ error: 'Invalid order ID format' });
    }
    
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
    } = req.body;
    
    // Ensure at least one field is being updated
    if (Object.keys(req.body).length === 0) {
      return res.status(400).json({ error: 'No update data provided' });
    }
    
    await pool.connect();
    
    // Start a transaction to update both Orders and PendingOrders tables
    const transaction = new sql.Transaction(pool);
    await transaction.begin();
    
    try {
      // First, get the orderNo of the order being updated
      const getOrderNoRequest = new sql.Request(transaction);
      getOrderNoRequest.input('id', sql.Int, parsedId);
      const orderNoResult = await getOrderNoRequest.query(`
        SELECT [orderNo] FROM [LIBALSYS_NEW].[db_accessadmin].[Orders]
        WHERE ID = @id
      `);
      
      if (orderNoResult.recordset.length === 0) {
        return res.status(404).json({ error: 'Order not found' });
      }
      
      const currentOrderNo = orderNoResult.recordset[0].orderNo;
      
      // Build SET clause dynamically for Orders table
      const setClauses = [];
      const ordersRequest = new sql.Request(transaction);
      ordersRequest.input('id', sql.Int, parsedId);
      
      if (orderNo !== undefined) {
        setClauses.push('[orderNo] = @orderNo');
        ordersRequest.input('orderNo', sql.Int, orderNo);
      }
      
      if (customerID !== undefined) {
        setClauses.push('[customerID] = @customerID');
        ordersRequest.input('customerID', sql.Int, customerID);
      }
      
      if (customerOrderNo !== undefined) {
        setClauses.push('[customerOrderNo] = @customerOrderNo');
        ordersRequest.input('customerOrderNo', sql.NVarChar, customerOrderNo);
      }
      
      if (orderLineNo !== undefined) {
        setClauses.push('[orderLineNo] = @orderLineNo');
        ordersRequest.input('orderLineNo', sql.Int, orderLineNo);
      }
      
      if (orderPrice !== undefined) {
        setClauses.push('[orderPrice] = @orderPrice');
        ordersRequest.input('orderPrice', sql.Float, orderPrice);
      }
      
      if (orderQuantity !== undefined) {
        setClauses.push('[orderQuantity] = @orderQuantity');
        ordersRequest.input('orderQuantity', sql.Int, orderQuantity);
      }
      
      if (orderTypeID !== undefined) {
        setClauses.push('[orderTypeID] = @orderTypeID');
        ordersRequest.input('orderTypeID', sql.Int, orderTypeID);
      }
      
      if (orderDate !== undefined) {
        if (orderDate === null) {
          setClauses.push('[orderDate] = NULL');
        } else {
          const parsedOrderDate = new Date(orderDate);
          if (isNaN(parsedOrderDate.getTime())) {
            return res.status(400).json({ error: 'Invalid order date format' });
          }
          setClauses.push('[orderDate] = @orderDate');
          ordersRequest.input('orderDate', sql.Date, parsedOrderDate);
        }
      }
      
      if (customerProductRevision !== undefined) {
        setClauses.push('[customerProductRevision] = @customerProductRevision');
        ordersRequest.input('customerProductRevision', sql.NVarChar, customerProductRevision);
      }
      
      if (customerProductCode !== undefined) {
        setClauses.push('[customerProductCode] = @customerProductCode');
        ordersRequest.input('customerProductCode', sql.NVarChar, customerProductCode);
      }
      
      if (deliveryAddressID !== undefined) {
        setClauses.push('[deliveryAddressID] = @deliveryAddressID');
        ordersRequest.input('deliveryAddressID', sql.Int, deliveryAddressID);
      }
      
      if (dueDate !== undefined) {
        if (dueDate === null) {
          setClauses.push('[dueDate] = NULL');
        } else {
          const parsedDueDate = new Date(dueDate);
          if (isNaN(parsedDueDate.getTime())) {
            return res.status(400).json({ error: 'Invalid due date format' });
          }
          setClauses.push('[dueDate] = @dueDate');
          ordersRequest.input('dueDate', sql.Date, parsedDueDate);
        }
      }
      
      if (useOptionID !== undefined) {
        setClauses.push('[useOptionID] = @useOptionID');
        ordersRequest.input('useOptionID', sql.Int, useOptionID);
      }
      
      if (usePrescriptionID !== undefined) {
        setClauses.push('[usePrescriptionID] = @usePrescriptionID');
        ordersRequest.input('usePrescriptionID', sql.Int, usePrescriptionID);
      }
      
      if (Active !== undefined) {
        setClauses.push('[Active] = @Active');
        ordersRequest.input('Active', sql.Int, Active);
      }
      
      if (orderMetaData !== undefined) {
        setClauses.push('[orderMetaData] = @orderMetaData');
        ordersRequest.input('orderMetaData', sql.NVarChar, orderMetaData);
      }
      
      if (devCode !== undefined) {
        setClauses.push('[devCode] = @devCode');
        ordersRequest.input('devCode', sql.NVarChar, devCode);
      }
      
      if (libalNetsisOrderNo !== undefined) {
        setClauses.push('[libalNetsisOrderNo] = @libalNetsisOrderNo');
        ordersRequest.input('libalNetsisOrderNo', sql.NVarChar, libalNetsisOrderNo);
      }
      
      if (bondedOrderID !== undefined) {
        setClauses.push('[bondedOrderID] = @bondedOrderID');
        ordersRequest.input('bondedOrderID', sql.Int, bondedOrderID);
      }
      
      if (updateBy !== undefined) {
        setClauses.push('[updateBy] = @updateBy');
        ordersRequest.input('updateBy', sql.Int, updateBy);
      }
      
      // Always update the updateDate field
      setClauses.push('[updateDate] = GETDATE()');
      
      if (setClauses.length === 0) {
        return res.status(400).json({ error: 'No valid update fields provided' });
      }
      
      // Update Orders table
      const ordersQuery = `
        UPDATE [LIBALSYS_NEW].[db_accessadmin].[Orders]
        SET ${setClauses.join(', ')}
        WHERE ID = @id
      `;
      
      const ordersResult = await ordersRequest.query(ordersQuery);
      
      if (ordersResult.rowsAffected[0] === 0) {
        throw new Error('Order not found');
      }
      
      // Now update PendingOrders table with same orderNo
      const pendingOrdersRequest = new sql.Request(transaction);
      pendingOrdersRequest.input('orderNo', sql.Int, currentOrderNo);
      
      // Reuse the same SET clauses for PendingOrders
      // Copy all parameters from ordersRequest
      for (const paramName in ordersRequest.parameters) {
        if (paramName !== 'id') { // Don't copy the ID parameter
          pendingOrdersRequest.parameters[paramName] = ordersRequest.parameters[paramName];
        }
      }
      
      const pendingOrdersQuery = `
        UPDATE [LIBALSYS_NEW].[db_accessadmin].[PendingOrders]
        SET ${setClauses.join(', ')}
        WHERE [orderNo] = @orderNo
      `;
      
      const pendingOrdersResult = await pendingOrdersRequest.query(pendingOrdersQuery);
      
      // Commit the transaction
      await transaction.commit();
      
      res.json({ 
        message: 'Order updated successfully',
        pendingOrdersUpdated: pendingOrdersResult.rowsAffected[0] 
      });
    } catch (error) {
      // Rollback the transaction on error
      await transaction.rollback();
      throw error;
    }
  } catch (err) {
    console.error('Error updating order:', err);
    res.status(500).json({ error: 'Failed to update order', details: err.message });
  }
});

// Delete an order
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const parsedId = parseInt(id, 10);
    
    if (isNaN(parsedId)) {
      return res.status(400).json({ error: 'Invalid order ID format' });
    }
    
    await pool.connect();
    
    const query = `
      DELETE FROM [LIBALSYS_NEW].[db_accessadmin].[Orders]
      WHERE ID = @id
    `;
    
    const result = await pool.request()
      .input('id', sql.Int, parsedId)
      .query(query);
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    res.json({ message: 'Order deleted successfully' });
  } catch (err) {
    console.error('Error deleting order:', err);
    res.status(500).json({ error: 'Failed to delete order', details: err.message });
  }
});

// Get order types for a customer
router.get('/customers/:customerId/order-types', async (req, res) => {
  try {
    const { customerId } = req.params;
    const parsedCustomerId = parseInt(customerId, 10);
    
    if (isNaN(parsedCustomerId)) {
      return res.status(400).json({ error: 'Invalid customer ID format' });
    }
    
    await pool.connect();
    
    const query = `
      SELECT 
        [ID],
        [CustomerOrderType],
        [OrderType],
        [CustomerID],
        [Active]
      FROM [LIBALSYS_NEW].[db_accessadmin].[OrderTypes]
      WHERE [CustomerID] = @customerId
      AND [Active] = 1
      ORDER BY [CustomerOrderType]
    `;
    
    const result = await pool.request()
      .input('customerId', sql.Int, parsedCustomerId)
      .query(query);
    
    res.json(result.recordset);
  } catch (err) {
    console.error('Error fetching order types:', err);
    res.status(500).json({ error: 'Failed to fetch order types', details: err.message });
  }
});

// Create a bonded order
router.post('/bonded', async (req, res) => {
  try {
    const { 
      parentOrderID,
      increaseType,
      customerID,
      deliveryAddressID,
      orderTypeID, // This is now the special type (1 for fire, 2 for stock)
      customerOrderNo,
      orderLineNo,
      orderPrice,
      orderQuantity,
      customerProductRevision,
      customerProductCode,
      dueDate,
      mainOrderID,
      Active = 1
    } = req.body;
    
    // Validate required fields
    if (!customerID || !deliveryAddressID || !orderTypeID || !customerOrderNo || !mainOrderID) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    await pool.connect();
    
    // Start a transaction
    const transaction = new sql.Transaction(pool);
    await transaction.begin();
    
    try {
      // Get the maximum orderNo
      const maxOrderNoRequest = new sql.Request(transaction);
      const maxOrderNoResult = await maxOrderNoRequest.query(`
        SELECT MAX([orderNo]) as maxOrderNo
        FROM [LIBALSYS_NEW].[db_accessadmin].[BondedOrders]
      `);
      const newOrderNo = (maxOrderNoResult.recordset[0].maxOrderNo || 0) + 1;

      // Create the bonded order record
      const bondedOrderQuery = `
        INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[BondedOrders] (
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
          [MainOrderID],
          [Active],
          [createdDate],
          [updateDate]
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
          GETDATE(),
          @customerProductRevision,
          @customerProductCode,
          @dueDate,
          @mainOrderID,
          @Active,
          GETDATE(),
          GETDATE()
        );
        SELECT SCOPE_IDENTITY() AS ID;
      `;
      
      const bondedOrderRequest = new sql.Request(transaction);
      bondedOrderRequest.input('orderNo', sql.Int, newOrderNo);
      bondedOrderRequest.input('customerID', sql.Int, customerID);
      bondedOrderRequest.input('deliveryAddressID', sql.Int, deliveryAddressID);
      bondedOrderRequest.input('orderTypeID', sql.Int, orderTypeID);
      bondedOrderRequest.input('customerOrderNo', sql.NVarChar, customerOrderNo);
      bondedOrderRequest.input('orderLineNo', sql.Int, orderLineNo);
      bondedOrderRequest.input('orderPrice', sql.Float, orderPrice);
      bondedOrderRequest.input('orderQuantity', sql.Int, orderQuantity);
      bondedOrderRequest.input('customerProductRevision', sql.NVarChar, customerProductRevision);
      bondedOrderRequest.input('customerProductCode', sql.NVarChar, customerProductCode);
      bondedOrderRequest.input('dueDate', sql.Date, dueDate);
      bondedOrderRequest.input('mainOrderID', sql.Int, mainOrderID);
      bondedOrderRequest.input('Active', sql.Int, Active);
      
      const bondedOrderResult = await bondedOrderRequest.query(bondedOrderQuery);
      const bondedOrderID = bondedOrderResult.recordset[0].ID;
      
      // Commit the transaction
      await transaction.commit();
      
      res.status(201).json({
        message: 'Bonded order created successfully',
        orderNo: newOrderNo,
        bondedOrderID: bondedOrderID
      });
    } catch (error) {
      // Rollback the transaction on error
      await transaction.rollback();
      throw error;
    }
  } catch (err) {
    console.error('Error creating bonded order:', err);
    res.status(500).json({ error: 'Failed to create bonded order', details: err.message });
  }
});

// Get bonded orders for a main order
router.get('/bonded/:mainOrderId', async (req, res) => {
  try {
    const { mainOrderId } = req.params;
    const parsedId = parseInt(mainOrderId, 10);
    
    if (isNaN(parsedId)) {
      return res.status(400).json({ error: 'Invalid main order ID format' });
    }
    
    await pool.connect();
    
    const query = `
      SELECT 
        [ID],
        [orderNo],
        [customerID],
        [customerOrderNo],
        [orderLineNo],
        [orderPrice],
        [orderQuantity],
        [orderTypeID],
        [orderDate],
        [customerProductRevision],
        [customerProductCode],
        [deliveryAddressID],
        [dueDate],
        [useOptionID],
        [usePrescriptionID],
        [Active],
        [orderMetaData],
        [devCode],
        [createdDate],
        [updateBy],
        [updateDate],
        [libalNetsisOrderNo],
        [MainOrderID]
      FROM [LIBALSYS_NEW].[db_accessadmin].[BondedOrders]
      WHERE [MainOrderID] = @mainOrderId
      ORDER BY [ID]
    `;
    
    const result = await pool.request()
      .input('mainOrderId', sql.Int, parsedId)
      .query(query);
    
    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'No bonded orders found for this main order' });
    }
    
    res.json(result.recordset);
  } catch (err) {
    console.error('Error fetching bonded orders:', err);
    res.status(500).json({ error: 'Failed to fetch bonded orders', details: err.message });
  }
});

// Search products by customer product code
router.get('/products/search', async (req, res) => {
  try {
    const { customerProductCode } = req.query;
    
    if (!customerProductCode) {
      return res.status(400).json({ error: 'Customer product code is required' });
    }
    
    await pool.connect();
    
    const query = `
      SELECT 
        [ID],
        [productName],
        [customerProductCode],
        [libalProductID]
      FROM [LIBALSYS_NEW].[db_accessadmin].[ProductList]
      WHERE [customerProductCode] = @customerProductCode
      AND [Active] = 1
    `;
    
    const result = await pool.request()
      .input('customerProductCode', sql.NVarChar, customerProductCode)
      .query(query);
    
    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    res.json(result.recordset[0]);
  } catch (err) {
    console.error('Error searching product:', err);
    res.status(500).json({ error: 'Failed to search product', details: err.message });
  }
});

// Get options for a customer and product
router.get('/options/:customerId/:productId', async (req, res) => {
  try {
    const { customerId, productId } = req.params;
    const parsedCustomerId = parseInt(customerId, 10);
    const parsedProductId = parseInt(productId, 10);
    
    console.log('Fetching options for:', { customerId, productId, parsedCustomerId, parsedProductId });
    
    if (isNaN(parsedCustomerId) || isNaN(parsedProductId)) {
      console.log('Invalid IDs provided:', { parsedCustomerId, parsedProductId });
      return res.status(400).json({ error: 'Invalid customer or product ID format' });
    }
    
    await pool.connect();
    
    const query = `
      SELECT 
        [ID],
        [customerID],
        [productID],
        [estimateAnnualUsage],
        [minOrderQuantity],
        [minStockQuantity],
        [proposedRevision],
        [unitPrice],
        [Active]
      FROM [LIBALSYS_NEW].[db_accessadmin].[Options]
      WHERE [customerID] = @customerId
      AND [productID] = @productId
      AND [Active] = 1
    `;
    
    console.log('Executing query with params:', { customerId: parsedCustomerId, productId: parsedProductId });
    
    const result = await pool.request()
      .input('customerId', sql.Int, parsedCustomerId)
      .input('productId', sql.Int, parsedProductId)
      .query(query);
    
    console.log('Query result:', result.recordset);
    
    if (result.recordset.length === 0) {
      console.log('No options found for this combination');
      return res.status(404).json({ error: 'No options found for this customer-product combination' });
    }
    
    res.json(result.recordset[0]);
  } catch (err) {
    console.error('Error fetching options:', err);
    res.status(500).json({ error: 'Failed to fetch options', details: err.message });
  }
});

export default router; 