import express from 'express';
import sql from 'mssql';
import { pool, poolConnect } from '../db/stajconfig.js'; // veya ihtiyacına göre executeQuery de ekleyebilirsin

const router = express.Router();

// Özellik değeri ekleme/güncelleme
router.post('/', async (req, res) => {
  const { orderMailItemId, materialTypeId, propertyId, value } = req.body;

  try {
    await poolConnect; // Bağlantı hazır mı kontrolü
    
    // Önce OrderMailItemMaterials tablosundan ilgili kaydı bul
    const materialResult = await pool.request()
      .input('orderMailItemId', sql.Int, orderMailItemId)
      .input('materialTypeId', sql.Int, materialTypeId)
      .query(`
        SELECT omim.id 
        FROM OrderMailItemMaterials omim
        WHERE omim.orderMailItemId = @orderMailItemId AND omim.materialTypeId = @materialTypeId
      `);

    if (!materialResult.recordset.length) {
      return res.status(404).json({ error: 'Material record not found' });
    }

    const orderMailItemMaterialId = materialResult.recordset[0].id;

    // Önce mevcut property değerini kontrol et
    const existingPropertyResult = await pool.request()
      .input('orderMailItemMaterialId', sql.Int, orderMailItemMaterialId)
      .input('propertyId', sql.Int, propertyId)
      .query(`
        SELECT Id FROM MaterialPropertyValues 
        WHERE orderMailItemMaterialId = @orderMailItemMaterialId AND propertyId = @propertyId
      `);

    if (existingPropertyResult.recordset.length > 0) {
      // Mevcut kaydı güncelle
      await pool.request()
        .input('orderMailItemMaterialId', sql.Int, orderMailItemMaterialId)
        .input('propertyId', sql.Int, propertyId)
        .input('value', sql.NVarChar(255), value)
        .query(`
          UPDATE MaterialPropertyValues 
          SET value = @value 
          WHERE orderMailItemMaterialId = @orderMailItemMaterialId AND propertyId = @propertyId
        `);
    } else {
      // Yeni kayıt oluştur
      await pool.request()
        .input('orderMailItemMaterialId', sql.Int, orderMailItemMaterialId)
        .input('materialTypeId', sql.Int, materialTypeId)
        .input('propertyId', sql.Int, propertyId)
        .input('value', sql.NVarChar(255), value)
        .query(`
          INSERT INTO MaterialPropertyValues (orderMailItemMaterialId, materialTypeId, propertyId, value)
          VALUES (@orderMailItemMaterialId, @materialTypeId, @propertyId, @value)
        `);
    }

    res.status(201).json({ message: 'Özellik değeri başarıyla kaydedildi.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Veritabanı hatası.' });
  }
});

// Özellik değerlerini çekme
router.get('/', async (req, res) => {
  const { orderMailItemId, materialTypeId } = req.query;
  try {
    await poolConnect;
    const result = await pool.request()
      .input('orderMailItemId', sql.Int, orderMailItemId)
      .input('materialTypeId', sql.Int, materialTypeId)
      .query(`
        SELECT mpv.propertyId, mpv.value 
        FROM MaterialPropertyValues mpv
        INNER JOIN OrderMailItemMaterials omim ON mpv.orderMailItemMaterialId = omim.id
        WHERE omim.orderMailItemId = @orderMailItemId AND mpv.materialTypeId = @materialTypeId
      `);
    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Veritabanı hatası.' });
  }
});

export default router;