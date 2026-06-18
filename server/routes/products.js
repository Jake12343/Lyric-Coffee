import { Router } from 'express';
import { query } from '../db/index.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

// List active products
router.get('/', async (req, res) => {
  try {
    const { rows } = await query(
      'SELECT * FROM products WHERE is_active=true ORDER BY created_at DESC'
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// Single product by slug
router.get('/:slug', async (req, res) => {
  try {
    const { rows } = await query('SELECT * FROM products WHERE slug=$1 AND is_active=true', [req.params.slug]);
    if (!rows[0]) return res.status(404).json({ error: 'Product not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

// Admin: all products
router.get('/admin/all', requireAuth, requireAdmin, async (req, res) => {
  const { rows } = await query('SELECT * FROM products ORDER BY created_at DESC');
  res.json(rows);
});

// Admin: create product
router.post('/', requireAuth, requireAdmin, async (req, res) => {
  const { name, slug, description, price, image_url, category, inventory_count, weight_grams } = req.body;
  if (!name || !slug || !price) return res.status(400).json({ error: 'Name, slug, and price required' });
  try {
    const { rows } = await query(
      `INSERT INTO products (name,slug,description,price,image_url,category,inventory_count,weight_grams)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [name, slug, description, price, image_url, category, inventory_count || 0, weight_grams]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'Slug already exists' });
    res.status(500).json({ error: 'Failed to create product' });
  }
});

// Admin: update product
router.put('/:id', requireAuth, requireAdmin, async (req, res) => {
  const { name, description, price, image_url, category, inventory_count, is_active, weight_grams } = req.body;
  try {
    const { rows } = await query(
      `UPDATE products SET name=$1,description=$2,price=$3,image_url=$4,category=$5,
       inventory_count=$6,is_active=$7,weight_grams=$8,updated_at=NOW()
       WHERE id=$9 RETURNING *`,
      [name, description, price, image_url, category, inventory_count, is_active, weight_grams, req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Product not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update product' });
  }
});

// Admin: adjust inventory
router.patch('/:id/inventory', requireAuth, requireAdmin, async (req, res) => {
  const { adjustment } = req.body;
  try {
    const { rows } = await query(
      `UPDATE products SET inventory_count = GREATEST(0, inventory_count + $1), updated_at=NOW()
       WHERE id=$2 RETURNING id,name,inventory_count`,
      [adjustment, req.params.id]
    );
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update inventory' });
  }
});

export default router;
