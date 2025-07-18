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
    const drawingsResult = await executeQuery('SELECT * FROM OrderMailDrawings', {}, 'OrderMailManagement - Get all drawings');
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
        quote_no, quote_date, deadline, document_no, project_no, customer_project_no,
        first_delivery_date, revised_delivery, company_name, product_name, part_code,
        libal_code, quantity, batch_qty, shortcut, date, euro_rate,
        dollar_rate, pound_rate, MaterialTypeId
      ) VALUES (
        @quote_no, @quote_date, @deadline, @document_no, @project_no, @customer_project_no,
        @first_delivery_date, @revised_delivery, @company_name, @product_name, @part_code,
        @libal_code, @quantity, @batch_qty, @shortcut, @date, @euro_rate,
        @dollar_rate, @pound_rate, @MaterialTypeId
      );
      SELECT SCOPE_IDENTITY() AS id;
    `;
    const allowedFields = [
      'quote_no', 'quote_date', 'deadline', 'document_no', 'project_no', 'customer_project_no',
      'first_delivery_date', 'revised_delivery', 'company_name', 'product_name', 'part_code',
      'libal_code', 'quantity', 'batch_qty', 'shortcut', 'date', 'euro_rate',
      'dollar_rate', 'pound_rate', 'MaterialTypeId'
    ];
    allowedFields.forEach(field => {
      orderMailRequest.input(field, body[field] ?? null);
    });
    const orderMailResult = await orderMailRequest.query(insertOrderMailQuery);
    const orderMailId = orderMailResult.recordset[0].id;
    // 2. drawings array'i varsa OrderMailDrawings tablosuna ekle
    for (const d of drawings) {
      const drawingReq = new sql.Request(transaction);
      drawingReq.input('order_mail_id', orderMailId);
      drawingReq.input('drawing_no', d.drawing_no || null);
      drawingReq.input('drawing_path', d.drawing_path || null);
      drawingReq.input('quantity', d.quantity || 1);
      await drawingReq.query(`
        INSERT INTO OrderMailDrawings (order_mail_id, drawing_no, drawing_path, quantity)
        VALUES (@order_mail_id, @drawing_no, @drawing_path, @quantity)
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
    'quote_no', 'quote_date', 'deadline', 'document_no', 'project_no', 'customer_project_no',
    'first_delivery_date', 'revised_delivery', 'company_name', 'product_name', 'part_code',
    'libal_code', 'quantity', 'batch_qty', 'shortcut', 'date', 'euro_rate',
    'dollar_rate', 'pound_rate', 'MaterialTypeId',
    'OrigMat', 'Process', 'Alternative', 'Suggestion', 'Section', 'DrawType', 'WallThick', 'Weight',
    'PieceQty', 'TotalQty', 'PriceEuro', 'PriceTRY', 'PurchasePrice', 'QuoteLink', 'Volume',
    'ProcWeight', 'ChipWeight', 'GrossAmount', 'NetAmount'
  ];
  const updateParams = { id, MaterialTypeId };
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
        project_no = @project_no,
        customer_project_no = @customer_project_no,
        first_delivery_date = @first_delivery_date,
        revised_delivery = @revised_delivery,
        company_name = @company_name,
        product_name = @product_name,
        part_code = @part_code,
        libal_code = @libal_code,
        quantity = @quantity,
        batch_qty = @batch_qty,
        shortcut = @shortcut,
        date = @date,
        euro_rate = @euro_rate,
        dollar_rate = @dollar_rate,
        pound_rate = @pound_rate,
        OrigMat = @OrigMat,
        Process = @Process,
        Alternative = @Alternative,
        Suggestion = @Suggestion,
        Section = @Section,
        DrawType = @DrawType,
        WallThick = @WallThick,
        Weight = @Weight,
        PieceQty = @PieceQty,
        TotalQty = @TotalQty,
        PriceEuro = @PriceEuro,
        PriceTRY = @PriceTRY,
        PurchasePrice = @PurchasePrice,
        QuoteLink = @QuoteLink,
        Volume = @Volume,
        ProcWeight = @ProcWeight,
        ChipWeight = @ChipWeight,
        GrossAmount = @GrossAmount,
        NetAmount = @NetAmount,
        MaterialTypeId = @MaterialTypeId
      WHERE id = @id`,
      updateParams,
      'OrderMailManagement - Update order mail'
    );
    // 2. Eğer drawings dizisi varsa, önce sil sonra ekle
    if (Array.isArray(drawings)) {
      await executeQuery(
        `DELETE FROM OrderMailDrawings WHERE order_mail_id = @order_mail_id`,
        { order_mail_id: id },
        'OrderMailManagement - Delete old drawings for update'
      );
      for (const d of drawings) {
        await executeQuery(
          `INSERT INTO OrderMailDrawings (order_mail_id, drawing_no, drawing_path, quantity)
           VALUES (@order_mail_id, @drawing_no, @drawing_path, @quantity)`,
          {
            order_mail_id: id,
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
      `DELETE FROM OrderMailDrawings WHERE order_mail_id = @id`,
      { id },
      'OrderMailManagement - Delete related drawings'
    );
    // 2. MaterialPropertyValues tablosundan sil
    await executeQuery(
      `DELETE FROM MaterialPropertyValues WHERE quoteId = @id`,
      { id },
      'OrderMailManagement - Delete related material property values'
    );
    // 3. OrderMails tablosundan sil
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

export default router;