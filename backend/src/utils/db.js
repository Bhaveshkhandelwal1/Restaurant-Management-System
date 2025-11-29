const { poolPromise, sql } = require('../config/db');

const executeQuery = async (query, params = {}) => {
  try {
    const pool = await poolPromise();
    const request = pool.request();

    // Add parameters
    Object.keys(params).forEach((key) => {
      const param = params[key];
      if (param && typeof param === 'object' && param.type) {
        // Parameter with type definition
        request.input(key, param.type, param.value);
      } else {
        // Simple parameter - try to infer type
        if (typeof param === 'number') {
          request.input(key, sql.Int, param);
        } else if (typeof param === 'boolean') {
          request.input(key, sql.Bit, param);
        } else {
          request.input(key, sql.NVarChar(sql.MAX), param);
        }
      }
    });

    const result = await request.query(query);
    return result;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
};

module.exports = { executeQuery, sql };
