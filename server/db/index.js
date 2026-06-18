import pg from 'pg';
const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // Only apply SSL configurations if explicitly running in production
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : undefined,
});

// This will explicitly catch and log any hidden connection dropouts
pool.on('error', (err) => {
  console.error('❌ CRITICAL DATABASE POOL ERROR:', err.message || err);
});

export const query = (text, params) => pool.query(text, params);
export default pool;