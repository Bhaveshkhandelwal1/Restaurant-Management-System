const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');
const { executeQuery, sql } = require('../utils/db');
const { generateToken } = require('../utils/jwt');

const login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { email, password } = req.body;

  try {
    const result = await executeQuery(
      `SELECT TOP 1 s.Id, s.Name, s.Email, s.PasswordHash, r.Name AS RoleName
       FROM Staff s
       INNER JOIN Roles r ON r.Id = s.RoleId
       WHERE s.Email = @email`,
      { email }
    );

    if (!result.recordset.length) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const staff = result.recordset[0];
    const valid = await bcrypt.compare(password, staff.PasswordHash);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken({
      id: staff.Id,
      role: staff.RoleName,
      name: staff.Name,
    });

    return res.json({
      token,
      user: {
        id: staff.Id,
        name: staff.Name,
        email: staff.Email,
        role: staff.RoleName,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to login' });
  }
};

const createStaff = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { name, email, password, roleId } = req.body;

  try {
    const hashed = await bcrypt.hash(password, 10);
    await executeQuery(
      `INSERT INTO Staff (Name, Email, PasswordHash, RoleId)
       VALUES (@name, @email, @hash, @roleId)`,
      {
        name,
        email,
        hash: { value: hashed, type: sql.NVarChar(sql.MAX) },
        roleId: { value: roleId, type: sql.Int },
      }
    );
    return res.status(201).json({ message: 'Staff member created' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to create staff' });
  }
};

const listRoles = async (_req, res) => {
  try {
    const result = await executeQuery('SELECT Id, Name FROM Roles');
    return res.json(result.recordset);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to load roles' });
  }
};

module.exports = {
  login,
  createStaff,
  listRoles,
};

