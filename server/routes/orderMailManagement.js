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
    // 2. Tüm OrderMailItems'ı çek
    const itemsResult = await executeQuery('SELECT * FROM OrderMailItems', {}, 'OrderMailManagement - Get all order mail items');
    const items = itemsResult.recordset;
    // 3. Tüm OrderMailItemDrawings'i çek
    const drawingsResult = await executeQuery('SELECT * FROM OrderMailItemDrawings', {}, 'OrderMailManagement - Get all item drawings');
    const drawings = drawingsResult.recordset;
    // 4. Her mailin altına ilgili item'ları ve onların çizimlerini ekle
    const mailsWithItems = mails.map(mail => {
      const relatedItems = items.filter(item => String(item.order_mail_id) === String(mail.id)).map(item => ({
        ...item,
        drawings: drawings.filter(d => String(d.order_mail_item_id) === String(item.id))
      }));
      return {
        ...mail,
        items: relatedItems
      };
    });
    res.json(mailsWithItems);
  } catch (error) {
    res.status(500).json({ error: 'Veritabanı hatası', details: error.message });
  }
});

// OrderMail ekleme
router.post('/add', async (req, res) => {
  const body = req.body;
  const items = body.items || [];
  const pool = await poolConnect;
  const transaction = new sql.Transaction(pool);
  try {
    await transaction.begin();
    // 1. OrderMail kaydı
    const orderMailRequest = new sql.Request(transaction);
    const insertOrderMailQuery = `
      INSERT INTO OrderMails (
        quote_no, quote_date, deadline, document_no, project_no, customer_project_no,
        first_delivery_date, revised_delivery, company_name, product_name, date, euro_rate,
        dollar_rate, pound_rate, MaterialTypeId
      ) VALUES (
        @quote_no, @quote_date, @deadline, @document_no, @project_no, @customer_project_no,
        @first_delivery_date, @revised_delivery, @company_name, @product_name, @date, @euro_rate,
        @dollar_rate, @pound_rate, @MaterialTypeId
      );
      SELECT SCOPE_IDENTITY() AS id;
    `;
    const allowedFields = [
      'quote_no', 'quote_date', 'deadline', 'document_no', 'project_no', 'customer_project_no',
      'first_delivery_date', 'revised_delivery', 'company_name', 'product_name', 'date', 'euro_rate',
      'dollar_rate', 'pound_rate', 'MaterialTypeId'
    ];
    allowedFields.forEach(field => {
      orderMailRequest.input(field, body[field] ?? null);
    });
    const orderMailResult = await orderMailRequest.query(insertOrderMailQuery);
    const orderMailId = orderMailResult.recordset[0].id;
    // 2. items array'i varsa OrderMailItems tablosuna ekle
    for (const item of items) {
      const itemReq = new sql.Request(transaction);
      const insertItemQuery = `
        INSERT INTO OrderMailItems (
          order_mail_id, part_code, libal_code, yearly_quantity, batch_qty, date
        ) VALUES (
          @order_mail_id, @part_code, @libal_code, @yearly_quantity, @batch_qty, @date
        );
        SELECT SCOPE_IDENTITY() AS id;
      `;
      itemReq.input('order_mail_id', orderMailId);
      itemReq.input('part_code', item.part_code || null);
      itemReq.input('libal_code', item.libal_code || null);
      itemReq.input('yearly_quantity', item.yearly_quantity || null);
      itemReq.input('batch_qty', item.batch_qty || null);
      itemReq.input('date', item.date || null);
      const itemResult = await itemReq.query(insertItemQuery);
      const itemId = itemResult.recordset[0].id;
      // 3. drawings array'i varsa OrderMailItemDrawings tablosuna ekle
      if (Array.isArray(item.drawings)) {
        for (const d of item.drawings) {
          const drawingReq = new sql.Request(transaction);
          drawingReq.input('order_mail_item_id', itemId);
          drawingReq.input('drawing_path', d.drawing_path || null);
          drawingReq.input('drawing_no', d.drawing_no || null);
          drawingReq.input('quantity', d.quantity || 1);
          await drawingReq.query(`
            INSERT INTO OrderMailItemDrawings (order_mail_item_id, drawing_path, drawing_no, quantity)
            VALUES (@order_mail_item_id, @drawing_path, @drawing_no, @quantity)
          `);
        }
      }
    }
    await transaction.commit();
    res.status(201).json({ message: 'OrderMail ve kalemler başarıyla eklendi!' });
  } catch (error) {
    if (transaction._aborted !== true) await transaction.rollback();
    res.status(500).json({ error: 'Kayıt eklenemedi', details: error.message });
  }
});

// OrderMail güncelleme
router.put('/update/:id', async (req, res) => {
  let id = req.params.id;
  const body = req.body;
  const items = body.items || [];
  const pool = await poolConnect;
  const transaction = new sql.Transaction(pool);
  try {
    await transaction.begin();
    // 1. OrderMail güncelle
    const orderMailRequest = new sql.Request(transaction);
    const updateOrderMailQuery = `
      UPDATE OrderMails SET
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
        date = @date,
        euro_rate = @euro_rate,
        dollar_rate = @dollar_rate,
        pound_rate = @pound_rate,
        MaterialTypeId = @MaterialTypeId
      WHERE id = @id
    `;
    const allowedFields = [
      'quote_no', 'quote_date', 'deadline', 'document_no', 'project_no', 'customer_project_no',
      'first_delivery_date', 'revised_delivery', 'company_name', 'product_name', 'date', 'euro_rate',
      'dollar_rate', 'pound_rate', 'MaterialTypeId'
    ];
    allowedFields.forEach(field => {
      orderMailRequest.input(field, body[field] ?? null);
    });
    orderMailRequest.input('id', id);
    await orderMailRequest.query(updateOrderMailQuery);
    // 2. Eski OrderMailItems ve OrderMailItemDrawings sil
    const deleteItemsReq = new sql.Request(transaction);
    await deleteItemsReq.query(`
      DELETE FROM OrderMailItemDrawings WHERE order_mail_item_id IN (SELECT id FROM OrderMailItems WHERE order_mail_id = ${id});
      DELETE FROM OrderMailItems WHERE order_mail_id = ${id};
    `);
    // 3. Yeni items ve drawings ekle
    for (const item of items) {
      const itemReq = new sql.Request(transaction);
      const insertItemQuery = `
        INSERT INTO OrderMailItems (
          order_mail_id, part_code, libal_code, yearly_quantity, batch_qty, date
        ) VALUES (
          @order_mail_id, @part_code, @libal_code, @yearly_quantity, @batch_qty, @date
        );
        SELECT SCOPE_IDENTITY() AS id;
      `;
      itemReq.input('order_mail_id', id);
      itemReq.input('part_code', item.part_code || null);
      itemReq.input('libal_code', item.libal_code || null);
      itemReq.input('yearly_quantity', item.yearly_quantity || null);
      itemReq.input('batch_qty', item.batch_qty || null);
      itemReq.input('date', item.date || null);
      const itemResult = await itemReq.query(insertItemQuery);
      const itemId = itemResult.recordset[0].id;
      if (Array.isArray(item.drawings)) {
        for (const d of item.drawings) {
          const drawingReq = new sql.Request(transaction);
          drawingReq.input('order_mail_item_id', itemId);
          drawingReq.input('drawing_path', d.drawing_path || null);
          drawingReq.input('drawing_no', d.drawing_no || null);
          drawingReq.input('quantity', d.quantity || 1);
          await drawingReq.query(`
            INSERT INTO OrderMailItemDrawings (order_mail_item_id, drawing_path, drawing_no, quantity)
            VALUES (@order_mail_item_id, @drawing_path, @drawing_no, @quantity)
          `);
        }
      }
    }
    await transaction.commit();
    res.json({ message: 'OrderMail başarıyla güncellendi!' });
  } catch (error) {
    if (transaction._aborted !== true) await transaction.rollback();
    res.status(500).json({ error: 'Kayıt güncellenemedi', details: error.message });
  }
});

// OrderMail silme
router.delete('/delete/:id', async (req, res) => {
  const id = req.params.id;
  try {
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