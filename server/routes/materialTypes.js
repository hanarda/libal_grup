import express from 'express';
import { executeQuery } from '../db/stajconfig.js';

const router = express.Router();

// GET /api/material-types
router.get('/', async (req, res) => {
  try {
    const result = await executeQuery('SELECT Id, Name FROM MaterialTypes', {}, 'MaterialTypes - Get all');
    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ error: 'Veritabanı hatası', details: error.message });
  }
});

// POST /api/material-types
router.post('/', async (req, res) => {
  const { name } = req.body;
  if (!name || typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'Geçerli bir isim giriniz.' });
  }
  try {
    await executeQuery('INSERT INTO MaterialTypes (Name) VALUES (@name)', { name }, 'MaterialTypes - Add');
    res.status(201).json({ message: 'Madde cinsi eklendi!' });
  } catch (error) {
    res.status(500).json({ error: 'Veritabanı hatası', details: error.message });
  }
});

export default router; 