const { Client } = require('pg');

async function updatePermissions() {
  const client = new Client({
    host: 'db.YOCAR.co',
    port: 5432,
    user: 'postgres',
    password: 'YOCAR_postgres_password',
    database: 'postgres'
  });
  await client.connect();

  await client.query(`
    UPDATE admin_roles 
    SET permissions = '["*"]' 
    WHERE name IN ('Bus Vendor', 'Hotel Manager');
  `);
  console.log('Vendor permissions updated to ["*"]');

  const res = await client.query('SELECT name, permissions FROM admin_roles');
  console.log(res.rows);

  await client.end();
}

updatePermissions().catch(console.error);
