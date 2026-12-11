const { Client } = require('pg');

async function inspect() {
  const client = new Client({
    host: 'db.niklo.co',
    port: 5432,
    user: 'postgres',
    password: 'niklo_postgres_password',
    database: 'postgres'
  });
  await client.connect();

  const tables = await client.query(`
    SELECT table_schema, table_name 
    FROM information_schema.tables 
    WHERE table_schema NOT IN ('information_schema', 'pg_catalog') 
    ORDER BY table_schema, table_name;
  `);
  console.log('--- TABLES ---');
  console.log(tables.rows.map(r => `${r.table_schema}.${r.table_name}`));

  // Check counts
  const candidateTables = [
    'admin_users', 'bookings', 'users', 'buses', 'bus_schedules', 
    'routes', 'hotels', 'adventures', 'operators', 'drivers'
  ];

  for (const t of candidateTables) {
    try {
      const res = await client.query(`SELECT count(*) FROM "${t}"`);
      console.log(`Count in ${t}:`, res.rows[0].count);
    } catch (e) {
      // not in public
    }
  }

  await client.end();
}

inspect().catch(console.error);
