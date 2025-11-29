const sql = require('mssql');

const poolPromise = async () => {
  if (!process.env.MSSQL_SERVER) {
    throw new Error('Missing MSSQL configuration. Check environment variables.');
  }

  const config = {
    user: process.env.MSSQL_USER,
    password: process.env.MSSQL_PASSWORD,
    server: process.env.MSSQL_SERVER,
    database: process.env.MSSQL_DATABASE,
    options: {
      encrypt: true,
      trustServerCertificate: process.env.MSSQL_TRUST_CERT === 'true',
    },
    pool: {
      max: parseInt(process.env.MSSQL_POOL_MAX ?? '10', 10),
      min: parseInt(process.env.MSSQL_POOL_MIN ?? '1', 10),
      idleTimeoutMillis: parseInt(process.env.MSSQL_POOL_IDLE ?? '30000', 10),
    },
  };

  if (!poolPromise._pool) {
    poolPromise._pool = await sql.connect(config);
  }

  return poolPromise._pool;
};

module.exports = {
  sql,
  poolPromise,
};

