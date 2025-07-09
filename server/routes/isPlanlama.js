import express from 'express';
import {pool} from '../db/stajconfig.js';
import sql from 'mssql';
import {nanoid} from 'nanoid';

const router = express.Router();

// ===== PERFORMANCE OPTIMIZATION NOTES =====
// TODO: Create these indexes for better performance:
// CREATE INDEX IX_isPlanlama_search ON isPlanlama (jobCode, jobName, departmentCode);
// CREATE INDEX IX_isPlanlama_hierarchy ON isPlanlama (parentJobID, jobLevel);
// CREATE INDEX IX_isPlanlama_department ON isPlanlama (departmentCode);
// CREATE INDEX IX_isPlanlama_active_date ON isPlanlama (Active, createdDate);
// CREATE INDEX IX_isPlanlama_management ON isPlanlama (isManagerial, isOperational);

// --- IS PLANLAMA (JOB PLANNING) CRUD ---

// Dropdown search endpoint for jobs (ID and jobName only)
router.get('/dropdownSearch', async (req, res) => {
  try {
    const search = req.query.q;
    let query = `
      SELECT ID, jobName
      FROM [LIBALSYS_NEW].[db_accessadmin].[isPlanlama]
      WHERE jobName IS NOT NULL
    `;
    let request = pool.request();
    if (search) {
      query += ' AND jobName LIKE @search';
      request = request.input('search', sql.NVarChar, `%${search}%`);
    }
    query += ' ORDER BY jobName';
    const result = await request.query(query);
    res.json({ data: result.recordset });
  } catch (error) {
    console.error('Error fetching job dropdown data:', error);
    res.status(500).json({ error: 'Failed to fetch job dropdown data' });
  }
});

// Get all jobs with advanced filtering, searching, sorting, and pagination
router.get('/', async (req, res) => {
  try {
    const validSortColumns = {
      ID: 'j.ID',
      jobCode: 'j.jobCode',
      jobName: 'j.jobName',
      parentJobID: 'j.parentJobID',
      jobLevel: 'j.jobLevel',
      departmentCode: 'j.departmentCode',
      maxEmployees: 'j.maxEmployees',
      currentEmployees: 'j.currentEmployees',
      isManagerial: 'j.isManagerial',
      isOperational: 'j.isOperational',
      Active: 'j.Active',
      createdDate: 'j.createdDate',
      createdBy: 'j.createdBy'
    };

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const sortBy = req.query.sortBy || 'jobLevel';
    const sortDir = req.query.sortDir?.toLowerCase() === 'desc' ? 'DESC' : 'ASC';
    const searchTerm = req.query.searchTerm || '';
    const departmentFilter = req.query.departmentFilter || '';
    const levelFilter = req.query.levelFilter || '';
    const managerialFilter = req.query.managerialFilter || '';

    // Build filters from query
    const columnFilters = {};
    Object.keys(req.query).forEach(key => {
      if (key.endsWith('Filter') && req.query[key]) {
        const columnName = key.replace('Filter', '');
        if (validSortColumns[columnName]) {
          columnFilters[columnName] = req.query[key];
        }
      }
    });

    let whereClauses = [];
    let request = pool.request();
    let counter = 1;

    // Search functionality
    if (searchTerm) {
      const searchFields = [
        'j.jobCode',
        'j.jobName',
        'j.jobDescription',
        'j.departmentCode',
        'j.jobResponsibilities',
        'j.requiredSkills',
        'j.salaryGrade'
      ];
      const searchConditions = searchFields.map(field => `${field} LIKE @searchTermParam`);
      whereClauses.push(`(${searchConditions.join(' OR ')})`);
      request = request.input('searchTermParam', sql.NVarChar, `%${searchTerm}%`);
    }

    // Department filter
    if (departmentFilter) {
      whereClauses.push('j.departmentCode = @departmentFilterParam');
      request = request.input('departmentFilterParam', sql.NVarChar, departmentFilter);
    }

    // Level filter
    if (levelFilter) {
      whereClauses.push('j.jobLevel = @levelFilterParam');
      request = request.input('levelFilterParam', sql.Int, parseInt(levelFilter));
    }

    // Managerial filter
    if (managerialFilter) {
      const isManagerial = managerialFilter.toLowerCase() === 'true' ? 1 : 0;
      whereClauses.push('j.isManagerial = @managerialFilterParam');
      request = request.input('managerialFilterParam', sql.Bit, isManagerial);
    }

    // Dynamic column filters
    Object.entries(columnFilters).forEach(([column, value]) => {
      const paramName = `filter_${counter++}`;
      const columnRef = (column === 'jobLevel' || column === 'maxEmployees' || column === 'currentEmployees') 
        ? `CAST(${validSortColumns[column]} AS NVARCHAR(50))`
        : validSortColumns[column];
      whereClauses.push(`${columnRef} LIKE @${paramName}`);
      request = request.input(paramName, sql.NVarChar, `%${value}%`);
    });

    const whereSQL = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';
    const offset = (page - 1) * limit;
    const orderSQL = validSortColumns[sortBy] ? validSortColumns[sortBy] : 'j.jobLevel';

    // Main query with hierarchy information
    const selectColumns = `
      j.ID,
      j.jobCode,
      j.jobName,
      j.jobDescription,
      j.parentJobID,
      j.jobLevel,
      j.departmentCode,
      j.jobResponsibilities,
      j.requiredSkills,
      j.minExperience,
      j.maxEmployees,
      j.currentEmployees,
      j.salaryGrade,
      j.isManagerial,
      j.isOperational,
      j.info,
      j.devCode,
      j.Active,
      j.createdDate,
      j.createdBy,
      j.updatedDate,
      j.updatedBy,
      parent.jobName as parentJobName
    `;

    const query = `
      SELECT * FROM (
        SELECT ${selectColumns}, ROW_NUMBER() OVER (ORDER BY ${orderSQL} ${sortDir}) as rn
        FROM [LIBALSYS_NEW].[db_accessadmin].[isPlanlama] j
        LEFT JOIN [LIBALSYS_NEW].[db_accessadmin].[isPlanlama] parent ON j.parentJobID = parent.ID
        ${whereSQL}
      ) as sub
      WHERE rn BETWEEN @startRow AND @endRow
    `;

    request = request.input('startRow', sql.Int, offset + 1).input('endRow', sql.Int, offset + limit);
    const result = await request.query(query);

    // Get total count for pagination
    const countQuery = `
      SELECT COUNT(*) as total 
      FROM [LIBALSYS_NEW].[db_accessadmin].[isPlanlama] j 
      ${whereSQL}
    `;
    const countRequest = pool.request();
    
    // Re-add search parameters for count query
    if (searchTerm) {
      countRequest.input('searchTermParam', sql.NVarChar, `%${searchTerm}%`);
    }
    if (departmentFilter) {
      countRequest.input('departmentFilterParam', sql.NVarChar, departmentFilter);
    }
    if (levelFilter) {
      countRequest.input('levelFilterParam', sql.Int, parseInt(levelFilter));
    }
    if (managerialFilter) {
      const isManagerial = managerialFilter.toLowerCase() === 'true' ? 1 : 0;
      countRequest.input('managerialFilterParam', sql.Bit, isManagerial);
    }

    const countResult = await countRequest.query(countQuery);
    const total = countResult.recordset[0].total;

    console.log(`[IS_PLANLAMA] Fetched ${result.recordset.length} jobs (page ${page}/${Math.ceil(total / limit)})`);

    res.json({
      data: result.recordset,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      filters: {
        searchTerm,
        departmentFilter,
        levelFilter,
        managerialFilter
      }
    });
  } catch (err) {
    console.error('Error fetching jobs:', err);
    res.status(500).json({ error: 'Failed to fetch jobs', details: err.message });
  }
});

// Get job hierarchy tree - Special endpoint for tree view
router.get('/hierarchy', async (req, res) => {
  try {
    await pool.connect();
    
    const query = `
      WITH JobHierarchy AS (
        -- Root level (General Manager)
        SELECT 
          j.ID,
          j.jobCode,
          j.jobName,
          j.parentJobID,
          j.jobLevel,
          j.departmentCode,
          j.isManagerial,
          j.isOperational,
          j.currentEmployees,
          j.maxEmployees,
          j.Active,
          CAST(j.jobName AS NVARCHAR(MAX)) as HierarchyPath,
          0 as Depth
        FROM [LIBALSYS_NEW].[db_accessadmin].[isPlanlama] j
        WHERE j.parentJobID IS NULL AND j.Active = 1
        
        UNION ALL
        
        -- Recursive part
        SELECT 
          child.ID,
          child.jobCode,
          child.jobName,
          child.parentJobID,
          child.jobLevel,
          child.departmentCode,
          child.isManagerial,
          child.isOperational,
          child.currentEmployees,
          child.maxEmployees,
          child.Active,
          CAST(parent.HierarchyPath + ' > ' + child.jobName AS NVARCHAR(MAX)),
          parent.Depth + 1
        FROM [LIBALSYS_NEW].[db_accessadmin].[isPlanlama] child
        INNER JOIN JobHierarchy parent ON child.parentJobID = parent.ID
        WHERE child.Active = 1
      )
      SELECT * FROM JobHierarchy
      ORDER BY jobLevel, departmentCode, jobName
    `;
    
    const result = await pool.request().query(query);
    
    res.json({
      data: result.recordset,
      message: 'Job hierarchy fetched successfully'
    });
  } catch (err) {
    console.error('Error fetching job hierarchy:', err);
    res.status(500).json({ error: 'Failed to fetch job hierarchy', details: err.message });
  }
});

// Get job by ID with detailed information
router.get('/:ID', async (req, res) => {
  const { ID } = req.params;
  
  try {
    // Validate that ID is a number
    const jobId = parseInt(ID);
    if (isNaN(jobId)) {
      return res.status(400).json({ 
        error: 'Invalid job ID. ID must be a number.' 
      });
    }

    await pool.connect();

    // Query to get specific job by ID with parent and children information
    const query = `
      SELECT 
        j.ID,
        j.jobCode,
        j.jobName,
        j.jobDescription,
        j.parentJobID,
        j.jobLevel,
        j.departmentCode,
        j.jobResponsibilities,
        j.requiredSkills,
        j.minExperience,
        j.maxEmployees,
        j.currentEmployees,
        j.salaryGrade,
        j.isManagerial,
        j.isOperational,
        j.info,
        j.devCode,
        j.Active,
        j.createdDate,
        j.createdBy,
        j.updatedDate,
        j.updatedBy,
        parent.jobName as parentJobName,
        parent.jobCode as parentJobCode
      FROM [LIBALSYS_NEW].[db_accessadmin].[isPlanlama] j
      LEFT JOIN [LIBALSYS_NEW].[db_accessadmin].[isPlanlama] parent ON j.parentJobID = parent.ID
      WHERE j.ID = @ID
    `;

    const request = pool.request();
    request.input('ID', sql.Int, jobId);
    const result = await request.query(query);

    // Check if job exists
    if (result.recordset.length === 0) {
      return res.status(404).json({ 
        error: 'Job not found',
        message: `No job found with ID: ${jobId}` 
      });
    }

    // Get children jobs
    const childrenQuery = `
      SELECT ID, jobCode, jobName, jobLevel, departmentCode, isManagerial, currentEmployees, maxEmployees
      FROM [LIBALSYS_NEW].[db_accessadmin].[isPlanlama]
      WHERE parentJobID = @ID AND Active = 1
      ORDER BY jobLevel, jobName
    `;
    
    const childrenRequest = pool.request();
    childrenRequest.input('ID', sql.Int, jobId);
    const childrenResult = await childrenRequest.query(childrenQuery);

    // Return the job data with children
    const job = result.recordset[0];
    job.children = childrenResult.recordset;
    
    console.log(`[SUCCESS] Fetched job ID: ${jobId}`);
    res.status(200).json(job);

  } catch (error) {
    console.error('[ERROR] Error fetching job by ID:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to fetch job data' 
    });
  }
});

// Add a new job - OPTIMIZED for speed
router.post('/', async (req, res) => {
  const { 
    jobCode, 
    jobName, 
    jobDescription, 
    parentJobID, 
    parentJobId,
    jobLevel, 
    departmentCode, 
    jobResponsibilities, 
    requiredSkills, 
    minExperience, 
    maxEmployees, 
    currentEmployees, 
    salaryGrade, 
    isManagerial, 
    isOperational, 
    info, 
    Active, 
    createdBy 
  } = req.body;
  
  const startTime = Date.now();
  console.log('--- [IS_PLANLAMA] POST / - Adding new job (OPTIMIZED) ---');
  console.log('--- [IS_PLANLAMA] Request body:', req.body);
  
  try {
    const devCode = nanoid();
    const createdDate = new Date();
    console.log('--- [IS_PLANLAMA] Generated devCode:', devCode);
    console.log('--- [IS_PLANLAMA] Generated createdDate:', createdDate);
    
    await pool.connect();
    
    const parentId = parentJobID !== undefined ? parentJobID : (parentJobId !== undefined ? parentJobId : null);
    console.log('[IS_PLANLAMA] POST parentJobID:', parentId);
    
    // Validate parent job exists if parentJobID is provided
    if (parentId) {
      const parentCheck = await pool.request()
        .input('parentJobID', sql.Int, parentId)
        .query('SELECT ID FROM [LIBALSYS_NEW].[db_accessadmin].[isPlanlama] WHERE ID = @parentJobID AND Active = 1');
      
      if (parentCheck.recordset.length === 0) {
        return res.status(400).json({ 
          error: 'Invalid parent job ID',
          message: `No active job found with ID: ${parentId}` 
        });
      }
    }
    
    // Insert new job
    const query = `
      INSERT INTO [LIBALSYS_NEW].[db_accessadmin].[isPlanlama] (
        [jobCode],
        [jobName],
        [jobDescription],
        [parentJobID],
        [jobLevel],
        [departmentCode],
        [jobResponsibilities],
        [requiredSkills],
        [minExperience],
        [maxEmployees],
        [currentEmployees],
        [salaryGrade],
        [isManagerial],
        [isOperational],
        [info],
        [devCode],
        [Active],
        [createdDate],
        [createdBy]
      )
      OUTPUT INSERTED.ID
      VALUES (
        @jobCode,
        @jobName,
        @jobDescription,
        @parentJobID,
        @jobLevel,
        @departmentCode,
        @jobResponsibilities,
        @requiredSkills,
        @minExperience,
        @maxEmployees,
        @currentEmployees,
        @salaryGrade,
        @isManagerial,
        @isOperational,
        @info,
        @devCode,
        @Active,
        @createdDate,
        @createdBy
      );
    `;
    
    const request = pool.request();
    request.input('jobCode', sql.NVarChar, jobCode);
    request.input('jobName', sql.NVarChar, jobName);
    request.input('jobDescription', sql.NVarChar, jobDescription);
    request.input('parentJobID', sql.Int, parentId === '' ? null : parentId);
    request.input('jobLevel', sql.Int, jobLevel);
    request.input('departmentCode', sql.NVarChar, departmentCode);
    request.input('jobResponsibilities', sql.NVarChar, jobResponsibilities);
    request.input('requiredSkills', sql.NVarChar, requiredSkills);
    request.input('minExperience', sql.Int, minExperience || 0);
    request.input('maxEmployees', sql.Int, maxEmployees || 1);
    request.input('currentEmployees', sql.Int, currentEmployees || 0);
    request.input('salaryGrade', sql.NVarChar, salaryGrade);
    request.input('isManagerial', sql.Bit, isManagerial || 0);
    request.input('isOperational', sql.Bit, isOperational || 1);
    request.input('info', sql.NVarChar, info);
    request.input('devCode', sql.NVarChar, devCode);
    request.input('Active', sql.Bit, Active !== undefined ? Active : 1);
    request.input('createdDate', sql.DateTime, createdDate);
    request.input('createdBy', sql.NVarChar, createdBy);
    
    const result = await request.query(query);
    const newJobId = result.recordset[0].ID;
    
    console.log(`--- [IS_PLANLAMA] Job added successfully with ID ${newJobId} in ${Date.now() - startTime}ms`);
    res.status(201).json({ 
      message: 'Job added successfully',
      id: newJobId,
      devCode: devCode,
      createdDate: createdDate,
      performance: {
        insertTime: Date.now() - startTime
      }
    });
  } catch (err) {
    console.error('--- [IS_PLANLAMA] Error adding job:', err);
    console.error(`--- [IS_PLANLAMA] Insert failed after ${Date.now() - startTime}ms`);
    res.status(500).json({ error: err.message });
  }
});

// Update a job
router.put('/:ID', async (req, res) => {
  const { ID } = req.params;
  const { 
    jobCode, 
    jobName, 
    jobDescription, 
    parentJobID, 
    parentJobId,
    jobLevel, 
    departmentCode, 
    jobResponsibilities, 
    requiredSkills, 
    minExperience, 
    maxEmployees, 
    currentEmployees, 
    salaryGrade, 
    isManagerial, 
    isOperational, 
    info, 
    Active,
    updatedBy 
  } = req.body;
  
  const startTime = Date.now();
  console.log(`--- [IS_PLANLAMA] PUT /${ID} - Updating job ---`);
  console.log('--- [IS_PLANLAMA] Request body:', req.body);
  
  try {
    // Validate that ID is a number
    const jobId = parseInt(ID);
    if (isNaN(jobId)) {
      return res.status(400).json({ 
        error: 'Invalid job ID. ID must be a number.' 
      });
    }

    await pool.connect();

    // First check if job exists
    const checkQuery = `
      SELECT [ID] FROM [LIBALSYS_NEW].[db_accessadmin].[isPlanlama]
      WHERE [ID] = @ID
    `;
    
    const checkRequest = pool.request();
    checkRequest.input('ID', sql.Int, jobId);
    const checkResult = await checkRequest.query(checkQuery);
    
    if (checkResult.recordset.length === 0) {
      return res.status(404).json({ 
        error: 'Job not found',
        message: `No job found with ID: ${jobId}` 
      });
    }

    // Validate parent job exists if parentJobID is provided and changed
    if (parentJobID && parentJobID !== jobId) {
      const parentCheck = await pool.request()
        .input('parentJobID', sql.Int, parentJobID)
        .query('SELECT ID FROM [LIBALSYS_NEW].[db_accessadmin].[isPlanlama] WHERE ID = @parentJobID AND Active = 1');
      
      if (parentCheck.recordset.length === 0) {
        return res.status(400).json({ 
          error: 'Invalid parent job ID',
          message: `No active job found with ID: ${parentJobID}` 
        });
      }
    }

    const parentIdPut = parentJobID !== undefined ? parentJobID : (parentJobId !== undefined ? parentJobId : null);
    console.log('[IS_PLANLAMA] PUT parentJobID:', parentIdPut);

    // Update the job
    const updateQuery = `
      UPDATE [LIBALSYS_NEW].[db_accessadmin].[isPlanlama] 
      SET 
        [jobCode] = @jobCode,
        [jobName] = @jobName,
        [jobDescription] = @jobDescription,
        [parentJobID] = @parentJobID,
        [jobLevel] = @jobLevel,
        [departmentCode] = @departmentCode,
        [jobResponsibilities] = @jobResponsibilities,
        [requiredSkills] = @requiredSkills,
        [minExperience] = @minExperience,
        [maxEmployees] = @maxEmployees,
        [currentEmployees] = @currentEmployees,
        [salaryGrade] = @salaryGrade,
        [isManagerial] = @isManagerial,
        [isOperational] = @isOperational,
        [info] = @info,
        [Active] = @Active,
        [updatedDate] = @updatedDate,
        [updatedBy] = @updatedBy
      WHERE [ID] = @ID
    `;

    const request = pool.request();
    request.input('ID', sql.Int, jobId);
    request.input('jobCode', sql.NVarChar, jobCode);
    request.input('jobName', sql.NVarChar, jobName);
    request.input('jobDescription', sql.NVarChar, jobDescription);
    request.input('parentJobID', sql.Int, parentIdPut === '' ? null : parentIdPut);
    request.input('jobLevel', sql.Int, jobLevel);
    request.input('departmentCode', sql.NVarChar, departmentCode);
    request.input('jobResponsibilities', sql.NVarChar, jobResponsibilities);
    request.input('requiredSkills', sql.NVarChar, requiredSkills);
    request.input('minExperience', sql.Int, minExperience);
    request.input('maxEmployees', sql.Int, maxEmployees);
    request.input('currentEmployees', sql.Int, currentEmployees);
    request.input('salaryGrade', sql.NVarChar, salaryGrade);
    request.input('isManagerial', sql.Bit, isManagerial);
    request.input('isOperational', sql.Bit, isOperational);
    request.input('info', sql.NVarChar, info);
    request.input('Active', sql.Bit, Active);
    request.input('updatedDate', sql.DateTime, new Date());
    request.input('updatedBy', sql.NVarChar, updatedBy);
    
    await request.query(updateQuery);
    
    console.log(`--- [IS_PLANLAMA] Job ID ${jobId} updated successfully in ${Date.now() - startTime}ms`);
    res.status(200).json({ 
      message: 'Job updated successfully',
      id: jobId,
      performance: {
        updateTime: Date.now() - startTime
      }
    });
  } catch (err) {
    console.error('--- [IS_PLANLAMA] Error updating job:', err);
    console.error(`--- [IS_PLANLAMA] Update failed after ${Date.now() - startTime}ms`);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to update job',
      details: err.message 
    });
  }
});

// Delete a job (soft delete by setting Active to 0)
router.delete('/:ID', async (req, res) => {
  const { ID } = req.params;
  const { deletedBy } = req.body;
  
  try {
    const jobId = parseInt(ID);
    if (isNaN(jobId)) {
      return res.status(400).json({ 
        error: 'Invalid job ID. ID must be a number.' 
      });
    }

    await pool.connect();

    // Check if job has children (cannot delete if it has children)
    const childrenCheck = await pool.request()
      .input('ID', sql.Int, jobId)
      .query('SELECT COUNT(*) as childCount FROM [LIBALSYS_NEW].[db_accessadmin].[isPlanlama] WHERE parentJobID = @ID AND Active = 1');
    
    if (childrenCheck.recordset[0].childCount > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete job with children',
        message: 'This job has subordinate positions. Please delete or reassign them first.' 
      });
    }

    // Soft delete (set Active = 0)
    await pool.request()
      .input('ID', sql.Int, jobId)
      .input('updatedDate', sql.DateTime, new Date())
      .input('updatedBy', sql.NVarChar, deletedBy || 'SYSTEM')
      .query(`
        UPDATE [LIBALSYS_NEW].[db_accessadmin].[isPlanlama] 
        SET Active = 0, updatedDate = @updatedDate, updatedBy = @updatedBy 
        WHERE ID = @ID
      `);
    
    console.log(`[SUCCESS] Job ID ${jobId} deleted (soft delete)`);
    res.json({ message: 'Job deleted successfully' });
  } catch (err) {
    console.error('[ERROR] Error deleting job:', err);
    res.status(500).json({ error: err.message });
  }
});

// Get departments list for filtering
router.get('/filters/departments', async (req, res) => {
  try {
    await pool.connect();
    
    const query = `
      SELECT DISTINCT departmentCode, COUNT(*) as jobCount
      FROM [LIBALSYS_NEW].[db_accessadmin].[isPlanlama] 
      WHERE Active = 1 AND departmentCode IS NOT NULL
      GROUP BY departmentCode
      ORDER BY departmentCode
    `;
    
    const result = await pool.request().query(query);
    
    res.json({
      data: result.recordset,
      message: 'Departments fetched successfully'
    });
  } catch (err) {
    console.error('Error fetching departments:', err);
    res.status(500).json({ error: 'Failed to fetch departments', details: err.message });
  }
});

// Get job levels for filtering
router.get('/filters/levels', async (req, res) => {
  try {
    const query = `
      SELECT DISTINCT jobLevel, COUNT(*) as jobCount
      FROM [LIBALSYS_NEW].[db_accessadmin].[isPlanlama] 
      WHERE Active = 1
      GROUP BY jobLevel
      ORDER BY jobLevel
    `;
    const result = await pool.request().query(query);
    res.json({
      data: result.recordset,
      message: 'Job levels fetched successfully'
    });
  } catch (err) {
    console.error('Error fetching job levels:', err);
    res.status(500).json({ error: 'Failed to fetch job levels', details: err.message });
  }
});

// Update job parent and recursively update levels
router.post('/updateLevels', async (req, res) => {
  const { jobId, newParentId } = req.body;
  if (!jobId) {
    return res.status(400).json({ error: 'jobId is required' });
  }
  try {
    // Get new parent's level (or 0 if null)
    let parentLevel = 0;
    if (newParentId) {
      const parentResult = await pool.request()
        .input('parentId', sql.Int, newParentId)
        .query('SELECT jobLevel FROM [LIBALSYS_NEW].[db_accessadmin].[isPlanlama] WHERE ID = @parentId');
      if (parentResult.recordset.length > 0) {
        parentLevel = parentResult.recordset[0].jobLevel;
      }
    }
    const newLevel = parentLevel + 1;
    // Update the moved job's parent and level
    await pool.request()
      .input('jobId', sql.Int, jobId)
      .input('parentId', sql.Int, newParentId || null)
      .input('newLevel', sql.Int, newLevel)
      .query('UPDATE [LIBALSYS_NEW].[db_accessadmin].[isPlanlama] SET parentJobID = @parentId, jobLevel = @newLevel WHERE ID = @jobId');
    // Recursively update all descendants' levels
    const recursiveUpdateQuery = `
      WITH Descendants AS (
        SELECT ID, parentJobID, jobLevel, 1 as depth
        FROM [LIBALSYS_NEW].[db_accessadmin].[isPlanlama]
        WHERE parentJobID = @jobId
        UNION ALL
        SELECT c.ID, c.parentJobID, c.jobLevel, d.depth + 1
        FROM [LIBALSYS_NEW].[db_accessadmin].[isPlanlama] c
        INNER JOIN Descendants d ON c.parentJobID = d.ID
      )
      SELECT ID, parentJobID FROM Descendants
    `;
    const descendants = await pool.request().input('jobId', sql.Int, jobId).query(recursiveUpdateQuery);
    // For each descendant, update its jobLevel based on its new parent's level
    let updatedRows = 0;
    for (const row of descendants.recordset) {
      // Get new parent's level
      const parentRes = await pool.request()
        .input('parentId', sql.Int, row.parentJobID)
        .query('SELECT jobLevel FROM [LIBALSYS_NEW].[db_accessadmin].[isPlanlama] WHERE ID = @parentId');
      let parentLvl = 0;
      if (parentRes.recordset.length > 0) {
        parentLvl = parentRes.recordset[0].jobLevel;
      }
      const lvl = parentLvl + 1;
      await pool.request()
        .input('id', sql.Int, row.ID)
        .input('lvl', sql.Int, lvl)
        .query('UPDATE [LIBALSYS_NEW].[db_accessadmin].[isPlanlama] SET jobLevel = @lvl WHERE ID = @id');
      updatedRows++;
    }
    res.json({ message: 'Levels updated recursively', updatedRows });
  } catch (error) {
    console.error('Error updating levels recursively:', error);
    res.status(500).json({ error: 'Failed to update levels recursively', details: error.message });
  }
});

export default router;
