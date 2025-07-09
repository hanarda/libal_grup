import express from 'express';
import { pool } from '../db/stajconfig.js';
import sql from 'mssql'; // Import sql object for types

const router = express.Router();

// Define valid sortable columns to prevent SQL injection in ORDER BY
const validSortColumns = {
  ID: 'wo.[ID]',
  OrderNumber: 'wo.[OrderNumber]',
  ProductCode: 'wo.[ProductCode]',
  CustomerProductCode: 'wo.[CustomerProductCode]',
  CustomerRevision: 'wo.[CustomerRevision]',
  OrderDate: 'wo.[OrderDate]',
  DeliveryDate: 'wo.[DeliveryDate]',
  Status: 'wo.[Status]'
};

// ==============================================
// Work Orders Routes
// ==============================================

// Get all work orders with pagination, sorting, and filtering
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
    ['OrderDate', 'DeliveryDate'].forEach(dateCol => {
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
      const searchFields = ['wo.[OrderNumber]', 'wo.[ProductCode]', 'wo.[CustomerProductCode]', 'wo.[Status]'];
      const searchConditions = searchFields.map(field => `CAST(${field} AS NVARCHAR(MAX)) LIKE @searchTermParam`);
      whereClauses.push(`(${searchConditions.join(' OR ')})`);
      request.input('searchTermParam', sql.NVarChar, `%${searchTerm}%`);
    }

    // Column Filters
    Object.entries(columnFilters).forEach(([column, value]) => {
        const paramName = `colFilter_${counter++}`;
        const dbColumn = validSortColumns[column]; // Get the actual DB column name

        if (column === 'Status') {
            whereClauses.push(`${dbColumn} LIKE @${paramName}`);
            request.input(paramName, sql.NVarChar, `%${value}%`);
        } else if (column === 'OrderNumber' || column === 'ProductCode') {
            // For numeric columns, check if the value is numeric
            if (!isNaN(value)) {
                whereClauses.push(`${dbColumn} = @${paramName}`);
                request.input(paramName, sql.Int, parseInt(value));
            } else {
                // If not numeric, treat as string search
                whereClauses.push(`CAST(${dbColumn} AS NVARCHAR(MAX)) LIKE @${paramName}`);
                request.input(paramName, sql.NVarChar, `%${value}%`);
            }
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
        wo.[ID], wo.[OrderNumber], wo.[ProductCode], wo.[CustomerProductCode],
        wo.[CustomerRevision], wo.[OrderDate], wo.[DeliveryDate], wo.[Status]
      FROM [LIBALSYS_NEW].[db_accessadmin].[WorkOrders] AS wo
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
        if (column === 'Status') {
            countRequest.input(paramName, sql.NVarChar, `%${value}%`);
        } else if (column === 'OrderNumber' || column === 'ProductCode') {
            if (!isNaN(value)) {
                countRequest.input(paramName, sql.Int, parseInt(value));
            } else {
                countRequest.input(paramName, sql.NVarChar, `%${value}%`);
            }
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
      FROM [LIBALSYS_NEW].[db_accessadmin].[WorkOrders] AS wo
      ${whereCondition};
    `;

    const countResult = await countRequest.query(countQuery);
    const totalCount = countResult.recordset[0].totalCount;

    res.json({
      workOrders: dataResult.recordset,
      totalCount: totalCount,
      page: page,
      limit: limit,
      totalPages: Math.ceil(totalCount / limit)
    });

  } catch (error) {
    console.error('Error fetching work orders:', error);
    res.status(500).json({ error: 'Failed to fetch work orders' });
  }
});

// Get a single work order by ID
router.get('/:id', async (req, res) => {
  try {
    await pool.connect();
    const request = pool.request();
    
    const { id } = req.params;
    request.input('id', sql.Int, id);

    const result = await request.query(`
      SELECT
        wo.[ID], wo.[OrderNumber], wo.[ProductCode], wo.[CustomerProductCode],
        wo.[CustomerRevision], wo.[OrderDate], wo.[DeliveryDate], wo.[Status]
      FROM [LIBALSYS_NEW].[db_accessadmin].[WorkOrders] AS wo
      WHERE wo.[ID] = @id
    `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Work order not found' });
    }

    res.json(result.recordset[0]);
  } catch (error) {
    console.error('Error fetching work order:', error);
    res.status(500).json({ error: 'Failed to fetch work order' });
  }
});

// Create a new work order
router.post('/', async (req, res) => {
  try {
    await pool.connect();
    const request = pool.request();

    const {
      OrderNumber,
      ProductCode,
      CustomerProductCode,
      CustomerRevision,
      OrderDate,
      DeliveryDate,
      Status
    } = req.body;

    request.input('OrderNumber', sql.Int, OrderNumber);
    request.input('ProductCode', sql.Int, ProductCode);
    request.input('CustomerProductCode', sql.VarChar(50), CustomerProductCode);
    request.input('CustomerRevision', sql.Char(1), CustomerRevision);
    request.input('OrderDate', sql.Date, OrderDate ? new Date(OrderDate) : null);
    request.input('DeliveryDate', sql.Date, DeliveryDate ? new Date(DeliveryDate) : null);
    request.input('Status', sql.VarChar(50), Status);

    const result = await request.query(`
      INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[WorkOrders]
      ([OrderNumber], [ProductCode], [CustomerProductCode], [CustomerRevision], 
       [OrderDate], [DeliveryDate], [Status])
      OUTPUT INSERTED.*
      VALUES (@OrderNumber, @ProductCode, @CustomerProductCode, @CustomerRevision,
              @OrderDate, @DeliveryDate, @Status)
    `);

    res.status(201).json(result.recordset[0]);
  } catch (error) {
    console.error('Error creating work order:', error);
    res.status(500).json({ error: 'Failed to create work order' });
  }
});

// Update a work order
router.put('/:id', async (req, res) => {
  try {
    await pool.connect();
    const request = pool.request();

    const { id } = req.params;
    const {
      OrderNumber,
      ProductCode,
      CustomerProductCode,
      CustomerRevision,
      OrderDate,
      DeliveryDate,
      Status
    } = req.body;

    request.input('id', sql.Int, id);
    request.input('OrderNumber', sql.Int, OrderNumber);
    request.input('ProductCode', sql.Int, ProductCode);
    request.input('CustomerProductCode', sql.VarChar(50), CustomerProductCode);
    request.input('CustomerRevision', sql.Char(1), CustomerRevision);
    request.input('OrderDate', sql.Date, OrderDate ? new Date(OrderDate) : null);
    request.input('DeliveryDate', sql.Date, DeliveryDate ? new Date(DeliveryDate) : null);
    request.input('Status', sql.VarChar(50), Status);

    const result = await request.query(`
      UPDATE [LIBALSYS_NEW].[db_accessadmin].[WorkOrders]
      SET [OrderNumber] = @OrderNumber,
          [ProductCode] = @ProductCode,
          [CustomerProductCode] = @CustomerProductCode,
          [CustomerRevision] = @CustomerRevision,
          [OrderDate] = @OrderDate,
          [DeliveryDate] = @DeliveryDate,
          [Status] = @Status
      OUTPUT INSERTED.*
      WHERE [ID] = @id
    `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Work order not found' });
    }

    res.json(result.recordset[0]);
  } catch (error) {
    console.error('Error updating work order:', error);
    res.status(500).json({ error: 'Failed to update work order' });
  }
});

// Delete a work order
router.delete('/:id', async (req, res) => {
  try {
    await pool.connect();
    const request = pool.request();

    const { id } = req.params;
    request.input('id', sql.Int, id);

    const result = await request.query(`
      DELETE FROM [LIBALSYS_NEW].[db_accessadmin].[WorkOrders]
      OUTPUT DELETED.*
      WHERE [ID] = @id
    `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Work order not found' });
    }

    res.json({ message: 'Work order deleted successfully', workOrder: result.recordset[0] });
  } catch (error) {
    console.error('Error deleting work order:', error);
    res.status(500).json({ error: 'Failed to delete work order' });
  }
});

// ==============================================
// Machines Routes
// ==============================================

// Get all active machines for dropdown options
router.get('/machines/list', async (req, res) => {
  try {
    await pool.connect();
    const request = pool.request();

    const result = await request.query(`
      SELECT
        m.[ID],
        m.[machineCode],
        m.[machineName],
        m.[processList]
      FROM [LIBALSYS_NEW].[db_accessadmin].[Machines] AS m
      WHERE m.[Active] = 1
      ORDER BY m.[machineCode] ASC
    `);

    // Transform the data to match the expected format for the dropdown
    const machines = result.recordset.map(machine => ({
      value: machine.machineCode,
      label: machine.machineCode,
      id: machine.ID,
      name: machine.machineName,
      processList: machine.processList
    }));

    res.json({
      machines: machines,
      totalCount: machines.length
    });

  } catch (error) {
    console.error('Error fetching machines:', error);
    res.status(500).json({ error: 'Failed to fetch machines' });
  }
});

// Get machines filtered by process compatibility
router.post('/machines/by-process', async (req, res) => {
  try {
    await pool.connect();
    const request = pool.request();
    
    const { processId } = req.body;

    const result = await request.query(`
      SELECT
        m.[ID],
        m.[machineCode],
        m.[machineName],
        m.[processList]
      FROM [LIBALSYS_NEW].[db_accessadmin].[Machines] AS m
      WHERE m.[Active] = 1
      ORDER BY m.[machineCode] ASC
    `);

    // Filter machines by process compatibility if processId is provided
    let machines = result.recordset;
    
    if (processId) {
      machines = machines.filter(machine => {
        if (!machine.processList) return false;
        try {
          const processList = JSON.parse(machine.processList);
          return processList.includes(parseInt(processId));
        } catch (e) {
          return false;
        }
      });
    }

    // Transform the data to match the expected format for the dropdown
    const transformedMachines = machines.map(machine => ({
      value: machine.machineCode,
      label: machine.machineCode,
      id: machine.ID,
      name: machine.machineName,
      processList: machine.processList
    }));

    res.json({
      machines: transformedMachines,
      totalCount: transformedMachines.length
    });

  } catch (error) {
    console.error('Error fetching machines by process:', error);
    res.status(500).json({ error: 'Failed to fetch machines by process' });
  }
});

// ==============================================
// Stock Code (Stok Kodu) Generation Routes
// ==============================================

// Helper function to format work order number (same as old system)
const formatWorkOrderNo = (number) => {
  let numStr = number.toString();
  let lastThree = numStr.slice(-3);
  let remaining = numStr.slice(0, -3);
  let formattedRemaining = remaining.length === 1 ? remaining.padStart(2, '0') : remaining;
  let formattedNumber = formattedRemaining ? `${formattedRemaining},${lastThree}` : lastThree;
  return formattedNumber;
};

// Helper function to pad digits (same as old system)
const confirmPrescriptionSetDigit = (string) => {
  return String(string).length == 1 ? `0${string}` : string;
};

// Generate workOrderLibalID (Stok Kodu) for a work order
router.post('/generate-stock-code', async (req, res) => {
  try {
    await pool.connect();
    const request = pool.request();
    
    const { workOrderId, orderNumber, processId, variationNumber = 1, processRowNumber = 1 } = req.body;

    // Step 1: Get the Orders.ID using OrderNumber from WorkOrders table
    request.input('orderNumber', sql.Int, orderNumber);
    const orderResult = await request.query(`
      SELECT [ID] 
      FROM [LIBALSYS_NEW].[db_accessadmin].[Orders] 
      WHERE [orderNo] = @orderNumber
    `);

    if (orderResult.recordset.length === 0) {
      return res.status(404).json({ error: 'Order not found with the given order number' });
    }

    const orderId = orderResult.recordset[0].ID;

    // Step 2: Get libalProductID from orderPrescriptions table using Orders.ID
    const request2 = pool.request();
    request2.input('orderId', sql.Int, orderId);
    const prescriptionResult = await request2.query(`
      SELECT [libalProductID]
      FROM [LIBALSYS_NEW].[db_accessadmin].[orderPrescriptions]
      WHERE [orderID] = @orderId
    `);

    if (prescriptionResult.recordset.length === 0) {
      return res.status(404).json({ error: 'No prescription found for this order' });
    }

    const libalProductID = prescriptionResult.recordset[0].libalProductID;

    // Step 3: Format the libalProductID using the same logic as old system
    const libalProductCodeForWorkOrder = formatWorkOrderNo(libalProductID);

    // Step 4: Generate the stock code using the same format as old system
    const stockCode = `${libalProductCodeForWorkOrder}-${confirmPrescriptionSetDigit(variationNumber)}-${confirmPrescriptionSetDigit(processRowNumber)}-${confirmPrescriptionSetDigit(processId)}`;

    // Step 5: If workOrderId is provided, update the work order with the generated stock code
    if (workOrderId) {
      const request3 = pool.request();
      request3.input('workOrderId', sql.Int, workOrderId);
      request3.input('stockCode', sql.VarChar(50), stockCode);
      
      await request3.query(`
        UPDATE [LIBALSYS_NEW].[db_accessadmin].[WorkOrders]
        SET [workOrderLibalID] = @stockCode
        WHERE [ID] = @workOrderId
      `);
    }

    res.json({
      success: true,
      stockCode: stockCode,
      details: {
        orderId: orderId,
        libalProductID: libalProductID,
        formattedProductCode: libalProductCodeForWorkOrder,
        variationNumber: confirmPrescriptionSetDigit(variationNumber),
        processRowNumber: confirmPrescriptionSetDigit(processRowNumber),
        processId: confirmPrescriptionSetDigit(processId)
      }
    });

  } catch (error) {
    console.error('Error generating stock code:', error);
    res.status(500).json({ error: 'Failed to generate stock code', details: error.message });
  }
});

// Get stock code for existing work order
router.get('/stock-code/:workOrderId', async (req, res) => {
  try {
    await pool.connect();
    const request = pool.request();
    
    const { workOrderId } = req.params;
    request.input('workOrderId', sql.Int, workOrderId);

    // Get work order details with related order information
    const result = await request.query(`
      SELECT 
        wo.[ID],
        wo.[OrderNumber],
        wo.[processID],
        wo.[workOrderLibalID],
        o.[ID] as orderId,
        op.[libalProductID]
      FROM [LIBALSYS_NEW].[db_accessadmin].[WorkOrders] wo
      LEFT JOIN [LIBALSYS_NEW].[db_accessadmin].[Orders] o ON o.[orderNo] = wo.[OrderNumber]
      LEFT JOIN [LIBALSYS_NEW].[db_accessadmin].[orderPrescriptions] op ON op.[orderID] = o.[ID]
      WHERE wo.[ID] = @workOrderId
    `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Work order not found' });
    }

    const workOrder = result.recordset[0];

    // If workOrderLibalID already exists, return it
    if (workOrder.workOrderLibalID) {
      res.json({
        success: true,
        stockCode: workOrder.workOrderLibalID,
        workOrderId: workOrder.ID,
        orderNumber: workOrder.OrderNumber,
        processId: workOrder.processID
      });
    } else {
      // Generate new stock code if it doesn't exist
      if (!workOrder.libalProductID) {
        return res.status(404).json({ error: 'No prescription found for this work order' });
      }

      const libalProductCodeForWorkOrder = formatWorkOrderNo(workOrder.libalProductID);
      const stockCode = `${libalProductCodeForWorkOrder}-${confirmPrescriptionSetDigit(1)}-${confirmPrescriptionSetDigit(1)}-${confirmPrescriptionSetDigit(workOrder.processID || 1)}`;

      res.json({
        success: true,
        stockCode: stockCode,
        workOrderId: workOrder.ID,
        orderNumber: workOrder.OrderNumber,
        processId: workOrder.processID,
        generated: true
      });
    }

  } catch (error) {
    console.error('Error fetching stock code:', error);
    res.status(500).json({ error: 'Failed to fetch stock code', details: error.message });
  }
});

// Bulk generate stock codes for multiple work orders
router.post('/generate-bulk-stock-codes', async (req, res) => {
  try {
    await pool.connect();
    const { workOrderIds } = req.body;

    if (!Array.isArray(workOrderIds) || workOrderIds.length === 0) {
      return res.status(400).json({ error: 'workOrderIds must be a non-empty array' });
    }

    const results = [];
    const errors = [];

    for (const workOrderId of workOrderIds) {
      try {
        const request = pool.request();
        request.input('workOrderId', sql.Int, workOrderId);

        // Get work order details
        const workOrderResult = await request.query(`
          SELECT 
            wo.[ID],
            wo.[OrderNumber],
            wo.[processID],
            wo.[workOrderLibalID],
            o.[ID] as orderId,
            op.[libalProductID]
          FROM [LIBALSYS_NEW].[db_accessadmin].[WorkOrders] wo
          LEFT JOIN [LIBALSYS_NEW].[db_accessadmin].[Orders] o ON o.[orderNo] = wo.[OrderNumber]
          LEFT JOIN [LIBALSYS_NEW].[db_accessadmin].[orderPrescriptions] op ON op.[orderID] = o.[ID]
          WHERE wo.[ID] = @workOrderId
        `);

        if (workOrderResult.recordset.length === 0) {
          errors.push({ workOrderId, error: 'Work order not found' });
          continue;
        }

        const workOrder = workOrderResult.recordset[0];

        if (workOrder.workOrderLibalID) {
          results.push({
            workOrderId: workOrder.ID,
            stockCode: workOrder.workOrderLibalID,
            status: 'existing'
          });
          continue;
        }

        if (!workOrder.libalProductID) {
          errors.push({ workOrderId, error: 'No prescription found' });
          continue;
        }

        // Generate stock code
        const libalProductCodeForWorkOrder = formatWorkOrderNo(workOrder.libalProductID);
        const stockCode = `${libalProductCodeForWorkOrder}-${confirmPrescriptionSetDigit(1)}-${confirmPrescriptionSetDigit(1)}-${confirmPrescriptionSetDigit(workOrder.processID || 1)}`;

        // Update work order with generated stock code
        const updateRequest = pool.request();
        updateRequest.input('workOrderId', sql.Int, workOrderId);
        updateRequest.input('stockCode', sql.VarChar(50), stockCode);
        
        await updateRequest.query(`
          UPDATE [LIBALSYS_NEW].[db_accessadmin].[WorkOrders]
          SET [workOrderLibalID] = @stockCode
          WHERE [ID] = @workOrderId
        `);

        results.push({
          workOrderId: workOrder.ID,
          stockCode: stockCode,
          status: 'generated'
        });

      } catch (error) {
        errors.push({ workOrderId, error: error.message });
      }
    }

    res.json({
      success: true,
      results: results,
      errors: errors,
      processed: workOrderIds.length,
      successful: results.length,
      failed: errors.length
    });

  } catch (error) {
    console.error('Error in bulk stock code generation:', error);
    res.status(500).json({ error: 'Failed to generate bulk stock codes', details: error.message });
  }
});

export default router;
