import express from 'express';
import sql from 'mssql';
import { poolConnect } from '../db/stajconfig.js';
import nodemailer from 'nodemailer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const router = express.Router();

// Get all suppliers (customers with customerType = 2)
// Optionally filter by suppliers who have prices for specific raw material group
router.get('/suppliers', async (req, res) => {
  try {
    const pool = await poolConnect;
    const { rawMaterialGroup, rawMaterialGroupId } = req.query;
    
    let query = `
      SELECT DISTINCT c.ID, c.customerTitle
      FROM db_accessadmin.Customers c
    `;
    
    // If rawMaterialGroup name is provided, join with SupplierGroupPrices to filter suppliers
    if (rawMaterialGroup) {
      // First, get the raw material group ID from the group name
      const groupResult = await pool.request()
        .input('groupName', sql.NVarChar, rawMaterialGroup)
        .query(`
          SELECT ID 
          FROM [LIBALSYS_NEW].[db_accessadmin].[rawMaterialsGroups]
          WHERE groupName = @groupName OR groupNameEN = @groupName
        `);
      
      if (groupResult.recordset.length > 0) {
        const groupId = groupResult.recordset[0].ID;
        
        query = `
          SELECT DISTINCT c.ID, c.customerTitle
          FROM db_accessadmin.Customers c
          INNER JOIN [LIBALSYS_NEW].[db_accessadmin].[SupplierGroupPrices] sgp 
            ON c.ID = sgp.supplierID
          WHERE c.customerType = 2 
            AND c.Active = 1 
            AND sgp.rawMaterialGroupID = @groupId
            AND sgp.Active = 1
          ORDER BY c.customerTitle ASC
        `;
        
        const result = await pool.request()
          .input('groupId', sql.Int, groupId)
          .query(query);
        
        return res.json(result.recordset);
      } else {
        // If group not found, return empty array
        console.log(`Raw material group '${rawMaterialGroup}' not found`);
        return res.json([]);
      }
    } 
    // If rawMaterialGroupId is provided directly, use it for filtering
    else if (rawMaterialGroupId) {
      query = `
        SELECT DISTINCT c.ID, c.customerTitle
        FROM db_accessadmin.Customers c
        INNER JOIN [LIBALSYS_NEW].[db_accessadmin].[SupplierGroupPrices] sgp 
          ON c.ID = sgp.supplierID
        WHERE c.customerType = 2 
          AND c.Active = 1 
          AND sgp.rawMaterialGroupID = @groupId
          AND sgp.Active = 1
        ORDER BY c.customerTitle ASC
      `;
      
      const result = await pool.request()
        .input('groupId', sql.Int, parseInt(rawMaterialGroupId))
        .query(query);
      
      return res.json(result.recordset);
    } 
    else {
      // Original query - all active suppliers
      query += `
        WHERE customerType = 2 AND Active = 1
        ORDER BY customerTitle ASC
      `;
      
      const result = await pool.request().query(query);
      return res.json(result.recordset);
    }

  } catch (err) {
    console.error('Error fetching suppliers:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Submit a new raw material order
router.post('/submit-order', async (req, res) => {
  try {
    const pool = await poolConnect;
    const { 
      productionRequirementId,
      supplierId,
      unitPrice,
      quantity,
      currencyType,
      deliveryDate 
    } = req.body;

    // Validate required fields
    if (!productionRequirementId || !supplierId || !unitPrice || !quantity) {
      return res.status(400).json({ 
        error: 'Missing required fields: productionRequirementId, supplierId, unitPrice, quantity' 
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

    // Update the ProductionRequirements record with order information
    const result = await pool.request()
      .input('productionRequirementId', sql.Int, productionRequirementId)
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
          Status = 1,
          ModifiedDate = @modifiedDate
        WHERE ID = @productionRequirementId
      `);

    res.json({
      success: true,
      productionRequirementId: productionRequirementId,
      message: 'Order submitted successfully'
    });

  } catch (err) {
    console.error('Error submitting order:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get order information for a specific production requirement
router.get('/order-history/:productionRequirementId', async (req, res) => {
  try {
    const pool = await poolConnect;
    const { productionRequirementId } = req.params;

    const result = await pool.request()
      .input('productionRequirementId', sql.Int, productionRequirementId)
      .query(`
        SELECT 
          pr.ID,
          pr.UnitPrice,
          pr.RMOrderQuantity as Quantity,
          pr.CurrencyType,
          pr.DeliveryDate,
          pr.ModifiedDate,
          pr.Active,
          c.customerTitle as SupplierName
        FROM db_accessadmin.ProductionRequirements pr
        LEFT JOIN db_accessadmin.Customers c ON pr.SupplierID = c.ID
        WHERE pr.ID = @productionRequirementId AND pr.SupplierID IS NOT NULL
      `);

    res.json(result.recordset);
  } catch (err) {
    console.error('Error fetching order information:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get authorized personnel for a supplier (customer)
router.get('/supplier-personnel/:supplierId', async (req, res) => {
  try {
    const pool = await poolConnect;
    const { supplierId } = req.params;

    // Validate supplierId
    if (!supplierId || isNaN(parseInt(supplierId))) {
      return res.status(400).json({ error: 'Invalid supplier ID' });
    }

    const result = await pool.request()
      .input('customerID', sql.Int, parseInt(supplierId))
      .query(`
        SELECT 
          ID,
          customerID,
          fullName,
          position,
          email,
          phone,
          department,
          isPrimary,
          notes,
          Active,
          createdDate,
          updateDate,
          updateBy
        FROM db_accessadmin.AuthorizedPersonnel
        WHERE customerID = @customerID AND Active = 1
        ORDER BY isPrimary DESC, fullName ASC
      `);

    res.json(result.recordset);
  } catch (err) {
    console.error('Error fetching supplier personnel:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get supplier details by ID
router.get('/supplier-details/:supplierId', async (req, res) => {
  try {
    const pool = await poolConnect;
    const { supplierId } = req.params;

    // Validate supplierId
    if (!supplierId || isNaN(parseInt(supplierId))) {
      return res.status(400).json({ error: 'Invalid supplier ID' });
    }

    // Get basic supplier info from Customers table
    const supplierResult = await pool.request()
      .input('customerID', sql.Int, parseInt(supplierId))
      .query(`
        SELECT 
          ID,
          customerTitle,
          customerType,
          taxNumber,
          Active
        FROM db_accessadmin.Customers
        WHERE ID = @customerID AND customerType = 2
      `);

    if (supplierResult.recordset.length === 0) {
      return res.status(404).json({ error: 'Supplier not found' });
    }

    const supplier = supplierResult.recordset[0];

    // Get primary contact info from AuthorizedPersonnel table
    const contactResult = await pool.request()
      .input('customerID', sql.Int, parseInt(supplierId))
      .query(`
        SELECT TOP 1
          email,
          phone,
          department
        FROM db_accessadmin.AuthorizedPersonnel
        WHERE customerID = @customerID AND Active = 1 AND isPrimary = 1
        ORDER BY createdDate DESC
      `);

    // If no primary contact, get any contact
    if (contactResult.recordset.length === 0) {
      const anyContactResult = await pool.request()
        .input('customerID', sql.Int, parseInt(supplierId))
        .query(`
          SELECT TOP 1
            email,
            phone,
            department
          FROM db_accessadmin.AuthorizedPersonnel
          WHERE customerID = @customerID AND Active = 1
          ORDER BY createdDate DESC
        `);
      
      if (anyContactResult.recordset.length > 0) {
        const contact = anyContactResult.recordset[0];
        supplier.email = contact.email;
        supplier.phone = contact.phone;
        supplier.address = contact.department; // Using department as address since there's no address field
      }
    } else {
      const contact = contactResult.recordset[0];
      supplier.email = contact.email;
      supplier.phone = contact.phone;
      supplier.address = contact.department; // Using department as address since there's no address field
    }

    res.json(supplier);
  } catch (err) {
    console.error('Error fetching supplier details:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Send email to supplier personnel
router.post('/send-email', async (req, res) => {
  try {
    const { 
      orderData, 
      supplierData, 
      selectedPersonnel, 
      subject, 
      emailContent 
    } = req.body;

    // Validate required fields
    if (!selectedPersonnel || !selectedPersonnel.email) {
      return res.status(400).json({ error: 'Selected personnel email is required' });
    }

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
    // Try multiple possible paths for the logo
    const possibleLogoPaths = [
      path.resolve(__dirname, '../../src/assets/liballogo.png'),
      path.resolve(__dirname, '../../../src/assets/liballogo.png'),
      path.resolve(__dirname, '../../client/src/assets/liballogo.png'),
      path.join(process.cwd(), 'src/assets/liballogo.png')
    ];
    
    let logoPath = null;
    for (const testPath of possibleLogoPaths) {
      if (fs.existsSync(testPath)) {
        logoPath = testPath;
        console.log(`Logo found at: ${logoPath}`);
        break;
      }
    }
    
    // Check if logo file exists
    let attachments = [];
    
    if (logoPath) {
      try {
        attachments.push({
          filename: 'liballogo.png',
          path: logoPath,
          cid: 'liballogo'
        });
        console.log('Logo attachment added successfully');
      } catch (err) {
        console.error('Error adding logo attachment:', err);
      }
    } else {
      console.warn('Logo file not found in any of the expected locations:', possibleLogoPaths);
    }

    // Use provided email content or generate a simple fallback
    let finalEmailContent = emailContent;
    
    if (!emailContent) {
      // Simple fallback if no content provided
      finalEmailContent = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333333;">
          <h2>Sipariş Talebi</h2>
          <p>Sayın ${selectedPersonnel.fullName},</p>
          <p>Ham madde siparişi ile ilgili detaylar ekte yer almaktadır.</p>
          <p>Saygılarımızla,<br/>Libal Makina</p>
        </div>
      `;
    }

    // Setup email data
    const mailOptions = {
      from: process.env.SMTP_FROM || '"Libal System" <no-reply@libal.com.tr>',
      to: selectedPersonnel.email,
      subject: subject || `Raw Material Order Request - ${orderData?.OrderNumber || 'New Order'}`,
      html: finalEmailContent,
      attachments: attachments
    };

    // Send mail
    await transporter.sendMail(mailOptions);

    // Update the ProductionRequirements status to 2 (Order Delivered to Supplier) after successful email send
    if (orderData && orderData.ID) {
      try {
        const pool = await poolConnect;
        await pool.request()
          .input('orderID', sql.Int, orderData.ID)
          .input('modifiedDate', sql.DateTime, new Date())
          .query(`
            UPDATE db_accessadmin.ProductionRequirements 
            SET 
              Status = 2,
              ModifiedDate = @modifiedDate
            WHERE ID = @orderID
          `);
        console.log(`Status updated to 2 for ProductionRequirement ID: ${orderData.ID}`);
      } catch (updateError) {
        console.error('Error updating status after email send:', updateError);
        // Don't fail the entire request if status update fails
      }
    }

    res.json({ 
      message: 'Email sent successfully', 
      recipient: selectedPersonnel.email,
      recipientName: selectedPersonnel.fullName
    });

  } catch (err) {
    console.error('Error sending email to supplier:', err);
    res.status(500).json({ 
      error: 'Failed to send email', 
      details: err.message 
    });
  }
});

// Send cancellation email to supplier personnel
router.post('/send-cancellation-email', async (req, res) => {
  try {
    const { 
      orderData, 
      supplierData, 
      selectedPersonnel, 
      subject, 
      emailContent,
      cancelReason 
    } = req.body;

    // Validate required fields
    if (!selectedPersonnel || !selectedPersonnel.email) {
      return res.status(400).json({ error: 'Selected personnel email is required' });
    }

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
    // Try multiple possible paths for the logo
    const possibleLogoPaths = [
      path.resolve(__dirname, '../../src/assets/liballogo.png'),
      path.resolve(__dirname, '../../../src/assets/liballogo.png'),
      path.resolve(__dirname, '../../client/src/assets/liballogo.png'),
      path.join(process.cwd(), 'src/assets/liballogo.png')
    ];
    
    let logoPath = null;
    for (const testPath of possibleLogoPaths) {
      if (fs.existsSync(testPath)) {
        logoPath = testPath;
        console.log(`Logo found at: ${logoPath}`);
        break;
      }
    }
    
    // Check if logo file exists
    let attachments = [];
    
    if (logoPath) {
      try {
        attachments.push({
          filename: 'liballogo.png',
          path: logoPath,
          cid: 'liballogo'
        });
        console.log('Logo attachment added successfully');
      } catch (err) {
        console.error('Error adding logo attachment:', err);
      }
    } else {
      console.warn('Logo file not found in any of the expected locations:', possibleLogoPaths);
    }

    // Use provided email content or generate a simple fallback
    let finalEmailContent = emailContent;
    
    if (!emailContent) {
      // Simple fallback if no content provided
      finalEmailContent = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333333;">
          <h2>Sipariş İptal Bildirimi</h2>
          <p>Sayın ${selectedPersonnel.fullName},</p>
          <p>Tarafımızdan verilen siparişin iptal edilmesi hakkında bilgilendirme yapmak istiyoruz.</p>
          ${cancelReason ? `<p><strong>İptal Sebebi:</strong> ${cancelReason}</p>` : ''}
          <p>Özür dileriz.<br/>Libal Makina</p>
        </div>
      `;
    }

    // Setup email data
    const mailOptions = {
      from: process.env.SMTP_FROM || '"Libal System" <no-reply@libal.com.tr>',
      to: selectedPersonnel.email,
      subject: subject || `Order Cancellation Notice - ${orderData?.OrderNumber || 'Order'}`,
      html: finalEmailContent,
      attachments: attachments
    };

    // Send mail
    await transporter.sendMail(mailOptions);

    // Log the cancellation for audit trail
    console.log(`Cancellation email sent for order ${orderData?.ID || 'Unknown'} to ${selectedPersonnel.email}`);
    if (cancelReason) {
      console.log(`Cancellation reason: ${cancelReason}`);
    }

    res.json({ 
      message: 'Cancellation email sent successfully', 
      recipient: selectedPersonnel.email,
      recipientName: selectedPersonnel.fullName
    });

  } catch (err) {
    console.error('Error sending cancellation email:', err);
    res.status(500).json({ 
      error: 'Failed to send cancellation email', 
      details: err.message 
    });
  }
});

export default router; 