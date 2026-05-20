import mysql from 'mysql2/promise';

const host = 'localhost';
const user = 'root';
const password = ''; // Adjust if you have a password
const database = 'kang_rent_car';

let pool;

export async function initDB() {
  try {
    // First, connect without database to create it if it doesn't exist
    const connection = await mysql.createConnection({ host, user, password });
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${database}\``);
    await connection.end();

    // Now, create the pool with the database specified
    pool = mysql.createPool({
      host,
      user,
      password,
      database,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    // Create table if not exists
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS vehicles (
        id INT AUTO_INCREMENT PRIMARY KEY,
        img VARCHAR(255) NOT NULL,
        name VARCHAR(100) NOT NULL,
        type VARCHAR(50) NOT NULL,
        kapasitas VARCHAR(50) NOT NULL,
        bbm VARCHAR(50) NOT NULL,
        harga VARCHAR(50) NOT NULL,
        tersedia BOOLEAN DEFAULT 1,
        badge VARCHAR(50) DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await pool.query(createTableQuery);
    console.log('Database and vehicles table verified/created successfully.');
    
    // Seed database if empty
    await seedDBIfEmpty();
  } catch (error) {
    console.error('Database initialization failed:', error);
    throw error;
  }
}

export function getPool() {
  if (!pool) {
    throw new Error('Database pool not initialized. Call initDB() first.');
  }
  return pool;
}

async function seedDBIfEmpty() {
  const [rows] = await pool.query('SELECT COUNT(*) as count FROM vehicles');
  if (rows[0].count === 0) {
    console.log('Vehicles table is empty. Seeding initial data...');
    const armada = [
      {
        img: 'images/avanza.png',
        name: 'Toyota Avanza',
        type: 'MPV',
        kapasitas: '7 Penumpang',
        bbm: 'Bensin',
        harga: '250.000',
        tersedia: 1,
        badge: null
      },
      {
        img: 'images/xenia.jpg',
        name: 'Daihatsu Xenia',
        type: 'MPV',
        kapasitas: '7 Penumpang',
        bbm: 'Bensin',
        harga: '250.000',
        tersedia: 1,
        badge: null
      },
      {
        img: 'images/rocky.jpg',
        name: 'Daihatsu Rocky',
        type: 'Compact SUV',
        kapasitas: '5 Penumpang',
        bbm: 'Bensin',
        harga: '300.000',
        tersedia: 1,
        badge: '🔥 Favorit'
      },
      {
        img: 'images/innova.jpg',
        name: 'Toyota Innova',
        type: 'MPV Premium',
        kapasitas: '7 Penumpang',
        bbm: 'Diesel',
        harga: '450.000',
        tersedia: 1,
        badge: '⭐ Premium'
      },
      {
        img: 'images/hrv.jpg',
        name: 'Honda HR-V',
        type: 'SUV',
        kapasitas: '5 Penumpang',
        bbm: 'Bensin',
        harga: '400.000',
        tersedia: 0,
        badge: null
      }
    ];

    for (const car of armada) {
      await pool.query(
        'INSERT INTO vehicles (img, name, type, kapasitas, bbm, harga, tersedia, badge) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [car.img, car.name, car.type, car.kapasitas, car.bbm, car.harga, car.tersedia, car.badge]
      );
    }
    console.log('Initial vehicles seeded successfully.');
  }
}
