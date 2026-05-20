import express from 'express';
import cors from 'cors';
import { initDB, getPool } from './db.js';

const app = express();
const PORT = 5000;

// Enable CORS for all requests
app.use(cors());
// Parse JSON bodies
app.use(express.json());

// Initialize database before starting server
try {
  await initDB();
} catch (error) {
  console.error('Fatal: Failed to initialize database:', error);
  process.exit(1);
}

// GET all vehicles or a single vehicle (matching the PHP structure)
app.get('/api/vehicles', async (req, res) => {
  const pool = getPool();
  const { id } = req.query;

  try {
    if (id) {
      const [rows] = await pool.query('SELECT * FROM vehicles WHERE id = ?', [id]);
      if (rows.length === 0) {
        return res.status(404).json({ message: 'Vehicle not found' });
      }
      return res.json(rows[0]);
    } else {
      const [rows] = await pool.query('SELECT * FROM vehicles ORDER BY id DESC');
      return res.json(rows);
    }
  } catch (error) {
    console.error('Error fetching vehicles:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

// POST to add a new vehicle
app.post('/api/vehicles', async (req, res) => {
  const pool = getPool();
  const { img, name, type, kapasitas, bbm, harga, tersedia, badge } = req.body;

  if (!name || !img) {
    return res.status(400).json({ message: 'Incomplete data.' });
  }

  try {
    const isTersedia = tersedia !== undefined ? tersedia : 1;
    const vehicleBadge = badge || null;

    const [result] = await pool.query(
      'INSERT INTO vehicles (img, name, type, kapasitas, bbm, harga, tersedia, badge) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [img, name, type, kapasitas, bbm, harga, isTersedia, vehicleBadge]
    );

    return res.status(201).json({
      message: 'Vehicle added successfully.',
      id: result.insertId
    });
  } catch (error) {
    console.error('Error adding vehicle:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

// PUT to update an existing vehicle
app.put('/api/vehicles', async (req, res) => {
  const pool = getPool();
  const { id, img, name, type, kapasitas, bbm, harga, tersedia, badge } = req.body;

  if (!id) {
    return res.status(400).json({ message: 'ID is required.' });
  }

  try {
    const isTersedia = tersedia !== undefined ? tersedia : 1;
    const vehicleBadge = badge || null;

    const [result] = await pool.query(
      'UPDATE vehicles SET img = ?, name = ?, type = ?, kapasitas = ?, bbm = ?, harga = ?, tersedia = ?, badge = ? WHERE id = ?',
      [img, name, type, kapasitas, bbm, harga, isTersedia, vehicleBadge, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Vehicle not found.' });
    }

    return res.json({ message: 'Vehicle updated successfully.' });
  } catch (error) {
    console.error('Error updating vehicle:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

// DELETE to delete a vehicle
app.delete('/api/vehicles', async (req, res) => {
  const pool = getPool();
  const id = req.query.id || req.body.id;

  if (!id) {
    return res.status(400).json({ message: 'ID is required.' });
  }

  try {
    const [result] = await pool.query('DELETE FROM vehicles WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Vehicle not found.' });
    }

    return res.json({ message: 'Vehicle deleted successfully.' });
  } catch (error) {
    console.error('Error deleting vehicle:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

app.listen(PORT, () => {
  console.log(`Express API Server is running on port ${PORT}`);
});
