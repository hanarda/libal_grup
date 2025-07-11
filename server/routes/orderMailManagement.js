import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { executeQuery } from '../db/stajconfig.js';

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
    const result = await executeQuery('SELECT * FROM OrderMails', {}, 'OrderMailManagement - Get all order mails');
    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ error: 'Veritabanı hatası', details: error.message });
  }
});

// OrderMail ekleme
router.post('/add', async (req, res) => {
  const body = req.body;
  const MaterialTypeId = body.MaterialTypeId;
  // Diğer alanlar zaten body'de var

  try {
    const result = await executeQuery(
      `INSERT INTO OrderMails (
        quote_no, quote_date, delivery_date, document_no, project_no, customer_project_no,
        first_delivery_date, revised_delivery, company_name, product_name, part_code,
        drawing_no, libal_code, quantity, batch_qty, shortcut, date, euro_rate,
        dollar_rate, pound_rate, status, MaterialTypeId
      ) VALUES (
        @quote_no, @quote_date, @delivery_date, @document_no, @project_no, @customer_project_no,
        @first_delivery_date, @revised_delivery, @company_name, @product_name, @part_code,
        @drawing_no, @libal_code, @quantity, @batch_qty, @shortcut, @date, @euro_rate,
        @dollar_rate, @pound_rate, @status, @MaterialTypeId
      )`,
      { ...body, MaterialTypeId },
      'OrderMailManagement - Add order mail'
    );
    res.status(201).json({ message: 'OrderMail başarıyla eklendi!' });
  } catch (error) {
    res.status(500).json({ error: 'Kayıt eklenemedi', details: error.message });
  }
});

// OrderMail güncelleme
router.put('/update/:id', async (req, res) => {
  const id = req.params.id;
  const body = req.body;
  const MaterialTypeId = body.MaterialTypeId;
  // Diğer alanlar zaten body'de var

  try {
    const result = await executeQuery(
      `UPDATE OrderMails SET
        quote_no = @quote_no,
        quote_date = @quote_date,
        delivery_date = @delivery_date,
        document_no = @document_no,
        project_no = @project_no,
        customer_project_no = @customer_project_no,
        first_delivery_date = @first_delivery_date,
        revised_delivery = @revised_delivery,
        company_name = @company_name,
        product_name = @product_name,
        part_code = @part_code,
        drawing_no = @drawing_no,
        libal_code = @libal_code,
        quantity = @quantity,
        batch_qty = @batch_qty,
        shortcut = @shortcut,
        date = @date,
        euro_rate = @euro_rate,
        dollar_rate = @dollar_rate,
        pound_rate = @pound_rate,
        status = @status,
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
      { ...body, id, MaterialTypeId },
      'OrderMailManagement - Update order mail'
    );
    res.json({ message: 'OrderMail başarıyla güncellendi!' });
  } catch (error) {
    res.status(500).json({ error: 'Kayıt güncellenemedi', details: error.message });
  }
});

// OrderMail silme
router.delete('/delete/:id', async (req, res) => {
  const id = req.params.id;
  try {
    // 1. MaterialPropertyValues tablosundan sil
    await executeQuery(
      `DELETE FROM MaterialPropertyValues WHERE quoteId = @id`,
      { id },
      'OrderMailManagement - Delete related material property values'
    );
    // 2. OrderMails tablosundan sil
    await executeQuery(
      `DELETE FROM OrderMails WHERE id = @id`,
      { id },
      'OrderMailManagement - Delete order mail'
    );
    res.json({ message: 'OrderMail ve ilişkili property value kayıtları başarıyla silindi!' });
  } catch (error) {
    res.status(500).json({ error: 'Kayıt silinemedi', details: error.message });
  }
});

export default router;
