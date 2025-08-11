import sql from 'mssql';

const dbConfig = {
  server: 'localhost', // veya instance varsa: 'DESKTOP-BO5FDAL\\SQLEXPRESS'
  user: 'libal_user',        // Oluşturduğun kullanıcı adı
  password: '123456', // Oluşturduğun şifre
  database: 'libal1',  // Kendi veritabanı adın
  options: {
    trustServerCertificate: true,
    encrypt: false
  }
};

const pool = new sql.ConnectionPool(dbConfig);
const poolConnect = pool.connect();

poolConnect.catch(err => {
  console.error('Error connecting to the database:', err);
});

const executeQuery = async (queryText, queryParams = {}, description = 'SQL Query') => {
  try {
    await poolConnect;
    const request = pool.request();
    for (const [key, value] of Object.entries(queryParams)) {
      request.input(key, value);
    }
    const result = await request.query(queryText);
    return result;
  } catch (error) {
    console.error('Error executing query:', error);
    throw error;
  }
};

export { pool, poolConnect, executeQuery };