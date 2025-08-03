import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { executeQuery } from '../db/stajconfig.js';
import sql from 'mssql';
import { poolConnect } from '../db/stajconfig.js';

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
  // İleride: Dosya yolunu veritabanına kaydetme işlemi eklenebilir
  res.json({
    message: 'Drawing uploaded successfully',
    fileName: req.file.filename,
    filePath: `/uploads/${req.file.filename}`
  });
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
  try {
    const { id } = req.params;
    await executeQuery('DELETE FROM OrderMailItems WHERE id=@id', { id });
    res.json({ message: 'OrderMailItem deleted' });
  } catch (error) {
    res.status(500).json({ error: 'OrderMailItems delete error', details: error.message });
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
    const result = await executeQuery('SELECT * FROM OrderMailsOperations WHERE order_mail_item_id = @order_mail_item_id', { order_mail_item_id: itemId });
    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ error: 'OrderMailsOperations get error', details: error.message });
  }
});

// POST /api/order-mail-management/item-operations
router.post('/item-operations', async (req, res) => {
  try {
    const { order_mail_item_id, operation_name, adet_var, kayipli_surec, isleme_suresi, verim, ayar_suresi, birim_fiyat, tutar } = req.body;
    const result = await executeQuery(
      `INSERT INTO OrderMailsOperations (order_mail_item_id, operation_name, adet_var, kayipli_surec, isleme_suresi, verim, ayar_suresi, birim_fiyat, tutar)
       OUTPUT INSERTED.*
       VALUES (@order_mail_item_id, @operation_name, @adet_var, @kayipli_surec, @isleme_suresi, @verim, @ayar_suresi, @birim_fiyat, @tutar)`,
      { order_mail_item_id, operation_name, adet_var, kayipli_surec, isleme_suresi, verim, ayar_suresi, birim_fiyat, tutar }
    );
    res.status(201).json(result.recordset[0]);
  } catch (error) {
    res.status(500).json({ error: 'OrderMailsOperations add error', details: error.message });
  }
});

// PUT /api/order-mail-management/item-operations/:id
router.put('/item-operations/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { operation_name, adet_var, kayipli_surec, isleme_suresi, verim, ayar_suresi, birim_fiyat, tutar } = req.body;
    await executeQuery(
      `UPDATE OrderMailsOperations SET operation_name=@operation_name, adet_var=@adet_var, kayipli_surec=@kayipli_surec, isleme_suresi=@isleme_suresi, verim=@verim, ayar_suresi=@ayar_suresi, birim_fiyat=@birim_fiyat, tutar=@tutar WHERE id=@id`,
      { id, operation_name, adet_var, kayipli_surec, isleme_suresi, verim, ayar_suresi, birim_fiyat, tutar }
    );
    res.json({ message: 'OrderMailsOperation updated' });
  } catch (error) {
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
      SELECT omim.*, mt.Name as materialTypeName 
      FROM OrderMailItemMaterials omim
      LEFT JOIN MaterialTypes mt ON omim.materialTypeId = mt.Id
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
      process,
      alternative,
      suggestion,
      drawType,
      weight,
      pieceQty,
      totalQty,
      priceEuro,
      priceTRY,
      purchasePrice,
      quoteLink,
      volume,
      processedWeight,
      chipWeight,
      grossAmount,
      netAmount
    } = req.body;

    const result = await executeQuery(
      `INSERT INTO OrderMailItemMaterials (
        orderMailItemId, materialTypeId, originalMaterial, process, alternative, suggestion,
        drawType, weight, pieceQty, totalQty, priceEuro, priceTRY, purchasePrice,
        quoteLink, volume, processedWeight, chipWeight, grossAmount, netAmount
      )
      OUTPUT INSERTED.*
      VALUES (
        @orderMailItemId, @materialTypeId, @originalMaterial, @process, @alternative, @suggestion,
        @drawType, @weight, @pieceQty, @totalQty, @priceEuro, @priceTRY, @purchasePrice,
        @quoteLink, @volume, @processedWeight, @chipWeight, @grossAmount, @netAmount
      )`,
      {
        orderMailItemId, materialTypeId, originalMaterial, process, alternative, suggestion,
        drawType, weight, pieceQty, totalQty, priceEuro, priceTRY, purchasePrice,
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
      process,
      alternative,
      suggestion,
      drawType,
      weight,
      pieceQty,
      totalQty,
      priceEuro,
      priceTRY,
      purchasePrice,
      quoteLink,
      volume,
      processedWeight,
      chipWeight,
      grossAmount,
      netAmount
    } = req.body;

    await executeQuery(
      `UPDATE OrderMailItemMaterials SET 
        materialTypeId = @materialTypeId,
        originalMaterial = @originalMaterial,
        process = @process,
        alternative = @alternative,
        suggestion = @suggestion,
        drawType = @drawType,
        weight = @weight,
        pieceQty = @pieceQty,
        totalQty = @totalQty,
        priceEuro = @priceEuro,
        priceTRY = @priceTRY,
        purchasePrice = @purchasePrice,
        quoteLink = @quoteLink,
        volume = @volume,
        processedWeight = @processedWeight,
        chipWeight = @chipWeight,
        grossAmount = @grossAmount,
        netAmount = @netAmount,
        updated_at = GETDATE()
      WHERE id = @id`,
      {
        id, materialTypeId, originalMaterial, process, alternative, suggestion,
        drawType, weight, pieceQty, totalQty, priceEuro, priceTRY, purchasePrice,
        quoteLink, volume, processedWeight, chipWeight, grossAmount, netAmount
      }
    );
    res.json({ message: 'OrderMailItemMaterial updated' });
  } catch (error) {
    res.status(500).json({ error: 'OrderMailItemMaterials update error', details: error.message });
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