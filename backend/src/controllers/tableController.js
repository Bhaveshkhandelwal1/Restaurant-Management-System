const { v4: uuid } = require('uuid');
const { validationResult } = require('express-validator');
const { executeQuery, sql } = require('../utils/db');

const listTables = async (_req, res) => {
  try {
    const result = await executeQuery('SELECT Id, Label, Location, Code FROM Tables ORDER BY Label ASC');
    return res.json(result.recordset);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to load tables' });
  }
};

const createTable = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { label, location } = req.body;
  const code = uuid().replace(/-/g, '').slice(0, 10).toUpperCase();
  try {
    await executeQuery(
      'INSERT INTO Tables (Label, Location, Code) VALUES (@label, @location, @code)',
      {
        label,
        location,
        code,
      }
    );
    return res.status(201).json({ message: 'Table created', code });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to create table' });
  }
};

const regenerateCode = async (req, res) => {
  const code = uuid().replace(/-/g, '').slice(0, 10).toUpperCase();
  try {
    await executeQuery(
      'UPDATE Tables SET Code = @code WHERE Id = @id',
      {
        code,
        id: { value: req.params.id, type: sql.Int },
      }
    );
    return res.json({ message: 'QR code updated', code });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to update QR code' });
  }
};

const getTableByCode = async (req, res) => {
  try {
    const result = await executeQuery('SELECT TOP 1 Id, Label, Location, Code FROM Tables WHERE Code = @code', {
      code: req.params.code,
    });
    if (!result.recordset.length) {
      return res.status(404).json({ message: 'Table not found' });
    }
    return res.json(result.recordset[0]);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to load table' });
  }
};

module.exports = {
  listTables,
  createTable,
  regenerateCode,
  getTableByCode,
};

