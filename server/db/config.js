import sql from 'mssql';
import dotenv from 'dotenv';

dotenv.config();

const dbConfig = {
  server: process.env.DB_SERVER,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  options: {
    trustServerCertificate: true, // This setting is for development only
    encrypt: false, // This matches the "Optional" encryption setting from your dialog
    enableArithAbort: true
  }
};

// Create a connection pool
const pool = new sql.ConnectionPool(dbConfig);
const poolConnect = pool.connect();

poolConnect.catch(err => {
  console.error('Error connecting to the database:', err);
});

/**
 * Execute a SQL query with logging for security review
 * @param {string} queryText - The SQL query text
 * @param {object} queryParams - The parameters for the query
 * @param {string} description - Description of what the query is doing
 * @returns {Promise} - The query results
 */
const executeQuery = async (queryText, queryParams = {}, description = 'SQL Query') => {
  try {
    // Log the query and its parameters for review
    console.log('\n=== SQL QUERY FOR SECURITY REVIEW ===');
    console.log(`Description: ${description}`);
    console.log(`Query: ${queryText}`);
    console.log('Parameters:', queryParams);
    console.log('=====================================\n');

    // Ensure pool is connected
    await poolConnect;
    
    // Create request with the pool
    const request = pool.request();
    
    // Add parameters to request
    for (const [key, value] of Object.entries(queryParams)) {
      request.input(key, value);
    }
    
    // Execute the query
    const result = await request.query(queryText);
    return result;
  } catch (error) {
    console.error('Error executing query:', error);
    throw error;
  }
};

export { pool, poolConnect, executeQuery };