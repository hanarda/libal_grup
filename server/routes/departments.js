import express from 'express';
import { pool } from '../db/stajconfig.js';
import sql from 'mssql';

const router = express.Router();

// Get all departments
router.get('/', async (req, res) => {
  try {
    console.log('[DEPARTMENTS] Fetching all departments...');
    await pool.connect();
    const result = await pool.request().query(
      'SELECT ID, departmentCode, departmentName FROM [LIBALSYS_NEW].[db_accessadmin].[Departments] ORDER BY departmentCode'
    );
    console.log('[DEPARTMENTS] Query result:', result.recordset);
    res.json({ data: result.recordset });
  } catch (err) {
    console.error('[DEPARTMENTS] Error:', err);
    res.status(500).json({ error: 'Failed to fetch departments', details: err.message });
  }
});

// Assuming you have a departments table with columns: ID, departmentCode, departmentName
router.post('/add', async (req, res) => {
     const { departmentCode, departmentName } = req.body;

     console.log('[DEPARTMENTS] POST /add - Incoming body:', req.body);

     if (!departmentCode || !departmentName) {
          console.log('[DEPARTMENTS] POST /add - Missing fields:', { departmentCode, departmentName });
          return res.status(400).json({
          error: "missing dependencies",
          message: "Fill all the fields"
          });
     }

     try {
          await pool.connect();

          const query = `
          INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[Departments] (
               [departmentCode],
               [departmentName]
          )
          OUTPUT INSERTED.ID
          VALUES (
               @departmentCode,
               @departmentName
          )
          `;

          console.log('[DEPARTMENTS] POST /add - SQL Query:', query);
          console.log('[DEPARTMENTS] POST /add - Params:', { departmentCode, departmentName });

          const request = pool.request();
          request.input('departmentCode', sql.NVarChar, departmentCode);
          request.input('departmentName', sql.NVarChar, departmentName);

          const result = await request.query(query);
          console.log('[DEPARTMENTS] POST /add - SQL Result:', result.recordset);
          const newDepartmentId = result.recordset[0].ID;

          res.status(201).json({ 
          message: 'Department added successfully',
          id: newDepartmentId,
          });
     } catch (err) {
          console.error('--- [DEPARTMENTS] Error adding department:', err);
          res.status(500).json({ error: err.message });
     }
});

export default router;