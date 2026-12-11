const { Client } = require('pg');

const client = new Client({
  host: 'db.niklo.co',
  port: 5432,
  user: 'postgres',
  password: 'niklo_postgres_password',
  database: 'postgres'
});

async function main() {
  await client.connect();

  console.log('Checking payouts table schema and content...');
  const tableCheck = await client.query(`
    SELECT column_name, data_type 
    FROM information_schema.columns 
    WHERE table_name = 'payouts';
  `);
  console.log('Columns:', tableCheck.rows.map(r => `${r.column_name} (${r.data_type})`).join(', '));

  const existing = await client.query(`SELECT COUNT(*) FROM payouts;`);
  console.log('Existing payouts count:', existing.rows[0].count);

  // Bus Vendor ID: c3333333-4444-5555-6666-777777777777 (Mahesh Patel / Shree Travels)
  // Hotel Manager ID: d4444444-5555-6666-7777-888888888888 (Rohan Patel / Sea Adventure Diu)

  const busVendorId = 'c3333333-4444-5555-6666-777777777777';
  const hotelVendorId = 'd4444444-5555-6666-7777-888888888888';

  const samplePayouts = [
    {
      vendor_id: busVendorId,
      amount: 45200.00,
      payment_method: 'BANK_TRANSFER',
      payment_details: JSON.stringify({
        vendor_name: 'Shree Travels',
        vendor_type: 'BUS',
        bank_name: 'State Bank of India',
        account_number: '381920381029',
        accountNumberMask: 'XXXX1029',
        ifsc: 'SBIN0004210',
        holderName: 'Shree Travels Logistics Ltd'
      }),
      status: 'PENDING'
    },
    {
      vendor_id: busVendorId,
      amount: 32000.00,
      payment_method: 'BANK_TRANSFER',
      payment_details: JSON.stringify({
        vendor_name: 'Shree Travels',
        vendor_type: 'BUS',
        bank_name: 'State Bank of India',
        account_number: '381920381029',
        accountNumberMask: 'XXXX1029',
        ifsc: 'SBIN0004210',
        holderName: 'Shree Travels Logistics Ltd'
      }),
      status: 'PROCESSED',
      transaction_ref: 'rzp_pout_bus_8293710'
    },
    {
      vendor_id: hotelVendorId,
      amount: 68500.00,
      payment_method: 'BANK_TRANSFER',
      payment_details: JSON.stringify({
        vendor_name: 'Sea Adventure Diu',
        vendor_type: 'HOTEL',
        bank_name: 'HDFC Bank',
        account_number: '50100492810239',
        accountNumberMask: 'XXXX0239',
        ifsc: 'HDFC0000240',
        holderName: 'Sea Adventure Hospitality Pvt Ltd'
      }),
      status: 'PENDING'
    },
    {
      vendor_id: hotelVendorId,
      amount: 54000.00,
      payment_method: 'BANK_TRANSFER',
      payment_details: JSON.stringify({
        vendor_name: 'Sea Adventure Diu',
        vendor_type: 'HOTEL',
        bank_name: 'HDFC Bank',
        account_number: '50100492810239',
        accountNumberMask: 'XXXX0239',
        ifsc: 'HDFC0000240',
        holderName: 'Sea Adventure Hospitality Pvt Ltd'
      }),
      status: 'PROCESSED',
      transaction_ref: 'rzp_pout_htl_1928374'
    }
  ];

  for (const p of samplePayouts) {
    await client.query(`
      INSERT INTO payouts (vendor_id, amount, payment_method, payment_details, status, transaction_ref, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, NOW() - INTERVAL '2 days', NOW())
    `, [p.vendor_id, p.amount, p.payment_method, p.payment_details, p.status, p.transaction_ref || null]);
  }

  const newCount = await client.query(`SELECT COUNT(*) FROM payouts;`);
  console.log('Seeded successfully! Total payouts now:', newCount.rows[0].count);

  const sampleRows = await client.query(`SELECT id, vendor_id, amount, status, payment_details FROM payouts ORDER BY created_at DESC LIMIT 5;`);
  console.log('Recent payouts in DB:', sampleRows.rows);

  await client.end();
}

main().catch(err => {
  console.error('Error seeding payouts:', err);
  process.exit(1);
});
