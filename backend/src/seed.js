require('dotenv').config();

const { pool, initDb } = require('./db');

const seedRows = [
  { country: 'USA', vehicle_type: 'car', count: 4200 },
  { country: 'USA', vehicle_type: 'truck', count: 890 },
  { country: 'Germany', vehicle_type: 'car', count: 3100 },
  { country: 'Germany', vehicle_type: 'bus', count: 450 },
  { country: 'Japan', vehicle_type: 'car', count: 2800 },
  { country: 'Japan', vehicle_type: 'motorcycle', count: 620 },
  { country: 'India', vehicle_type: 'car', count: 5100 },
  { country: 'India', vehicle_type: 'bicycle', count: 2300 },
  { country: 'Brazil', vehicle_type: 'bus', count: 780 },
  { country: 'Brazil', vehicle_type: 'truck', count: 540 },
  { country: 'UK', vehicle_type: 'car', count: 1900 },
  { country: 'UK', vehicle_type: 'motorcycle', count: 310 },
];

async function seed() {
  await initDb();
  await pool.query('TRUNCATE traffic_data RESTART IDENTITY');

  for (const row of seedRows) {
    await pool.query(
      `INSERT INTO traffic_data (country, vehicle_type, count)
       VALUES ($1, $2, $3)`,
      [row.country, row.vehicle_type, row.count]
    );
  }

  console.log(`Seeded ${seedRows.length} traffic records`);
  await pool.end();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
