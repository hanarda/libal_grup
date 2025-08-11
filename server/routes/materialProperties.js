import express from 'express';
import { pool, poolConnect } from '../db/stajconfig.js';

const router = express.Router();

// GET: Get all properties for a material type
router.get('/:materialTypeId', async (req, res) => {
  try {
    const { materialTypeId } = req.params;
    await poolConnect;
    const result = await pool.request()
      .input('materialTypeId', materialTypeId)
      .query('SELECT * FROM MaterialProperties WHERE materialTypeId = @materialTypeId');
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST: Add a new property
router.post('/', async (req, res) => {
  try {
    const { materialTypeId, measureName } = req.body;
    await poolConnect;
    await pool.request()
      .input('materialTypeId', materialTypeId)
      .input('measureName', measureName)
      .query('INSERT INTO MaterialProperties (materialTypeId, measureName) VALUES (@materialTypeId, @measureName)');
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router; 