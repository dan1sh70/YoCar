const { Client } = require('pg');

const client = new Client({
  host: 'db.YOCAR.co',
  port: 5432,
  user: 'postgres',
  password: 'YOCAR_postgres_password',
  database: 'postgres'
});

async function main() {
  await client.connect();
  await client.query(`
    CREATE TABLE IF NOT EXISTS support_tickets (
      id VARCHAR(50) PRIMARY KEY,
      customer_name VARCHAR(255) NOT NULL,
      customer_email VARCHAR(255),
      customer_phone VARCHAR(50),
      service_type VARCHAR(100) NOT NULL,
      booking_reference VARCHAR(100),
      subject VARCHAR(500) NOT NULL,
      description TEXT,
      priority VARCHAR(50) DEFAULT 'MEDIUM',
      status VARCHAR(50) DEFAULT 'OPEN',
      assigned_to VARCHAR(255),
      resolution_notes TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);
  console.log('support_tickets table created/verified');

  const countRes = await client.query('SELECT COUNT(*) FROM support_tickets;');
  const count = parseInt(countRes.rows[0].count, 10);
  console.log('Current count:', count);

  if (count === 0) {
    await client.query(`
      INSERT INTO support_tickets (id, customer_name, customer_email, customer_phone, service_type, booking_reference, subject, description, priority, status, created_at)
      VALUES 
      ('TCK-8092', 'Rahul Mehta', 'rahul.mehta@example.com', '+919876543210', 'BUS', 'NIK-BUS-88210', 'Boarding point pickup timing confirmation', 'Passenger requested confirmation for pickup at Esplanade counters.', 'HIGH', 'OPEN', NOW() - INTERVAL '15 minutes'),
      ('TCK-8091', 'Priya Shah', 'priya.shah@example.com', '+919812345678', 'HOTEL', 'NIK-HTL-44120', 'Late check-in notification for Praveg Resort', 'Will arrive after 10 PM, please hold room reservation.', 'MEDIUM', 'RESOLVED', NOW() - INTERVAL '2 hours'),
      ('TCK-8090', 'Amit Kumar', 'amit.kumar@example.com', '+919988776655', 'RIDE', 'NIK-CAB-11093', 'Luggage capacity confirmation for Sedan', 'Carrying two large suitcases, wanted to confirm trunk space.', 'LOW', 'RESOLVED', NOW() - INTERVAL '1 day');
    `);
    console.log('Seeded initial support tickets');
  }

  const all = await client.query('SELECT id, customer_name, subject, priority, status FROM support_tickets ORDER BY created_at DESC;');
  console.log('TICKETS IN DB:', all.rows);
  await client.end();
}

main().catch(err => {
  console.error(err);
  client.end();
});
