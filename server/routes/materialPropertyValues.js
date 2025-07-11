import express from 'express';
import sql from 'mssql';
import { pool, poolConnect } from '../db/stajconfig.js'; // veya ihtiyacına göre executeQuery de ekleyebilirsin

const router = express.Router();

// Özellik değeri ekleme
router.post('/', async (req, res) => {
  const { quoteId, materialTypeId, propertyId, value } = req.body;

  try {
    await poolConnect; // Bağlantı hazır mı kontrolü
   await pool.request()
     .input('quoteId', sql.Int, quoteId)
     .input('materialTypeId', sql.Int, materialTypeId)
     .input('propertyId', sql.Int, propertyId)
     .input('value', sql.NVarChar(255), value)
     .query(`
       INSERT INTO MaterialPropertyValues (quoteId, materialTypeId, propertyId, value)
       VALUES (@quoteId, @materialTypeId, @propertyId, @value)
     `);

    res.status(201).json({ message: 'Özellik değeri başarıyla kaydedildi.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Veritabanı hatası.' });
  }
});

// Özellik değerlerini çekme
router.get('/', async (req, res) => {
  const { quoteId, materialTypeId } = req.query;
  try {
    await poolConnect;
    const result = await pool.request()
      .input('quoteId', sql.Int, quoteId)
      .input('materialTypeId', sql.Int, materialTypeId)
      .query(`
        SELECT propertyId, value FROM MaterialPropertyValues
        WHERE quoteId = @quoteId AND materialTypeId = @materialTypeId
      `);
    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Veritabanı hatası.' });
  }
});

export default router;