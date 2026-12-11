const { Client } = require('pg');

const client = new Client({
  host: 'db.niklo.co',
  port: 5432,
  user: 'postgres',
  password: 'niklo_postgres_password',
  database: 'niklo_bus',
});

async function main() {
  await client.connect();

  await client.query(`
    UPDATE buses 
    SET name = 'Shree Travels Volvo Multi-Axle' 
    WHERE registration_number = 'MH12AB1234';
  `);

  await client.query(`
    UPDATE buses 
    SET name = 'Royal AC Sleeper Coach' 
    WHERE registration_number = '37EHHEE72U3H7';
  `);

  const res = await client.query('SELECT id, name, registration_number, bus_type, total_seats FROM buses');
  console.log('Buses with names in DB:');
  console.table(res.rows);

  await client.end();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
