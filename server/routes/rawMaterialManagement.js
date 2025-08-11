import express from 'express';
import { pool, executeQuery } from '../db/stajconfig.js';

const router = express.Router();

// GET all raw material groups
router.get('/groups', async (req, res) => {
  try {
    console.log('=== FETCHING RAW MATERIAL GROUPS ===');
    
    // First check if the table exists
    const tableCheckQuery = `
      SELECT COUNT(*) as tableExists
      FROM INFORMATION_SCHEMA.TABLES
      WHERE TABLE_SCHEMA = 'db_accessadmin'
      AND TABLE_NAME = 'rawMaterialsGroups'
    `;
    
    const tableCheck = await executeQuery(tableCheckQuery, {}, 'Check if rawMaterialsGroups table exists');
    const tableExists = tableCheck.recordset[0].tableExists > 0;
    
    if (!tableExists) {
      console.log('rawMaterialsGroups table does not exist, using fallback data');
      // Return fallback data if table doesn't exist
      return res.json(getMockGroups());
    }
    
    // Query the database for raw material groups
    const query = `
      SELECT [ID]
        ,[groupName]
        ,[groupNameEN]
        ,[info]
        ,[Active]
        ,[devCode]
        ,[createdDate]
        ,[createdBy]
      FROM [LIBALSYS_NEW].[db_accessadmin].[rawMaterialsGroups]
      ORDER BY [groupName] ASC
    `;
    
    const result = await executeQuery(query, {}, 'Get all raw material groups');
    
    if (result.recordset.length === 0) {
      console.log('No raw material groups found, returning fallback data');
      return res.json(getMockGroups());
    }
    
    const mappedGroups = result.recordset.map(group => ({
      id: group.ID,
      name: group.groupName || `Group ${group.ID}`,
      nameEn: group.groupNameEN || group.groupName || `Group ${group.ID}`,
      info: group.info || '***',
      status: group.Active === 1 ? 'aktif' : 'pasif'
    }));
    
    return res.json(mappedGroups);
  } catch (err) {
    console.error('Error fetching raw material groups:', err);
    return res.status(500).json({ 
      error: 'Failed to fetch raw material groups',
      details: err.message
    });
  }
});

// Add a new raw material group
router.post('/groups', async (req, res) => {
  try {
    const { name, nameEn, info } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: 'Group name is required' });
    }
    
    const query = `
      INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[rawMaterialsGroups]
        ([groupName]
        ,[groupNameEN]
        ,[info]
        ,[Active]
        ,[createdDate]
        ,[createdBy])
      VALUES
        (@name
        ,@nameEn
        ,@info
        ,1
        ,GETDATE()
        ,1)
      
      SELECT SCOPE_IDENTITY() as ID
    `;
    
    const params = {
      name,
      nameEn: nameEn || name,
      info: info || ''
    };
    
    const result = await executeQuery(query, params, 'Add new raw material group');
    const newGroupId = result.recordset[0].ID;
    
    return res.status(201).json({ 
      success: true, 
      message: 'Group added successfully',
      id: newGroupId
    });
  } catch (err) {
    console.error('Error adding raw material group:', err);
    return res.status(500).json({ 
      error: 'Failed to add raw material group',
      details: err.message
    });
  }
});

// Update a raw material group
router.put('/groups/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, nameEn, info } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: 'Group name is required' });
    }
    
    const query = `
      UPDATE [LIBALSYS_NEW].[db_accessadmin].[rawMaterialsGroups]
      SET [groupName] = @name
        ,[groupNameEN] = @nameEn
        ,[info] = @info
      WHERE [ID] = @id
      
      SELECT [ID]
        ,[groupName]
        ,[groupNameEN]
        ,[info]
        ,[Active]
      FROM [LIBALSYS_NEW].[db_accessadmin].[rawMaterialsGroups]
      WHERE [ID] = @id
    `;
    
    const params = {
      id: parseInt(id),
      name,
      nameEn: nameEn || name,
      info: info || ''
    };
    
    const result = await executeQuery(query, params, 'Update raw material group');
    
    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Group not found' });
    }
    
    const updatedGroup = {
      id: result.recordset[0].ID,
      name: result.recordset[0].groupName,
      nameEn: result.recordset[0].groupNameEN,
      info: result.recordset[0].info,
      status: result.recordset[0].Active === 1 ? 'aktif' : 'pasif'
    };
    
    return res.json(updatedGroup);
  } catch (err) {
    console.error('Error updating raw material group:', err);
    return res.status(500).json({ 
      error: 'Failed to update raw material group',
      details: err.message
    });
  }
});

// Update raw material group status
router.patch('/groups/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { active } = req.body;
    
    if (active === undefined) {
      return res.status(400).json({ error: 'Active status is required' });
    }
    
    const query = `
      UPDATE [LIBALSYS_NEW].[db_accessadmin].[rawMaterialsGroups]
      SET [Active] = @active
      WHERE [ID] = @id
    `;
    
    const params = {
      id: parseInt(id),
      active: active ? 1 : 0
    };
    
    await executeQuery(query, params, 'Update raw material group status');
    
    return res.json({ 
      success: true, 
      message: 'Group status updated successfully' 
    });
  } catch (err) {
    console.error('Error updating raw material group status:', err);
    return res.status(500).json({ 
      error: 'Failed to update raw material group status',
      details: err.message
    });
  }
});

// Helper function to get mock groups if database fails
function getMockGroups() {
  return [
    { id: 1, name: 'DÜŞÜK ALAŞIM K...', nameEn: 'LOW ALLOY CARBON ST...', info: '1040', status: 'aktif' },
    { id: 2, name: 'YÜKSEK ALAŞIM K...', nameEn: 'HIGH ALLOY CARBON ST...', info: '4140', status: 'aktif' },
    { id: 3, name: 'ALÜMİNYUM', nameEn: 'ALUMINIUM', info: '***', status: 'aktif' },
    { id: 4, name: 'DÖKÜM', nameEn: 'CAST IRON', info: 'GG25', status: 'aktif' },
    { id: 5, name: 'DÜŞÜK ALAŞIM DÜ...', nameEn: 'LOW ALLOY LOW CARB...', info: 'C10+C', status: 'aktif' },
    { id: 6, name: 'ÖZEL KARBON ÇELİK', nameEn: 'SPECIAL CARBON STEEL', info: 'ETG 100', status: 'aktif' },
    { id: 7, name: 'PASLANMAZ ÇELİK', nameEn: 'STAINLESS STEEL', info: '304 AT', status: 'aktif' },
    { id: 8, name: 'PASLANMAZ ÇELİK ...', nameEn: 'STAINLESS STEEL HIGH ...', info: '316L', status: 'aktif' },
    { id: 9, name: 'PİRİNÇ', nameEn: 'BRASS', info: 'CuZn39Pb3', status: 'aktif' },
    { id: 10, name: 'PLASTİK', nameEn: 'POM', info: 'TECAFORM_500', status: 'aktif' },
    { id: 11, name: 'SEMENTASYON ÇELİK...', nameEn: 'CASE HARDENING STEEL', info: '8620', status: 'aktif' },
  ];
}

// GET all raw material standards
router.get('/standards', async (req, res) => {
  try {
    console.log('=== FETCHING RAW MATERIAL STANDARDS ===');
    
    // First check if the table exists
    const tableCheckQuery = `
      SELECT COUNT(*) as tableExists
      FROM INFORMATION_SCHEMA.TABLES
      WHERE TABLE_SCHEMA = 'db_accessadmin'
      AND TABLE_NAME = 'rawMaterialStandards'
    `;
    
    const tableCheck = await executeQuery(tableCheckQuery, {}, 'Check if rawMaterialStandards table exists');
    const tableExists = tableCheck.recordset[0].tableExists > 0;
    
    if (!tableExists) {
      console.log('rawMaterialStandards table does not exist, using fallback data');
      // Return fallback data if table doesn't exist
      return res.json(getMockStandards());
    }
    
    // Query the database for raw material standards
    const query = `
      SELECT [ID]
        ,[StandardName]
        ,[info]
        ,[Active]
        ,[devCode]
        ,[createdDate]
        ,[createdBy]
      FROM [LIBALSYS_NEW].[db_accessadmin].[rawMaterialStandards]
      ORDER BY [StandardName] ASC
    `;
    
    const result = await executeQuery(query, {}, 'Get all raw material standards');
    
    if (result.recordset.length === 0) {
      console.log('No raw material standards found, returning fallback data');
      return res.json(getMockStandards());
    }
    
    const mappedStandards = result.recordset.map(standard => ({
      id: standard.ID,
      standardName: standard.StandardName || `Standard ${standard.ID}`,
      info: standard.info || '***',
      status: standard.Active === 1 ? 'aktif' : 'pasif',
      devCode: standard.devCode,
      createdDate: standard.createdDate
    }));
    
    return res.json(mappedStandards);
  } catch (err) {
    console.error('Error fetching raw material standards:', err);
    return res.status(500).json({ 
      error: 'Failed to fetch raw material standards',
      details: err.message
    });
  }
});

// Add a new raw material standard
router.post('/standards', async (req, res) => {
  try {
    const { standardName, info } = req.body;
    
    if (!standardName) {
      return res.status(400).json({ error: 'Standard name is required' });
    }
    
    const query = `
      INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[rawMaterialStandards]
        ([StandardName]
        ,[info]
        ,[Active]
        ,[createdDate]
        ,[createdBy])
      VALUES
        (@standardName
        ,@info
        ,1
        ,GETDATE()
        ,1)
      
      SELECT SCOPE_IDENTITY() as ID
    `;
    
    const params = {
      standardName,
      info: info || ''
    };
    
    const result = await executeQuery(query, params, 'Add new raw material standard');
    const newStandardId = result.recordset[0].ID;
    
    return res.status(201).json({ 
      success: true, 
      message: 'Standard added successfully',
      id: newStandardId
    });
  } catch (err) {
    console.error('Error adding raw material standard:', err);
    return res.status(500).json({ 
      error: 'Failed to add raw material standard',
      details: err.message
    });
  }
});

// Update a raw material standard
router.put('/standards/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { standardName, info } = req.body;
    
    if (!standardName) {
      return res.status(400).json({ error: 'Standard name is required' });
    }
    
    const query = `
      UPDATE [LIBALSYS_NEW].[db_accessadmin].[rawMaterialStandards]
      SET [StandardName] = @standardName
        ,[info] = @info
      WHERE [ID] = @id
      
      SELECT [ID]
        ,[StandardName]
        ,[info]
        ,[Active]
        ,[createdDate]
      FROM [LIBALSYS_NEW].[db_accessadmin].[rawMaterialStandards]
      WHERE [ID] = @id
    `;
    
    const params = {
      id: parseInt(id),
      standardName,
      info: info || ''
    };
    
    const result = await executeQuery(query, params, 'Update raw material standard');
    
    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Standard not found' });
    }
    
    const updatedStandard = {
      id: result.recordset[0].ID,
      standardName: result.recordset[0].StandardName,
      info: result.recordset[0].info,
      status: result.recordset[0].Active === 1 ? 'aktif' : 'pasif',
      createdDate: result.recordset[0].createdDate
    };
    
    return res.json(updatedStandard);
  } catch (err) {
    console.error('Error updating raw material standard:', err);
    return res.status(500).json({ 
      error: 'Failed to update raw material standard',
      details: err.message
    });
  }
});

// Update raw material standard status
router.patch('/standards/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { active } = req.body;
    
    if (active === undefined) {
      return res.status(400).json({ error: 'Active status is required' });
    }
    
    const query = `
      UPDATE [LIBALSYS_NEW].[db_accessadmin].[rawMaterialStandards]
      SET [Active] = @active
      WHERE [ID] = @id
    `;
    
    const params = {
      id: parseInt(id),
      active: active ? 1 : 0
    };
    
    await executeQuery(query, params, 'Update raw material standard status');
    
    return res.json({ 
      success: true, 
      message: 'Standard status updated successfully' 
    });
  } catch (err) {
    console.error('Error updating raw material standard status:', err);
    return res.status(500).json({ 
      error: 'Failed to update raw material standard status',
      details: err.message
    });
  }
});

// Helper function to get mock standards if database fails
function getMockStandards() {
  return [
    { id: 1, standardName: 'DIN 8077/EN ISO 15874', info: 'PP-R', status: 'aktif', createdDate: new Date(2024, 0, 15) },
    { id: 2, standardName: 'EN 10025-2', info: 'S235JR', status: 'aktif', createdDate: new Date(2024, 0, 16) },
    { id: 3, standardName: 'ASTM A36', info: 'A36', status: 'aktif', createdDate: new Date(2024, 0, 17) },
    { id: 4, standardName: 'JIS G4303', info: 'SUS304', status: 'aktif', createdDate: new Date(2024, 0, 20) },
    { id: 5, standardName: 'ASTM A276', info: '316L', status: 'aktif', createdDate: new Date(2024, 0, 22) },
    { id: 6, standardName: 'EN 755-2', info: 'AL6063', status: 'aktif', createdDate: new Date(2024, 1, 5) },
    { id: 7, standardName: 'EN 1653', info: 'CW617N', status: 'aktif', createdDate: new Date(2024, 1, 10) },
    { id: 8, standardName: 'DIN EN 10297-1', info: 'E355', status: 'aktif', createdDate: new Date(2024, 1, 15) }
  ];
}

// GET all raw material forms
router.get('/forms', async (req, res) => {
  try {
    console.log('=== FETCHING RAW MATERIAL FORMS ===');
    
    // First check if the table exists
    const tableCheckQuery = `
      SELECT COUNT(*) as tableExists
      FROM INFORMATION_SCHEMA.TABLES
      WHERE TABLE_SCHEMA = 'db_accessadmin'
      AND TABLE_NAME = 'rawMaterialFormNames'
    `;
    
    const tableCheck = await executeQuery(tableCheckQuery, {}, 'Check if rawMaterialFormNames table exists');
    const tableExists = tableCheck.recordset[0].tableExists > 0;
    
    if (!tableExists) {
      console.log('rawMaterialFormNames table does not exist, using fallback data');
      // Return fallback data if table doesn't exist
      return res.json(getMockForms());
    }
    
    // Query the database for raw material forms
    const query = `
      SELECT [ID]
        ,[formName]
        ,[info]
        ,[Active]
        ,[devCode]
        ,[createdDate]
        ,[createdBy]
      FROM [LIBALSYS_NEW].[db_accessadmin].[rawMaterialFormNames]
      ORDER BY [formName] ASC
    `;
    
    const result = await executeQuery(query, {}, 'Get all raw material forms');
    
    if (result.recordset.length === 0) {
      console.log('No raw material forms found, returning fallback data');
      return res.json(getMockForms());
    }
    
    const mappedForms = result.recordset.map(form => ({
      id: form.ID,
      formName: form.formName || `Form ${form.ID}`,
      info: form.info || '***',
      status: form.Active === '1' || form.Active === 1 ? 'aktif' : 'pasif',
      devCode: form.devCode,
      createdDate: form.createdDate
    }));
    
    return res.json(mappedForms);
  } catch (err) {
    console.error('Error fetching raw material forms:', err);
    return res.status(500).json({ 
      error: 'Failed to fetch raw material forms',
      details: err.message
    });
  }
});

// Add a new raw material form
router.post('/forms', async (req, res) => {
  try {
    const { formName, info } = req.body;
    
    if (!formName) {
      return res.status(400).json({ error: 'Form name is required' });
    }
    
    const query = `
      INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[rawMaterialFormNames]
        ([formName]
        ,[info]
        ,[Active]
        ,[createdDate]
        ,[createdBy])
      VALUES
        (@formName
        ,@info
        ,'1'
        ,GETDATE()
        ,1)
      
      SELECT SCOPE_IDENTITY() as ID
    `;
    
    const params = {
      formName,
      info: info || ''
    };
    
    const result = await executeQuery(query, params, 'Add new raw material form');
    const newFormId = result.recordset[0].ID;
    
    return res.status(201).json({ 
      success: true, 
      message: 'Form added successfully',
      id: newFormId
    });
  } catch (err) {
    console.error('Error adding raw material form:', err);
    return res.status(500).json({ 
      error: 'Failed to add raw material form',
      details: err.message
    });
  }
});

// Update a raw material form
router.put('/forms/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { formName, info } = req.body;
    
    if (!formName) {
      return res.status(400).json({ error: 'Form name is required' });
    }
    
    const query = `
      UPDATE [LIBALSYS_NEW].[db_accessadmin].[rawMaterialFormNames]
      SET [formName] = @formName
        ,[info] = @info
      WHERE [ID] = @id
      
      SELECT [ID]
        ,[formName]
        ,[info]
        ,[Active]
        ,[createdDate]
      FROM [LIBALSYS_NEW].[db_accessadmin].[rawMaterialFormNames]
      WHERE [ID] = @id
    `;
    
    const params = {
      id: parseInt(id),
      formName,
      info: info || ''
    };
    
    const result = await executeQuery(query, params, 'Update raw material form');
    
    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Form not found' });
    }
    
    const updatedForm = {
      id: result.recordset[0].ID,
      formName: result.recordset[0].formName,
      info: result.recordset[0].info,
      status: result.recordset[0].Active === '1' || result.recordset[0].Active === 1 ? 'aktif' : 'pasif',
      createdDate: result.recordset[0].createdDate
    };
    
    return res.json(updatedForm);
  } catch (err) {
    console.error('Error updating raw material form:', err);
    return res.status(500).json({ 
      error: 'Failed to update raw material form',
      details: err.message
    });
  }
});

// Update raw material form status
router.patch('/forms/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { active } = req.body;
    
    if (active === undefined) {
      return res.status(400).json({ error: 'Active status is required' });
    }
    
    const query = `
      UPDATE [LIBALSYS_NEW].[db_accessadmin].[rawMaterialFormNames]
      SET [Active] = @active
      WHERE [ID] = @id
    `;
    
    const params = {
      id: parseInt(id),
      active: active ? '1' : '0'
    };
    
    await executeQuery(query, params, 'Update raw material form status');
    
    return res.json({ 
      success: true, 
      message: 'Form status updated successfully' 
    });
  } catch (err) {
    console.error('Error updating raw material form status:', err);
    return res.status(500).json({ 
      error: 'Failed to update raw material form status',
      details: err.message
    });
  }
});

// Helper function to get mock forms if database fails
function getMockForms() {
  return [
    { id: 1, formName: 'Boru', info: 'Tube', status: 'aktif', createdDate: new Date(2024, 0, 10) },
    { id: 2, formName: 'Plaka', info: 'Plate', status: 'aktif', createdDate: new Date(2024, 0, 12) },
    { id: 3, formName: 'Çubuk', info: 'Rod', status: 'aktif', createdDate: new Date(2024, 0, 14) },
    { id: 4, formName: 'Profil', info: 'Profile', status: 'aktif', createdDate: new Date(2024, 0, 18) },
    { id: 5, formName: 'Tel', info: 'Wire', status: 'aktif', createdDate: new Date(2024, 0, 25) },
    { id: 6, formName: 'Sac', info: 'Sheet', status: 'aktif', createdDate: new Date(2024, 1, 2) },
    { id: 7, formName: 'Toz', info: 'Powder', status: 'aktif', createdDate: new Date(2024, 1, 8) },
    { id: 8, formName: 'Granül', info: 'Granule', status: 'aktif', createdDate: new Date(2024, 1, 12) }
  ];
}

// GET all form rows for a specific form
router.get('/forms/:formId/rows', async (req, res) => {
  try {
    const { formId } = req.params;
    console.log(`=== FETCHING RAW MATERIAL FORM ROWS FOR FORM ${formId} ===`);
    
    // First check if the table exists
    const tableCheckQuery = `
      SELECT COUNT(*) as tableExists
      FROM INFORMATION_SCHEMA.TABLES
      WHERE TABLE_SCHEMA = 'db_accessadmin'
      AND TABLE_NAME = 'rawMaterialFormNameRows'
    `;
    
    const tableCheck = await executeQuery(tableCheckQuery, {}, 'Check if rawMaterialFormNameRows table exists');
    const tableExists = tableCheck.recordset[0].tableExists > 0;
    
    if (!tableExists) {
      console.log('rawMaterialFormNameRows table does not exist, using fallback data');
      // Return fallback data if table doesn't exist
      return res.json(getMockFormRows(parseInt(formId)));
    }
    
    // Query the database for form rows
    const query = `
      SELECT [ID]
        ,[formID]
        ,[measureName]
        ,[measureNameEN]
        ,[measureType]
        ,[Active]
        ,[createdDate]
        ,[createdBy]
      FROM [LIBALSYS_NEW].[db_accessadmin].[rawMaterialFormNameRows]
      WHERE [formID] = @formId
      ORDER BY [ID] ASC
    `;
    
    const result = await executeQuery(query, { formId: parseInt(formId) }, 'Get all rows for a form');
    
    if (result.recordset.length === 0) {
      return res.json([]);
    }
    
    const mappedRows = result.recordset.map(row => ({
      id: row.ID,
      formId: row.formID,
      measureName: row.measureName || '',
      measureNameEN: row.measureNameEN || '',
      measureType: row.measureType,
      active: row.Active === 1,
      createdDate: row.createdDate
    }));
    
    return res.json(mappedRows);
  } catch (err) {
    console.error('Error fetching form rows:', err);
    return res.status(500).json({ 
      error: 'Failed to fetch form rows',
      details: err.message
    });
  }
});

// Add form rows for a specific form
router.post('/forms/:formId/rows', async (req, res) => {
  try {
    const { formId } = req.params;
    const { rows } = req.body;
    
    if (!rows || !Array.isArray(rows) || rows.length === 0) {
      return res.status(400).json({ error: 'Form rows data is required' });
    }
    
    const results = [];
    
    // Process each row
    for (const row of rows) {
      const { measureName, measureNameEN, measureType } = row;
      
      if (!measureName) {
        continue; // Skip rows without a measure name
      }
      
      const query = `
        INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[rawMaterialFormNameRows]
          ([formID]
          ,[measureName]
          ,[measureNameEN]
          ,[measureType]
          ,[Active]
          ,[createdDate]
          ,[createdBy])
        VALUES
          (@formId
          ,@measureName
          ,@measureNameEN
          ,@measureType
          ,1
          ,GETDATE()
          ,1)
        
        SELECT SCOPE_IDENTITY() as ID
      `;
      
      const params = {
        formId: parseInt(formId),
        measureName,
        measureNameEN: measureNameEN || '',
        measureType: measureType || 0
      };
      
      const result = await executeQuery(query, params, 'Add new form row');
      results.push({
        id: result.recordset[0].ID,
        formId: parseInt(formId),
        measureName,
        measureNameEN: measureNameEN || '',
        measureType: measureType || 0,
        active: true,
        createdDate: new Date()
      });
    }
    
    return res.status(201).json(results);
  } catch (err) {
    console.error('Error adding form rows:', err);
    return res.status(500).json({ 
      error: 'Failed to add form rows',
      details: err.message
    });
  }
});

// Update form rows for a specific form
router.put('/forms/:formId/rows', async (req, res) => {
  try {
    const { formId } = req.params;
    const { rows } = req.body;
    
    if (!rows || !Array.isArray(rows)) {
      return res.status(400).json({ error: 'Form rows data is required' });
    }
    
    // First, delete all existing rows for this form
    const deleteQuery = `
      DELETE FROM [LIBALSYS_NEW].[db_accessadmin].[rawMaterialFormNameRows]
      WHERE [formID] = @formId
    `;
    
    await executeQuery(deleteQuery, { formId: parseInt(formId) }, 'Delete existing form rows');
    
    // Then insert all new rows
    const results = [];
    
    // Process each row
    for (const row of rows) {
      const { measureName, measureNameEN, measureType } = row;
      
      if (!measureName) {
        continue; // Skip rows without a measure name
      }
      
      const query = `
        INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[rawMaterialFormNameRows]
          ([formID]
          ,[measureName]
          ,[measureNameEN]
          ,[measureType]
          ,[Active]
          ,[createdDate]
          ,[createdBy])
        VALUES
          (@formId
          ,@measureName
          ,@measureNameEN
          ,@measureType
          ,1
          ,GETDATE()
          ,1)
        
        SELECT SCOPE_IDENTITY() as ID
      `;
      
      const params = {
        formId: parseInt(formId),
        measureName,
        measureNameEN: measureNameEN || '',
        measureType: measureType || 0
      };
      
      const result = await executeQuery(query, params, 'Add updated form row');
      results.push({
        id: result.recordset[0].ID,
        formId: parseInt(formId),
        measureName,
        measureNameEN: measureNameEN || '',
        measureType: measureType || 0,
        active: true,
        createdDate: new Date()
      });
    }
    
    return res.json(results);
  } catch (err) {
    console.error('Error updating form rows:', err);
    return res.status(500).json({ 
      error: 'Failed to update form rows',
      details: err.message
    });
  }
});

// Helper function to get mock form rows if database fails
function getMockFormRows(formId) {
  const measureTypes = [0, 1, 2]; // Example measure types
  
  switch (formId) {
    case 1: // Boru (Tube)
      return [
        { id: 1, formId: 1, measureName: 'Dış Çap', measureNameEN: 'Outer Diameter', measureType: 0, active: true, createdDate: new Date(2024, 0, 10) },
        { id: 2, formId: 1, measureName: 'İç Çap', measureNameEN: 'Inner Diameter', measureType: 0, active: true, createdDate: new Date(2024, 0, 10) },
        { id: 3, formId: 1, measureName: 'Uzunluk', measureNameEN: 'Length', measureType: 0, active: true, createdDate: new Date(2024, 0, 10) }
      ];
    case 2: // Plaka (Plate)
      return [
        { id: 4, formId: 2, measureName: 'Genişlik', measureNameEN: 'Width', measureType: 0, active: true, createdDate: new Date(2024, 0, 12) },
        { id: 5, formId: 2, measureName: 'Uzunluk', measureNameEN: 'Length', measureType: 0, active: true, createdDate: new Date(2024, 0, 12) },
        { id: 6, formId: 2, measureName: 'Kalınlık', measureNameEN: 'Thickness', measureType: 0, active: true, createdDate: new Date(2024, 0, 12) }
      ];
    case 3: // Çubuk (Rod)
      return [
        { id: 7, formId: 3, measureName: 'Çap', measureNameEN: 'Diameter', measureType: 0, active: true, createdDate: new Date(2024, 0, 14) },
        { id: 8, formId: 3, measureName: 'Uzunluk', measureNameEN: 'Length', measureType: 0, active: true, createdDate: new Date(2024, 0, 14) }
      ];
    case 4: // Profil (Profile)
      return [
        { id: 9, formId: 4, measureName: 'Yükseklik', measureNameEN: 'Height', measureType: 0, active: true, createdDate: new Date(2024, 0, 18) },
        { id: 10, formId: 4, measureName: 'Genişlik', measureNameEN: 'Width', measureType: 0, active: true, createdDate: new Date(2024, 0, 18) },
        { id: 11, formId: 4, measureName: 'Kalınlık', measureNameEN: 'Thickness', measureType: 0, active: true, createdDate: new Date(2024, 0, 18) },
        { id: 12, formId: 4, measureName: 'Uzunluk', measureNameEN: 'Length', measureType: 0, active: true, createdDate: new Date(2024, 0, 18) }
      ];
    default:
      return [];
  }
}

// Add a new raw material
router.post('/raw-materials', async (req, res) => {
  try {
    const { 
      rawMaterialGroupID,
      rawMaterialStandardID,
      rawMaterialName,
      rawMaterialStandardNO,
      specificWeight,
      info
    } = req.body;
    
    // Validate required fields
    if (!rawMaterialGroupID || !rawMaterialStandardID || !rawMaterialName) {
      return res.status(400).json({ error: 'Group ID, Standard ID, and Material Name are required fields' });
    }
    
    const query = `
      INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[rawMaterials]
        ([rawMaterialGroupID]
        ,[rawMaterialStandardID]
        ,[rawMaterialName]
        ,[rawMaterialStandardNO]
        ,[specificWeight]
        ,[info]
        ,[Active]
        ,[createdDate]
        ,[createdBy])
      VALUES
        (@rawMaterialGroupID
        ,@rawMaterialStandardID
        ,@rawMaterialName
        ,@rawMaterialStandardNO
        ,@specificWeight
        ,@info
        ,1
        ,GETDATE()
        ,1)
      
      SELECT SCOPE_IDENTITY() as ID
    `;
    
    const params = {
      rawMaterialGroupID,
      rawMaterialStandardID,
      rawMaterialName: rawMaterialName || '',
      rawMaterialStandardNO: rawMaterialStandardNO || '',
      specificWeight: specificWeight || null,
      info: info || ''
    };
    
    try {
      const result = await executeQuery(query, params, 'Add new raw material');
      const newMaterialId = result.recordset[0].ID;
      
      return res.status(201).json({ 
        success: true, 
        message: 'Raw material added successfully',
        id: newMaterialId
      });
    } catch (dbErr) {
      console.error('Database error when adding raw material:', dbErr);
      
      // Check if error is due to missing table
      if (dbErr.message && dbErr.message.includes('Invalid object name')) {
        // Table doesn't exist, use mock response
        return res.status(201).json({ 
          success: true, 
          message: 'Raw material simulated creation (table not found)',
          id: Math.floor(Math.random() * 1000) + 1
        });
      }
      
      throw dbErr;
    }
  } catch (err) {
    console.error('Error adding raw material:', err);
    return res.status(500).json({ 
      error: 'Failed to add raw material',
      details: err.message
    });
  }
});

// GET all raw material names (for dropdowns)
router.get('/raw-material-names', async (req, res) => {
  try {
    console.log('=== FETCHING RAW MATERIAL NAMES ===');
    
    // First check if the table exists
    const tableCheckQuery = `
      SELECT COUNT(*) as tableExists
      FROM INFORMATION_SCHEMA.TABLES
      WHERE TABLE_SCHEMA = 'db_accessadmin'
      AND TABLE_NAME = 'rawMaterials'
    `;
    
    const tableCheck = await executeQuery(tableCheckQuery, {}, 'Check if rawMaterials table exists');
    const tableExists = tableCheck.recordset[0].tableExists > 0;
    
    if (!tableExists) {
      console.log('rawMaterials table does not exist, using fallback data');
      // Return fallback data if table doesn't exist
      return res.json(getMockMaterialNames());
    }
    
    // Query the database for raw material names
    const query = `
      SELECT DISTINCT [rawMaterialName]
      FROM [LIBALSYS_NEW].[db_accessadmin].[rawMaterials]
      WHERE [Active] = 1
      ORDER BY [rawMaterialName] ASC
    `;
    
    const result = await executeQuery(query, {}, 'Get all raw material names');
    
    if (result.recordset.length === 0) {
      console.log('No raw material names found, returning fallback data');
      return res.json(getMockMaterialNames());
    }
    
    const materialNames = result.recordset.map(item => item.rawMaterialName);
    
    return res.json(materialNames);
  } catch (err) {
    console.error('Error fetching raw material names:', err);
    return res.status(500).json({ 
      error: 'Failed to fetch raw material names',
      details: err.message
    });
  }
});

// Helper function to get mock material names if database fails
function getMockMaterialNames() {
  return [
    "Steel",
    "Aluminum",
    "Copper",
    "Plastic",
    "Rubber",
    "Bronze",
    "Titanium",
    "PVC",
    "Glass",
    "Carbon Fiber"
  ];
}

export default router; 