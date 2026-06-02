const express = require('express');
const { query } = require('../db');
const { validateCreate, validateUpdate } = require('../middleware/validateTraffic');

const router = express.Router();

router.get('/countries', async (req, res, next) => {
  try {
    const result = await query(
      `SELECT country, SUM(count)::int AS total
       FROM traffic_data
       GROUP BY country
       ORDER BY total DESC`
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

router.get('/vehicle-types', async (req, res, next) => {
  try {
    const result = await query(
      `SELECT vehicle_type, SUM(count)::int AS total
       FROM traffic_data
       GROUP BY vehicle_type
       ORDER BY total DESC`
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const result = await query(
      `SELECT id, country, vehicle_type, count, recorded_at, created_at, updated_at
       FROM traffic_data
       ORDER BY recorded_at DESC, id DESC`
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

router.post('/', validateCreate, async (req, res, next) => {
  try {
    const { country, vehicle_type, count, recorded_at } = req.body;
    const result = await query(
      `INSERT INTO traffic_data (country, vehicle_type, count, recorded_at)
       VALUES ($1, $2, $3, COALESCE($4, NOW()))
       RETURNING id, country, vehicle_type, count, recorded_at, created_at, updated_at`,
      [
        country.trim(),
        vehicle_type.trim().toLowerCase(),
        Number(count),
        recorded_at || null,
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

router.put('/:id', validateUpdate, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid id' });
    }

    const existing = await query('SELECT * FROM traffic_data WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ error: 'Traffic record not found' });
    }

    const current = existing.rows[0];
    const country = req.body.country !== undefined ? req.body.country.trim() : current.country;
    const vehicle_type =
      req.body.vehicle_type !== undefined
        ? req.body.vehicle_type.trim().toLowerCase()
        : current.vehicle_type;
    const count = req.body.count !== undefined ? Number(req.body.count) : current.count;
    const recorded_at =
      req.body.recorded_at !== undefined ? req.body.recorded_at : current.recorded_at;

    const result = await query(
      `UPDATE traffic_data
       SET country = $1, vehicle_type = $2, count = $3, recorded_at = $4, updated_at = NOW()
       WHERE id = $5
       RETURNING id, country, vehicle_type, count, recorded_at, created_at, updated_at`,
      [country, vehicle_type, count, recorded_at, id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid id' });
    }

    const result = await query(
      'DELETE FROM traffic_data WHERE id = $1 RETURNING id',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Traffic record not found' });
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
