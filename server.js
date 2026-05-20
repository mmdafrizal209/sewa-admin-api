import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { initDB, getSupabase } from './db.js';

// Load environment variables relative to the script directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = 5000;

// Enable CORS for all requests
app.use(cors());
// Parse JSON bodies
app.use(express.json());

// Initialize database
initDB();


// GET all vehicles or a single vehicle
app.get('/api/vehicles', async (req, res) => {
  const supabase = getSupabase();
  const { id } = req.query;

  try {
    if (id) {
      const { data, error } = await supabase
        .from('vehicles')
        .select('*')
        .eq('id', id)
        .single();

      if (error || !data) {
        return res.status(404).json({ message: 'Vehicle not found.' });
      }
      return res.json(data);
    } else {
      const { data, error } = await supabase
        .from('vehicles')
        .select('*')
        .order('id', { ascending: false });

      if (error) throw error;
      return res.json(data || []);
    }
  } catch (error) {
    console.error('Error fetching vehicles:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

// POST to add a new vehicle
app.post('/api/vehicles', async (req, res) => {
  const supabase = getSupabase();
  const { img, name, type, kapasitas, bbm, harga, tersedia, badge } = req.body;

  if (!name || !img) {
    return res.status(400).json({ message: 'Incomplete data.' });
  }

  try {
    const isTersedia = tersedia !== undefined ? (tersedia == 1 || tersedia === true || tersedia === '1') : true;
    const vehicleBadge = badge || null;

    const { data, error } = await supabase
      .from('vehicles')
      .insert([
        {
          img,
          name,
          type,
          kapasitas,
          bbm,
          harga,
          tersedia: isTersedia,
          badge: vehicleBadge
        }
      ])
      .select();

    if (error) throw error;

    return res.status(201).json({
      message: 'Vehicle added successfully.',
      id: data[0].id
    });
  } catch (error) {
    console.error('Error adding vehicle:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

// PUT to update an existing vehicle
app.put('/api/vehicles', async (req, res) => {
  const supabase = getSupabase();
  const { id, img, name, type, kapasitas, bbm, harga, tersedia, badge } = req.body;

  if (!id) {
    return res.status(400).json({ message: 'ID is required.' });
  }

  try {
    const isTersedia = tersedia !== undefined ? (tersedia == 1 || tersedia === true || tersedia === '1') : true;
    const vehicleBadge = badge || null;

    const { data, error } = await supabase
      .from('vehicles')
      .update({
        img,
        name,
        type,
        kapasitas,
        bbm,
        harga,
        tersedia: isTersedia,
        badge: vehicleBadge
      })
      .eq('id', id)
      .select();

    if (error || !data || data.length === 0) {
      return res.status(404).json({ message: 'Vehicle not found.' });
    }

    return res.json({ message: 'Vehicle updated successfully.' });
  } catch (error) {
    console.error('Error updating vehicle:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

// DELETE to delete a vehicle
app.delete('/api/vehicles', async (req, res) => {
  const supabase = getSupabase();
  const id = req.query.id || req.body.id;

  if (!id) {
    return res.status(400).json({ message: 'ID is required.' });
  }

  try {
    const { data, error } = await supabase
      .from('vehicles')
      .delete()
      .eq('id', id)
      .select();

    if (error || !data || data.length === 0) {
      return res.status(404).json({ message: 'Vehicle not found.' });
    }

    return res.json({ message: 'Vehicle deleted successfully.' });
  } catch (error) {
    console.error('Error deleting vehicle:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(process.env.SUPABASE_URL)

    console.log(`Express Supabase API Server is running on port ${PORT}`);
  });
}

export default app;
