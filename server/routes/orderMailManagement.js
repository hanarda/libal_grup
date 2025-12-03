import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { executeQuery, pool, poolConnect } from '../db/stajconfig.js';
import sql from 'mssql';

const router = express.Router();

// Multer storage config
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'drawing-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// POST /api/order-mail-management/upload-drawing
router.post('/upload-drawing', upload.single('drawing'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }
  res.json({
    message: 'Drawing uploaded successfully',
    fileName: req.file.filename,
    filePath: `/uploads/${req.file.filename}`
  });
});

// POST /api/order-mail-management/upload-quote-link
router.post('/upload-quote-link', upload.single('quoteLink'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }
  res.json({
    message: 'Quote link file uploaded successfully',
    fileName: req.file.filename,
    filePath: `/uploads/${req.file.filename}`
  });
});

// GET /api/order-mail-management/processes
router.get('/processes', async (req, res) => {
  try {
    const result = await executeQuery(
      'SELECT ID, processName FROM [libal1].[db_accessadmin].[Processes] WHERE Active = 1 AND processType = 1 ORDER BY processName',
      {},
      'OrderMailManagement - Get all processes'
    );
    res.json(result.recordset);
  } catch (err) {
    console.error('Error fetching processes:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/order-mail-management/list
router.get('/list', async (req, res) => {
  try {
    // 1. Tüm OrderMails'i çek
    const mailsResult = await executeQuery('SELECT * FROM OrderMails', {}, 'OrderMailManagement - Get all order mails');
    const mails = mailsResult.recordset;
    if (!mails.length) return res.json([]);
    // 2. Tüm OrderMailDrawings'i çek
    const drawingsResult = await executeQuery('SELECT * FROM OrderMailItemDrawings', {}, 'OrderMailManagement - Get all drawings');
    const drawings = drawingsResult.recordset;
    // 3. Her mailin altına ilgili drawings dizisini ekle
    const mailsWithDrawings = mails.map(mail => ({
      ...mail,
      drawings: drawings.filter(d => String(d.order_mail_id) === String(mail.id))
    }));
    res.json(mailsWithDrawings);
  } catch (error) {
    res.status(500).json({ error: 'Veritabanı hatası', details: error.message });
  }
});

// OrderMail ekleme
router.post('/add', async (req, res) => {
  const body = req.body;
  const MaterialTypeId = body.MaterialTypeId;
  const drawings = body.drawings || [];
  // Diğer alanlar zaten body'de var

  const pool = await poolConnect;
  const transaction = new sql.Transaction(pool);
  try {
    await transaction.begin();
    // 1. OrderMail kaydı
    const orderMailRequest = new sql.Request(transaction);
    const insertOrderMailQuery = `
      INSERT INTO OrderMails (
        quote_no, quote_date, deadline, document_no, customer_project_no,
        first_delivery_date, revised_delivery, company_name
      ) VALUES (
        @quote_no, @quote_date, @deadline, @document_no, @customer_project_no,
        @first_delivery_date, @revised_delivery, @company_name
      );
      SELECT SCOPE_IDENTITY() AS id;
    `;
    const allowedFields = [
      'quote_no', 'quote_date', 'deadline', 'document_no', 'customer_project_no',
      'first_delivery_date', 'revised_delivery', 'company_name'
    ];
    allowedFields.forEach(field => {
      orderMailRequest.input(field, body[field] ?? null);
    });
    const orderMailResult = await orderMailRequest.query(insertOrderMailQuery);
    const orderMailId = orderMailResult.recordset[0].id;
    // 2. drawings array'i varsa OrderMailDrawings tablosuna ekle
    for (const d of drawings) {
      const drawingReq = new sql.Request(transaction);
      drawingReq.input('order_mail_item_id', orderMailId);
      drawingReq.input('drawing_no', d.drawing_no || null);
      drawingReq.input('drawing_path', d.drawing_path || null);
      drawingReq.input('quantity', d.quantity || 1);
      await drawingReq.query(`
        INSERT INTO OrderMailItemDrawings (order_mail_item_id, drawing_no, drawing_path, quantity)
        VALUES (@order_mail_item_id, @drawing_no, @drawing_path, @quantity)
      `);
    }
    await transaction.commit();
    res.status(201).json({ message: 'OrderMail ve çizimler başarıyla eklendi!' });
  } catch (error) {
    if (transaction._aborted !== true) await transaction.rollback();
    res.status(500).json({ error: 'Kayıt eklenemedi', details: error.message });
  }
});

// OrderMail güncelleme
router.put('/update/:id', async (req, res) => {
  let id = req.params.id;
  const body = req.body;
  if (!id && body.id) id = body.id;
  if (!id && body.ID) id = body.ID;
  const MaterialTypeId = body.MaterialTypeId;
  const drawings = body.drawings || [];
  // Sadece izin verilen alanları parametre olarak ekle
  const allowedFields = [
    'quote_no', 'quote_date', 'deadline', 'document_no', 'customer_project_no',
    'first_delivery_date', 'revised_delivery', 'company_name'
  ];
  const updateParams = { id };
  allowedFields.forEach(field => {
    updateParams[field] = body[field] ?? null;
  });
  try {
    // 1. OrderMails tablosunu güncelle
    await executeQuery(
      `UPDATE OrderMails SET
        quote_no = @quote_no,
        quote_date = @quote_date,
        deadline = @deadline,
        document_no = @document_no,
        customer_project_no = @customer_project_no,
        first_delivery_date = @first_delivery_date,
        revised_delivery = @revised_delivery,
        company_name = @company_name
      WHERE id = @id`,
      updateParams,
      'OrderMailManagement - Update order mail'
    );
    // 2. Eğer drawings dizisi varsa, önce sil sonra ekle
    if (Array.isArray(drawings)) {
      await executeQuery(
        `DELETE FROM OrderMailItemDrawings WHERE order_mail_item_id = @order_mail_item_id`,
        { order_mail_item_id: id },
        'OrderMailManagement - Delete old drawings for update'
      );
      for (const d of drawings) {
        await executeQuery(
          `INSERT INTO OrderMailItemDrawings (order_mail_item_id, drawing_no, drawing_path, quantity)
           VALUES (@order_mail_item_id, @drawing_no, @drawing_path, @quantity)`,
          {
            order_mail_item_id: id,
            drawing_no: d.drawing_no || null,
            drawing_path: d.drawing_path || null,
            quantity: d.quantity || 1
          },
          'OrderMailManagement - Insert updated drawing'
        );
      }
    }
    res.json({ message: 'OrderMail başarıyla güncellendi!' });
  } catch (error) {
    res.status(500).json({ error: 'Kayıt güncellenemedi', details: error.message });
  }
});

// OrderMail silme
router.delete('/delete/:id', async (req, res) => {
  const id = req.params.id;
  try {
    // 1. Önce çizimleri sil
    await executeQuery(
      `DELETE FROM OrderMailItemDrawings WHERE order_mail_item_id = @id`,
      { id },
      'OrderMailManagement - Delete related drawings'
    );
    // 2. Önce MaterialPropertyValues tablosundan sil
    await executeQuery(
      `DELETE mpv FROM MaterialPropertyValues mpv
       INNER JOIN OrderMailItemMaterials omim ON mpv.orderMailItemMaterialId = omim.id
       INNER JOIN OrderMailItems omi ON omim.orderMailItemId = omi.id
       WHERE omi.order_mail_id = @id`,
      { id },
      'OrderMailManagement - Delete related material property values'
    );
    
    // 3. Sonra OrderMailItemMaterials tablosundan sil
    await executeQuery(
      `DELETE omim FROM OrderMailItemMaterials omim
       INNER JOIN OrderMailItems omi ON omim.orderMailItemId = omi.id
       WHERE omi.order_mail_id = @id`,
      { id },
      'OrderMailManagement - Delete related material records'
    );
    // 4. OrderMails tablosundan sil
    await executeQuery(
      `DELETE FROM OrderMails WHERE id = @id`,
      { id },
      'OrderMailManagement - Delete order mail'
    );
    res.json({ message: 'OrderMail ve ilişkili kayıtlar başarıyla silindi!' });
  } catch (error) {
    res.status(500).json({ error: 'Kayıt silinemedi', details: error.message });
  }
});

// OrderMailItems CRUD
router.get('/items/:orderMailId', async (req, res) => {
  try {
    const { orderMailId } = req.params;
    const result = await executeQuery('SELECT * FROM OrderMailItems WHERE order_mail_id = @order_mail_id', { order_mail_id: orderMailId });
    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ error: 'OrderMailItems get error', details: error.message });
  }
});

router.post('/items', async (req, res) => {
  try {
    const { order_mail_id, part_code, old_part_code, libal_code, yearly_quantity, batch_qty, date } = req.body;
    const result = await executeQuery(
      `INSERT INTO OrderMailItems (order_mail_id, part_code, old_part_code, libal_code, yearly_quantity, batch_qty, date)
       OUTPUT INSERTED.*
       VALUES (@order_mail_id, @part_code, @old_part_code, @libal_code, @yearly_quantity, @batch_qty, @date)`,
      { order_mail_id, part_code, old_part_code, libal_code, yearly_quantity, batch_qty, date }
    );
    res.status(201).json(result.recordset[0]);
  } catch (error) {
    res.status(500).json({ error: 'OrderMailItems add error', details: error.message });
  }
});

router.put('/items/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { part_code, old_part_code, libal_code, yearly_quantity, batch_qty, date } = req.body;
    await executeQuery(
      `UPDATE OrderMailItems SET part_code=@part_code, old_part_code=@old_part_code, libal_code=@libal_code, yearly_quantity=@yearly_quantity, batch_qty=@batch_qty, date=@date WHERE id=@id`,
      { id, part_code, old_part_code, libal_code, yearly_quantity, batch_qty, date }
    );
    res.json({ message: 'OrderMailItem updated' });
  } catch (error) {
    res.status(500).json({ error: 'OrderMailItems update error', details: error.message });
  }
});

router.delete('/items/:id', async (req, res) => {
  const { id } = req.params;
  const transaction = new sql.Transaction(pool);
  
  try {
    // Begin transaction
    await transaction.begin();
    
    // Create a new request from the transaction
    const request = new sql.Request(transaction);
    
    // Create a new request for each query to avoid parameter name conflicts
    
    // First, delete related operations
    let opRequest = new sql.Request(transaction);
    await opRequest
      .input('op_item_id', sql.Int, id)
      .query('DELETE FROM OrderMailsOperations WHERE order_mail_item_id = @op_item_id');
      
    // Then, delete related material property values that depend on item materials
    let mpvRequest = new sql.Request(transaction);
    await mpvRequest
      .input('mat_item_id', sql.Int, id)
      .query(`
        DELETE mpv
        FROM MaterialPropertyValues mpv
        INNER JOIN OrderMailItemMaterials omim ON mpv.orderMailItemMaterialId = omim.id
        WHERE omim.orderMailItemId = @mat_item_id
      `);

    // Then, delete related materials
    let matRequest = new sql.Request(transaction);
    await matRequest
      .input('mat_item_id', sql.Int, id)
      .query('DELETE FROM OrderMailItemMaterials WHERE orderMailItemId = @mat_item_id');
      
    // Then, delete related drawings
    let drawRequest = new sql.Request(transaction);
    await drawRequest
      .input('draw_item_id', sql.Int, id)
      .query('DELETE FROM OrderMailItemDrawings WHERE order_mail_item_id = @draw_item_id');
      
    // Finally, delete the item itself
    let itemRequest = new sql.Request(transaction);
    await itemRequest
      .input('item_id', sql.Int, id)
      .query('DELETE FROM OrderMailItems WHERE id = @item_id');
      
    // Commit the transaction
    await transaction.commit();
    
    res.json({ message: 'OrderMailItem and all related data deleted successfully' });
    
  } catch (error) {
    // Rollback in case of error
    if (transaction._aborted === false) {
      try {
        await transaction.rollback();
      } catch (rollbackError) {
        console.error('Error rolling back transaction:', rollbackError);
      }
    }
    
    console.error('Error deleting order item:', error);
    res.status(500).json({ 
      error: 'Error deleting order item', 
      details: error.message,
      code: error.code,
      number: error.number
    });
  }
});

// OrderMailItemDrawings CRUD (temel)
router.get('/item-drawings/:itemId', async (req, res) => {
  try {
    const { itemId } = req.params;
    const result = await executeQuery('SELECT * FROM OrderMailItemDrawings WHERE order_mail_item_id = @order_mail_item_id', { order_mail_item_id: itemId });
    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ error: 'OrderMailItemDrawings get error', details: error.message });
  }
});

router.post('/item-drawings', async (req, res) => {
  try {
    const { order_mail_item_id, drawing_path, drawing_no, quantity } = req.body;
    const result = await executeQuery(
      `INSERT INTO OrderMailItemDrawings (order_mail_item_id, drawing_path, drawing_no, quantity)
       OUTPUT INSERTED.*
       VALUES (@order_mail_item_id, @drawing_path, @drawing_no, @quantity)`,
      { order_mail_item_id, drawing_path, drawing_no, quantity }
    );
    res.status(201).json(result.recordset[0]);
  } catch (error) {
    res.status(500).json({ error: 'OrderMailItemDrawings add error', details: error.message });
  }
});

router.delete('/item-drawings/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await executeQuery('DELETE FROM OrderMailItemDrawings WHERE id=@id', { id });
    res.json({ message: 'OrderMailItemDrawing deleted' });
  } catch (error) {
    res.status(500).json({ error: 'OrderMailItemDrawings delete error', details: error.message });
  }
});

// --- OrderMailsOperations CRUD ---
// GET /api/order-mail-management/item-operations/:itemId
router.get('/item-operations/:itemId', async (req, res) => {
  try {
    const { itemId } = req.params;
    const result = await executeQuery(`
      SELECT 
        o.*,
        p.processName
      FROM OrderMailsOperations o
      LEFT JOIN [libal1].[db_accessadmin].[Processes] p ON o.process_id = CAST(p.ID as nvarchar(50))
      WHERE o.order_mail_item_id = @order_mail_item_id
    `, { order_mail_item_id: itemId });
    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ error: 'OrderMailsOperations get error', details: error.message });
  }
});

// POST /api/order-mail-management/item-operations
router.post('/item-operations', async (req, res) => {
  try {
    console.log('POST /item-operations called with body:', req.body);
    const { order_mail_item_id, process_id, adet_var, kayipli_surec, isleme_suresi, verim, ayar_suresi, birim_fiyat, tutar } = req.body;
    
    // Validation: process_id must be provided (nvarchar type)
    if (!process_id || process_id === 'undefined' || process_id.toString().trim() === '') {
      return res.status(400).json({ 
        error: 'process_id is required and must be a valid value',
        received: process_id 
      });
    }

    // Validation: order_mail_item_id must be provided
    if (!order_mail_item_id || order_mail_item_id === 'undefined') {
      return res.status(400).json({ 
        error: 'order_mail_item_id is required',
        received: order_mail_item_id 
      });
    }

    // Güvenli tip dönüşümleri
    const safeParseInt = (value) => {
      if (value === undefined || value === null || value === '' || value === 'undefined' || isNaN(value)) {
        return null;
      }
      return parseInt(value);
    };

    const safeParseFloat = (value) => {
      if (value === undefined || value === null || value === '' || value === 'undefined' || isNaN(value)) {
        return null;
      }
      return parseFloat(value);
    };

    const result = await executeQuery(
      `INSERT INTO OrderMailsOperations (order_mail_item_id, process_id, adet_var, kayipli_surec, isleme_suresi, verim, ayar_suresi, birim_fiyat, tutar)
       OUTPUT INSERTED.*
       VALUES (@order_mail_item_id, @process_id, @adet_var, @kayipli_surec, @isleme_suresi, @verim, @ayar_suresi, @birim_fiyat, @tutar)`,
      { 
        order_mail_item_id: safeParseInt(order_mail_item_id), 
        process_id: process_id.toString(), // nvarchar olarak gönder
        adet_var: safeParseInt(adet_var), 
        kayipli_surec: safeParseInt(kayipli_surec), 
        isleme_suresi: safeParseInt(isleme_suresi), 
        verim: safeParseInt(verim), 
        ayar_suresi: safeParseInt(ayar_suresi), 
        birim_fiyat: safeParseFloat(birim_fiyat), 
        tutar: safeParseFloat(tutar) 
      }
    );
    res.status(201).json(result.recordset[0]);
  } catch (error) {
    console.error('Error adding operation:', error);
    res.status(500).json({ error: 'OrderMailsOperations add error', details: error.message });
  }
});

// PUT /api/order-mail-management/item-operations/:id
router.put('/item-operations/:id', async (req, res) => {
  try {
    console.log('PUT /item-operations/:id called with:', { id: req.params.id, body: req.body });
    const { id } = req.params;
    
    // ID validation
    if (!id || id === 'undefined' || id === 'null') {
      return res.status(400).json({ 
        error: 'Operation ID is required and must be valid',
        received: id 
      });
    }
    const updateFields = [];
    const params = { id };

    // Frontend field name'lerini SQL kolon adlarına map et
    const fieldMapping = {
      'processId': 'process_id',
      'operationName': 'operation_name',
      'adetVar': 'adet_var',
      'kayipliSurec': 'kayipli_surec',
      'islemeSuresi': 'isleme_suresi',
      'verim': 'verim',
      'ayarSuresi': 'ayar_suresi',
      'birimFiyat': 'birim_fiyat',
      'tutar': 'tutar'
    };

    // Duplicate field'ları önlemek için işlenmiş alanları takip et
    const processedFields = new Set();
    
    // Sadece gönderilen alanları güncelle
    Object.entries(req.body).forEach(([key, value]) => {
      const sqlColumnName = fieldMapping[key] || key; // Map frontend field to SQL column
      
      // Duplicate field kontrolü
      if (processedFields.has(sqlColumnName)) {
        return; // Bu SQL kolonu zaten işlendi, atla
      }
      
      // process_id için özel kontrol
      if (key === 'processId' || key === 'process_id') {
        if (value === undefined || value === null || value === '' || value === 'undefined') {
          // process_id boşsa güncelleme listesine ekleme
          return;
        }
        updateFields.push(`process_id=@process_id`);
        params['process_id'] = value.toString(); // her zaman string olarak gönder
        processedFields.add('process_id');
      } else if (value !== undefined && value !== null && value !== '' && value !== 'undefined') {
        // 'undefined' string'ini de kontrol et
        let processedValue = value;
        
        // Integer alanlar için özel işlem
        const integerFields = ['order_mail_item_id', 'adet_var', 'kayipli_surec', 'isleme_suresi', 'verim', 'ayar_suresi'];
        if (integerFields.includes(sqlColumnName)) {
          // Integer alanlar için null veya geçerli sayı kontrolü
          if (value === '' || isNaN(value)) {
            processedValue = null;
          } else {
            processedValue = parseInt(value);
          }
        }
        
        // Float alanlar için özel işlem
        const floatFields = ['birim_fiyat', 'tutar'];
        if (floatFields.includes(sqlColumnName)) {
          // Float alanlar için null veya geçerli sayı kontrolü
          if (value === '' || isNaN(value)) {
            processedValue = null;
          } else {
            processedValue = parseFloat(value);
          }
        }
        
        updateFields.push(`${sqlColumnName}=@${sqlColumnName}`);
        params[sqlColumnName] = processedValue;
        processedFields.add(sqlColumnName);
      }
    });

    if (updateFields.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    const query = `UPDATE OrderMailsOperations SET ${updateFields.join(', ')} WHERE id=@id`;
    await executeQuery(query, params);
    res.json({ message: 'OrderMailsOperation updated' });
  } catch (error) {
    console.error('Error updating operation:', error);
    res.status(500).json({ error: 'OrderMailsOperations update error', details: error.message });
  }
});

// DELETE /api/order-mail-management/item-operations/:id
router.delete('/item-operations/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await executeQuery('DELETE FROM OrderMailsOperations WHERE id=@id', { id });
    res.json({ message: 'OrderMailsOperation deleted' });
  } catch (error) {
    res.status(500).json({ error: 'OrderMailsOperations delete error', details: error.message });
  }
});

// --- OrderMailItemMaterials CRUD ---
// GET /api/order-mail-management/item-materials/:orderMailItemId
router.get('/item-materials/:orderMailItemId', async (req, res) => {
  try {
    const { orderMailItemId } = req.params;
    const result = await executeQuery(`
      SELECT 
        omim.id, omim.orderMailItemId, omim.materialTypeId, omim.originalMaterial, 
        omim.process, omim.alternative, omim.suggestion, omim.drawType, 
        omim.gross_length as grossLength, 
        omim.weight, omim.pieceQty, omim.totalQty, omim.priceEuro, 
        omim.priceTRY, omim.priceDolar, omim.pricePaund, omim.quoteLink, omim.volume, 
        omim.processedWeight, omim.chipWeight, omim.grossAmount, omim.netAmount,
        omim.originalSection, omim.sectionUnitWeight, omim.pieceUnitWeight, omim.wasteWeightWith1Percent, omim.quantityAt3000mm, omim.chipSalePrice,
        omim.rawMaterialId,
        r.rawMaterialName as rawMaterialName,
        mt.Name as materialTypeName 
      FROM OrderMailItemMaterials omim
      LEFT JOIN MaterialTypes mt ON omim.materialTypeId = mt.Id
      LEFT JOIN [libal1].[dbo].[RawMaterials] r ON r.ID = omim.rawMaterialId
      WHERE omim.orderMailItemId = @orderMailItemId
    `, { orderMailItemId });
    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ error: 'OrderMailItemMaterials get error', details: error.message });
  }
});

// POST /api/order-mail-management/item-materials
router.post('/item-materials', async (req, res) => {
  try {
    const {
      orderMailItemId,
      materialTypeId,
      originalMaterial,
      originalSection,
      sectionUnitWeight,
      pieceUnitWeight,
      wasteWeightWith1Percent,
      quantityAt3000mm,
      chipSalePrice,
      rawMaterialId,
      process,
      alternative,
      suggestion,
      drawType,
      grossLength,
      weight,
      pieceQty,
      totalQty,
      priceEuro,
      priceTRY,
      priceDolar,
      pricePaund,
      quoteLink,
      volume,
      processedWeight,
      chipWeight,
      grossAmount,
      netAmount
    } = req.body;

    // Convert pieceQty to float to handle decimal values
    const pieceQtyValue = pieceQty ? parseFloat(pieceQty) : null;
    
    const result = await executeQuery(
      `INSERT INTO OrderMailItemMaterials (
        orderMailItemId, materialTypeId, originalMaterial, rawMaterialId, process, alternative, suggestion,
        originalSection, sectionUnitWeight, pieceUnitWeight, wasteWeightWith1Percent, quantityAt3000mm, chipSalePrice,
        drawType, gross_length, weight, pieceQty, totalQty, priceEuro, priceTRY, priceDolar, pricePaund,
        quoteLink, volume, processedWeight, chipWeight, grossAmount, netAmount
      )
      OUTPUT INSERTED.*
      VALUES (
        @orderMailItemId, @materialTypeId, @originalMaterial, @rawMaterialId, @process, @alternative, @suggestion,
        @originalSection, @sectionUnitWeight, @pieceUnitWeight, @wasteWeightWith1Percent, @quantityAt3000mm, @chipSalePrice,
        @drawType, @grossLength, @weight, @pieceQty, @totalQty, @priceEuro, @priceTRY, @priceDolar, @pricePaund,
        @quoteLink, @volume, @processedWeight, @chipWeight, @grossAmount, @netAmount
      )`,
      {
        orderMailItemId, materialTypeId, originalMaterial, rawMaterialId, process, alternative, suggestion,
        originalSection, sectionUnitWeight, pieceUnitWeight, wasteWeightWith1Percent, quantityAt3000mm, chipSalePrice,
        drawType, grossLength, weight, pieceQty: pieceQtyValue, totalQty, priceEuro, priceTRY, priceDolar, pricePaund,
        quoteLink, volume, processedWeight, chipWeight, grossAmount, netAmount
      }
    );
    res.status(201).json(result.recordset[0]);
  } catch (error) {
    res.status(500).json({ error: 'OrderMailItemMaterials add error', details: error.message });
  }
});

// PUT /api/order-mail-management/item-materials/:id
router.put('/item-materials/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      materialTypeId,
      originalMaterial,
      originalSection,
      sectionUnitWeight,
      pieceUnitWeight,
      wasteWeightWith1Percent,
      quantityAt3000mm,
      chipSalePrice,
      rawMaterialId,
      process,
      alternative,
      suggestion,
      drawType,
      grossLength,
      weight,
      pieceQty,
      totalQty,
      priceEuro,
      priceTRY,
      priceDolar,
      pricePaund,
      quoteLink,
      volume,
      processedWeight,
      chipWeight,
      grossAmount,
      netAmount
    } = req.body;

    // Convert pieceQty to float to handle decimal values
    const pieceQtyValue = pieceQty ? parseFloat(pieceQty) : null;
    
    await executeQuery(
      `UPDATE OrderMailItemMaterials SET 
        materialTypeId = @materialTypeId,
        originalMaterial = @originalMaterial,
        originalSection = @originalSection,
        sectionUnitWeight = @sectionUnitWeight,
        pieceUnitWeight = @pieceUnitWeight,
        wasteWeightWith1Percent = @wasteWeightWith1Percent,
        quantityAt3000mm = @quantityAt3000mm,
        chipSalePrice = @chipSalePrice,
        rawMaterialId = @rawMaterialId,
        process = @process,
        alternative = @alternative,
        suggestion = @suggestion,
        drawType = @drawType,
        gross_length = @grossLength,
        weight = @weight,
        pieceQty = @pieceQty,
        totalQty = @totalQty,
        priceEuro = @priceEuro,
        priceTRY = @priceTRY,
        priceDolar = @priceDolar,
        pricePaund = @pricePaund,
        quoteLink = @quoteLink,
        volume = @volume,
        processedWeight = @processedWeight,
        chipWeight = @chipWeight,
        grossAmount = @grossAmount,
        netAmount = @netAmount,
        updated_at = GETDATE()
      WHERE id = @id`,
      {
        id, materialTypeId, originalMaterial, originalSection, sectionUnitWeight, pieceUnitWeight, wasteWeightWith1Percent, quantityAt3000mm, chipSalePrice, rawMaterialId, process, alternative, suggestion,
        drawType, grossLength, weight, pieceQty: pieceQtyValue, totalQty, priceEuro, priceTRY, priceDolar, pricePaund,
        quoteLink, volume, processedWeight, chipWeight, grossAmount, netAmount
      }
    );
    res.json({ message: 'OrderMailItemMaterial updated' });
  } catch (error) {
    res.status(500).json({ error: 'OrderMailItemMaterials update error', details: error.message });
  }
});

// --- Raw materials minimal list for dropdown ---
// GET /api/order-mail-management/raw-materials
router.get('/raw-materials', async (req, res) => {
  try {
    const { search = '', activeOnly = 'true', top = '100' } = req.query;
    const params = {};
    let where = 'WHERE 1=1';
    if (activeOnly === 'true') {
      where += ' AND [Active] = 1';
    }
    if (search) {
      where += ' AND ([rawMaterialName] LIKE @search OR [rawMaterialStandardNO] LIKE @search)';
      params.search = `%${search}%`;
    }
    const query = `
      SELECT TOP(${parseInt(top, 10) || 100})
        [ID] as id,
        [rawMaterialName],
        [rawMaterialStandardNO],
        [specificWeight],
        [Active]
      FROM [libal1].[dbo].[RawMaterials]
      ${where}
      ORDER BY [rawMaterialName] ASC
    `;
    const result = await executeQuery(query, params);
    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ error: 'RawMaterials list error', details: error.message });
  }
});

// DELETE /api/order-mail-management/item-materials/:id
router.delete('/item-materials/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await executeQuery('DELETE FROM OrderMailItemMaterials WHERE id = @id', { id });
    res.json({ message: 'OrderMailItemMaterial deleted' });
  } catch (error) {
    res.status(500).json({ error: 'OrderMailItemMaterials delete error', details: error.message });
  }
});

export default router;