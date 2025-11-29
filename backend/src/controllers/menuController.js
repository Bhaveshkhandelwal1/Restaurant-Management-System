const { validationResult } = require('express-validator');
const { executeQuery, sql } = require('../utils/db');

const getMenu = async (_req, res) => {
  try {
    const categoriesResult = await executeQuery(
      `SELECT c.Id, c.Name, c.DisplayOrder
       FROM MenuCategories c
       ORDER BY c.DisplayOrder ASC`
    );

    const itemsResult = await executeQuery(
      `SELECT i.Id, i.Name, i.Description, i.PriceCents, i.ImageUrl, i.CategoryId,
              i.IsAvailable, i.Allergens, i.Tags
       FROM MenuItems i`
    );

    const map = categoriesResult.recordset.map((category) => ({
      ...category,
      items: itemsResult.recordset.filter((item) => item.CategoryId === category.Id),
    }));

    return res.json(map);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to load menu' });
  }
};

const upsertMenuItem = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { id } = req.params;
  const {
    name,
    description,
    priceCents,
    imageUrl,
    categoryId,
    isAvailable = true,
    allergens = '',
    tags = '',
  } = req.body;

  try {
    if (id) {
      await executeQuery(
        `UPDATE MenuItems
         SET Name = @name,
             Description = @description,
             PriceCents = @priceCents,
             ImageUrl = @imageUrl,
             CategoryId = @categoryId,
             IsAvailable = @isAvailable,
             Allergens = @allergens,
             Tags = @tags
         WHERE Id = @id`,
        {
          id: { value: id, type: sql.Int },
          name,
          description,
          priceCents: { value: priceCents, type: sql.Int },
          imageUrl,
          categoryId: { value: categoryId, type: sql.Int },
          isAvailable: { value: isAvailable, type: sql.Bit },
          allergens,
          tags,
        }
      );
      return res.json({ message: 'Menu item updated' });
    }

    await executeQuery(
      `INSERT INTO MenuItems
       (Name, Description, PriceCents, ImageUrl, CategoryId, IsAvailable, Allergens, Tags)
       VALUES (@name, @description, @priceCents, @imageUrl, @categoryId, @isAvailable, @allergens, @tags)`,
      {
        name,
        description,
        priceCents: { value: priceCents, type: sql.Int },
        imageUrl,
        categoryId: { value: categoryId, type: sql.Int },
        isAvailable: { value: isAvailable, type: sql.Bit },
        allergens,
        tags,
      }
    );

    return res.status(201).json({ message: 'Menu item created' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to save menu item' });
  }
};

const deleteMenuItem = async (req, res) => {
  try {
    await executeQuery('DELETE FROM MenuItems WHERE Id = @id', {
      id: { value: req.params.id, type: sql.Int },
    });
    return res.json({ message: 'Menu item deleted' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to delete menu item' });
  }
};

const upsertCategory = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { id } = req.params;
  const { name, displayOrder = 0 } = req.body;

  try {
    if (id) {
      await executeQuery(
        'UPDATE MenuCategories SET Name = @name, DisplayOrder = @displayOrder WHERE Id = @id',
        {
          id: { value: id, type: sql.Int },
          name,
          displayOrder: { value: displayOrder, type: sql.Int },
        }
      );
      return res.json({ message: 'Category updated' });
    }

    await executeQuery(
      'INSERT INTO MenuCategories (Name, DisplayOrder) VALUES (@name, @displayOrder)',
      {
        name,
        displayOrder: { value: displayOrder, type: sql.Int },
      }
    );
    return res.status(201).json({ message: 'Category created' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to save category' });
  }
};

const deleteCategory = async (req, res) => {
  try {
    await executeQuery('DELETE FROM MenuCategories WHERE Id = @id', {
      id: { value: req.params.id, type: sql.Int },
    });
    return res.json({ message: 'Category deleted' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to delete category' });
  }
};

module.exports = {
  getMenu,
  upsertMenuItem,
  deleteMenuItem,
  upsertCategory,
  deleteCategory,
};

